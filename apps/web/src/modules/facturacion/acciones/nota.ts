"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteServidor, perfilActual } from "@rodatech/db/servidor";
import { sinPermiso } from "@/lib/permisos";
import type { Json } from "@rodatech/db/tipos";

import { detalleComprobante, seriesDeNota } from "../api/consultas";
import {
  bloqueosNota,
  esMotivoPorItem,
  lineasDeNota,
  lineasPorItem,
  totalDeLineas,
  valorSinIgv,
} from "../dominio/nota";
import { plazoDeBaja } from "../dominio/plazo-baja";

/**
 * Emite una nota de crédito o de débito sobre un comprobante.
 *
 * Una factura emitida NO se edita: se corrige con una nota, que es otro
 * documento con su propio correlativo. Ese es el diseño que impone SUNAT y el
 * que evita que un número ya declarado cambie de contenido.
 *
 * Reutiliza `emitir_comprobante()`, que ya sabe de notas: la restricción
 * `comp_nota_referencia` exige que toda nota apunte al documento que corrige y
 * traiga su motivo. Lo único que hay que decidir aquí —y que la función no
 * puede adivinar— es la SERIE, porque la predeterminada solo acierta con
 * facturas.
 */

/** La misma lista que `permisos_rol` tiene para `comprobantes`. */
const esquema = z.object({
  referencia_id: z.string().uuid(),
  tipo: z.enum(["nota_credito", "nota_debito"]),
  motivo_codigo: z.string().length(2),
  fecha_emision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha no es válida."),
  /** Importe CON IGV, que es como lo piensa quien emite. */
  monto: z.number().nonnegative().finite(),
  /**
   * Con devolución o descuento por ítem: qué líneas y cuánto. El importe
   * entonces NO se cree del navegador: se recalcula aquí con estas líneas.
   */
  items: z
    .array(
      z.object({
        indice: z.number().int().min(0),
        cantidad: z.number().nonnegative().finite(),
        monto: z.number().nonnegative().finite(),
      }),
    )
    .max(200)
    .default([]),
  /** Devolución (06/07): si lo devuelto vuelve al almacén (153). */
  reingresar_stock: z.boolean().default(false),
  concepto: z.string().max(500),
  observaciones: z.string().max(2000).nullable(),
});

export type ResultadoNota =
  | { ok: true; id: string; numero: string; total: number }
  | { ok: false; error: string; bloqueos?: string[] };

