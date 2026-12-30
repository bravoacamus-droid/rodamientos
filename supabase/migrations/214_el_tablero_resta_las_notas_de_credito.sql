-- ###########################################################################
-- 214 · EL TABLERO RESTA LAS NOTAS DE CRÉDITO (Y SUMA LAS DE DÉBITO)
-- ###########################################################################
--
-- Luis, 30/12: *«en el tablero no se están descontando las notas de crédito,
-- débito»*. Con la F002-624 anulada por la FC02-00000005 y vuelta a emitir
-- como F002-00000627 (Línea Pet, 28/12), diciembre contaba la venta DOS veces:
-- 26 facturas por 17,842.72 sin IGV, cuando lo vendido de verdad es
-- 14,503.36. Y «Cobrado» decía 3,940.44 que nadie pagó: `comprobantes.pagado`
-- suma lo cobrado MÁS lo acreditado con notas (157), y el tablero lo leía como
-- dinero que entró.
--
-- Las seis funciones del tablero (`tablero_facturacion`, `serie_ventas`,
-- `tablero_clientes`, `tablero_ventas`, `tablero_producto`,
-- `tablero_cotizaciones`) sumaban solo facturas y boletas. Las notas de
-- crédito salían aparte, en su tarjeta, y nunca se restaban; las de débito no
-- salían en ninguna parte.
--
-- Ahora el dinero sale de UN sitio, `v_ventas_netas`: cada documento vivo con
-- su signo —factura, boleta y nota de débito suman; nota de crédito resta—.
-- La nota hereda el pedido, la cotización y la condición de pago de la
-- factura que corrige, para que reste donde sumó. Lo cobrado de una factura
-- es lo pagado MENOS lo que le acreditaron las notas.
--
-- Los conteos («26 facturas») siguen contando documentos de venta: una nota
-- no es una venta más ni una menos. `venta_bruta` conserva la cifra de antes
-- para la tarjeta de notas de crédito.
--
-- Se reescriben las funciones a partir de su definición VIVA del 30/12, con
-- solo los cambios marcados «214». Centinela al final: las cifras de cada mes
-- tienen que cuadrar con la cuenta hecha a mano.
-- ###########################################################################

create or replace view public.v_ventas_netas
with (security_invoker = true) as
select c.id,
       c.tipo,
       c.cliente_id,
       c.fecha_emision,
       c.referencia_id,
       s.signo,
       round(s.signo * c.op_gravada, 2)              as venta,
       round(s.signo * c.igv, 2)                     as igv,
       round(s.signo * c.total, 2)                   as total,
       round(s.signo * coalesce(c.costo_total, 0), 2) as costo,
       case when c.tipo = 'nota_credito' then 0 else c.saldo end as saldo,
       case
         when c.tipo = 'nota_credito' then 0
         when c.tipo = 'nota_debito' then c.pagado
         else greatest(c.pagado - coalesce(nc.acreditado, 0), 0)
       end as cobrado,
       case when c.tipo = 'nota_credito'
            then coalesce(r.condicion_pago, c.condicion_pago)
            else c.condicion_pago end                 as condicion_pago,
       coalesce(c.pedido_id, r.pedido_id)            as pedido_id,
       coalesce(c.cotizacion_id, r.cotizacion_id)    as cotizacion_id,
       -- Las series de prueba (093) se filtran por aquí (la usa la 215).
       c.serie
  from public.comprobantes c
  cross join lateral (
    select case when c.tipo = 'nota_credito' then -1 else 1 end as signo
  ) s
  left join public.comprobantes r
         on r.id = c.referencia_id and c.tipo in ('nota_credito', 'nota_debito')
  left join lateral (
    select sum(n.total) as acreditado
      from public.comprobantes n
     where n.referencia_id = c.id and n.tipo = 'nota_credito' and n.estado <> 'anulado'
  ) nc on c.tipo in ('factura', 'boleta')
 where c.estado <> 'anulado'
   and c.tipo in ('factura', 'boleta', 'nota_debito', 'nota_credito');

revoke all on public.v_ventas_netas from public, anon;
grant select on public.v_ventas_netas to authenticated, service_role;

