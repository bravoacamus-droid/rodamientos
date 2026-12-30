-- ###########################################################################
-- 215 · LOS INFORMES RESTAN LAS NOTAS DE CRÉDITO, COMO EL TABLERO (214)
-- ###########################################################################
--
-- La auditoría de cifras del 30/12, después de la 214: fuera del tablero, la
-- F002-624 —anulada por la FC02-00000005— seguía sumando junto a la F002-627
-- que la reemplaza. Diciembre daba 17,842.72 en Informes cuando lo vendido es
-- 14,503.36, Línea Pet salía con 6,678.72 en vez de 3,339.36, y el producto
-- 33113 con 72 unidades vendidas a Línea Pet cuando fueron 36.
--
-- Y donde se cotiza: `historial_precio_producto` enseñaba la FC02-00000005,
-- la F002-627 y la F002-624 como tres «ventas anteriores», y
-- `frecuencia_de_venta` contaba 4 veces lo que se vendió 2.
--
-- Todo sale ahora de `v_ventas_netas` (214), con el signo de cada documento:
--   · v_ventas_mensuales, v_top_productos      (Informes)
--   · top_clientes_rango, top_productos_rango   (Informes, por rango)
--   · clientes_de_producto                      (ficha del producto)
-- Y las dos que miran «cuántas veces y a cuánto se vendió» cuentan solo
-- facturas y boletas vivas, sin las anuladas con nota:
--   · historial_precio_producto, frecuencia_de_venta
--
-- `v_ventas_netas` gana `serie` al final, para que «¿Cómo voy?» y el resumen
-- por zona y rubro (que leen en TypeScript) dejen fuera las series de prueba.
--
-- Las funciones, a partir de su definición VIVA del 30/12, con solo los
-- cambios marcados «215». Centinela al final: mes por mes contra la suma a
-- mano.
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
       -- 215: para dejar fuera las series de prueba (093), como Informes.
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

create or replace view public.v_ventas_mensuales
with (security_invoker = true) as
select (date_trunc('month', fecha_emision::timestamptz))::date as mes,
       count(*) filter (where signo > 0) as documentos,
       sum(venta) as venta_neta,
       sum(igv) as igv,
       sum(total) as total,
       sum(costo) as costo,
       (coalesce(sum(venta) filter (where costo <> 0), 0) - sum(costo)) as margen,
       case when sum(costo) > 0
            then round((coalesce(sum(venta) filter (where costo <> 0), 0) - sum(costo)) / sum(costo) * 100, 2)
            else 0 end as margen_pct,
       coalesce(round(sum(venta) filter (where costo <> 0), 2), 0) as venta_con_costo
  from public.v_ventas_netas
 group by 1;

create or replace view public.v_top_productos
with (security_invoker = true) as
select ci.producto_id,
       p.codigo,
       p.descripcion,
       m.nombre as marca,
       f.nombre as subfamilia,
       sum(c.signo * ci.cantidad) as unidades,
       round(sum(c.signo * ci.importe), 2) as venta,
       round(sum(c.signo * ci.cantidad * ci.costo_unitario), 2) as costo,
       round(coalesce(sum(c.signo * ci.importe) filter (where ci.costo_unitario > 0), 0)
             - sum(c.signo * ci.cantidad * ci.costo_unitario), 2) as margen,
       count(distinct c.cliente_id) filter (where c.signo > 0) as clientes,
       max(c.fecha_emision) filter (where c.signo > 0) as ultima_venta,
       case when sum(c.signo * ci.cantidad * ci.costo_unitario) > 0
            then round((coalesce(sum(c.signo * ci.importe) filter (where ci.costo_unitario > 0), 0)
                        - sum(c.signo * ci.cantidad * ci.costo_unitario))
                       / sum(c.signo * ci.cantidad * ci.costo_unitario) * 100, 2)
            else 0 end as margen_pct,
       coalesce(round(sum(c.signo * ci.importe) filter (where ci.costo_unitario > 0), 2), 0) as venta_con_costo
  from public.comprobante_items ci
  join public.v_ventas_netas c on c.id = ci.comprobante_id
  join public.productos p on p.id = ci.producto_id
  join public.marcas m on m.id = p.marca_id
  join public.subfamilias f on f.id = p.subfamilia_id
 group by ci.producto_id, p.codigo, p.descripcion, m.nombre, f.nombre;

