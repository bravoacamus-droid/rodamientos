-- ###########################################################################
-- 206 · LA ORDEN DE COMPRA DEL CLIENTE SE EXIGE EN LA FACTURA
-- ###########################################################################
--
-- Willy, por llamada con Luis (30/11):
--
--   *«en la guía la orden del cliente es opcional, puede emitir sin eso…
--   pero cuando va a hacer la factura del cliente, sí o sí tiene que ingresar
--   la orden del cliente, porque ahí sí se imprime en la factura»*.
--
-- Hasta hoy era al revés: la guía no se emitía sin ella (14/10, solo en la
-- pantalla y la acción: `emitir_guia` nunca la pidió) y la factura la heredaba
-- sin comprobarla. Al hacerla opcional en la guía, nada impedía que una
-- factura saliera sin orden. Lo comprueban las tres capas: la pantalla, la
-- Server Action (`bloqueoOrdenCompra`) y esta.
--
-- Solo la FACTURA. La boleta es para quien compra suelto y no tiene orden, y
-- las notas copian la de su documento, que puede ser del histórico: 523 de
-- las 560 facturas —las del sistema anterior— no la tienen, y exigírsela a
-- las notas las dejaría sin poder corregirse (lo que pasó con la guía, 116).
--
-- La comprobación va ANTES de pedir el correlativo: un rechazo no gasta número.
--
-- Se añade sobre la función VIVA y no sobre una copia: `emitir_comprobante`
-- la han tocado una docena de migraciones, y pegarla entera aquí desharía la
-- que se escapara. Si no encuentra el sitio exacto, no cambia nada y falla.
-- ###########################################################################

do $migra$
declare
  v_def   text := pg_get_functiondef('public.emitir_comprobante(jsonb)'::regprocedure);
  v_ancla text := '  -- 146: la guía se bloquea antes de preguntar si está facturada. Sin';
  v_regla text := $regla$  -- 206: la orden de compra del cliente, obligatoria en la FACTURA (Willy,
  -- 30/11). En la guía es opcional. Antes del correlativo: no gasta número.
  if v_tipo = 'factura'
     and nullif(btrim(coalesce(p_datos ->> 'orden_compra_cliente', '')), '') is null then
    raise exception 'Falta la orden de compra del cliente: es obligatoria en la factura'
      using errcode = 'check_violation';
  end if;

$regla$;
begin
  if position('-- 206:' in v_def) > 0 then
    raise notice '206: la regla ya estaba.';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_ancla, ''))) <> length(v_ancla) then
    raise exception '206: no se encontró una sola vez el sitio donde va la regla';
  end if;
  execute replace(v_def, v_ancla, v_regla || v_ancla);
end $migra$;

-- ---------------------------------------------------------------------------
-- Centinela. EJECUTA la función, pero con una guía que no existe: la regla
-- siguiente la para siempre, mucho antes del correlativo. El sistema ya emite
-- en PRODUCCIÓN, así que aquí no se emite ni para deshacerlo.
-- ---------------------------------------------------------------------------
do $$
declare
  v_ger   uuid;
  v_antes text;
  v_msg   text;
  v_base  jsonb;
  r       record;
begin
  select id into v_ger from perfiles where rol = 'gerencia' and activo limit 1;
  if v_ger is null then raise notice '206: sin gerencia activa; centinela omitido.'; return; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_ger, 'role', 'authenticated')::text, true);

  select string_agg(tipo::text || serie || correlativo_actual, ',' order by tipo::text, serie) into v_antes
    from series_documento;
  v_base := jsonb_build_object(
    'cliente_id', gen_random_uuid(), 'guias', jsonb_build_array(gen_random_uuid()), 'items', '[]'::jsonb);

  for r in
    select * from (values
      ('factura sin orden',      '{"tipo":"factura"}'::jsonb,                                   'Falta la orden de compra%'),
      ('factura con espacios',   '{"tipo":"factura","orden_compra_cliente":"   "}'::jsonb,      'Falta la orden de compra%'),
      ('factura con orden',      '{"tipo":"factura","orden_compra_cliente":"OC-206"}'::jsonb,   'La guia declarada%'),
      ('boleta sin orden',       '{"tipo":"boleta"}'::jsonb,                                    'La guia declarada%'),
      ('nota sin orden',         '{"tipo":"nota_credito"}'::jsonb,                              'La nota no apunta%')
    ) as t(caso, extra, esperado)
  loop
    v_msg := null;
    begin
      perform public.emitir_comprobante(v_base || r.extra);
    exception when others then v_msg := sqlerrm;
    end;
    if v_msg is null then
      raise exception '206: % se emitió y no debía', r.caso;
    elsif v_msg not like r.esperado then
      raise exception '206: % → «%», se esperaba «%»', r.caso, v_msg, r.esperado;
    end if;
  end loop;

  if v_antes is distinct from (
    select string_agg(tipo::text || serie || correlativo_actual, ',' order by tipo::text, serie) from series_documento
  ) then
    raise exception '206: se movió un correlativo';
  end if;
  raise notice '206: la factura exige la orden del cliente.';
end $$;