comment on view public.v_ventas_netas is
  '214: cada comprobante vivo con su signo (la nota de crédito resta) y lo cobrado sin lo acreditado por notas. Es la venta neta del tablero.';

CREATE OR REPLACE FUNCTION public.tablero_facturacion(p_desde date, p_hasta date, p_grano text DEFAULT 'mes'::text, p_cliente uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with base as (
    select c.*
      from comprobantes c
     where c.fecha_emision between p_desde and p_hasta
       and (p_cliente is null or c.cliente_id = p_cliente)
  ),
  ventas as (
    select * from base where tipo in ('factura', 'boleta') and estado <> 'anulado'
  ),
  notas as (
    select * from base where tipo = 'nota_credito' and estado <> 'anulado'
  ),
  -- 214: el dinero, NETO: facturas y boletas, más notas de débito, menos
  -- notas de crédito. Los conteos siguen saliendo de `ventas`.
  netas as (
    select n.* from v_ventas_netas n
     where n.fecha_emision between p_desde and p_hasta
       and (p_cliente is null or n.cliente_id = p_cliente)
  )
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'documentos',    (select count(*) from ventas),
      'facturas',      (select count(*) from ventas where tipo = 'factura'),
      'boletas',       (select count(*) from ventas where tipo = 'boleta'),
      'venta',         (select coalesce(round(sum(venta), 2), 0) from netas),
      'venta_bruta',   (select coalesce(round(sum(op_gravada), 2), 0) from ventas),
      'igv',           (select coalesce(round(sum(igv), 2), 0) from netas),
      'total',         (select coalesce(round(sum(total), 2), 0) from netas),
      'notas',         (select count(*) from notas),
      'notas_monto',   (select coalesce(round(sum(op_gravada), 2), 0) from notas),
      'anuladas',      (select count(*) from base
                         where tipo in ('factura', 'boleta') and estado = 'anulado'),
      'anulado_monto', (select coalesce(round(sum(op_gravada), 2), 0) from base
                         where tipo in ('factura', 'boleta') and estado = 'anulado'),
      'clientes',      (select count(distinct cliente_id) from ventas),
      'cobrado',       (select coalesce(round(sum(cobrado), 2), 0) from netas),
      'saldo',         (select coalesce(round(sum(saldo), 2), 0) from ventas),
      -- Lo vencido es de HOY, no del fin del rango: es dinero que ya se
      -- debería tener, y eso solo se sabe contra el reloj.
      'vencido',       (select coalesce(round(sum(saldo), 2), 0) from ventas
                         where saldo > 0 and fecha_vencimiento < current_date),
      'contado',       (select coalesce(round(sum(venta), 2), 0) from netas
                         where condicion_pago = 'contado'),
      'credito',       (select coalesce(round(sum(venta), 2), 0) from netas
                         where condicion_pago = 'credito'),
      'sunat_aceptado',  (select count(*) from base
                           where estado_sunat in ('aceptado', 'baja_aceptada')),
      'sunat_pendiente', (select count(*) from base
                           where estado_sunat in ('no_enviado', 'pendiente', 'enviado', 'baja_solicitada')),
      'sunat_problema',  (select count(*) from base
                           where estado_sunat in ('observado', 'rechazado'))
    ),

    'serie', coalesce((
      select jsonb_agg(to_jsonb(s) order by s.periodo)
        from (
          select date_trunc(unidad_periodo(p_grano), b.fecha_emision)::date as periodo,
                 count(*) filter (where b.tipo in ('factura', 'boleta') and b.estado <> 'anulado')
                   as documentos,
                 coalesce(round(sum(case when b.tipo = 'nota_credito' then -b.op_gravada else b.op_gravada end) filter (
                   where b.estado <> 'anulado'), 2), 0)
                   as venta,
                 coalesce(round(sum(b.op_gravada) filter (
                   where b.tipo = 'nota_credito' and b.estado <> 'anulado'), 2), 0)
                   as notas,
                 count(*) filter (where b.tipo in ('factura', 'boleta') and b.estado = 'anulado')
                   as anuladas,
                 count(distinct b.cliente_id) filter (
                   where b.tipo in ('factura', 'boleta') and b.estado <> 'anulado')
                   as clientes
            from base b
           group by 1
        ) s
    ), '[]'::jsonb),

    -- El estado de cobro como lo vive Willy: una factura a crédito cuyo plazo
    -- pasó está VENCIDA aunque en la tabla siga «emitido».
    'por_estado', coalesce((
      select jsonb_agg(to_jsonb(e) order by e.monto desc)
        from (
          select case
                   when b.estado in ('emitido', 'parcial', 'vencido')
                    and b.saldo > 0 and b.fecha_vencimiento < current_date then 'vencido'
                   else b.estado::text
                 end as estado,
                 count(*) as documentos,
                 coalesce(round(sum(b.op_gravada), 2), 0) as monto
            from base b
           where b.tipo in ('factura', 'boleta')
           group by 1
        ) e
    ), '[]'::jsonb),

    'top_clientes', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.venta desc)
        from (
          select v.cliente_id as id,
                 cl.razon_social as cliente,
                 count(*) filter (where v.signo > 0) as documentos,
                 round(sum(v.venta), 2) as venta
            from netas v
            join clientes cl on cl.id = v.cliente_id
           group by v.cliente_id, cl.razon_social
           order by venta desc
           limit 10
        ) t
    ), '[]'::jsonb),

    -- Por código y no por producto_id: la mitad del histórico entró del Excel
    -- y no todas las líneas encontraron su producto en el catálogo.
    'top_productos', coalesce((
      select jsonb_agg(to_jsonb(p) order by p.venta desc)
        from (
          select ci.codigo,
                 max(ci.descripcion) as descripcion,
                 round(sum(v.signo * ci.cantidad), 2) as unidades,
                 round(sum(v.signo * ci.importe), 2) as venta,
                 count(distinct v.id) filter (where v.signo > 0) as documentos
            from comprobante_items ci
            join netas v on v.id = ci.comprobante_id
           group by ci.codigo
           order by venta desc
           limit 10
        ) p
    ), '[]'::jsonb),

    -- 154: por marca.
    'por_marca', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.venta desc)
        from (
          select coalesce(nullif(upper(btrim(ci.marca)), ''), upper(m.nombre), 'SIN MARCA') as marca,
                 round(sum(v.signo * ci.importe), 2) as venta,
                 count(distinct v.id) filter (where v.signo > 0) as documentos,
                 count(distinct v.cliente_id) as clientes
            from comprobante_items ci
            join netas v on v.id = ci.comprobante_id
            left join productos p on p.id = ci.producto_id
            left join marcas m on m.id = p.marca_id
           group by 1
           order by venta desc
           limit 12
        ) x
    ), '[]'::jsonb)
  );
