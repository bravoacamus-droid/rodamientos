-- ###########################################################################
-- 208 · LO QUE SE VENDE POR LARGO, CONTADO EN PIEZAS
-- ###########################################################################
--
-- Luis, por Willy (04/12): *«algunos productos tienen que ser dinámicos con
-- la unidad de medida… lo venden 3.40 metros o cm, o son 3 fierros de 4.5…
-- tiene que descontar los metros… pueda poner la cantidad y los metros o cm,
-- lo que sea»*.
--
-- Es lo que falló el 16/11 con la cadena CA-ASA60-1 (CT02-1337): se vendieron
-- «3 und» que eran tres varillas de 1.5 m; el producto está en metros, el
-- stock quedó en −3 y la orden de compra no dejaba pedir 4.5.
--
-- La CANTIDAD sigue en la unidad del producto —metros—: es la que mueve el
-- stock, la que se compra y la que va a SUNAT, y no cambia nada de eso. Lo
-- nuevo es el LARGO DE CADA PIEZA, en su propia unidad (4.5 m, 340 cm), para
-- que el papel diga «3 piezas de 4.50 m». Las piezas NO se guardan: salen de
-- cantidad ÷ largo (`lib/medida.ts`), y así una guía parcial de 9 m dice
-- «2 piezas» sin que nadie lo recalcule.
--
-- Solo en `cotizacion_items`. La guía y la factura copian la descripción con
-- el desglose ya pegado, como texto: un documento emitido dice lo que decía.
--
-- Las funciones se parchan VIVAS (como la 206): `crear_cotizacion`,
-- `actualizar_cotizacion` y `cotizacion_por_token` las han tocado muchas
-- migraciones, y pegarlas enteras desharía la que se escapara. Si un ancla no
-- está exactamente una vez, no cambia nada y falla.
-- ###########################################################################

alter table public.cotizacion_items
  add column if not exists medida_largo  numeric(14,4),
  add column if not exists medida_unidad text;

comment on column public.cotizacion_items.medida_largo is
  'Largo de cada pieza (208), en medida_unidad. Las piezas = cantidad ÷ largo; no se guardan.';

alter table public.cotizacion_items drop constraint if exists cotiz_item_medida_ok;
-- La misma lista que `UNIDADES_LARGO` en lib/medida.ts.
alter table public.cotizacion_items add constraint cotiz_item_medida_ok check (
  (medida_largo is null and medida_unidad is null)
  or (medida_largo > 0
      and medida_unidad in ('MTR', 'CMT', 'MMT')
      and unidad_codigo in ('MTR', 'CMT', 'MMT'))
);

-- ---------------------------------------------------------------------------
-- Las tres funciones, sobre su versión viva.
-- ---------------------------------------------------------------------------
create or replace function pg_temp.parchar_208(p_fn text, p_cambios text[][])
returns void language plpgsql as $f$
declare
  v_def text := pg_get_functiondef(p_fn::regprocedure);
  i int;
begin
  if position('medida_largo' in v_def) > 0 then
    raise notice '208: % ya estaba.', p_fn;
    return;
  end if;
  for i in 1 .. array_length(p_cambios, 1) loop
    if (length(v_def) - length(replace(v_def, p_cambios[i][1], ''))) <> length(p_cambios[i][1]) then
      raise exception '208: en % no está una sola vez «%»', p_fn, p_cambios[i][1];
    end if;
    v_def := replace(v_def, p_cambios[i][1], p_cambios[i][2]);
  end loop;
  execute v_def;
end $f$;

select pg_temp.parchar_208('public.crear_cotizacion(jsonb)', array[
  [E'dias_entrega, nota\n  )',
   E'dias_entrega, nota,\n    medida_largo, medida_unidad\n  )'],
  [E'nullif(left(btrim(i.value ->> ''nota''), 300), '''')\n',
   E'nullif(left(btrim(i.value ->> ''nota''), 300), ''''),\n         -- 208: el largo de cada pieza, si se vende por piezas.\n         nullif(i.value ->> ''medida_largo'','''')::numeric,\n         nullif(i.value ->> ''medida_unidad'','''')\n']
]);

