-- ###########################################################################
-- 216 · LA FACTURA CON LA BAJA RECHAZADA POR PLAZO SE ANULA CON NOTA
-- ###########################################################################
--
-- La auditoría del 30/12 encontró la F002-00000611 (REACTIVOS NACIONALES,
-- USD 137.32, del 10/12). Se anuló en el ERP el 12/12, pero la baja no se
-- mandó hasta el 18/12, y SUNAT da 7 días: rechazó RA-20261218-1 y -2 con
-- «2957 · excede el plazo». Para SUNAT la factura está VIVA, y la F002-618
-- del 14/12 la reemplaza: dos facturas vivas por lo mismo.
--
-- Pasado el plazo de la baja, la única salida es una nota de crédito 01
-- (anulación de la operación). Y el ERP no la dejaba hacer: la 145 exige que
-- la nota corrija un documento vigente, y la 611 está «anulada».
--
-- Luis, 30/12: *«si haz lo de la nota»*.
--
-- Qué cambia:
--   · `baja_rechazada_por_plazo(c)`: anulada en el ERP, con la baja todavía
--     «solicitada» y una comunicación de baja suya rechazada con 2957.
--   · `emitir_comprobante` admite la nota de crédito 01/02 sobre una así.
--   · `tg_nota_de_anulacion`: al nacer esa nota, la factura vuelve a
--     «aceptado» ante SUNAT (es lo que es: viva y corregida con nota), y deja
--     de salir como baja pendiente. Si la nota se anula, vuelve a «baja
--     solicitada». No toca la cotización ni el stock: eso ya lo deshizo la
--     anulación del 12/12, y la F002-618 lo volvió a facturar.
--   · `v_ventas_netas` y `tablero_facturacion`: esa nota no resta, porque la
--     factura nunca sumó.
--
-- Centinela: emite de verdad la nota sobre la F002-611 dentro de un bloque
-- que sale por excepción (lo deshace todo y devuelve el correlativo), y
-- comprueba lo de arriba.
-- ###########################################################################

create or replace function public.baja_rechazada_por_plazo(c public.comprobantes)
returns boolean
language sql
stable
set search_path = ''
as $$
  select c.tipo in ('factura', 'boleta')
     and c.estado = 'anulado'
     and c.estado_sunat = 'baja_solicitada'
     and exists (
       select 1 from public.sunat_bajas b
        where c.id = any (b.comprobantes)
          and b.estado = 'rechazada'
          and b.codigo = '2957')
     and not exists (
       select 1 from public.sunat_bajas b
        where c.id = any (b.comprobantes)
          and b.estado = 'aceptada');
$$;

revoke all on function public.baja_rechazada_por_plazo(public.comprobantes) from public, anon;
grant execute on function public.baja_rechazada_por_plazo(public.comprobantes) to authenticated, service_role;

comment on function public.baja_rechazada_por_plazo(public.comprobantes) is
  '216: anulada en el ERP y viva en SUNAT, porque su baja se rechazó por plazo (2957). Se corrige con nota de crédito 01/02.';