export async function emitirNota(
  _previo: ResultadoNota | null,
  formData: FormData,
): Promise<ResultadoNota> {
  const perfil = await perfilActual();
  if (!perfil || !perfil.activo) return { ok: false, error: "Hay que iniciar sesión." };
  const negado = await sinPermiso("facturacion", "crear");
  if (negado) {
    return { ok: false, error: negado };
  }

  const crudo = formData.get("nota");
  if (typeof crudo !== "string") {
    return { ok: false, error: "No llegaron los datos de la nota." };
  }

  let datos: z.infer<typeof esquema>;
  try {
    datos = esquema.parse(JSON.parse(crudo));
  } catch (e) {
    const detalle = e instanceof z.ZodError ? e.issues[0]?.message : "formato inesperado";
    return { ok: false, error: `Los datos no son válidos: ${detalle}.` };
  }

  // El documento afectado se relee del servidor: los importes de un documento
  // fiscal no viajan por el navegador.
  const ficha = await detalleComprobante(datos.referencia_id);
  if (!ficha.ok) return { ok: false, error: ficha.error };
  if (!ficha.datos) return { ok: false, error: "El documento a corregir no existe." };

  const doc = ficha.datos;

  // Por producto, el importe sale de las líneas elegidas y releídas del
  // servidor, no del que mandó la pantalla.
  const porItem = esMotivoPorItem(datos.motivo_codigo);
  const lineasItem = porItem ? lineasPorItem(doc, datos.motivo_codigo, datos.items) : [];
  if (porItem && lineasItem.length === 0) {
    return { ok: false, error: "Marca al menos un producto, con cuántas unidades o cuánto se descuenta." };
  }
  const monto = porItem ? totalDeLineas(lineasItem) : datos.monto;

  // Cuánto se ha acreditado ya con otras notas vigentes. Sin este dato se
  // podrían emitir dos notas por el total y acreditar el doble de lo facturado.
  const supabase = await clienteServidor();
  const { data: notasPrevias, error: errorNotas } = await supabase
    .from("comprobantes")
    .select("total")
    .eq("referencia_id", doc.id)
    .eq("tipo", "nota_credito")
    .neq("estado", "anulado");

  if (errorNotas) return { ok: false, error: errorNotas.message };

  const yaAcreditado =
    Math.round(
      (notasPrevias ?? []).reduce((a, n) => a + Number(n.total ?? 0), 0) * 100,
    ) / 100;

  const bloqueos = bloqueosNota(
    doc,
    datos.tipo,
    datos.motivo_codigo,
    monto,
    datos.fecha_emision,
    yaAcreditado,
  );

  if (bloqueos.length > 0) {
    return {
      ok: false,
      error: "No se puede emitir la nota todavía.",
      bloqueos: bloqueos.map((b) => b.mensaje),
    };
  }

  try {
    const serie = (await seriesDeNota())[datos.tipo]?.serie;
    if (!serie) {
      return {
        ok: false,
        error: "No hay serie predeterminada para esta nota. Márcala en Configuración › SUNAT y numeración.",
      };
    }
    const lineas = porItem ? lineasItem : lineasDeNota(doc, datos.motivo_codigo, monto, datos.concepto);

    const payload = {
      tipo: datos.tipo,
      // La serie NO se elige aquí: la predeterminada de su tipo (14/10). Antes
      // era «FC01» fijo, la de prueba, que en producción la base rechaza.
      serie,
      cliente_id: doc.cliente_id,
      referencia_id: doc.id,
      motivo_nota_codigo: datos.motivo_codigo,
      orden_compra_cliente: doc.orden_compra_cliente,
      fecha_emision: datos.fecha_emision,
      // Una nota se emite al contado: no genera una nueva deuda a plazo, ajusta
      // la que ya existe.
      condicion_pago: "contado",
      dias_credito: 0,
      observaciones: datos.observaciones,
      // Solo cuenta en una devolución; la base lo ignora en cualquier otro motivo.
      reingresar_stock:
        datos.tipo === "nota_credito" && ["06", "07"].includes(datos.motivo_codigo) && datos.reingresar_stock,
      items: lineas.map((l) => ({
        producto_id: l.producto_id,
        codigo: l.codigo,
        descripcion: l.descripcion,
        unidad_codigo: l.unidad,
        cantidad: l.cantidad,
        valor_unitario: l.valor_unitario,
        descuento_pct: l.descuento_pct,
      })),
      cuotas: [],
    };

    const { data, error } = await supabase.rpc("emitir_comprobante", {
      p_datos: payload as unknown as Json,
    });
    if (error) return { ok: false, error: error.message };

    const r = data as unknown as { id: string; numero: string; total: number };

    revalidatePath("/facturacion");
    revalidatePath(`/facturacion/${doc.id}`);
    revalidatePath(`/facturacion/${r.id}`);
    // Una nota de crédito cambia lo que se debe: desde la 157 la base baja el
    // saldo de la factura al emitirla (y lo devuelve al anularla), y la nota
    // misma nace saldada.
    revalidatePath("/cobranzas");
    revalidatePath("/reportes");
    revalidatePath("/dashboard");

    return {
      ok: true,
      id: r.id,
      numero: r.numero,
      total: Number(r.total ?? 0),
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo emitir la nota.",
    };
  }
}

