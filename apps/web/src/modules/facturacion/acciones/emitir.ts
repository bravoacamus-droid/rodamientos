"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clienteServidor, perfilActual } from "@rodatech/db/servidor";
import { sinPermiso } from "@/lib/permisos";
import { consultarTipoCambio } from "@/lib/tipo-cambio";
import type { Json } from "@rodatech/db/tipos";

import { cotizacionParaFacturar, serieFacturaPredeterminada } from "../api/consultas";
import {
  bloqueosEmision,
  conSusPiezas,
  cuadreConGuias,
  cuotasDe,
  totalesDe,
  vencimientoDe,
} from "../dominio/emision";
import { enviarASunat } from "./enviar";

/**
 * Emisión de un comprobante desde una cotización aprobada.
 *
 * Todo el trabajo pesado lo hace `emitir_comprobante()` en Postgres: pide el
 * correlativo con bloqueo de fila, calcula los totales, decide la detracción
 * por el umbral, escribe las cuotas y descarga el stock. Esta acción no
 * recalcula nada de eso — si lo hiciera, habría dos verdades sobre el mismo
 * número.
 *
 * Lo que SÍ hace aquí, y solo aquí, es comprobar lo que SUNAT rechazaría:
 * factura sin RUC, boleta grande sin documento, total en cero. Descubrirlo
 * después es caro, porque el correlativo se gasta igual aunque el documento
 * acabe rechazado.
 *
 * El envío a SUNAT sigue siendo un paso APARTE en la base: el comprobante nace
 * en `pendiente` y se manda después, a propósito — mientras no haya
 * certificado se puede seguir emitiendo y cobrando, que es lo que el negocio
 * necesita hoy.
 *
 * Lo que cambia el 08/09 es que se pueden encadenar los dos desde el mismo
 * botón (`enviar_sunat`). Luis: *«un botón o algo por si quiere mandar a
 * SUNAT»*. Son un solo gesto para quien factura y eran dos pantallas: emitir
 * aquí, y luego buscar el documento en la ficha para mandarlo. Quien no
 * quiera mandarlo todavía sigue pudiendo no marcarlo.
 */

