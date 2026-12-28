-- ###########################################################################
-- 213 · EL PEDIDO NO CUENTA LA FACTURA QUE ANULÓ UNA NOTA DE CRÉDITO
-- ###########################################################################
--
-- La 212 hizo que la nota de anulación (01/02) soltara la guía y reabriera la
-- cotización. Luis, 28/12, sobre la F002-624: *«solo debería entrar al pedido
-- para facturar de nuevo ese pedido con el orden de compra del cliente»*.
-- Y el pedido no se enteraba: `v_pedido_avance` decidía «facturada» por su
-- cuenta —una factura no anulada sobre la guía— y seguía viendo la 624. El
-- pedido decía «facturado 54 de 54» y la pantalla no ofrecía «Facturar».
--
-- La vista pasa a preguntar `guia_esta_facturada`, la misma regla que la
-- factura (212). Se cambia SOLO esa expresión en la vista viva: reescribirla
-- entera desharía lo que otra migración le hubiera añadido. Si no encuentra la
-- expresión una sola vez, no cambia nada y falla. La lista de facturas del
-- pedido la filtra la pantalla con `anulada_con_nota`, en el mismo commit.
-- ###########################################################################

do $migra$
declare
  v_def text := pg_get_viewdef('public.v_pedido_avance'::regclass);
  v_ini text := '((EXISTS ( SELECT 1';
  v_fin text := ' AS facturada';
  i int;
  j int;
  v_trozo text;
begin
  if position('guia_esta_facturada' in v_def) > 0 then
    raise notice '213: la vista ya pregunta guia_esta_facturada.';
    return;
  end if;
  -- «AS facturada» sale dos veces (la segunda es el bool_or de por_guia): se
  -- toma la PRIMERA después del inicio, que es la de la expresión.
  if (length(v_def) - length(replace(v_def, v_ini, ''))) <> length(v_ini) then
    raise exception '213: la expresión de «facturada» no aparece una sola vez en v_pedido_avance';
  end if;
  i := position(v_ini in v_def);
  j := position(v_fin in substr(v_def, i));
  if j = 0 then
    raise exception '213: no aparece «AS facturada» después de la expresión';
  end if;
  j := i + j - 1;
  v_trozo := substr(v_def, i, j - i);
  if j <= i or v_trozo not like '%comprobante_guias%' or v_trozo not like '%c.guia_id = g.id%'
     or v_trozo like '%,%' then
    raise exception '213: entre el inicio y «AS facturada» hay algo inesperado: %', v_trozo;
  end if;

  execute 'create or replace view public.v_pedido_avance with (security_invoker = true) as '
       || overlay(v_def placing 'public.guia_esta_facturada(g.id)' from i for j - i);
end $migra$;

-- ---------------------------------------------------------------------------
-- Centinela. La vista lee la regla nueva, sigue con security_invoker, y para
-- cada pedido da lo mismo que la expresión vieja mientras no exista ninguna
-- nota de anulación (hoy no hay ninguna).
-- ---------------------------------------------------------------------------
do $$
declare
  v_def text := pg_get_viewdef('public.v_pedido_avance'::regclass);
begin
  if position('guia_esta_facturada' in v_def) = 0 then
    raise exception '213: la vista no pregunta guia_esta_facturada';
  end if;
  if not exists (select 1 from pg_class where relname = 'v_pedido_avance'
                  and 'security_invoker=true' = any(reloptions)) then
    raise exception '213: la vista perdió security_invoker';
  end if;
  if not exists (
    select 1 from comprobantes n
     where n.tipo = 'nota_credito' and n.estado <> 'anulado' and n.motivo_nota_codigo in ('01', '02')
  ) and exists (
    select 1 from guias_remision g
     where g.estado = 'emitida' and g.pedido_id is not null
       and public.guia_esta_facturada(g.id) is distinct from (
         exists (select 1 from comprobante_guias cg join comprobantes c on c.id = cg.comprobante_id
                  where cg.guia_id = g.id and c.estado <> 'anulado')
         or exists (select 1 from comprobantes c where c.guia_id = g.id and c.estado <> 'anulado'))
  ) then
    raise exception '213: la regla nueva no coincide con la vieja sin notas de anulación';
  end if;
  raise notice '213: el pedido usa la misma regla que la factura.';
end $$;
