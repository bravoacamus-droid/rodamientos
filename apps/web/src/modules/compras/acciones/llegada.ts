"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteServidor, perfilActual } from "@rodatech/db/servidor";
import { sinPermiso } from "@/lib/permisos";

/**
 * Cuándo llega una importación, y con quién viene (07/12).
 *
 * Luis, 07/12: *«para comprar internacional no había opción de poner el día
 * que llega y todo eso»*. La columna `fecha_estimada` existe desde siempre y
 * la pantalla de Importaciones la lee («en 5 días», «2 días de retraso»),
 * pero nadie la escribía: al registrar solo salían courier y tracking, y
 * «Editar la orden» se cierra en cuanto la compra tiene la factura del
 * proveedor —que en una importación es lo primero que llega—. La única
 * importación, OC02-00049, decía «nadie prometió fecha».
 *
 * Se deja cambiar mientras no haya llegado: la fecha se mueve (la naviera
 * retrasa, el courier cambia de guía) y no toca costo ni stock. Solo estas
 * tres columnas; la base las deja escribir a quien puede editar compras.
 */

const esquema = z.object({
  id: z.string().uuid(),
  fecha_estimada: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  courier: z.string().trim().max(120).nullable(),
  tracking: z.string().trim().max(120).nullable(),
});

export type ResultadoLlegada = { ok: true } | { ok: false; error: string };

export async function cambiarLlegada(entrada: z.input<typeof esquema>): Promise<ResultadoLlegada> {
  const perfil = await perfilActual();
  if (!perfil || !perfil.activo) return { ok: false, error: "Hay que iniciar sesión." };
  const prohibido = await sinPermiso("compras", "editar");
  if (prohibido) return { ok: false, error: prohibido };

  const revision = esquema.safeParse(entrada);
  if (!revision.success) return { ok: false, error: "La fecha no es válida." };
  const d = revision.data;

  try {
    const supabase = await clienteServidor();
    const { data: compra, error: errorLee } = await supabase
      .from("compras")
      .select("id, estado, tipo")
      .eq("id", d.id)
      .maybeSingle();
    if (errorLee) return { ok: false, error: errorLee.message };
    if (!compra) return { ok: false, error: "Esa compra ya no existe." };
    if (compra.estado === "anulada") return { ok: false, error: "La compra está anulada." };
    if (compra.estado === "recibida") return { ok: false, error: "La compra ya llegó entera." };

    const { error } = await supabase
      .from("compras")
      .update({
        fecha_estimada: d.fecha_estimada,
        // Courier y tracking solo son de importación: en una local no se tocan.
        ...(compra.tipo === "importacion" ? { courier: d.courier || null, tracking: d.tracking || null } : {}),
      })
      .eq("id", d.id);
    if (error) return { ok: false, error: error.message };

    revalidatePath(`/compras/${d.id}`);
    revalidatePath("/importaciones");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo guardar." };
  }
}