$function$;

CREATE OR REPLACE FUNCTION public.serie_ventas(p_desde date, p_hasta date, p_grano text DEFAULT 'mes'::text)
 RETURNS TABLE(periodo date, documentos bigint, venta numeric, costo numeric, margen numeric, margen_pct numeric, unidades numeric, venta_con_costo numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  select
    date_trunc(public.unidad_periodo(p_grano), c.fecha_emision)::date as periodo,
    count(distinct c.id) filter (where c.signo > 0) as documentos,
    round(sum(c.venta), 2)                      as venta,
    round(sum(c.costo), 2)                      as costo,
    -- El margen, SOLO de lo que tiene costo. Restar la venta entera menos un
    -- costo que solo cubre parte de ella es lo que daba el 100 %.
    -- `coalesce` sobre el `filter`: sin ninguna fila que lo cumpla, un
    -- `sum(...) filter` devuelve NULL, y ese null se propaga a la resta.
    -- Devolverlo tal cual haría que el tablero enseñara un hueco donde debe
    -- decir «no se sabe» — y de paso deja mudo a cualquier centinela, porque
    -- `null <> 0` no es verdadero: no falla, se calla.
    round(
      coalesce(sum(c.venta) filter (where c.costo <> 0), 0)
      - sum(c.costo), 2)                        as margen,
    -- Sobre el COSTO (023).
    case when sum(c.costo) > 0
         then round(
                (coalesce(sum(c.venta) filter (where c.costo <> 0), 0)
                 - sum(c.costo)) / sum(c.costo) * 100, 2)
         else 0 end                             as margen_pct,
    coalesce((
      select round(sum(case when x.signo < 0 then -ci.cantidad else ci.cantidad end), 2)
        from comprobante_items ci
        join v_ventas_netas x on x.id = ci.comprobante_id
       where ci.comprobante_id = any(array_agg(c.id))
    ), 0)                                       as unidades,
    coalesce(round(sum(c.venta) filter (where c.costo <> 0), 2), 0)
                                                as venta_con_costo
  -- 214: neto de notas (v_ventas_netas ya deja fuera las anuladas).
  from v_ventas_netas c
  where c.fecha_emision between p_desde and p_hasta
  group by 1
  order by 1;
$function$;

CREATE OR REPLACE FUNCTION public.tablero_clientes(p_desde date, p_hasta date, p_prev_desde date, p_prev_hasta date, p_grano text DEFAULT 'mes'::text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with v as (
    -- 214: neto de notas; las notas no cuentan como documento ni como
    -- «compra» del cliente, pero restan su venta.
    select c.id, c.cliente_id, c.fecha_emision, c.venta as op_gravada, c.signo
      from v_ventas_netas c
  ),
  -- La historia ENTERA de cada cliente, no solo la del rango: «nuevo» es que
  -- su primera compra de siempre cae dentro, no que no comprara el mes pasado.
  hist as (
    select cliente_id,
           min(fecha_emision) filter (where signo > 0) as primera,
           max(fecha_emision) filter (where signo > 0) as ultima,
           count(*) filter (where signo > 0) as documentos_hist
      from v
     group by cliente_id
  ),
  act as (
    select cliente_id, count(*) filter (where signo > 0) as documentos, round(sum(op_gravada), 2) as venta,
           max(fecha_emision) filter (where signo > 0) as ultima_en_rango
      from v
     where fecha_emision between p_desde and p_hasta
     group by cliente_id
  ),
  prev as (
    select cliente_id, count(*) filter (where signo > 0) as documentos, round(sum(op_gravada), 2) as venta
      from v
     where fecha_emision between p_prev_desde and p_prev_hasta
     group by cliente_id
  ),
  filas as (
    select cl.id,
           cl.razon_social as cliente,
           cl.numero_documento as documento,
           coalesce(a.venta, 0) as venta,
           coalesce(a.documentos, 0) as documentos,
           coalesce(p.venta, 0) as venta_prev,
           coalesce(p.documentos, 0) as documentos_prev,
           h.primera,
           h.ultima,
           h.documentos_hist,
           (current_date - h.ultima) as dias_sin_comprar
      from hist h
      join clientes cl on cl.id = h.cliente_id
      left join act a on a.cliente_id = h.cliente_id
      left join prev p on p.cliente_id = h.cliente_id
     where a.cliente_id is not null or p.cliente_id is not null
  )
  select jsonb_build_object(
    'clientes', coalesce((
      select jsonb_agg(to_jsonb(f) order by f.venta desc, f.venta_prev desc) from filas f
    ), '[]'::jsonb),
    'catalogo', (select count(*) from clientes where activo),
    'nunca',    (select count(*) from clientes cl
                  where cl.activo and not exists (select 1 from hist h where h.cliente_id = cl.id)),
    'serie', coalesce((
      select jsonb_agg(to_jsonb(s) order by s.periodo)
        from (
          select date_trunc(unidad_periodo(p_grano), v.fecha_emision)::date as periodo,
                 count(distinct v.cliente_id) filter (where v.signo > 0) as activos,
                 count(distinct v.cliente_id) filter (
                   where v.signo > 0 and date_trunc(unidad_periodo(p_grano), h.primera)
                       = date_trunc(unidad_periodo(p_grano), v.fecha_emision)
                 ) as nuevos,
                 round(sum(v.op_gravada), 2) as venta
            from v
            join hist h on h.cliente_id = v.cliente_id
           where v.fecha_emision between p_desde and p_hasta
           group by 1
        ) s
    ), '[]'::jsonb)
  );
$function$;

CREATE OR REPLACE FUNCTION public.tablero_ventas(p_desde date, p_hasta date, p_grano text DEFAULT 'mes'::text, p_cliente uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with base as (
    select v.*
      from v_ventas_concretadas v
     where v.fecha between p_desde and p_hasta
       and (p_cliente is null or v.cliente_id = p_cliente)
  ),
  -- Lo facturado de esos pedidos (solo de los que son pedido: el histórico
  -- se facturó en el sistema viejo y su factura no cuelga de nada).
  fac as (
    -- 214: neto de notas. La nota no tiene pedido: cuelga del de su factura
    -- (v_ventas_netas lo hereda), así una factura anulada con nota y la que
    -- la reemplaza no cuentan dos veces (F002-624 y F002-627).
    select co.pedido_id, sum(co.venta) as facturado, sum(co.saldo) as saldo
      from v_ventas_netas co
     where co.pedido_id in (select pedido_id from base where pedido_id is not null)
     group by co.pedido_id
    having sum(co.venta) > 0.005 or bool_or(co.signo > 0 and co.saldo > 0)
  )
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'ventas',       (select count(*) from base),
      'pedidos',      (select count(*) from base where origen = 'pedido'),
      'repetidos',    (select count(*) from base where es_repeticion),
      'vendido',      (select coalesce(round(sum(venta), 2), 0) from base),
      -- Margen sobre el costo (023), solo con las que tienen costo.
      'venta_con_costo', (select coalesce(round(sum(venta), 2), 0) from base where costo > 0),
      'costo',        (select coalesce(round(sum(costo), 2), 0) from base where costo > 0),
      'clientes',     (select count(distinct cliente_id) from base),
      'facturado',    (select coalesce(round(sum(facturado), 2), 0) from fac),
      'por_cobrar',   (select coalesce(round(sum(saldo), 2), 0) from fac),
      -- Pedidos sin factura todavía: vendido y no declarado.
      'sin_facturar', (select count(*) from base b where b.origen = 'pedido'
                         and not exists (select 1 from fac f where f.pedido_id = b.pedido_id)),
      'monto_sin_facturar', (select coalesce(round(sum(b.venta), 2), 0) from base b where b.origen = 'pedido'
                         and not exists (select 1 from fac f where f.pedido_id = b.pedido_id))
    ),
    'serie', coalesce((
      select jsonb_agg(to_jsonb(s) order by s.periodo)
        from (
          select date_trunc(unidad_periodo(p_grano), b.fecha)::date as periodo,
                 count(*) as ventas,
                 coalesce(round(sum(b.venta), 2), 0) as vendido,
                 count(*) filter (where b.es_repeticion) as repetidos
            from base b
           group by 1
        ) s
    ), '[]'::jsonb),
    'por_cliente', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.vendido desc)
        from (
          select b.cliente_id as id, cl.razon_social as cliente,
                 count(*) as ventas,
                 count(*) filter (where b.es_repeticion) as repetidos,
                 coalesce(round(sum(b.venta), 2), 0) as vendido,
                 coalesce(round(sum(b.venta) filter (where b.costo > 0), 2), 0) as venta_con_costo,
                 coalesce(round(sum(b.costo) filter (where b.costo > 0), 2), 0) as costo
            from base b
            join clientes cl on cl.id = b.cliente_id
           group by b.cliente_id, cl.razon_social
        ) x
    ), '[]'::jsonb)
  );