CREATE OR REPLACE FUNCTION public.emitir_comprobante(p_datos jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_tipo    tipo_documento := coalesce(nullif(p_datos ->> 'tipo','')::tipo_documento, 'factura');
  v_serie   text;
  v_corr    integer;
  v_id      uuid;
  v_items   jsonb := coalesce(p_datos -> 'items', '[]'::jsonb);
  v_cuotas  jsonb := coalesce(p_datos -> 'cuotas', '[]'::jsonb);
  v_igv_pct numeric(5,2);
  v_gravada numeric(14,2);
  v_igv     numeric(14,2);
  v_total   numeric(14,2);
  v_desc_glob numeric(14,2) := coalesce(nullif(p_datos ->> 'descuento_global','')::numeric, 0);
  v_condicion condicion_pago := coalesce(nullif(p_datos ->> 'condicion_pago','')::condicion_pago, 'credito');
  v_dias    smallint := coalesce(nullif(p_datos ->> 'dias_credito','')::smallint, 0);
  v_detr    jsonb := coalesce(p_datos -> 'detraccion', '{}'::jsonb);
  v_ret     jsonb := coalesce(p_datos -> 'retencion', '{}'::jsonb);
  v_detr_ap boolean := (v_detr ->> 'aplica')::boolean;    -- null = decidir por umbral
  v_ret_ap  boolean := coalesce((v_ret  ->> 'aplica')::boolean, false);
  v_detr_pct numeric(5,2);
  v_ret_pct  numeric(5,2);
  v_detr_min numeric(14,2);
  v_movs    jsonb;
  -- La moneda del DOCUMENTO (116). Los importes de siempre siguen en dólares
  -- —los suman los reportes—; en soles van además los pen_*.
  v_moneda  char(3) := 'USD';
  v_tc      numeric(8,3);
  v_pg      numeric(14,2);
  v_pdesc   numeric(14,2);
  v_pigv    numeric(14,2);
  v_pt      numeric(14,2);
  v_pret    numeric(14,2);
begin
  -- Control de rol.
  --
  -- Es `security definer`, así que se ejecuta con los privilegios del dueño
  -- y SE SALTA las políticas de RLS. Sin esta comprobación, cualquier
  -- usuario con sesión podía llamarla por PostgREST y emitir un comprobante
  -- sin pasar por la aplicación.
  --
  -- Va lo PRIMERO: validar a media función deja un correlativo quemado o
  -- stock movido.
  if not public.puede_escribir('comprobantes') then
    raise exception 'Tu rol no puede emitir un comprobante'
      using errcode = 'insufficient_privilege';
  end if;

  -- La guía va antes que la factura (Willy). Se exige DECLARADA aquí:
  -- el vínculo lo escribe `vincular_guias_comprobante` justo después (084).
  -- Solo la factura y la boleta: una NOTA no lleva guía, y exigírsela a
  -- todas (089) dejó las notas sin poder emitirse (116).
  if v_tipo in ('factura','boleta')
     and coalesce(jsonb_array_length(p_datos -> 'guias'), 0) = 0 then
    raise exception 'No se puede facturar sin una guia de remision: la mercaderia sale primero'
      using errcode = 'check_violation';
  end if;

  -- 146: la guía se bloquea antes de preguntar si está facturada. Sin
  -- esto, dos facturas a la vez con la misma guía pasaban las dos.
  if v_tipo in ('factura','boleta') then
    perform 1 from guias_remision
     where id in (select g.id::uuid from jsonb_array_elements_text(p_datos -> 'guias') g(id))
     order by id
     for update;
  end if;

  -- 138: y que la declarada EXISTA, esté EMITIDA y sea del mismo cliente.
  -- Bastaba con mandar cualquier id para pasar la regla de la guía.
  if v_tipo in ('factura','boleta') and exists (
    select 1 from jsonb_array_elements_text(p_datos -> 'guias') g(id)
     where not exists (
       select 1 from guias_remision gr
        where gr.id = g.id::uuid
          and gr.estado = 'emitida'
          and gr.cliente_id = (p_datos ->> 'cliente_id')::uuid
          and not public.guia_esta_facturada(gr.id))
  ) then
    raise exception 'La guia declarada no existe, no esta emitida, es de otro cliente o ya esta facturada'
      using errcode = 'check_violation';
  end if;

  -- 145: la nota corrige un documento VIVO del MISMO cliente.
  -- 216: o uno anulado en el ERP cuya baja SUNAT rechazó por plazo (2957):
  -- para SUNAT sigue vivo, y solo se anula con nota de crédito 01/02.
  if v_tipo in ('nota_credito','nota_debito') and not exists (
    select 1 from comprobantes r
     where r.id = nullif(p_datos ->> 'referencia_id','')::uuid
       and r.tipo in ('factura','boleta')
       and (r.estado <> 'anulado'
            or (v_tipo = 'nota_credito'
                and coalesce(p_datos ->> 'motivo_nota_codigo', '') in ('01', '02')
                and public.baja_rechazada_por_plazo(r)))
       and r.cliente_id = (p_datos ->> 'cliente_id')::uuid) then
    raise exception 'La nota no apunta a una factura o boleta vigente de este cliente'
      using errcode = 'check_violation';
  end if;

  -- 145: SUNAT no recibe documentos con fecha futura, y uno de hace más de
  -- una semana es un error de tecleo, no una venta.
  if nullif(p_datos ->> 'fecha_emision','')::date > current_date + 1
     or nullif(p_datos ->> 'fecha_emision','')::date < current_date - 7 then
    raise exception 'La fecha de emision tiene que ser de la ultima semana'
      using errcode = 'check_violation';
  end if;

  -- 146: un crédito que vence antes de emitirse ya nace vencido.
  if nullif(p_datos ->> 'fecha_vencimiento','')::date
     < coalesce(nullif(p_datos ->> 'fecha_emision','')::date, current_date) then
    raise exception 'La fecha de vencimiento no puede ser anterior a la de emision'
      using errcode = 'check_violation';
  end if;

  if jsonb_array_length(v_items) = 0 then
    raise exception 'El comprobante no tiene ítems' using errcode = 'invalid_parameter_value';
  end if;

  select coalesce(igv_porcentaje, 18.00),
         coalesce(nullif((v_detr ->> 'porcentaje')::numeric, 0), detraccion_porcentaje),
         coalesce(nullif((v_ret  ->> 'porcentaje')::numeric, 0), retencion_porcentaje),
         detraccion_monto_minimo
    into v_igv_pct, v_detr_pct, v_ret_pct, v_detr_min
    from empresa where id = 1;

  v_serie := coalesce(nullif(p_datos ->> 'serie',''),
                      (select serie from series_documento where tipo = v_tipo and predeterminada and activo limit 1));
  v_corr := public.siguiente_correlativo(v_tipo, v_serie);

  -- Totales: se calculan aquí, del lado del servidor. El importe por línea es
  -- una columna generada, así que la suma no puede discrepar del detalle.
  select coalesce(sum(round(
           (i.value ->> 'cantidad')::numeric *
           (i.value ->> 'valor_unitario')::numeric *
           (1 - coalesce(nullif(i.value ->> 'descuento_pct','')::numeric, 0)/100.0), 2)), 0)
    into v_gravada
    from jsonb_array_elements(v_items) i;

  -- 146: un descuento que deja la factura en cero no es un descuento.
  if v_desc_glob < 0 or (v_desc_glob > 0 and v_desc_glob >= v_gravada) then
    raise exception 'El descuento global no puede ser negativo ni llegar al total'
      using errcode = 'check_violation';
  end if;
  v_gravada := greatest(v_gravada - v_desc_glob, 0);
  v_igv     := round(v_gravada * v_igv_pct / 100.0, 2);
  v_total   := v_gravada + v_igv;

  if v_tipo = 'nota_credito' and v_total > (
       select r.total - coalesce((select sum(n.total) from comprobantes n
                                   where n.referencia_id = r.id and n.tipo = 'nota_credito'
                                     and n.estado <> 'anulado'), 0)
         from comprobantes r where r.id = (p_datos ->> 'referencia_id')::uuid) + 0.05 then
    raise exception 'La nota de credito pasa de lo que queda por acreditar de su documento'
      using errcode = 'check_violation';
  end if;

  -- La moneda NO la dice quien llama: la nota hereda la de su comprobante y
  -- la factura, la de su cotización, con el tipo de cambio que se congeló al
  -- aprobarla (116). Así no puede salir en soles algo que se cotizó en
  -- dólares, ni con otro cambio.
  if nullif(p_datos ->> 'referencia_id','') is not null then
    select moneda, tipo_cambio into v_moneda, v_tc
      from comprobantes where id = (p_datos ->> 'referencia_id')::uuid;
  elsif nullif(p_datos ->> 'cotizacion_id','') is not null then
    select moneda, tipo_cambio into v_moneda, v_tc
      from cotizaciones where id = (p_datos ->> 'cotizacion_id')::uuid;
  end if;
  v_moneda := coalesce(v_moneda, 'USD');
  -- 149: el cambio del día queda guardado para todo lo demás (compras).
  if v_moneda = 'USD' and (p_datos ->> 'tipo_cambio_sunat')::numeric between 2 and 8 then
    insert into tipos_cambio_sunat (fecha, venta)
    values (coalesce(nullif(p_datos ->> 'fecha_emision','')::date, current_date),
            round((p_datos ->> 'tipo_cambio_sunat')::numeric, 3))
    on conflict (fecha) do nothing;
  end if;
  -- 148: un cambio de SUNAT que no lo es se rechaza, no se guarda.
  if v_moneda = 'USD' and nullif(p_datos ->> 'tipo_cambio_sunat','') is not null
     and (p_datos ->> 'tipo_cambio_sunat')::numeric not between 2 and 8 then
    raise exception 'El tipo de cambio de SUNAT no es valido: %', p_datos ->> 'tipo_cambio_sunat'
      using errcode = 'check_violation';
  end if;
  if v_moneda = 'PEN' then
    if coalesce(v_tc, 0) <= 0 then
      raise exception 'La venta es en soles y no tiene tipo de cambio: vuelve a aprobar la cotizacion'
        using errcode = 'check_violation';
    end if;
    -- El mismo redondeo que el papel de la cotización en soles (`enSoles`):
    -- el valor unitario a céntimos y se vuelve a sumar.
    select coalesce(sum(round(
             (i.value ->> 'cantidad')::numeric *
             round((i.value ->> 'valor_unitario')::numeric * v_tc, 2) *
             (1 - coalesce(nullif(i.value ->> 'descuento_pct','')::numeric, 0)/100.0), 2)), 0)
      into v_pg
      from jsonb_array_elements(v_items) i;
    v_pdesc := round(v_desc_glob * v_tc, 2);
    v_pg    := greatest(v_pg - v_pdesc, 0);
    v_pigv  := round(v_pg * v_igv_pct / 100.0, 2);
    v_pt    := v_pg + v_pigv;
  end if;

  -- Detracción: si el llamador NO se pronuncia, decide el umbral SPOT
  -- configurado en `empresa` (hoy S/ 700 equivalentes). Si se pronuncia,
  -- manda él —hay clientes que exigen detraer por debajo del umbral—.
  -- La boleta nunca detrae ni retiene (lo bloquea comp_boleta_sin_spot).
  if v_detr_ap is null then
    v_detr_ap := (v_tipo = 'factura' and v_total >= coalesce(v_detr_min, 700))
                 and (v_detr ->> 'codigo') is not null;
  end if;
  if v_tipo = 'boleta' then
    v_detr_ap := false;
    v_ret_ap  := false;
  end if;

  insert into comprobantes (
    tipo, serie, correlativo, cliente_id, cotizacion_id, guia_id, orden_compra_cliente,
    referencia_id, motivo_nota_codigo,
    fecha_emision, condicion_pago, dias_credito, fecha_vencimiento,
    op_gravada, descuento_global, igv, total, total_letras,
    detraccion_aplica, detraccion_codigo, detraccion_porcentaje, detraccion_monto, detraccion_cuenta,
    retencion_aplica, retencion_porcentaje, retencion_monto,
    vendedor_id, observaciones, estado, estado_sunat, mostrar_cuenta,
    moneda, tipo_cambio, pen_gravada, pen_descuento, pen_igv, pen_total, pen_retencion
  ) values (
    v_tipo, v_serie, v_corr,
    (p_datos ->> 'cliente_id')::uuid,
    nullif(p_datos ->> 'cotizacion_id','')::uuid,
    nullif(p_datos ->> 'guia_id','')::uuid,
    nullif(p_datos ->> 'orden_compra_cliente',''),
    nullif(p_datos ->> 'referencia_id','')::uuid,
    nullif(p_datos ->> 'motivo_nota_codigo',''),
    coalesce(nullif(p_datos ->> 'fecha_emision','')::date, current_date),
    v_condicion, case when v_condicion = 'contado' then 0 else v_dias end,
    case when v_condicion = 'credito'
         then coalesce(nullif(p_datos ->> 'fecha_vencimiento','')::date,
                       coalesce(nullif(p_datos ->> 'fecha_emision','')::date, current_date) + v_dias)
         else nullif(p_datos ->> 'fecha_vencimiento','')::date end,
    v_gravada, v_desc_glob, v_igv, v_total,
    public.numero_a_letras(case when v_moneda = 'PEN' then v_pt else v_total end, v_moneda::text),
    v_detr_ap, nullif(v_detr ->> 'codigo',''), case when v_detr_ap then v_detr_pct else 0 end,
      case when v_detr_ap then round(v_total * v_detr_pct / 100.0, 2) else 0 end,
      case when v_detr_ap then (select cuenta_detraccion from empresa where id=1) else null end,
    v_ret_ap, case when v_ret_ap then v_ret_pct else 0 end,
      case when v_ret_ap then round(v_total * v_ret_pct / 100.0, 2) else 0 end,
    coalesce(nullif(p_datos ->> 'vendedor_id','')::uuid, auth.uid()),
    nullif(p_datos ->> 'observaciones',''),
'emitido', 'pendiente',
    -- Ausente = true. Las cuentas salen desde la 029; quitarlas por omisión
    -- cambiaría en silencio lo que imprime una pantalla que no mande el
    -- campo. Esto añade poder decir «esta no», no un comportamiento nuevo.
    coalesce((p_datos ->> 'mostrar_cuenta')::boolean, true),
    v_moneda,
    -- 148: en soles, el de la cotización; una nota, el de su comprobante;
    -- en dólares, el venta de SUNAT del día de emisión.
    case when v_moneda = 'PEN' then v_tc
         when nullif(p_datos ->> 'referencia_id','') is not null then v_tc
         else round(nullif(p_datos ->> 'tipo_cambio_sunat','')::numeric, 3) end,
    case when v_moneda = 'PEN' then v_pg end,
    case when v_moneda = 'PEN' then v_pdesc end,
    case when v_moneda = 'PEN' then v_pigv end,
    case when v_moneda = 'PEN' then v_pt end,
    case when v_moneda = 'PEN' then
      case when v_ret_ap and v_tipo <> 'boleta' then round(v_pt * v_ret_pct / 100.0, 2) else 0 end end
  ) returning id into v_id;

  insert into comprobante_items (
    comprobante_id, producto_id, orden, codigo, marca, descripcion,
    cantidad, unidad_codigo, valor_unitario, descuento_pct, igv_item, tipo_afectacion, costo_unitario
  )
  select v_id,
         nullif(i.value ->> 'producto_id','')::uuid,
         i.ord::smallint,
         coalesce(nullif(i.value ->> 'codigo',''), p.codigo),
         coalesce(nullif(i.value ->> 'marca',''), m.nombre),
         coalesce(nullif(i.value ->> 'descripcion',''), p.descripcion),
         (i.value ->> 'cantidad')::numeric,
         coalesce(nullif(i.value ->> 'unidad_codigo',''), p.unidad_codigo, 'NIU'),
         (i.value ->> 'valor_unitario')::numeric,
         coalesce(nullif(i.value ->> 'descuento_pct','')::numeric, 0),
         round((i.value ->> 'cantidad')::numeric * (i.value ->> 'valor_unitario')::numeric
               * (1 - coalesce(nullif(i.value ->> 'descuento_pct','')::numeric,0)/100.0)
               * v_igv_pct / 100.0, 2),
         coalesce(nullif(i.value ->> 'tipo_afectacion',''), '10'),
         coalesce(nullif(i.value ->> 'costo_unitario','')::numeric, p.costo_promedio, 0)
  from jsonb_array_elements(v_items) with ordinality as i(value, ord)
  left join productos p on p.id = nullif(i.value ->> 'producto_id','')::uuid
  left join marcas m    on m.id = p.marca_id;

  update comprobantes c
     set costo_total = (select coalesce(sum(round(ci.cantidad * ci.costo_unitario, 2)), 0)
                          from comprobante_items ci where ci.comprobante_id = c.id)
   where c.id = v_id;

  -- Cuotas: las declaradas, o una sola al vencimiento si es crédito.
  if jsonb_array_length(v_cuotas) > 0 then
    insert into comprobante_cuotas (comprobante_id, numero, fecha_vencimiento, monto)
    select v_id, coalesce(nullif(q.value ->> 'numero','')::smallint, q.ord::smallint),
           (q.value ->> 'fecha_vencimiento')::date,
           (q.value ->> 'monto')::numeric
    from jsonb_array_elements(v_cuotas) with ordinality as q(value, ord);

    -- La suma de cuotas tiene que ser el total: SUNAT lo valida y un
    -- cronograma que no cuadra es un rechazo garantizado.
    if (select round(sum(monto),2) from comprobante_cuotas where comprobante_id = v_id) <> v_total then
      raise exception 'La suma de las cuotas (%) no coincide con el total (%)',
        (select round(sum(monto),2) from comprobante_cuotas where comprobante_id = v_id), v_total
        using errcode = 'check_violation';
    end if;
  elsif v_condicion = 'credito' then
    insert into comprobante_cuotas (comprobante_id, numero, fecha_vencimiento, monto)
    select v_id, 1, c.fecha_vencimiento, c.total from comprobantes c where c.id = v_id;
  end if;

  -- 157: no se factura más de lo que salió en las guías. Por producto, y un
  -- kit en kits, igual que `despacho_por_item`.
  -- Cuenta TODO lo que se factura: un producto que no es de la cotización,
  -- una factura sin cotización y una línea sin producto, que no salió en
  -- ninguna guía. La primera versión miraba solo los productos de la
  -- cotización y dejaba facturar 50 de uno ajeno.
  -- Y lo que salió en una guía de la cotización que ya ampara otra factura,
  -- y esa factura no cobró, sigue disponible: una guía facturada no se puede
  -- volver a declarar, así que sin esto ese resto no se cobraba nunca.
  if v_tipo in ('factura','boleta') and exists (
       with declaradas as (
         select distinct g.id::uuid as id
           from jsonb_array_elements_text(p_datos -> 'guias') g(id)
       ), anteriores as (
         select gr.id from guias_remision gr
          where nullif(p_datos ->> 'cotizacion_id','') is not null
            and gr.cotizacion_id = (p_datos ->> 'cotizacion_id')::uuid
            and gr.estado = 'emitida'
            and gr.id not in (select id from declaradas)
            and public.guia_esta_facturada(gr.id)
       ), filas as (
         select gi.guia_id, gi.cotizacion_item_id,
                gi.guia_id in (select id from declaradas) as declarada,
                coalesce(ci.producto_id, gi.producto_id) as producto_id,
                case when coalesce(p.es_kit, false)
                     then gi.cantidad / nullif(kc.cantidad, 0)
                     else gi.cantidad end as unidades,
                coalesce(p.es_kit, false) as es_kit
           from guia_items gi
           left join cotizacion_items ci on ci.id = gi.cotizacion_item_id
           left join productos p on p.id = ci.producto_id
           left join kit_componentes kc on kc.kit_id = ci.producto_id and kc.producto_id = gi.producto_id
          where gi.guia_id in (select id from declaradas)
             or gi.guia_id in (select id from anteriores)
       ), por_guia as (
         select guia_id, bool_or(declarada) as declarada, producto_id,
                case when bool_or(es_kit) then max(unidades) else sum(unidades) end as unidades
           from filas
          group by guia_id, cotizacion_item_id, producto_id
       ), despachado as (
         select producto_id,
                coalesce(sum(unidades) filter (where declarada), 0) as ahora,
                coalesce(sum(unidades) filter (where not declarada), 0) as antes
           from por_guia group by producto_id
       ), cobrado_antes as (
         select ci.producto_id, sum(ci.cantidad) as cantidad
           from comprobante_items ci
          where ci.producto_id is not null
            and ci.comprobante_id in (
              select c.id from comprobantes c
               where c.id <> v_id and c.tipo in ('factura','boleta') and c.estado <> 'anulado'
                 and (c.guia_id in (select id from anteriores)
                      or exists (select 1 from comprobante_guias cg
                                  where cg.comprobante_id = c.id
                                    and cg.guia_id in (select id from anteriores))))
          group by ci.producto_id
       ), facturado as (
         select producto_id, sum(cantidad) as cantidad
           from comprobante_items
          where comprobante_id = v_id
          group by producto_id
       )
       select 1 from facturado f
         left join despachado d on d.producto_id = f.producto_id
         left join cobrado_antes a on a.producto_id = f.producto_id
        where f.producto_id is null
           or f.cantidad > coalesce(d.ahora, 0)
                         + greatest(coalesce(d.antes, 0) - coalesce(a.cantidad, 0), 0) + 0.005)
  then
    raise exception 'Se factura más de lo que salió en la guía'
      using errcode = 'check_violation';
  end if;

  -- 153: una nota de crédito no acredita más unidades de un producto de las
  -- que tenía la factura, contando las otras notas vigentes sobre ella.
  if v_tipo = 'nota_credito' and exists (
       select 1
         from comprobante_items ni
         join comprobantes n on n.id = ni.comprobante_id
        where n.referencia_id = (p_datos ->> 'referencia_id')::uuid
          and n.tipo = 'nota_credito' and n.estado <> 'anulado'
          and n.motivo_nota_codigo in ('06', '07')
          and ni.producto_id is not null
          and ni.producto_id in (select producto_id from comprobante_items where comprobante_id = v_id)
        group by ni.producto_id
       having sum(ni.cantidad) > (select coalesce(sum(fi.cantidad), 0) from comprobante_items fi
                                   where fi.comprobante_id = (p_datos ->> 'referencia_id')::uuid
                                     and fi.producto_id = ni.producto_id) + 0.005)
  then
    raise exception 'Se devuelven más unidades de las que tenía la factura'
      using errcode = 'check_violation';
  end if;

  -- 153: la devolución vuelve al almacén, si así se pidió.
  if v_tipo = 'nota_credito'
     and nullif(p_datos ->> 'motivo_nota_codigo','') in ('06', '07')
     and coalesce((p_datos ->> 'reingresar_stock')::boolean, false) then
    select jsonb_agg(jsonb_build_object(
             'producto_id', x.producto_id, 'tipo', 'ingreso', 'cantidad', x.cantidad,
             'referencia_tipo', 'comprobante', 'referencia_id', v_id,
             'referencia_numero', (select numero from comprobantes where id = v_id),
             'motivo', 'Devolución del cliente') order by x.producto_id)
      into v_movs
      from (
        select coalesce(kc.producto_id, ci.producto_id) as producto_id,
               sum(ci.cantidad * coalesce(kc.cantidad, 1)) as cantidad
          from comprobante_items ci
          join productos p on p.id = ci.producto_id
          left join kit_componentes kc on p.es_kit and kc.kit_id = ci.producto_id
         where ci.comprobante_id = v_id and ci.producto_id is not null
         group by 1
      ) x
     where x.cantidad > 0;

    if v_movs is not null then
      -- `registrar_movimientos` apunta toda entrada como último costo; una
      -- devolución no es una compra, así que se deja como estaba.
      create temp table if not exists _ultimo_costo_153 (id uuid primary key, ultimo numeric) on commit drop;
      insert into _ultimo_costo_153
        select p.id, p.ultimo_costo from productos p
         where p.id in (select (m ->> 'producto_id')::uuid from jsonb_array_elements(v_movs) m)
        on conflict (id) do nothing;
      perform public.registrar_movimientos(v_movs);
      update productos p set ultimo_costo = u.ultimo from _ultimo_costo_153 u where u.id = p.id;
      delete from _ultimo_costo_153;
      v_movs := null;
    end if;
  end if;

  -- Descarga de stock. Por defecto NO: el stock ya salió con la guía de
  -- remisión (que es cuando la mercadería deja el almacén). Se activa solo
  -- para la venta de mostrador que factura sin guía previa.
  if false /* 145: el stock sale con la guía; la casilla se retiró */
     and v_tipo in ('factura','boleta') then
    select jsonb_agg(jsonb_build_object(
             'producto_id', ci.producto_id,
             'tipo', 'salida',
             'cantidad', ci.cantidad,
             'referencia_tipo', 'comprobante',
             'referencia_id', v_id,
             'referencia_numero', (select numero from comprobantes where id = v_id),
             'motivo', 'Venta') order by ci.producto_id)
      into v_movs
      from comprobante_items ci
     where ci.comprobante_id = v_id and ci.producto_id is not null;
    if v_movs is not null then perform public.registrar_movimientos(v_movs); end if;
  end if;

  -- 146: el vínculo con las guías se escribe AQUÍ. Lo escribía
  -- `vincular_guias_comprobante` después, y desde la 137 lo rechazaba siempre
  -- porque el comprobante nace 'pendiente'.
  if v_tipo in ('factura','boleta') then
    insert into comprobante_guias (comprobante_id, guia_id, orden)
    select v_id, g.txt::uuid, row_number() over (order by min(g.ord))::smallint
      from jsonb_array_elements_text(p_datos -> 'guias') with ordinality g(txt, ord)
     group by g.txt::uuid;

    update comprobantes
       set guia_id = (select cg.guia_id from comprobante_guias cg
                       where cg.comprobante_id = v_id order by cg.orden limit 1)
     where id = v_id;
  end if;

  -- 138: lo facturado se descuenta de lo confirmado, línea a línea (047), y
  -- la cotización se cierra solo cuando está todo. La 116 lo había cambiado
  -- por un «atendida» a secas y lo facturado no bajaba nunca: se podía
  -- volver a facturar lo mismo.
  if nullif(p_datos ->> 'cotizacion_id', '') is not null and v_tipo in ('factura','boleta') then
    perform public.registrar_atencion_de_cotizacion((p_datos ->> 'cotizacion_id')::uuid, v_id);
  end if;

  return jsonb_build_object(
    'id', v_id,
    'numero', (select numero from comprobantes where id = v_id),
    'total', v_total, 'igv', v_igv,
    'detraccion', (select detraccion_monto from comprobantes where id = v_id),
    'retencion',  (select retencion_monto  from comprobantes where id = v_id),
    'moneda', v_moneda,
    'total_documento', case when v_moneda = 'PEN' then v_pt else v_total end);
end $function$;

CREATE OR REPLACE FUNCTION public.tg_nota_de_anulacion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_ref  record;
  v_otra text;
  v_fila public.comprobantes;
begin
  if new.referencia_id is null or coalesce(new.motivo_nota_codigo, '') not in ('01', '02') then
    return null;
  end if;
  -- Solo lo que cambia la anulación: nacer vigente o anularse.
  if tg_op = 'INSERT' and new.estado = 'anulado' then return null; end if;
  if tg_op = 'UPDATE' and (old.estado = 'anulado') = (new.estado = 'anulado') then
    return null;
  end if;

  -- 216: la factura anulada en el ERP cuya baja SUNAT rechazó por plazo.
  -- La nota es lo que la anula ante SUNAT: vuelve a «aceptado» (viva y
  -- corregida con nota) y deja de salir como baja pendiente. No toca la
  -- cotización ni el stock: eso ya se deshizo al anularla en el ERP.
  select * into v_fila from comprobantes where id = new.referencia_id;
  if v_fila.id is not null and v_fila.estado = 'anulado' then
    if new.estado <> 'anulado' and public.baja_rechazada_por_plazo(v_fila) then
      update comprobantes
         set estado_sunat = 'aceptado',
             sunat_mensaje = format('La baja la rechazó SUNAT por plazo; se anuló con la nota de crédito %s.', new.numero)
       where id = v_fila.id;
    elsif new.estado = 'anulado' and v_fila.estado_sunat = 'aceptado'
          and not exists (
            select 1 from comprobantes n
             where n.referencia_id = v_fila.id and n.id <> new.id and n.tipo = 'nota_credito'
               and n.estado <> 'anulado' and n.motivo_nota_codigo in ('01', '02')) then
      update comprobantes
         set estado_sunat = 'baja_solicitada',
             sunat_mensaje = format('Se anuló la nota %s: para SUNAT la factura sigue viva.', new.numero)
       where id = v_fila.id;
    end if;
    return null;
  end if;

  select id, tipo, cotizacion_id, estado into v_ref from comprobantes where id = new.referencia_id;
  if v_ref.id is null or v_ref.tipo not in ('factura', 'boleta') or v_ref.estado = 'anulado' then
    return null;
  end if;
  -- Si otra nota de anulación vigente ya hizo el trabajo, esta no cambia nada.
  if exists (
    select 1 from comprobantes n
     where n.referencia_id = v_ref.id and n.id <> new.id and n.tipo = 'nota_credito'
       and n.estado <> 'anulado' and n.motivo_nota_codigo in ('01', '02')
  ) then
    return null;
  end if;

  if new.estado <> 'anulado' then
    perform public.devolver_atencion_de_cotizacion(v_ref.id);
    return null;
  end if;

  select c.numero into v_otra
    from comprobante_guias mia
    join comprobante_guias cg on cg.guia_id = mia.guia_id and cg.comprobante_id <> v_ref.id
    join comprobantes c on c.id = cg.comprobante_id
   where mia.comprobante_id = v_ref.id
     and c.estado <> 'anulado'
     and not public.anulada_con_nota(c)
   limit 1;
  if v_otra is not null then
    raise exception 'No se puede anular esta nota: su factura ya se volvió a emitir como %. Anula primero esa.', v_otra
      using errcode = 'check_violation';
  end if;
  if v_ref.cotizacion_id is not null then
    perform public.registrar_atencion_de_cotizacion(v_ref.cotizacion_id, v_ref.id);
  end if;
  return null;
end $function$;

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
   and c.tipo in ('factura', 'boleta', 'nota_debito', 'nota_credito')
   -- 216: la nota de una factura anulada en el ERP no resta: la factura
   -- nunca sumó (F002-611, baja rechazada por plazo).
   and (r.id is null or r.estado <> 'anulado');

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
    -- 216: sin las notas que corrigen una factura anulada en el ERP (su baja
    -- la rechazó SUNAT por plazo): la factura nunca sumó, la nota no resta.
    select * from base b where tipo = 'nota_credito' and estado <> 'anulado'
       and not exists (select 1 from comprobantes r where r.id = b.referencia_id and r.estado = 'anulado')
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
                   where b.tipo = 'nota_credito' and b.estado <> 'anulado'
                     and b.id in (select id from notas)), 2), 0)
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