/** La misma lista que `permisos_rol` tiene para `comprobantes`. */
const esquema = z.object({
  cotizacion_id: z.string().uuid(),
  tipo: z.enum(["factura", "boleta"]),
  /** Solo para comprobar que se emite en la serie que se vio (ver abajo). */
  serie: z.string().regex(/^[BF][A-Z0-9]{3}$/, "La serie no tiene el formato de SUNAT.").optional(),
  fecha_emision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha no es válida."),
  condicion_pago: z.enum(["contado", "credito"]),
  dias_credito: z.number().int().min(0).max(365),
  observaciones: z.string().max(2000).nullable(),
  /*
    `descargar_stock` ya no se acepta (auditoría 21/10, M1). Era la casilla
    de la venta de mostrador, retirada el 17/09 porque el stock sale con la
    GUÍA y marcarla al facturar lo restaba dos veces (CLAUDE.md §6). La casilla
    se fue de la pantalla, pero el campo seguía aquí: cualquiera con permiso
    de facturar lo mandaba en un `fetch` y el almacén bajaba otra vez. Si
    llega, zod lo descarta.
  */
  /**
   * Cuánto se factura de cada línea pendiente, en el mismo orden.
   *
   * Es para el caso de Willy: el cliente confirmó 6, hay 4 en almacén, se
   * le entregan 4 ahora y 2 cuando llegue la compra. Sin esto solo se
   * puede facturar todo de una vez.
   *
   * El navegador solo puede pedir MENOS. Lo que manda se recorta contra lo
   * que el servidor calcula como pendiente, así que una llamada fabricada
   * no puede emitir de más — y los PRECIOS siguen sin venir de aquí.
   */
  cantidades: z.array(z.number().min(0)).max(200).optional(),
  /**
   * ¿La operación está sujeta a RETENCIÓN del IGV?
   *
   * Willy, 16/09 (45:03): *«si hay detracción… digo la retención. Para mi caso
   * es retención porque yo vendo productos»*.
   *
   * -------------------------------------------------------------------------
   * Otra pieza que estaba entera menos el interruptor
   * -------------------------------------------------------------------------
   * `comprobantes` guarda `retencion_aplica`, `retencion_porcentaje` y
   * `retencion_monto` desde la 002; `emitir_comprobante` lee
   * `p_datos -> 'retencion' ->> 'aplica'` desde la 004, saca el porcentaje de
   * la configuración de la empresa y **calcula el monto sola**; y el documento
   * lo imprime —«Sujeto al régimen de retenciones del IGV»—. Lo único que no
   * existía era alguien que mandara `aplica: true`.
   *
   * -------------------------------------------------------------------------
   * Solo `aplica`, y el resto lo pone la base
   * -------------------------------------------------------------------------
   * Ni el porcentaje ni el monto viajan desde el navegador, y es deliberado:
   * son plata, y una acción de servidor es un endpoint público. El 3 % sale de
   * `configuracion.retencion_porcentaje` y el monto de
   * `round(total * pct / 100, 2)` dentro de la misma transacción que fija el
   * total. Mandarlos sería dejar que el cliente decidiera cuánto se retiene.
   *
   * Quién decide que aplica sí es humano: depende de que el CLIENTE sea agente
   * de retención designado por SUNAT, y eso no está en ninguna tabla todavía.
   */
  retencion_aplica: z.boolean(),
  /**
   * Las guías de remisión que ampara el comprobante.
   *
   * Willy, 16/09 (48:10): *«a veces hay que hacer una factura de dos guías»*.
   *
   * Viajan en el payload de `emitir_comprobante`, que comprueba que cada una
   * sea del MISMO cliente, esté emitida y no facturada, y las vincula (146).
   */
  /*
    `default([])` aunque emitir SIN guía esté prohibido.

    La prohibición vive abajo, con su frase: «Marca la guía de remisión que
    ampara esta factura». Sin el default, un payload al que le falte el campo
    muere aquí con «Los datos no son válidos: Required» — que no dice qué
    falta ni a quién le falta, y fue justo lo que salió en pantalla al probar
    la emisión el 21/09.

    Una validación de forma nunca debería contestar por una regla de negocio.
  */
  guias: z.array(z.string().uuid()).max(50).default([]),
  /**
   * La orden de compra del cliente, tal como la manda él.
   *
   * Willy, 16/09 (46:40): *«me da campos para digitar a mano el número de guía
   * y el número de orden de compra»*, y el motivo es de calendario: la O/C
   * llega CUANDO EL CLIENTE CONFIRMA, después de cotizar. Antes solo se podía
   * heredar la de la cotización, que casi nunca existía.
   *
   * Texto libre a propósito: *«algunos piden que le registre solamente los
   * números significativos, los últimos, el 345 nada más»*. Validar un formato
   * sería inventarse una regla que el cliente no sigue.
   */
  // Hasta 20: es lo que admite SUNAT en el XML (an..20), y desde el 28/12 la
  // orden viaja en el XML, no solo en el papel.
  orden_compra_cliente: z
    .string()
    .trim()
    .max(20, "La orden de compra admite hasta 20 caracteres: es lo que acepta SUNAT.")
    .nullable(),
  /**
   * ¿El documento impreso lleva al pie las cuentas para pagar?
   *
   * Willy, 07/09 (13:21): *«al momento de elaborar la factura tiene un botón
   * que se puede activar o no, según tú desees, para que figure en la factura
   * los números de cuenta»* — *«a veces ocupa mucho espacio, a veces no es
   * necesario»*.
   *
   * La columna existe desde la 029 y el documento la imprime desde entonces;
   * lo que no había era el botón. `emitir_comprobante` no la leía hasta la
   * 071, así que salían siempre.
   */
  mostrar_cuenta: z.boolean(),
  /**
   * Mandarlo a SUNAT en cuanto se emita, sin tener que ir a la ficha.
   *
   * El envío sigue siendo un paso APARTE en la base de datos y eso no cambia:
   * el comprobante nace `pendiente` y se manda después. Lo que esto hace es
   * encadenar los dos desde el mismo botón, porque son un solo gesto para
   * quien factura y dos pantallas distintas hasta hoy.
   *
   * Si el envío falla, la emisión NO se deshace: el correlativo ya se gastó y
   * el documento existe. Se dice lo que pasó y se reintenta desde la ficha.
   */
  enviar_sunat: z.boolean(),
  /**
   * Si se emite desde un borrador (176), cuál: emitido, se borra. Solo eso;
   * lo que se emite es lo que viene arriba, como siempre.
   */
  borrador_id: z.string().uuid().nullable().optional(),
});