$function$;

CREATE OR REPLACE FUNCTION public.tablero_producto(p_desde date, p_hasta date, p_grano text DEFAULT 'mes'::text, p_producto uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with v as (
    select * from v_ventas_lineas
     where producto_id = p_producto and fecha between p_desde and p_hasta
  ),
  f as (
    -- 214: neto de notas de crédito (una devolución resta lo devuelto).
    select co.signo * ci.cantidad as cantidad, co.signo * ci.importe as importe, co.fecha_emision as fecha
      from comprobante_items ci join v_ventas_netas co on co.id = ci.comprobante_id
     where ci.producto_id = p_producto
       and co.fecha_emision between p_desde and p_hasta
  ),
  k as (
    select ci.cantidad, co.fecha, co.proveedor_id,
           ci.costo_unitario * case when co.moneda = 'USD' or coalesce(co.tipo_cambio, 0) <= 0 then 1 else 1 / co.tipo_cambio end as costo,
           ci.importe * case when co.moneda = 'USD' or coalesce(co.tipo_cambio, 0) <= 0 then 1 else 1 / co.tipo_cambio end as importe
      from compra_items ci join compras co on co.id = ci.compra_id
     where ci.producto_id = p_producto and co.estado <> 'anulada'
       and co.fecha between p_desde and p_hasta
  )
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'vendido_unidades', (select coalesce(round(sum(cantidad), 2), 0) from v),
      'vendido',          (select coalesce(round(sum(importe), 2), 0) from v),
      'ventas',           (select count(*) from v),
      'clientes',         (select count(distinct cliente_id) from v),
      'precio_promedio',  (select round(sum(importe) / nullif(sum(cantidad), 0), 4) from v),
      -- El margen, solo con lo vendido que tiene costo analizado (023).
      'venta_con_costo',  (select coalesce(round(sum(importe), 2), 0) from v where costo > 0),
      'costo_vendido',    (select coalesce(round(sum(costo), 2), 0) from v where costo > 0),
      'facturado_unidades', (select coalesce(round(sum(cantidad), 2), 0) from f),
      'facturado',        (select coalesce(round(sum(importe), 2), 0) from f),
      'comprado_unidades', (select coalesce(round(sum(cantidad), 2), 0) from k),
      'comprado',         (select coalesce(round(sum(importe), 2), 0) from k),
      'costo_promedio',   (select round(sum(importe) / nullif(sum(cantidad), 0), 4) from k),
      'proveedores',      (select count(distinct proveedor_id) from k)
    ),
    'serie', coalesce((
      select jsonb_agg(to_jsonb(s) order by s.periodo)
        from (
          select periodo,
                 coalesce(round(sum(vu), 2), 0) as vendido_unidades,
                 coalesce(round(sum(vm), 2), 0) as vendido,
                 coalesce(round(sum(cu), 2), 0) as comprado_unidades,
                 coalesce(round(sum(cm), 2), 0) as comprado
            from (
              select date_trunc(unidad_periodo(p_grano), fecha)::date as periodo, cantidad as vu, importe as vm, 0 as cu, 0 as cm from v
              union all
              select date_trunc(unidad_periodo(p_grano), fecha)::date, 0, 0, cantidad, importe from k
            ) x
           group by periodo
        ) s
    ), '[]'::jsonb),
    'clientes', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.vendido desc)
        from (
          select v.cliente_id as id, cl.razon_social as cliente,
                 round(sum(v.cantidad), 2) as unidades, round(sum(v.importe), 2) as vendido,
                 count(*) as ventas, max(v.fecha) as ultima,
                 round(sum(v.importe) / nullif(sum(v.cantidad), 0), 4) as precio
            from v join clientes cl on cl.id = v.cliente_id
           group by v.cliente_id, cl.razon_social
           order by vendido desc
           limit 15
        ) x
    ), '[]'::jsonb),
    -- A quién se le compra: lo del periodo y, de todos los que lo venden, su
    -- último costo conocido (046), aunque en el periodo no se le comprara.
    'proveedores', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.ultimo_costo nulls last)
        from (
          select pr.id, pr.razon_social as proveedor,
                 pp.ultimo_costo_usd as ultimo_costo, pp.ultima_compra,
                 (select round(sum(k.cantidad), 2) from k where k.proveedor_id = pr.id) as unidades,
                 (select round(sum(k.importe) / nullif(sum(k.cantidad), 0), 4) from k where k.proveedor_id = pr.id) as costo_promedio,
                 (select count(*) from k where k.proveedor_id = pr.id) as compras
            from proveedor_productos pp join proveedores pr on pr.id = pp.proveedor_id
           where pp.producto_id = p_producto
           order by pp.ultimo_costo_usd nulls last
           limit 15
        ) x
    ), '[]'::jsonb)
  );
