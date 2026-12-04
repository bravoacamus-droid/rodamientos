-- ###########################################################################
-- 209 · LA GUÍA CORREGIDA CONSERVA LA DESCRIPCIÓN QUE SE LE MANDA
-- ###########################################################################
--
-- Sigue a la 208 (04/12): la guía lleva en la descripción el desglose de lo
-- que se vende por piezas —«CADENA ASA 60 — 2 piezas de 4.50 m»—, calculado
-- sobre lo que sale en ESA guía (`lib/medida.ts`). Al crearla,
-- `generar_guia_desde_cotizacion` ya usaba la descripción del payload.
--
-- Pero al CORREGIR un borrador, `corregir_lineas_guia` (115) reinsertaba las
-- líneas con la descripción de la cotización y no la del payload: cambiar
-- 3 piezas por 2 en la guía dejaba el papel sin desglose. Ahora usa la que
-- llega, como al crear, y la de la cotización si no llega ninguna. Con el
-- mismo tope de 500 caracteres que valida la Server Action.
--
-- Se parcha la función VIVA, como la 206 y la 208.
-- ###########################################################################

do $migra$
declare
  v_def text := pg_get_functiondef('public.corregir_lineas_guia(uuid,jsonb)'::regprocedure);
  v_c   text[][] := array[
    [E'(i.value ->> ''cantidad'')::numeric as cantidad, p.peso_kg',
     E'(i.value ->> ''cantidad'')::numeric as cantidad, p.peso_kg,\n           -- 209: la descripción que manda la pantalla (con «3 piezas de 4.50 m»).\n           nullif(btrim(i.value ->> ''descripcion''), '''') as descripcion_dicha'],
    [E'values (p_guia, r.producto_id, r.id, v_orden, r.codigo, r.descripcion,',
     E'values (p_guia, r.producto_id, r.id, v_orden, r.codigo, left(coalesce(r.descripcion_dicha, r.descripcion), 500),']
  ];
  i int;
begin
  if position('descripcion_dicha' in v_def) > 0 then
    raise notice '209: ya estaba.';
    return;
  end if;
  for i in 1 .. array_length(v_c, 1) loop
    if (length(v_def) - length(replace(v_def, v_c[i][1], ''))) <> length(v_c[i][1]) then
      raise exception '209: no está una sola vez «%»', v_c[i][1];
    end if;
    v_def := replace(v_def, v_c[i][1], v_c[i][2]);
  end loop;
  execute v_def;
end $migra$;

-- ---------------------------------------------------------------------------
-- Centinela. No hay guías en borrador con que probarla, y crear una gastaría
-- un número de la T002 (producción). Se comprueba que quedó parchada, que
-- sigue siendo security definer y que se ejecuta: con una guía que no existe
-- tiene que pararse en su primera regla, no en un error de compilación.
-- ---------------------------------------------------------------------------
do $$
declare
  v_def text := pg_get_functiondef('public.corregir_lineas_guia(uuid,jsonb)'::regprocedure);
  v_msg text;
begin
  if (length(v_def) - length(replace(v_def, 'descripcion_dicha', ''))) / length('descripcion_dicha') <> 2 then
    raise exception '209: la descripción del payload no quedó en las dos partes';
  end if;
  if not (select prosecdef from pg_proc where oid = 'public.corregir_lineas_guia(uuid,jsonb)'::regprocedure) then
    raise exception '209: dejó de ser security definer';
  end if;
  begin
    perform public.corregir_lineas_guia(gen_random_uuid(), '[]'::jsonb);
  exception when others then v_msg := sqlerrm;
  end;
  if v_msg is null then
    raise exception '209: corrigió una guía que no existe';
  elsif v_msg ~* '(column|syntax|does not exist|no existe la columna)' and v_msg !~* 'gu[ií]a' then
    raise exception '209: la función no compila: %', v_msg;
  end if;
  raise notice '209: la guía corregida usa la descripción que se le manda (%).', v_msg;
end $$;
