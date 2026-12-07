-- ###########################################################################
-- 210 · LO QUE SALE DEL ALMACÉN CUENTA EN EL COSTO DE LA LÍNEA ANALIZADA
-- ###########################################################################
--
-- CT02-001372 (07/12), ítem 3: 6 × 3216-B-2RSR-TVH. Había 4 en el almacén
-- (REC-26-00059, a USD 157, entrada a las 10:25) y al analizar la compra se
-- eligió «Usar las 4 del almacén y comprar 2»: 1 a 166.55 y 1 a 195.00.
--
-- Esa elección no se guarda (analizar-compra.tsx: «al aprobar se mira el
-- stock real»), y el costo de la línea lo calculaba esta función solo con
-- lo comprado: (166.55 + 195) / 2 = 180.78. Las 4 del almacén no pesaban, así
-- que la línea salía al 2.87 % y la cotización al 6.19 %, cuando con las 4 a
-- 157 el costo es (4 × 157 + 166.55 + 195) / 6 = 164.93. Y la pantalla decía
-- «2 proveedores · faltan 4» con las 4 en el almacén.
--
-- Ahora, si lo comprado no cubre la línea y no se marcó «Comprar igual», lo
-- que falta sale del almacén (lo disponible: cantidad − reservado) y entra en
-- el promedio con el costo del almacén: el promedio del kardex o, si nunca
-- entró, el último costo de la ficha. Sin costo conocido no se mezcla: un
-- cero bajaría el costo de mentira.
--
-- Es la misma cuenta que hace la pantalla en vivo (`resumirConAlmacen`).
-- Se parcha la función VIVA, como la 206, la 208 y la 209.
-- ###########################################################################

do $migra$
declare
  v_def text := pg_get_functiondef('public.guardar_proveedores_de_lineas(uuid,jsonb)'::regprocedure);
  v_viejo text := E'      select cip.cotizacion_item_id,\n             sum(cip.cantidad * cip.costo_usd) / sum(cip.cantidad) as costo\n        from cotizacion_item_proveedores cip\n        join cotizacion_items x on x.id = cip.cotizacion_item_id\n       where x.cotizacion_id = p_cotizacion and cip.cantidad > 0\n       group by cip.cotizacion_item_id\n    ) s';
  v_nuevo text := E'      -- 210: lo que lo comprado no cubre sale del almacén y pesa con su costo.\n      select r.cotizacion_item_id,\n             case when a.costo_almacen is null or a.del_almacen <= 0\n                  then r.suma / r.compradas\n                  else (r.suma + a.del_almacen * a.costo_almacen) / (r.compradas + a.del_almacen)\n             end as costo\n        from (\n          select cip.cotizacion_item_id, x.producto_id, x.cantidad as cotizadas, x.comprar_igual,\n                 sum(cip.cantidad * cip.costo_usd) as suma, sum(cip.cantidad) as compradas\n            from cotizacion_item_proveedores cip\n            join cotizacion_items x on x.id = cip.cotizacion_item_id\n           where x.cotizacion_id = p_cotizacion and cip.cantidad > 0\n           group by cip.cotizacion_item_id, x.producto_id, x.cantidad, x.comprar_igual\n        ) r\n        cross join lateral (\n          select case when r.comprar_igual then 0\n                      else least(\n                        greatest(coalesce((select sum(st.cantidad - coalesce(st.reservado, 0))\n                                             from stock st where st.producto_id = r.producto_id), 0), 0),\n                        greatest(r.cotizadas - r.compradas, 0))\n                 end as del_almacen,\n                 (select nullif(coalesce(nullif(pr.costo_promedio, 0), pr.ultimo_costo), 0)\n                    from productos pr where pr.id = r.producto_id) as costo_almacen\n        ) a\n    ) s';
begin
  if position('210: lo que lo comprado no cubre' in v_def) > 0 then
    raise notice '210: ya estaba.';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_viejo, ''))) <> length(v_viejo) then
    raise exception '210: el cálculo del costo no está una sola vez en guardar_proveedores_de_lineas';
  end if;
  execute replace(v_def, v_viejo, v_nuevo);
end
$migra$;

-- ---------------------------------------------------------------- centinela
-- Se EJECUTA (§2 de CLAUDE.md): sobre una línea de un borrador con stock
-- que no la cubre, se analiza la compra de lo que falta a USD 1000 y se
-- comprueba el promedio. Sale por excepción, que deshace todo.
do $centinela$
declare
  v record;
  v_prov uuid := (select id from proveedores limit 1);
  v_costo numeric;
  v_espera numeric;
begin
  select ci.id, ci.cotizacion_id, ci.orden, ci.codigo, ci.producto_id, ci.cantidad,
         s.disp, coalesce(nullif(p.costo_promedio, 0), p.ultimo_costo) as costo_alm
    into v
    from cotizacion_items ci
    join cotizaciones c on c.id = ci.cotizacion_id and c.estado = 'borrador'
    join productos p on p.id = ci.producto_id and coalesce(nullif(p.costo_promedio, 0), p.ultimo_costo) > 0
    join (select producto_id, sum(cantidad - coalesce(reservado, 0)) as disp from stock group by 1) s
      on s.producto_id = ci.producto_id
   where s.disp >= 1 and s.disp < ci.cantidad and s.disp = trunc(s.disp) and ci.cantidad = trunc(ci.cantidad)
   limit 1;
  if v.id is null or v_prov is null then
    raise notice '210: centinela sin una línea para probar (ningún borrador con stock parcial).';
    return;
  end if;

  begin
    update cotizacion_items set comprar_igual = false where id = v.id;
    delete from cotizacion_item_proveedores where cotizacion_item_id = v.id;
    perform public.guardar_proveedores_de_lineas(
      v.cotizacion_id,
      jsonb_build_array(jsonb_build_object(
        'orden', v.orden, 'codigo', v.codigo, 'producto_id', v.producto_id,
        'proveedores', jsonb_build_array(jsonb_build_object(
          'proveedor_id', v_prov, 'cantidad', v.cantidad - v.disp,
          'costo_unitario', 1000, 'moneda', 'USD', 'incluye_igv', false))
      )));
    select costo_unitario into v_costo from cotizacion_items where id = v.id;
    v_espera := round(((v.cantidad - v.disp) * 1000 + v.disp * v.costo_alm) / v.cantidad, 4);
    if v_costo is distinct from v_espera then
      raise exception '210: el costo dio % y debía ser % (% del almacén a %)', v_costo, v_espera, v.disp, v.costo_alm;
    end if;
    raise exception 'centinela-210-ok';
  exception when others then
    if sqlerrm <> 'centinela-210-ok' then raise; end if;
  end;
  raise notice '210: centinela OK en % (% del almacén + % compradas).', v.codigo, v.disp, v.cantidad - v.disp;
end
$centinela$;