-- ---------------------------------------------------------------------------
-- Centinela: se EMITE la nota sobre la F002-611 como la emitiría Willy, se
-- comprueba lo que hace, y se sale por excepción (deshace todo, también el
-- correlativo de FC02).
-- ---------------------------------------------------------------------------
do $$
declare
  v_f     public.comprobantes;
  v_n     jsonb;
  v_id    uuid;
  v_msg   text;
  v_corr  int;
  v_venta numeric;
  v_antes numeric;
begin
  select * into v_f from comprobantes where numero = 'F002-00000611';
  if v_f.id is null or not public.baja_rechazada_por_plazo(v_f) then
    raise notice '216: la F002-611 ya no está con la baja rechazada; centinela omitido.';
    return;
  end if;
  if public.baja_rechazada_por_plazo((select c from comprobantes c where c.numero = 'F002-00000618')) then
    raise exception '216: una factura vigente sale como baja rechazada';
  end if;
  select correlativo_actual into v_corr from series_documento where serie = 'FC02' and tipo = 'nota_credito';
  select tablero_facturacion(date '2026-12-01', current_date, 'mes', null) #>> '{resumen,venta}' into v_antes;

  begin
    perform set_config('request.jwt.claims',
      json_build_object('sub', (select id from perfiles where rol = 'gerencia' and activo order by creado_en limit 1),
                        'role', 'authenticated')::text, true);
    v_n := to_jsonb(public.emitir_comprobante(jsonb_build_object(
      'tipo', 'nota_credito', 'serie', 'FC02',
      'cliente_id', v_f.cliente_id, 'referencia_id', v_f.id,
      'motivo_nota_codigo', '01', 'fecha_emision', current_date,
      'condicion_pago', 'contado', 'dias_credito', 0,
      'reingresar_stock', false, 'cuotas', '[]'::jsonb,
      'items', (select jsonb_agg(jsonb_build_object(
                  'producto_id', ci.producto_id, 'codigo', ci.codigo, 'descripcion', ci.descripcion,
                  'unidad_codigo', ci.unidad_codigo, 'cantidad', ci.cantidad,
                  'valor_unitario', ci.valor_unitario, 'descuento_pct', ci.descuento_pct))
                  from comprobante_items ci where ci.comprobante_id = v_f.id))));
    v_id := (v_n ->> 'id')::uuid;
    if v_id is null then raise exception '216: la nota no se emitió (%)', v_n; end if;
    if (select estado_sunat from comprobantes where id = v_f.id) <> 'aceptado' then
      raise exception '216: la F002-611 no volvió a aceptado';
    end if;
    if (select estado from comprobantes where id = v_f.id) <> 'anulado' then
      raise exception '216: la F002-611 dejó de estar anulada en el ERP';
    end if;
    if abs((select total from comprobantes where id = v_id) - v_f.total) > 0.01 then
      raise exception '216: la nota no es por el total de la factura';
    end if;
    select tablero_facturacion(date '2026-12-01', current_date, 'mes', null) #>> '{resumen,venta}' into v_venta;
    if abs(v_venta - v_antes) > 0.01 then
      raise exception '216: la nota resta en el tablero (% antes, % después)', v_antes, v_venta;
    end if;
    if exists (select 1 from movimientos_inventario m where m.referencia_id = v_id) then
      raise exception '216: la nota movió stock';
    end if;
    -- Anular la nota la devuelve a baja pendiente.
    update comprobantes set estado = 'anulado', anulado_en = now(), motivo_anulacion = 'centinela 216' where id = v_id;
    if (select estado_sunat from comprobantes where id = v_f.id) <> 'baja_solicitada' then
      raise exception '216: anular la nota no devolvió la factura a baja pendiente';
    end if;
    raise exception '216-deshacer';
  exception when others then
    v_msg := sqlerrm;
  end;
  if v_msg <> '216-deshacer' then
    raise exception '%', v_msg;
  end if;
  if (select correlativo_actual from series_documento where serie = 'FC02' and tipo = 'nota_credito') is distinct from v_corr
     or (select estado_sunat from comprobantes where numero = 'F002-00000611') <> 'baja_solicitada' then
    raise exception '216: el centinela dejó rastro';
  end if;
  raise notice '216: la nota de crédito anula la factura con la baja rechazada.';
end $$;
