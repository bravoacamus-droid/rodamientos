-- ###########################################################################
-- 212 · LA NOTA DE CRÉDITO QUE ANULA UNA FACTURA LIBERA SU GUÍA
-- ###########################################################################
--
-- Línea Pet rechazó la F002-624 (27/12) porque el XML no llevaba su orden de
-- compra, y pide lo que pide todo cliente grande: *«emita una nota de crédito
-- por la factura rechazada y… genere una nueva factura»*. El XML ya lleva la
-- orden (a3e8372); lo que no había era el CAMINO para la factura nueva:
--
--   - La guía T002-00000619 seguía «facturada»: `guia_esta_facturada` solo
--     soltaba una guía cuando su factura se ANULABA (baja en SUNAT), y una
--     nota de crédito no la anula, la compensa. La factura nueva no podía
--     declarar la guía, y sin guía no se factura (089).
--   - La CT02-001396 seguía «atendida» con todo lo facturado: la factura
--     nueva no tenía nada que facturar.
--
-- La baja (7 días) sí soltaba las dos cosas; la nota no. Y pasado el plazo de
-- la baja, la nota es el ÚNICO camino: sin esto, una factura rechazada por el
-- cliente después de una semana no se podía volver a emitir nunca.
--
-- Qué cuenta como anulación: los motivos 01 «Anulación de la operación» y 02
-- «Anulación por error en el RUC» (catálogo 09). Los dos van por el total
-- (`MOTIVOS_TOTALES`). La 06 «Devolución total» NO: ahí la mercadería volvió,
-- y la guía que la sacó no puede ampararla otra vez.
--
-- La factura anulada con nota sigue VIGENTE para el dinero —la nota la deja en
-- cero (157) y los reportes las netean—; solo deja de amparar su guía y de
-- contar como atendida.
-- ###########################################################################

-- ---------------------------------------------------------------------------
-- 1. ¿A esta factura la anuló una nota de crédito vigente?
--    Recibe la fila: así PostgREST la sirve como un campo más
--    (`comprobantes(estado, anulada_con_nota)`), y la pantalla y la base
--    preguntan lo mismo.
-- ---------------------------------------------------------------------------
create or replace function public.anulada_con_nota(c public.comprobantes)
returns boolean
language sql
stable
set search_path = ''
as $$
  select c.tipo in ('factura', 'boleta') and exists (
    select 1
      from public.comprobantes n
     where n.referencia_id = c.id
       and n.tipo = 'nota_credito'
       and n.estado <> 'anulado'
       and n.motivo_nota_codigo in ('01', '02'));
$$;

revoke all on function public.anulada_con_nota(public.comprobantes) from public, anon;
grant execute on function public.anulada_con_nota(public.comprobantes) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. Una guía deja de estar facturada si su factura la anuló una nota.
--    `create or replace` conserva los permisos de la función.
-- ---------------------------------------------------------------------------
create or replace function public.guia_esta_facturada(p_guia uuid)
returns boolean
language sql
stable
set search_path to 'public', 'extensions'
as $$
  select exists (
    select 1 from comprobantes c
    where c.guia_id = p_guia and c.estado <> 'anulado'
      and not public.anulada_con_nota(c)
  ) or exists (
    select 1
    from comprobante_guias cg
    join comprobantes c on c.id = cg.comprobante_id
    where cg.guia_id = p_guia and c.estado <> 'anulado'
      and not public.anulada_con_nota(c)
  );
$$;

-- ---------------------------------------------------------------------------
-- 3. Lo que la factura descontó de la cotización vuelve a estar pendiente.
--    Es el mismo bloque que `anular_comprobante` (157): por producto y de la
--    ÚLTIMA línea a la primera, porque `registrar_atencion_de_cotizacion`
--    llena en orden.
-- ---------------------------------------------------------------------------
create or replace function public.devolver_atencion_de_cotizacion(p_comprobante uuid)
returns void
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_doc   record;
  v_prod  record;
  v_linea record;
  v_resto numeric;
  v_quita numeric;
