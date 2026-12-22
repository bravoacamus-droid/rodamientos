-- ###########################################################################
-- 211 · LA ORDEN DE COMPRA DEL CLIENTE ES OPCIONAL TAMBIÉN EN LA FACTURA
-- ###########################################################################
--
-- La 206 (30/11) la hizo obligatoria en la factura, por llamada de Willy:
-- *«sí o sí tiene que ingresar la orden del cliente»*. El 22/12 le llegó el
-- caso contrario, un cliente que no manda orden, y el sistema no le dejaba
-- facturar. Luis, 22/12:
--
--   *«las orden de compra del cliente se q pone en guia o la factura o donde
--   este ps tiene q ser opcional rey poerque le anda obligando el sistema»*.
--
-- Queda opcional en las dos. Si se escribe, la factura la imprime; si no, el
-- papel no lleva el renglón (ya era así: `papel.ts` solo lo pinta si hay).
-- La pantalla y la Server Action dejaron de exigirla en el mismo commit.
--
-- Se quita el bloque de la 206 de la función VIVA, igual que se puso: pegar
-- `emitir_comprobante` entera aquí desharía lo que otra migración le cambió.
-- Si no encuentra el bloque exactamente una vez, no cambia nada y falla.
-- ###########################################################################

do $migra$
declare
  v_def    text := pg_get_functiondef('public.emitir_comprobante(jsonb)'::regprocedure);
  v_inicio text := '  -- 206: la orden de compra del cliente, obligatoria en la FACTURA (Willy,';
  v_ancla  text := '  -- 146: la guía se bloquea antes de preguntar si está facturada. Sin';
  i int;
  j int;
begin
  if position(v_inicio in v_def) = 0 then
    raise notice '211: la regla de la 206 ya no estaba.';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_inicio, ''))) <> length(v_inicio)
     or (length(v_def) - length(replace(v_def, v_ancla, ''))) <> length(v_ancla) then
    raise exception '211: el bloque de la 206 o su ancla no aparecen una sola vez';
  end if;
  i := position(v_inicio in v_def);
  j := position(v_ancla in v_def);
  if j <= i then
    raise exception '211: el ancla está antes que el bloque; no se toca nada';
  end if;
  -- Lo que se quita tiene que ser SOLO la regla: si entre medias hubiera otra
  -- cosa (alguien escribió algo después de la 206), se para.
  if substr(v_def, i, j - i) !~ '^  -- 206:[^\n]*\n  -- 30/11\)[^\n]*\n  if v_tipo = ''factura''\n[^\n]*orden_compra_cliente[^\n]*\n    raise exception ''Falta la orden de compra[^\n]*\n[^\n]*\n  end if;\n\n$' then
    raise exception '211: entre la regla y el ancla hay algo más: %', substr(v_def, i, j - i);
  end if;
  execute overlay(v_def placing '' from i for j - i);
end $migra$;

-- ---------------------------------------------------------------------------
-- Centinela. EJECUTA la función con una guía que no existe, como la 206: la
-- comprobación siguiente la para siempre antes del correlativo. El sistema
-- emite en PRODUCCIÓN, así que aquí no se emite ni para deshacerlo.
--
-- Una factura sin orden tiene que pasar de largo la 206 y caer en la guía.
-- ---------------------------------------------------------------------------
do $$
declare
  v_ger   uuid;
  v_antes text;
  v_msg   text;
  v_base  jsonb;
  r       record;
begin
  if position('-- 206:' in pg_get_functiondef('public.emitir_comprobante(jsonb)'::regprocedure)) > 0 then
    raise exception '211: la regla de la 206 sigue en la función';
  end if;

  select id into v_ger from perfiles where rol = 'gerencia' and activo limit 1;
  if v_ger is null then raise notice '211: sin gerencia activa; centinela omitido.'; return; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_ger, 'role', 'authenticated')::text, true);

  select string_agg(tipo::text || serie || correlativo_actual, ',' order by tipo::text, serie) into v_antes
    from series_documento;
  v_base := jsonb_build_object(
    'cliente_id', gen_random_uuid(), 'guias', jsonb_build_array(gen_random_uuid()), 'items', '[]'::jsonb);

  for r in
    select * from (values
      ('factura sin orden',    '{"tipo":"factura"}'::jsonb,                                 'La guia declarada%'),
      ('factura con espacios', '{"tipo":"factura","orden_compra_cliente":"   "}'::jsonb,    'La guia declarada%'),
      ('factura con orden',    '{"tipo":"factura","orden_compra_cliente":"OC-211"}'::jsonb, 'La guia declarada%'),
      ('boleta sin orden',     '{"tipo":"boleta"}'::jsonb,                                  'La guia declarada%')
    ) as t(caso, extra, esperado)
  loop
    v_msg := null;
    begin
      perform public.emitir_comprobante(v_base || r.extra);
    exception when others then v_msg := sqlerrm;
    end;
    if v_msg is null then
      raise exception '211: % se emitió y no debía', r.caso;
    elsif v_msg not like r.esperado then
      raise exception '211: % → «%», se esperaba «%»', r.caso, v_msg, r.esperado;
    end if;
  end loop;

  if v_antes is distinct from (
    select string_agg(tipo::text || serie || correlativo_actual, ',' order by tipo::text, serie) from series_documento
  ) then
    raise exception '211: se movió un correlativo';
  end if;
  raise notice '211: la factura ya no exige la orden del cliente.';
end $$;