export type ResultadoEmision =
  | {
      ok: true;
      id: string;
      numero: string;
      total: number;
      /**
       * Qué pasó con el envío, si se pidió.
       *
       * `null` = no se pidió mandarlo. Se distingue de «se pidió y falló»
       * a propósito: son dos situaciones distintas y la pantalla las tiene
       * que contar distinto.
       */
      envio: { ok: boolean; mensaje: string } | null;
    }
  | { ok: false; error: string; bloqueos?: string[] };

export async function emitirComprobante(
  _previo: ResultadoEmision | null,
  formData: FormData,
): Promise<ResultadoEmision> {
  const perfil = await perfilActual();
  if (!perfil || !perfil.activo) return { ok: false, error: "Hay que iniciar sesión." };
  const negado = await sinPermiso("facturacion", "crear");
  if (negado) {
    return { ok: false, error: negado };
  }

  const crudo = formData.get("comprobante");
  if (typeof crudo !== "string") {
    return { ok: false, error: "No llegaron los datos del comprobante." };
  }

  let datos: z.infer<typeof esquema>;
  try {
    datos = esquema.parse(JSON.parse(crudo));
  } catch (e) {
    const detalle = e instanceof z.ZodError ? e.issues[0]?.message : "formato inesperado";
    return { ok: false, error: `Los datos no son válidos: ${detalle}.` };
  }

  // La cotización se relee del servidor y NO se acepta del formulario: los
  // importes que van a acabar en un documento fiscal no pueden venir del
  // navegador.
  // La MISMA lectura que la pantalla: las cantidades del formulario viajan
  // por posición, y si las líneas se leyeran distinto se cruzarían.
  const cotizacion = await cotizacionParaFacturar(datos.cotizacion_id);
  if (!cotizacion.ok) return { ok: false, error: cotizacion.error };
  if (!cotizacion.datos) return { ok: false, error: "La cotización no existe." };

  const cot = cotizacion.datos;

  // La O/C del cliente es opcional, en la guía y en la factura (22/12).
  const bloqueos = bloqueosEmision(cot, datos.tipo);
  if (bloqueos.length > 0) {
    return {
      ok: false,
      error: "No se puede emitir todavía.",
      bloqueos: bloqueos.map((b) => b.mensaje),
    };
  }

  /*
    Que EXISTA una guía no basta: hay que decir cuál ampara esta factura.

    `bloqueosEmision` ya comprobó que la cotización tenga alguna emitida. Esto
    comprueba lo otro: que en esta emisión se haya marcado al menos una. Son
    dos cosas distintas y las dos se pueden incumplir — la pantalla las marca
    todas de entrada, pero desmarcarlas es un clic, y esta Server Action es un
    endpoint público al que se puede llamar sin pantalla ninguna.

    Y hay que decir cuál porque el número sale IMPRESO en el comprobante: es
    el dato que amarra el papel que cobra con el papel que viajó.
  */
  if (datos.guias.length === 0) {
    return {
      ok: false,
      error: "No se puede emitir todavía.",
      bloqueos: [
        "Marca la guía de remisión que ampara esta factura. Su número sale impreso en el comprobante.",
      ],
    };
  }

  // La serie tiene que casar con el tipo: SUNAT exige F para factura y B para
  // boleta, y un cruce se rechaza con el correlativo ya gastado.
  const inicial = datos.tipo === "factura" ? "F" : "B";
  if (datos.serie && !datos.serie.startsWith(inicial)) {
    return {
      ok: false,
      error: `Una ${datos.tipo} tiene que ir en una serie que empiece por ${inicial}.`,
    };
  }

  /*
    La factura sale en la serie PREDETERMINADA de su tipo (B1, 28/10), la de
    «Series y correlativos», como las notas, la guía y la cotización. Ya no
    la decide el campo «Serie factura» de las credenciales.

    Lo que manda la pantalla solo sirve para comprobar que se emite lo que se
    vio: si alguien cambió la predeterminada entre medias, se para y se dice,
    en vez de numerar en otra serie que la que enseñaba la vista previa.
  */
  let serieEmision: string | null = null;
  if (datos.tipo === "factura") {
    const pred = await serieFacturaPredeterminada();
    if (!pred) {
      return {
        ok: false,
        error:
          "No hay serie de factura por defecto. Márcala con «Usar por defecto» en Configuración › SUNAT y numeración.",
      };
    }
    if (datos.serie && datos.serie !== pred.serie) {
      return {
        ok: false,
        error: `La serie por defecto cambió a ${pred.serie} mientras preparabas esta factura. Vuelve a cargar la pantalla para emitirla en ${pred.serie}.`,
      };
    }
    serieEmision = pred.serie;
  } else {
    serieEmision = datos.serie ?? null;
  }

  // Lo que de verdad se va a emitir: lo pedido, recortado contra lo
  // pendiente que acaba de releerse del servidor. `l.cantidad` YA es el
  // pendiente sin pasar de lo que salió en las guías libres (157), así que
  // este `min` es el techo.
  const aEmitir = cot.lineas
    .map((l, i) => {
      const pedido = datos.cantidades?.[i];
      const cantidad =
        pedido === undefined || !Number.isFinite(pedido)
          ? l.cantidad
          : Math.min(Math.max(pedido, 0), l.cantidad);
      // 208: con su desglose en piezas, si lo lleva, sobre lo que se factura.
      return conSusPiezas({ ...l, cantidad });
    })
    .filter((l) => l.cantidad > 0);

  if (aEmitir.length === 0) {
    return { ok: false, error: "No hay nada que facturar: todas las cantidades están en cero." };
  }

  /*
    Y que cuadre con las guías MARCADAS (157), con la misma regla que enseña
    la pantalla. Hasta el 27/10 esto recortaba en silencio contra ellas: la
    previa aprobada decía 3 y salía una factura de 1. Lo que se emite tiene
    que ser lo que se vio, así que se rechaza y se dice por qué.
  */
  const descuadre = cuadreConGuias(cot, aEmitir, datos.guias);
  if (descuadre.length > 0) {
    return {
      ok: false,
      error: "La factura no cuadra con las guías marcadas.",
      bloqueos: descuadre.map((b) => b.mensaje),
    };
  }

  const alCredito = datos.condicion_pago === "credito" && datos.dias_credito > 0;
  const vencimiento = alCredito
    ? vencimientoDe(datos.fecha_emision, datos.dias_credito)
    : null;

  /*
    El cambio de SUNAT del día, para la factura en dólares (148).

    Lo pide el contador, no SUNAT: el Registro de Ventas va en soles y cada
    factura en dólares se lleva a soles con el venta publicado el día de
    emisión. Se pregunta aquí porque es el único momento en que se sabe la
    fecha y hay alguien con sesión.

    Es una ayuda y no una puerta: si SUNAT no contesta o se acabó la cuota,
    la factura sale igual, sin cambio, y se completa después. No se deja de
    vender por un dato contable.
  */
  let tipoCambioSunat: number | null = null;
  if (cot.moneda !== "PEN") {
    const tc = await consultarTipoCambio(datos.fecha_emision);
    if (tc.ok) tipoCambioSunat = tc.venta;
  }

  try {
    const supabase = await clienteServidor();

    const payload = {
      tipo: datos.tipo,
      // `null` → la base toma la predeterminada de su tipo (138).
      serie: serieEmision,
      cliente_id: cot.cliente_id,
      cotizacion_id: cot.id,
      // Lo que dice el campo, tal cual. Ya viene propuesta de la guía o de
      // la cotización; volver a ponerla aquí imprimiría una que la persona
      // borró y no vio (30/11).
      orden_compra_cliente: datos.orden_compra_cliente,
      fecha_emision: datos.fecha_emision,
      condicion_pago: datos.condicion_pago,
      dias_credito: alCredito ? datos.dias_credito : 0,
      fecha_vencimiento: vencimiento,
      observaciones: datos.observaciones,
      // Lo lee `emitir_comprobante` desde la 071. Antes se quedaba en el
      // `default true` del esquema y las cuentas salían siempre.
      mostrar_cuenta: datos.mostrar_cuenta,
      // En soles la base usa el cambio de la cotización y esto lo ignora.
      tipo_cambio_sunat: tipoCambioSunat,
      // Siempre falso: el stock salió con la guía (ver el esquema).
      descargar_stock: false,
      /*
        Solo `aplica`. El porcentaje y el monto los pone la base.

        Y la boleta no retiene nunca: `emitir_comprobante` fuerza el `false`
        para `v_tipo = 'boleta'` y la tabla lo respalda con
        `comp_boleta_sin_spot`. No se comprueba aquí para no tener la misma
        regla escrita en dos sitios que mañana se separan.
      */
      retencion: { aplica: datos.retencion_aplica },
      /*
        Las guías que ampara.

        `emitir_comprobante` las exige desde la 089 —sin guía no se factura, y
        esa regla tenía que bajar a la base porque la función es
        `security definer` y se llega a ella por PostgREST sin pasar por
        ninguna pantalla—, y desde la 146 escribe también el vínculo, en la
        misma transacción.

        Si esto faltara, la base rechazaría TODAS las facturas. Van juntos.
      */
      guias: datos.guias,
      items: aEmitir.map((l) => ({
        producto_id: l.producto_id,
        codigo: l.codigo,
        descripcion: l.descripcion,
        unidad_codigo: l.unidad,
        cantidad: l.cantidad,
        valor_unitario: l.valor_unitario,
        descuento_pct: l.descuento_pct,
      })),
      // Las cuotas se mandan porque SUNAT exige el cronograma desde 2022: sin
      // él, un comprobante al crédito se rechaza con el error 3251. La función
      // comprueba que sumen el total antes de guardar.
      //
      // El total se calcula sobre lo que SE EMITE, no sobre el de la
      // cotización. Antes se usaba `cot.total` con la nota de que «es el
      // mismo»; desde la 047 puede no serlo —se factura lo confirmado, y en
      // partes— y un cronograma que no cuadra hace fallar la emisión entera
      // con un error que no le dice nada a nadie.
      cuotas: alCredito
        ? cuotasDe(totalesDe(aEmitir).total, datos.dias_credito, datos.fecha_emision).map((c) => ({
            numero: c.numero,
            monto: c.monto,
            fecha_vencimiento: c.vencimiento,
          }))
        : [],
    };

    const { data, error } = await supabase.rpc("emitir_comprobante", {
      p_datos: payload as unknown as Json,
    });
    if (error) return { ok: false, error: error.message };

    const r = data as unknown as { id: string; numero: string; total: number };

    /*
      Las guías que ampara las vincula `emitir_comprobante` en la misma
      transacción (146). Antes iban aquí, en una RPC aparte, y desde la 137 esa
      RPC las rechazaba siempre —el comprobante nace 'pendiente' y ella solo
      acepta 'no_enviado'— sin que nadie mirara el error: la misma guía se
      podía facturar dos veces.
    */
    if (datos.guias.length > 0) revalidatePath("/guias");

    // Emitido: el borrador ya no tiene nada que revisar. Si no se pudiera
    // borrar, la factura ya existe igual; queda un borrador de más, que se
    // borra a mano y no gasta nada.
    if (datos.borrador_id) await supabase.from("facturas_borrador").delete().eq("id", datos.borrador_id);

    revalidatePath("/facturacion");
    revalidatePath("/cotizaciones");
    revalidatePath("/pedidos");
    revalidatePath(`/cotizaciones/${cot.id}`);
    revalidatePath("/dashboard");

    /*
      Y si se pidió, mandarlo, sin salir de aquí.

      Va DESPUÉS de `revalidatePath` y fuera de cualquier vuelta atrás: el
      comprobante ya existe y el correlativo ya se gastó. Si el envío falla,
      lo que hay es un documento emitido y pendiente —que es un estado
      previsto y normal, se emite sin certificado desde el primer día—, no
      una emisión que haya que deshacer.

      Por eso el fallo del envío no convierte esto en `ok: false`: decir que
      no se emitió cuando sí se emitió mandaría a emitirlo otra vez, y eso sí
      gastaría un segundo correlativo por nada.
    */
    let envio: { ok: boolean; mensaje: string } | null = null;
    if (datos.enviar_sunat) {
      const datosEnvio = new FormData();
      datosEnvio.set("id", r.id);
      const e = await enviarASunat(null, datosEnvio);

      envio = e.ok
        ? {
            ok: e.aceptado,
            mensaje: e.mensaje,
          }
        : { ok: false, mensaje: e.error };

      revalidatePath(`/facturacion/${r.id}`);
    }

    return {
      ok: true,
      id: r.id,
      numero: r.numero,
      total: Number(r.total ?? 0),
      envio,
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "No se pudo emitir el comprobante.",
    };
  }
}