CREATE OR REPLACE FUNCTION public.top_clientes_rango(p_desde date, p_hasta date, p_limit integer DEFAULT 20)
 RETURNS TABLE(cliente_id uuid, cliente text, documento text, documentos bigint, venta numeric, costo numeric, margen numeric, margen_pct numeric, primera_compra date, ultima_compra date, dias_entre_compras numeric, dias_sin_comprar integer)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with ventas as (
    -- 215: neto de notas (v_ventas_netas, 214).
    select c.cliente_id, c.id, c.fecha_emision, c.venta as op_gravada, c.costo as costo_total, c.signo
    from v_ventas_netas c
    where c.fecha_emision between p_desde and p_hasta
  ),
  agrupado as (
    select v.cliente_id,
           count(*) filter (where v.signo > 0) as documentos,
           round(sum(v.op_gravada), 2)  as venta,
           round(sum(v.costo_total), 2) as costo,
           min(v.fecha_emision) filter (where v.signo > 0) as primera,
           max(v.fecha_emision) filter (where v.signo > 0) as ultima
    from ventas v group by v.cliente_id
  )
  select
    a.cliente_id,
    cl.razon_social,
    cl.numero_documento,
    a.documentos,
    a.venta,
    a.costo,
    round(a.venta - a.costo, 2) as margen,
    case when a.costo > 0
         then round((a.venta - a.costo) / a.costo * 100, 2)
         else 0 end             as margen_pct,
    a.primera,
    a.ultima,
    -- Â«En quÃ© tiempo le compranÂ» (28:47). Con UN solo documento no hay
    -- intervalo que medir y se devuelve null, no cero: cero dirÃ­a Â«compra
    -- todos los dÃ­asÂ», que es lo contrario de la verdad.
    case when a.documentos > 1
         then round((a.ultima - a.primera)::numeric / (a.documentos - 1), 1)
         else null end          as dias_entre_compras,
    -- Contra HOY, no contra el fin del rango.
    --
    -- Con `p_hasta` a secas, mirar Â«todo 2026Â» un 26 de agosto decÃ­a que el
    -- cliente llevaba 127 dÃ­as sin comprar: los dÃ­as que van de su Ãºltima
    -- compra al 31 de diciembre, que todavÃ­a no han pasado. Un nÃºmero que
    -- cuenta el futuro es peor que no tenerlo, porque nadie lo mira dos veces.
    --
    -- Se toma el menor de los dos: si el rango termina en el pasado â€”un
    -- informe de 2025â€” la referencia es el fin del rango, que es hasta donde
    -- se estÃ¡ mirando.
    (least(p_hasta, current_date) - a.ultima)::int as dias_sin_comprar
  from agrupado a
  join clientes cl on cl.id = a.cliente_id
  order by a.venta desc
  limit greatest(p_limit, 1);
$function$;