$function$;

CREATE OR REPLACE FUNCTION public.tablero_cotizaciones(p_desde date, p_hasta date, p_grano text DEFAULT 'mes'::text, p_cliente uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with base as (
    select c.*,
           case
             when c.estado = 'enviada' and c.fecha_vencimiento < current_date then 'vencida'
             when c.estado = 'atendida' then 'aprobada'
             else c.estado::text
           end as estado_real
      from cotizaciones c
     where c.fecha between p_desde and p_hasta
       and (p_cliente is null or c.cliente_id = p_cliente)
  )
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'cotizaciones',  (select count(*) from base where estado_real <> 'anulada'),
      'monto',         (select coalesce(round(sum(subtotal), 2), 0) from base where estado_real <> 'anulada'),
      'borrador',      (select count(*) from base where estado_real = 'borrador'),
      'enviada',       (select count(*) from base where estado_real = 'enviada'),
      'aprobada',      (select count(*) from base where estado_real = 'aprobada'),
      'rechazada',     (select count(*) from base where estado_real = 'rechazada'),
      'vencida',       (select count(*) from base where estado_real = 'vencida'),
      'anulada',       (select count(*) from base where estado_real = 'anulada'),
      'monto_proceso', (select coalesce(round(sum(subtotal), 2), 0) from base
                         where estado_real in ('borrador', 'enviada')),
      'monto_aprobado',(select coalesce(round(sum(subtotal), 2), 0) from base
                         where estado_real = 'aprobada'),
      'monto_perdido', (select coalesce(round(sum(subtotal), 2), 0) from base
                         where estado_real in ('rechazada', 'vencida')),
      -- Días de la fecha de la cotización a su aprobación. Null sin ninguna.
      'dias_aprobacion', (select round(avg(aprobada_en::date - fecha), 1) from base
                           where estado_real = 'aprobada' and aprobada_en is not null),
      -- 214: neto de notas (la nota hereda la cotización de su factura).
      'facturado',     (select coalesce(round(sum(co.venta), 2), 0)
                          from v_ventas_netas co
                          join base b on b.id = co.cotizacion_id),
      'clientes',      (select count(distinct cliente_id) from base where estado_real <> 'anulada')
    ),

    'por_estado', coalesce((
      select jsonb_agg(to_jsonb(e))
        from (
          select estado_real as estado, count(*) as cotizaciones,
                 coalesce(round(sum(subtotal), 2), 0) as monto
            from base
           group by 1
        ) e
    ), '[]'::jsonb),

    'serie', coalesce((
      select jsonb_agg(to_jsonb(s) order by s.periodo)
        from (
          select date_trunc(unidad_periodo(p_grano), b.fecha)::date as periodo,
                 count(*) filter (where b.estado_real <> 'anulada') as cotizaciones,
                 coalesce(round(sum(b.subtotal) filter (where b.estado_real <> 'anulada'), 2), 0) as monto,
                 count(*) filter (where b.estado_real = 'aprobada') as aprobadas,
                 coalesce(round(sum(b.subtotal) filter (where b.estado_real = 'aprobada'), 2), 0) as monto_aprobado
            from base b
           group by 1
        ) s
    ), '[]'::jsonb),

    'por_vendedor', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.monto desc)
        from (
          select coalesce(pf.nombre, 'Sin vendedor') as vendedor,
                 count(*) as cotizaciones,
                 count(*) filter (where b.estado_real = 'aprobada') as aprobadas,
                 coalesce(round(sum(b.subtotal), 2), 0) as monto
            from base b
            left join perfiles pf on pf.id = b.vendedor_id
           where b.estado_real <> 'anulada'
           group by 1
        ) x
    ), '[]'::jsonb),

    'top_clientes', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.monto desc)
        from (
          select b.cliente_id as id, cl.razon_social as cliente,
                 count(*) as cotizaciones,
                 count(*) filter (where b.estado_real = 'aprobada') as aprobadas,
                 coalesce(round(sum(b.subtotal), 2), 0) as monto
            from base b
            join clientes cl on cl.id = b.cliente_id
           where b.estado_real <> 'anulada'
           group by b.cliente_id, cl.razon_social
           order by monto desc
           limit 10
        ) t
    ), '[]'::jsonb),

    'top_productos', coalesce((
      select jsonb_agg(to_jsonb(p) order by p.veces desc, p.monto desc)
        from (
          select ci.codigo, max(ci.descripcion) as descripcion,
                 count(distinct b.id) as veces,
                 round(sum(ci.cantidad), 2) as cantidad,
                 round(sum(ci.importe), 2) as monto
            from cotizacion_items ci
            join base b on b.id = ci.cotizacion_id
           where b.estado_real <> 'anulada'
           group by ci.codigo
           order by veces desc, monto desc
           limit 10
        ) p
    ), '[]'::jsonb),

    -- Las que siguen en juego, las más urgentes primero. NO dependen del
    -- rango: una cotización de hace dos meses que vence el viernes es justo
    -- la que hay que llamar, aunque el filtro diga «este mes».
    'por_vencer', coalesce((
      select jsonb_agg(to_jsonb(u) order by u.fecha_vencimiento)
        from (
          select c.id, c.numero, cl.razon_social as cliente, c.subtotal as monto,
                 c.fecha, c.fecha_vencimiento, c.estado::text as estado,
                 (c.fecha_vencimiento - current_date) as dias
            from cotizaciones c
            join clientes cl on cl.id = c.cliente_id
           where c.estado in ('borrador', 'enviada')
             and c.fecha_vencimiento >= current_date
             and (p_cliente is null or c.cliente_id = p_cliente)
           order by c.fecha_vencimiento
           limit 10
        ) u
    ), '[]'::jsonb),

    'motivos_rechazo', coalesce((
      select jsonb_agg(to_jsonb(m) order by m.veces desc)
        from (
          select coalesce(nullif(trim(motivo_rechazo), ''), 'Sin motivo apuntado') as motivo,
                 count(*) as veces
            from base
           where estado_real = 'rechazada'
           group by 1
           order by veces desc
           limit 8
        ) m
    ), '[]'::jsonb)
  );