select pg_temp.parchar_208('public.actualizar_cotizacion(jsonb)', array[
  [E'cantidad_aprobada, nota\n  )',
   E'cantidad_aprobada, nota,\n    medida_largo, medida_unidad\n  )'],
  [E'nullif(left(btrim(i.value ->> ''nota''), 300), '''')\n',
   E'nullif(left(btrim(i.value ->> ''nota''), 300), ''''),\n         -- 208: el largo de cada pieza, si se vende por piezas.\n         nullif(i.value ->> ''medida_largo'','''')::numeric,\n         nullif(i.value ->> ''medida_unidad'','''')\n']
]);

-- El enlace público (/ver): el desglose también lo ve el cliente. Sin costos,
-- como siempre (072).
select pg_temp.parchar_208('public.cotizacion_por_token(text)', array[
  [E'''nota'',           ci.nota,',
   E'''nota'',           ci.nota,\n          ''medida_largo'',   ci.medida_largo,\n          ''medida_unidad'',  ci.medida_unidad,']
]);

-- ---------------------------------------------------------------------------
-- Centinela: EJECUTA `actualizar_cotizacion` sobre un borrador real, dentro
-- de un bloque que sale por excepción (no queda nada), y mira que la línea
-- guarde el largo, que /ver lo devuelva y que una pieza no se pueda contar
-- en «unidades».
-- ---------------------------------------------------------------------------
do $$
declare
  v_ger   uuid;
  v_cot   cotizaciones%rowtype;
  v_items jsonb;
  v_largo numeric;
  v_pub   jsonb;
  v_msg   text;
begin
  select id into v_ger from perfiles where rol = 'gerencia' and activo limit 1;
  select c.* into v_cot
    from cotizaciones c
   where c.estado = 'borrador' and c.token_publico is not null
     and exists (select 1 from cotizacion_items ci where ci.cotizacion_id = c.id)
   order by c.numero desc
   limit 1;
  if v_ger is null or v_cot.id is null then
    raise notice '208: sin gerencia o sin borrador para probar; centinela omitido.';
    return;
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_ger, 'role', 'authenticated')::text, true);

  -- Las líneas tal como están, y la primera como 3 piezas de 4.5 m.
  select jsonb_agg(
           case when ci.orden = (select min(orden) from cotizacion_items where cotizacion_id = v_cot.id)
                then to_jsonb(ci) || '{"unidad_codigo":"MTR","cantidad":13.5,"medida_largo":4.5,"medida_unidad":"MTR"}'::jsonb
                else to_jsonb(ci) end
           order by ci.orden)
    into v_items
    from cotizacion_items ci where ci.cotizacion_id = v_cot.id;

  begin
    perform public.actualizar_cotizacion(to_jsonb(v_cot) || jsonb_build_object('items', v_items));

    select medida_largo into v_largo
      from cotizacion_items where cotizacion_id = v_cot.id and medida_largo is not null;
    if v_largo is distinct from 4.5 then
      raise exception '208: actualizar_cotizacion no guardó el largo (quedó %)', v_largo;
    end if;

    v_pub := public.cotizacion_por_token(v_cot.token_publico);
    if not exists (
      select 1 from jsonb_array_elements(v_pub -> 'lineas') l where (l ->> 'medida_largo')::numeric = 4.5
    ) then
      raise exception '208: /ver no devuelve el largo';
    end if;

    begin
      update cotizacion_items set unidad_codigo = 'NIU', cantidad = 3
       where cotizacion_id = v_cot.id and medida_largo is not null;
      v_msg := null;
    exception when check_violation then v_msg := 'rechazada';
    end;
    if v_msg is null then
      raise exception '208: dejó contar en unidades una línea por piezas';
    end if;

    raise exception '__208_DESHACER__';
  exception when others then
    if sqlerrm <> '__208_DESHACER__' then raise; end if;
  end;

  if exists (select 1 from cotizacion_items where cotizacion_id = v_cot.id and medida_largo is not null) then
    raise exception '208: la prueba dejó rastro en %', v_cot.numero;
  end if;
  if (select count(*) from pg_proc where proname = 'crear_cotizacion'
        and pg_get_functiondef(oid) like '%medida_largo, medida_unidad%') <> 1 then
    raise exception '208: crear_cotizacion no quedó parchada';
  end if;
  raise notice '208: el largo de cada pieza se guarda, sale en /ver y no se cuenta en unidades (probado en %).', v_cot.numero;
end $$;