CREATE OR REPLACE FUNCTION public.top_productos_rango(p_desde date, p_hasta date, p_limit integer DEFAULT 20)
 RETURNS TABLE(producto_id uuid, codigo text, descripcion text, marca text, unidades numeric, venta numeric, costo numeric, margen numeric, margen_pct numeric, clientes bigint, documentos bigint, cliente_principal text, cliente_principal_id uuid, cliente_principal_pct numeric, ultima_venta date)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with lineas as (
    -- 215: la nota de crédito resta lo que devuelve o anula.
    select ci.producto_id, c.cliente_id,
           case when c.signo > 0 then c.id end as comprobante_id,
           c.signo * ci.cantidad as cantidad, c.signo * ci.importe as importe,
           round(c.signo * ci.cantidad * coalesce(ci.costo_unitario, 0), 2) as costo,
           case when c.signo > 0 then c.fecha_emision end as fecha_emision
    from comprobante_items ci
    join v_ventas_netas c on c.id = ci.comprobante_id
    where c.fecha_emision between p_desde and p_hasta
      and ci.producto_id is not null
  ),
  por_producto as (
    select l.producto_id,
           sum(l.cantidad)                as unidades,
           round(sum(l.importe), 2)       as venta,
           round(sum(l.costo), 2)         as costo,
           count(distinct l.cliente_id)   as clientes,
           count(distinct l.comprobante_id) as documentos,
           max(l.fecha_emision)           as ultima_venta
    from lineas l group by l.producto_id
  ),
  -- El cliente que mÃ¡s se llevÃ³ de cada cÃ³digo, con su peso sobre el total.
  -- Es la respuesta a Â«Â¿para quiÃ©n compro esta mercaderÃ­a?Â» (9:01): si uno
  -- solo se lleva el 90 %, reponer es una conversaciÃ³n con Ã©l, no una apuesta.
  principal as (
    select distinct on (l.producto_id)
           l.producto_id, l.cliente_id, sum(l.importe) as venta_cliente
    from lineas l
    group by l.producto_id, l.cliente_id
    order by l.producto_id, sum(l.importe) desc
  )
  select
    p.producto_id,
    pr.codigo,
    pr.descripcion,
    m.nombre                       as marca,
    p.unidades,
    p.venta,
    p.costo,
    round(p.venta - p.costo, 2)    as margen,
    case when p.costo > 0
         then round((p.venta - p.costo) / p.costo * 100, 2)
         else 0 end                as margen_pct,
    p.clientes,
    p.documentos,
    cl.razon_social                as cliente_principal,
    cl.id                          as cliente_principal_id,
    case when p.venta > 0
         then round(pp.venta_cliente / p.venta * 100, 1)
         else 0 end                as cliente_principal_pct,
    p.ultima_venta
  from por_producto p
  join productos pr on pr.id = p.producto_id
  join marcas m     on m.id = pr.marca_id
  left join principal pp on pp.producto_id = p.producto_id
  left join clientes cl  on cl.id = pp.cliente_id
  order by p.venta desc
  limit greatest(p_limit, 1);
$function$;

CREATE OR REPLACE FUNCTION public.clientes_de_producto(p_producto uuid, p_desde date, p_hasta date)
 RETURNS TABLE(cliente_id uuid, cliente text, unidades numeric, venta numeric, documentos bigint, ultimo_precio numeric, ultima_compra date)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$
  with lineas as (
    -- 215: neto de notas; la nota no es una compra ni pone el último precio.
    select c.cliente_id,
           case when c.signo > 0 then c.id end as comprobante_id,
           case when c.signo > 0 then c.fecha_emision end as fecha_emision,
           c.signo * ci.cantidad as cantidad, c.signo * ci.importe as importe,
           case when c.signo > 0 then ci.valor_unitario end as valor_unitario
    from comprobante_items ci
    join v_ventas_netas c on c.id = ci.comprobante_id
    where ci.producto_id = p_producto
      and c.fecha_emision between p_desde and p_hasta
  )
  select
    l.cliente_id,
    cl.razon_social,
    sum(l.cantidad)                  as unidades,
    round(sum(l.importe), 2)         as venta,
    count(distinct l.comprobante_id) as documentos,
    -- El precio de la ÃšLTIMA vez, que es el que hay que sostener si vuelve a
    -- llamar. El promedio no sirve para eso: nadie negocia contra un promedio.
    (array_agg(l.valor_unitario order by l.fecha_emision desc) filter (where l.valor_unitario is not null))[1] as ultimo_precio,
    max(l.fecha_emision)             as ultima_compra
  from lineas l
  join clientes cl on cl.id = l.cliente_id
  group by l.cliente_id, cl.razon_social
  order by sum(l.importe) desc;
$function$;

CREATE OR REPLACE FUNCTION public.historial_precio_producto(p_producto uuid, p_cliente uuid DEFAULT NULL::uuid, p_limit integer DEFAULT 8)
 RETURNS TABLE(fecha date, documento text, cliente text, cantidad numeric, valor_unitario numeric, mismo_cliente boolean)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'extensions'