$function$;

-- ---------------------------------------------------------------------------
-- Centinela. Se EJECUTAN las funciones y se cuadran contra la cuenta a mano,
-- mes por mes, sobre los datos reales.
-- ---------------------------------------------------------------------------
do $$
declare
  m        record;
  v_tab    jsonb;
  v_mano   numeric;
  v_serie  numeric;
  v_cob    numeric;
  v_cob_m  numeric;
begin
  for m in
    select distinct date_trunc('month', fecha_emision)::date as ini
      from comprobantes
     where fecha_emision >= date '2026-06-01'
  loop
    select coalesce(sum(case when tipo = 'nota_credito' then -op_gravada else op_gravada end), 0)
      into v_mano
      from comprobantes
     where estado <> 'anulado'
       and tipo in ('factura', 'boleta', 'nota_debito', 'nota_credito')
       and fecha_emision between m.ini and (m.ini + interval '1 month - 1 day')::date;

    v_tab := public.tablero_facturacion(m.ini, (m.ini + interval '1 month - 1 day')::date, 'mes', null);
    if abs((v_tab #>> '{resumen,venta}')::numeric - v_mano) > 0.05 then
      raise exception '214: tablero_facturacion % da % y a mano %', m.ini, v_tab #>> '{resumen,venta}', v_mano;
    end if;

    select coalesce(sum(venta), 0) into v_serie
      from public.serie_ventas(m.ini, (m.ini + interval '1 month - 1 day')::date, 'mes');
    if abs(v_serie - v_mano) > 0.05 then
      raise exception '214: serie_ventas % da % y a mano %', m.ini, v_serie, v_mano;
    end if;
  end loop;

  -- La F002-624 la anuló una nota: lo cobrado de diciembre no puede incluir
  -- lo que acreditó la FC02-00000005.
  v_tab := public.tablero_facturacion(date '2026-12-01', date '2026-12-31', 'mes', null);
  v_cob := (v_tab #>> '{resumen,cobrado}')::numeric;
  select coalesce(sum(p.monto), 0) into v_cob_m
    from pagos p join comprobantes c on c.id = p.comprobante_id
   where c.estado <> 'anulado' and c.tipo in ('factura', 'boleta')
     and c.fecha_emision between date '2026-12-01' and date '2026-12-31';
  if abs(v_cob - v_cob_m) > 0.05 then
    raise exception '214: cobrado de diciembre % y pagos reales %', v_cob, v_cob_m;
  end if;

  raise notice '214: el tablero da la venta neta de notas, mes por mes.';
end $$;