begin
  select tipo, cotizacion_id into v_doc from comprobantes where id = p_comprobante;
  if v_doc.tipo not in ('factura', 'boleta') or v_doc.cotizacion_id is null then
    return;
  end if;

  for v_prod in
    select producto_id, sum(cantidad) as cantidad
      from comprobante_items
     where comprobante_id = p_comprobante and producto_id is not null
     group by producto_id
  loop
    v_resto := v_prod.cantidad;
    for v_linea in
      select id, cantidad_atendida
        from cotizacion_items
       where cotizacion_id = v_doc.cotizacion_id and producto_id = v_prod.producto_id
       order by orden desc
    loop
      exit when v_resto <= 0;
      v_quita := least(v_resto, coalesce(v_linea.cantidad_atendida, 0));
      if v_quita > 0 then
        update cotizacion_items
           set cantidad_atendida = cantidad_atendida - v_quita
         where id = v_linea.id;
        v_resto := v_resto - v_quita;
      end if;
    end loop;
  end loop;

  update cotizaciones q
     set estado = 'aprobada'
   where q.id = v_doc.cotizacion_id
     and q.estado = 'atendida'
     and exists (
       select 1 from cotizacion_items ci
        where ci.cotizacion_id = q.id
          and ci.cantidad_atendida < coalesce(ci.cantidad_aprobada, ci.cantidad));
end $$;

-- Solo la llama el disparador de abajo.
revoke all on function public.devolver_atencion_de_cotizacion(uuid) from public, anon, authenticated;
grant execute on function public.devolver_atencion_de_cotizacion(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 4. El disparador. Al nacer la nota de anulación, devuelve lo atendido; si la
--    nota se anula, la factura vuelve a valer y retoma lo suyo, SALVO que su
--    guía ya la ampare otra factura: entonces la misma mercadería estaría
--    facturada dos veces, y se para.
-- ---------------------------------------------------------------------------
create or replace function public.tg_nota_de_anulacion()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_ref  record;
  v_otra text;
begin
  if new.referencia_id is null or coalesce(new.motivo_nota_codigo, '') not in ('01', '02') then
    return null;
  end if;
  -- Solo lo que cambia la anulación: nacer vigente o anularse.
  if tg_op = 'INSERT' and new.estado = 'anulado' then return null; end if;
  if tg_op = 'UPDATE' and (old.estado = 'anulado') = (new.estado = 'anulado') then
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
end $$;

revoke all on function public.tg_nota_de_anulacion() from public, anon, authenticated;

drop trigger if exists trg_nota_de_anulacion on public.comprobantes;
create trigger trg_nota_de_anulacion
  after insert or update of estado on public.comprobantes
  for each row when (new.tipo = 'nota_credito')
  execute function public.tg_nota_de_anulacion();

-- ---------------------------------------------------------------------------
-- Centinela. El sistema emite en PRODUCCIÓN: aquí no se emite ninguna nota.
-- Se EJECUTA lo que hace la nota —devolver lo atendido— sobre la última
-- factura de una cotización atendida, se comprueba que la cotización se
-- reabre y vuelve a cerrarse, y se deshace todo saliendo por excepción.
-- ---------------------------------------------------------------------------
do $$
declare
  v_f   uuid;
  v_q   uuid;
  v_msg text;
begin
  if position('anulada_con_nota' in pg_get_functiondef('public.guia_esta_facturada(uuid)'::regprocedure)) = 0 then
    raise exception '212: guia_esta_facturada no mira la nota de anulación';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'trg_nota_de_anulacion' and not tgisinternal) then
    raise exception '212: falta el disparador';
  end if;

  select c.id, c.cotizacion_id into v_f, v_q
    from comprobantes c
    join cotizaciones q on q.id = c.cotizacion_id
   where c.tipo = 'factura' and c.estado <> 'anulado' and q.estado = 'atendida'
     and not exists (select 1 from comprobantes o
                      where o.cotizacion_id = c.cotizacion_id and o.id <> c.id
                        and o.tipo in ('factura', 'boleta') and o.estado <> 'anulado')
   order by c.fecha_emision desc
   limit 1;
  if v_f is null then
    raise notice '212: no hay una factura sola de una cotización atendida; centinela omitido.';
    return;
  end if;
  if public.anulada_con_nota((select c from comprobantes c where c.id = v_f)) then
    raise exception '212: una factura sin nota de anulación sale como anulada';
  end if;

  begin
    perform public.devolver_atencion_de_cotizacion(v_f);
    if (select estado from cotizaciones where id = v_q) <> 'aprobada' then
      raise exception '212: la cotización no se reabrió';
    end if;
    perform public.registrar_atencion_de_cotizacion(v_q, v_f);
    if (select estado from cotizaciones where id = v_q) <> 'atendida' then
      raise exception '212: la cotización no volvió a cerrarse';
    end if;
    raise exception '212-deshacer';
  exception when others then
    v_msg := sqlerrm;
  end;
  if v_msg <> '212-deshacer' then
    raise exception '%', v_msg;
  end if;
  if (select estado from cotizaciones where id = v_q) <> 'atendida' then
    raise exception '212: el centinela dejó rastro';
  end if;
  raise notice '212: la nota de anulación reabre la cotización y suelta la guía.';
end $$;