AS $function$

  select c.fecha_emision,

         c.numero,

         cl.razon_social,

         ci.cantidad,

         ci.valor_unitario,

         (p_cliente is not null and c.cliente_id = p_cliente) as mismo_cliente

  from comprobante_items ci

  join comprobantes c on c.id = ci.comprobante_id

  join clientes cl    on cl.id = c.cliente_id

  where ci.producto_id = p_producto

    and c.estado <> 'anulado'
    -- 215: una venta es una factura o boleta viva; la nota y la factura que
    -- anuló no son «ventas anteriores» (salía la F002-624 con su FC02-5).
    and c.tipo in ('factura', 'boleta')
    and not public.anulada_con_nota(c)

  -- Lo de este cliente primero: es lo que de verdad condiciona la negociaciÃ³n.

  order by (p_cliente is not null and c.cliente_id = p_cliente) desc,

           c.fecha_emision desc

  limit greatest(p_limit, 1);

$function$;

CREATE OR REPLACE FUNCTION public.frecuencia_de_venta(p_productos uuid[])
 RETURNS TABLE(producto_id uuid, veces bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  select i.producto_id, count(distinct c.id)
    from comprobante_items i
    join comprobantes c on c.id = i.comprobante_id
   where i.producto_id = any (p_productos)
     and c.fecha_emision >= current_date - 365
     and c.estado::text not in ('anulado', 'rechazado')
     -- 215: solo ventas vivas (contaba 4 veces lo que se vendió 2).
     and c.tipo in ('factura', 'boleta')
     and not public.anulada_con_nota(c)
   group by i.producto_id
$function$;


-- ---------------------------------------------------------------------------
-- Centinela: se EJECUTA todo y se cuadra contra la suma a mano.
-- ---------------------------------------------------------------------------
do $$
declare
  m       record;
  v_mano  numeric;
  v_vista numeric;
  v_top   numeric;
  v_hist  int;
  v_frec  bigint;
  v_prod  uuid;
begin
  for m in
    select distinct date_trunc('month', fecha_emision)::date as ini
      from comprobantes where fecha_emision >= date '2026-06-01'
  loop
    select coalesce(sum(case when tipo = 'nota_credito' then -op_gravada else op_gravada end), 0)
      into v_mano
      from comprobantes
     where estado <> 'anulado'
       and tipo in ('factura', 'boleta', 'nota_debito', 'nota_credito')
       and fecha_emision between m.ini and (m.ini + interval '1 month - 1 day')::date;

    select coalesce(venta_neta, 0) into v_vista from v_ventas_mensuales where mes = m.ini;
    if abs(coalesce(v_vista, 0) - v_mano) > 0.05 then
      raise exception '215: v_ventas_mensuales % da % y a mano %', m.ini, v_vista, v_mano;
    end if;

    select coalesce(sum(venta), 0) into v_top
      from top_clientes_rango(m.ini, (m.ini + interval '1 month - 1 day')::date, 100000);
    if abs(v_top - v_mano) > 0.05 then
      raise exception '215: top_clientes_rango % da % y a mano %', m.ini, v_top, v_mano;
    end if;
  end loop;

  -- El producto de la F002-624: dos ventas vivas como mucho, ninguna nota.
  select ci.producto_id into v_prod
    from comprobante_items ci join comprobantes c on c.id = ci.comprobante_id
   where c.numero = 'F002-00000624' and ci.producto_id is not null
   limit 1;
  if v_prod is not null then
    select count(*) into v_hist
      from historial_precio_producto(v_prod, null, 50) h
     where h.documento in ('F002-00000624', 'FC02-00000005');
    if v_hist > 0 then
      raise exception '215: historial_precio_producto sigue enseñando la anulada o su nota';
    end if;
    select veces into v_frec from frecuencia_de_venta(array[v_prod]);
    if exists (select 1 from comprobante_items ci join comprobantes c on c.id = ci.comprobante_id
                where ci.producto_id = v_prod and c.numero = 'F002-00000627')
       and v_frec is null then
      raise exception '215: frecuencia_de_venta no cuenta la F002-627';
    end if;
  end if;

  raise notice '215: los informes dan la venta neta de notas.';
end $$;
