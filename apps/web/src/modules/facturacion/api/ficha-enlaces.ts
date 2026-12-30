import "server-only";

import { clienteServidor } from "@rodatech/db/servidor";

import { fallo } from "@/lib/errores";

/**
 * De dónde viene un comprobante y quién lo anuló (TR-05, TR-07).
 *
 * La ficha enseñaba la cotización y la guía como TEXTO —para ir de una
 * factura a su guía había que saberse el número y buscarlo—, y de una
 * anulada solo decía «No se cobra»: ni cuándo, ni quién, ni por qué.
 *
 * Va aparte de `detalleComprobante` a propósito: esa consulta la comparten el
 * papel, el PDF y el envío a SUNAT, y lo que aquí se pide solo lo pinta la
 * pantalla. Si esto falla, la ficha sigue cargando con el texto de siempre.
 */
export interface EnlacesComprobante {
  cotizacion: { id: string; numero: string } | null;
  /** Todas las guías que ampara, en el orden en que se marcaron. */
  guias: { id: string; numero: string }[];
  anulacion: {
    en: string | null;
    por: string | null;
    motivo: string | null;
  } | null;
  /**
   * La anuló una nota de crédito de anulación (01/02) y no una baja (212).
   * Sin esto la ficha la daba por «Cobrada»: la nota le deja el saldo en 0
   * (157), y de la F002-624 decía «Cobrado entero» sin que nadie pagara
   * (revisión de trazabilidad, 30/12). Lleva la que la reemplaza: la factura
   * vigente que ampara alguna de sus guías.
   */
  anuladaConNota: {
    nota: { id: string; numero: string; fecha: string | null };
    reemplazo: { id: string; numero: string } | null;
  } | null;
}

export async function enlacesDelComprobante(
  id: string,
): Promise<{ ok: true; datos: EnlacesComprobante } | { ok: false; error: string }> {
  try {
    const supabase = await clienteServidor();

    /*
      Las dos claves, con su nombre delante y sin excepción.

      Entre `comprobantes` y `guias_remision` hay dos caminos desde la 084 —la
      columna vieja `guia_id` y la tabla `comprobante_guias`—, y entre
      `comprobantes` y `perfiles` otros dos (vendedor y anulado_por). Ante
      dos, PostgREST no elige: tumba la consulta entera (PGRST201). Así se
      rompió la ficha de la factura el 21/09.
    */
    const { data, error } = await supabase
      .from("comprobantes")
      .select(
        `id, estado, anulado_en, motivo_anulacion, anulada_con_nota,
         cotizaciones(id, numero),
         guias_remision!comprobantes_guia_id_fkey(id, numero),
         comprobante_guias(orden, guias_remision!comprobante_guias_guia_id_fkey(id, numero)),
         perfiles!comprobantes_anulado_por_fkey(nombre)`,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) return fallo(error, "facturacion/enlacesDelComprobante");
    if (!data) return { ok: true, datos: { cotizacion: null, guias: [], anulacion: null, anuladaConNota: null } };

    const c = data as unknown as {
      estado: string;
      anulada_con_nota: boolean | null;
      anulado_en: string | null;
      motivo_anulacion: string | null;
      cotizaciones: { id: string; numero: string | null } | null;
      guias_remision: { id: string; numero: string | null } | null;
      comprobante_guias:
        | { orden: number | null; guias_remision: { id: string; numero: string | null } | null }[]
        | null;
      perfiles: { nombre: string | null } | null;
    };

    // Las de la tabla (084); si está vacía, la columna vieja, que es como
    // quedaron las facturas anteriores. Igual que el papel.
    const deLaTabla = (c.comprobante_guias ?? [])
      .slice()
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
      .map((g) => g.guias_remision)
      .filter((g): g is { id: string; numero: string } => Boolean(g?.id && g.numero));
    const guias =
      deLaTabla.length > 0
        ? deLaTabla
        : c.guias_remision?.id && c.guias_remision.numero
          ? [{ id: c.guias_remision.id, numero: c.guias_remision.numero }]
          : [];

    let anuladaConNota: EnlacesComprobante["anuladaConNota"] = null;
    if (c.anulada_con_nota) {
      const { data: nota } = await supabase
        .from("comprobantes")
        .select("id, numero, fecha_emision")
        .eq("referencia_id", id)
        .eq("tipo", "nota_credito")
        .in("motivo_nota_codigo", ["01", "02"])
        .neq("estado", "anulado")
        .order("fecha_emision", { ascending: false })
        .limit(1)
        .maybeSingle();
      let reemplazo: { id: string; numero: string } | null = null;
      if (guias.length > 0) {
        const { data: otras } = await supabase
          .from("comprobante_guias")
          .select("comprobantes!comprobante_guias_comprobante_id_fkey(id, numero, estado, tipo, anulada_con_nota)")
          .in("guia_id", guias.map((g) => g.id));
        const vigente = ((otras ?? []) as unknown as {
          comprobantes: { id: string; numero: string; estado: string; tipo: string; anulada_con_nota: boolean } | null;
        }[])
          .map((o) => o.comprobantes)
          .find(
            (o) =>
              o && o.id !== id && o.estado !== "anulado" && !o.anulada_con_nota &&
              (o.tipo === "factura" || o.tipo === "boleta"),
          );
        if (vigente) reemplazo = { id: vigente.id, numero: vigente.numero };
      }
      // Sin guía en común (la de la F002-611 se anuló con ella), la factura
      // viva de la misma cotización: la F002-618 (216).
      if (!reemplazo && c.cotizaciones?.id) {
        const { data: deLaCot } = await supabase
          .from("comprobantes")
          .select("id, numero, anulada_con_nota")
          .eq("cotizacion_id", c.cotizaciones.id)
          .in("tipo", ["factura", "boleta"])
          .neq("estado", "anulado")
          .neq("id", id)
          .order("fecha_emision", { ascending: false });
        const viva = ((deLaCot ?? []) as { id: string; numero: string | null; anulada_con_nota: boolean | null }[]).find(
          (o) => !o.anulada_con_nota && o.numero,
        );
        if (viva) reemplazo = { id: viva.id, numero: String(viva.numero) };
      }
      if (nota) {
        anuladaConNota = {
          nota: { id: nota.id, numero: nota.numero ?? "nota de crédito", fecha: nota.fecha_emision },
          reemplazo,
        };
      }
    }

    return {
      ok: true,
      datos: {
        anuladaConNota,
        cotizacion:
          c.cotizaciones?.id && c.cotizaciones.numero
            ? { id: c.cotizaciones.id, numero: c.cotizaciones.numero }
            : null,
        guias: guias.map((g) => ({ id: g.id, numero: g.numero })),
        anulacion:
          c.estado === "anulado"
            ? { en: c.anulado_en, por: c.perfiles?.nombre ?? null, motivo: c.motivo_anulacion }
            : null,
      },
    };
  } catch (e) {
    return fallo(e, "facturacion/enlacesDelComprobante");
  }
}