/**
 * Anula un comprobante.
 *
 * Quien tenga «eliminar» en Facturación: `anular_comprobante()` exige `puede('facturacion','eliminar')` desde la 143.
 *
 * Ojo con la diferencia respecto a la nota de crédito, que es la que más se
 * confunde:
 *
 * - **Anular** marca el documento como no válido y repone el stock que
 *   descargó. Sirve para un documento que NUNCA debió existir y que SUNAT no
 *   ha aceptado todavía.
 * - **La nota de crédito** deja el documento en pie y emite otro que lo
 *   corrige. Es lo que hay que hacer si SUNAT ya lo aceptó, porque un
 *   documento aceptado no desaparece: se comunica su baja.
 *
 * Cuando el comprobante ya estaba aceptado, la función lo deja en
 * `baja_solicitada`, que es exactamente eso.
 */
const esquemaAnulacion = z.object({
  id: z.string().uuid(),
  motivo: z.string().trim().min(5, "Explica en una frase por qué se anula.").max(500),
});

export type ResultadoAnulacionComprobante =
  | { ok: true; numero: string; requiereBaja: boolean }
  | { ok: false; error: string };

export async function anularComprobante(
  _previo: ResultadoAnulacionComprobante | null,
  formData: FormData,
): Promise<ResultadoAnulacionComprobante> {
  const perfil = await perfilActual();
  if (!perfil || !perfil.activo) return { ok: false, error: "Hay que iniciar sesión." };
  const negadoAnular = await sinPermiso("facturacion", "eliminar");
  if (negadoAnular) return { ok: false, error: negadoAnular };

  let datos: z.infer<typeof esquemaAnulacion>;
  try {
    datos = esquemaAnulacion.parse({
      id: formData.get("id"),
      motivo: formData.get("motivo"),
    });
  } catch (e) {
    const detalle = e instanceof z.ZodError ? e.issues[0]?.message : "formato inesperado";
    return { ok: false, error: detalle ?? "Los datos no son válidos." };
  }

  const ficha = await detalleComprobante(datos.id);
  if (!ficha.ok) return { ok: false, error: ficha.error };
  if (!ficha.datos) return { ok: false, error: "El comprobante no existe." };

  const doc = ficha.datos;

  // Si ya se cobró algo, anular deja un pago aplicado a un documento que dice
  // que nunca existió. Eso se arregla con una nota de crédito, no borrando.
  if (doc.pagado > 0) {
    return {
      ok: false,
      error: `${doc.numero} ya tiene ${doc.pagado.toFixed(2)} cobrados. Emite una nota de crédito en vez de anularlo: anularlo dejaría un pago aplicado a un documento inexistente.`,
    };
  }

  // Vencido el plazo de la baja, SUNAT ya no la acepta: se corrige con nota de
  // crédito (07/12). La pantalla lo dice; aquí se hace cumplir.
  if (doc.estado_sunat === "aceptado") {
    const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(new Date());
    const plazo = plazoDeBaja(doc.fecha_emision, hoy);
    if (plazo.vencido) return { ok: false, error: `${doc.numero}: ${plazo.texto}` };
  }

  try {
    const supabase = await clienteServidor();
    const { error } = await supabase.rpc("anular_comprobante", {
      p_id: datos.id,
      p_motivo: datos.motivo,
    });
    if (error) return { ok: false, error: error.message };

    revalidatePath("/facturacion");
    revalidatePath(`/facturacion/${datos.id}`);
    revalidatePath("/cobranzas");
    revalidatePath("/productos");
    revalidatePath("/inventario");

    return {
      ok: true,
      numero: doc.numero,
      // SUNAT no olvida un documento que ya aceptó: hay que comunicar la baja.
      requiereBaja: doc.estado_sunat === "aceptado",
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo anular el comprobante.",
    };
  }
}

/** Convierte un importe con IGV a la base, para previsualizar en la pantalla. */
export async function baseDeImporte(montoConIgv: number) {
  return { ok: true as const, base: valorSinIgv(montoConIgv) };
}
