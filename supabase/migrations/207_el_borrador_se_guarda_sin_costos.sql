-- ###########################################################################
-- 207 · EL BORRADOR SE GUARDA AUNQUE FALTEN LOS COSTOS
-- ###########################################################################
--
-- Willy, 03/12: armó una cotización de 10 productos para EMPRESA MINERA SAN
-- LUIS II, sin los costos todavía —se los tienen que pasar los proveedores—,
-- y al guardarla como borrador la pantalla contestó «numeric field overflow».
-- No se podía guardar.
--
-- La cuenta, de su propia pantalla:
--
--     valor de venta  USD 3 991,92
--     costo total     USD    30,84   ← casi todo sin costo cargado
--     margen          (3 991,92 − 30,84) / 30,84 = 12 843,97 %
--
-- `cotizaciones.margen_pct` nació en la 002 como `numeric(6,2)`: el tope es
-- 9 999,99 %. Mientras el margen se dividía entre la VENTA (004) nunca podía
-- pasar del 100 %, y el tamaño sobraba. Desde que va sobre el COSTO (023, 107)
-- no tiene techo: con un costo casi cero se dispara, y el trigger
-- `recalcular_totales_cotizacion` revienta al guardar CUALQUIER línea.
--
-- Y una cotización sin costos todavía no es un error, es el caso normal desde
-- el 09/10 (§BC): el costo se pregunta a los proveedores DESPUÉS de armarla.
-- El borrador tiene que poder guardarse a medias.
--
-- El arreglo es solo darle sitio a la cifra: `numeric(14,2)`, como el resto
-- de importes de la tabla. No se toca la cuenta: la pantalla ya avisa
-- «Provisional: N productos usan el costo del catálogo», y el margen real
-- sale cuando se analiza el precio de compra.
--
-- Comprobado antes de escribir esto: ninguna vista lee
-- `cotizaciones.margen_pct` (las que se llaman igual son columnas calculadas
-- de otras tablas), así que el cambio de tipo no choca con dependencias.
-- ###########################################################################

alter table public.cotizaciones
  alter column margen_pct type numeric(14,2);


-- ---------------------------------------------------------------------------
-- Centinela: EJECUTA el trigger con un costo de céntimos (el caso de Willy) y
-- mira que guarde un margen por encima del tope viejo. Dentro de un bloque que
-- sale por excepción: la línea y su cotización quedan como estaban.
-- ---------------------------------------------------------------------------
do $$
declare
  v_item uuid;
  v_cot  uuid;
  v_pct  numeric;
begin
  select ci.id, ci.cotizacion_id into v_item, v_cot
    from cotizacion_items ci
    join cotizaciones c on c.id = ci.cotizacion_id
   where c.estado = 'borrador'
   limit 1;

  if v_item is null then
    raise notice '207: ningún borrador para probar el trigger; se aplica sin él.';
  else
    begin
      -- Todas las líneas sin costo menos una, que cuesta un céntimo y se vende
      -- cara: el margen pasa de sobra del 9 999,99 % de antes.
      update cotizacion_items set costo_unitario = 0 where cotizacion_id = v_cot;
      update cotizacion_items
         set costo_unitario = 0.01,
             valor_unitario = greatest(valor_unitario, 1000)
       where id = v_item;

      select margen_pct into v_pct from cotizaciones where id = v_cot;
      if v_pct is null or v_pct <= 9999.99 then
        raise exception '207: el trigger guardó un margen de % y tenía que pasar de 9 999,99', v_pct;
      end if;
      raise exception '__207_DESHACER__';
    exception when others then
      if sqlerrm <> '__207_DESHACER__' then raise; end if;
    end;
  end if;

  raise notice '207: el margen de la cotización ya cabe aunque falten costos, probado con el trigger.';
end $$;
