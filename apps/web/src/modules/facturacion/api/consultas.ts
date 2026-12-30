import "server-only";

import { redondear2 } from "@rodatech/config";
import { cursorDe, filtroCursor } from "@/lib/orden-reciente";
import { clienteServidor } from "@rodatech/db/servidor";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@rodatech/db/tipos";

type ClienteBase = SupabaseClient<Database>;

import { fallo } from "@/lib/errores";
import { medidaDeFila } from "@/lib/medida";
import { condicionDePago } from "@/lib/condicion-pago";
import { ESTADOS_RETENCION } from "@/modules/cobranzas/dominio/tipos";

import { despachadoPorLinea, totalesDe, type FilaDespacho } from "../dominio/emision";

import type {
  ComprobanteDetalle,
  ComprobanteLista,
  CotizacionFacturable,
  EstadoComprobante,
  EstadoSunat,
  FiltrosComprobantes,
  GuiaDelCliente,
  LineaComprobante,
  TipoComprobante,
} from "../dominio/tipos";

/**
 * Lo que queda por facturar de una línea de cotización.
 *
 * El techo es lo que el cliente CONFIRMÓ (`cantidad_aprobada`, migración 041),
 * no lo que se cotizó. Ese era el fallo que arregla la 047: al cliente que
 * confirmaba 4 de 6 se le emitía un comprobante por 6.
 *
 * `cantidad_aprobada` en null significa «todavía no ha contestado». No puede
 * caer a cero —una cotización que se factura es que se aprobó— así que se cae
 * a lo cotizado, que es lo que hacía el sistema entero antes de la 041.
 */
const pendienteDe = (l: {
  cantidad: number;
  cantidad_aprobada: number | null;
  cantidad_atendida: number | null;
}): number =>
  Math.max(
    Number(l.cantidad_aprobada ?? l.cantidad ?? 0) - Number(l.cantidad_atendida ?? 0),
    0,
  );

export const POR_PAGINA = 30;

export type Resultado<T> =
  | { ok: true; datos: T }
  | { ok: false; error: string };

/** Los valores que de verdad acepta cada enum de Postgres. */
const TIPOS = ["factura", "boleta", "nota_credito", "nota_debito"] as const;
const ESTADOS = ["emitido", "pagado", "anulado", "vencido"] as const;
const SUNAT = [
  "no_enviado",
  "pendiente",
  "enviado",
  "aceptado",
  "observado",
  "rechazado",
  "baja_solicitada",
  "baja_aceptada",
] as const;

/**
 * Listado de comprobantes.
 *
 * Keyset sobre (`fecha_emision`, `numero`) descendente, y el cursor lleva
 * los dos: `2026-10-05|F002-00000561`.
 *
 * Era solo sobre `numero`, y «FC02-…» va DESPUÉS que «F002-…» como texto:
 * con el histórico cargado (07/10), la lista abría con las cuatro notas de
 * crédito —la más reciente, de septiembre— y la última factura salía la
 * quinta. Una lista de facturas abre por la última que se emitió.
 *
 * `comprobantes` tiene DOS claves ajenas a `perfiles` (vendedor y anulado_por),
 * así que la relación se nombra explícitamente o PostgREST responde PGRST201.
 */
export async function listarComprobantes(
  filtros: FiltrosComprobantes,
): Promise<
  Resultado<{
    filas: ComprobanteLista[];
    siguiente: string | null;
    anterior: string | null;
  }>
> {
  try {
    const supabase = await clienteServidor();

    /*
      Ir hacia atrás es el mismo keyset del revés.

      Se pide lo que está POR ENCIMA del cursor, en orden ascendente, y al
      final se le da la vuelta al array. Es lo que faltaba desde siempre: la
      paginación solo sabía avanzar, y `cursorAnterior` se pasaba como `null`
      en las diez tablas del ERP.
    */
    const atras = filtros.direccion === "ant" && Boolean(filtros.cursor);

    let consulta = supabase
      .from("comprobantes")
      .select(
        `id, creado_en, tipo, numero, fecha_emision, fecha_vencimiento, total, pagado, saldo,
         estado, estado_sunat, moneda, tipo_cambio, pen_total,
         clientes(razon_social, numero_documento),
         cotizaciones(numero),
         perfiles!comprobantes_vendedor_id_fkey(nombre)`,
      )
      // Lo último arriba: fecha y, dentro del día, el correlativo (24/11, ver lib/orden-reciente).
      .order("fecha_emision", { ascending: atras })
      .order("numero", { ascending: atras })
      .order("creado_en", { ascending: atras })
      .limit((filtros.limite ?? POR_PAGINA) + 1);

    const desdeCursor = filtroCursor(filtros.cursor, atras, "fecha_emision");
    if (desdeCursor) consulta = consulta.or(desdeCursor);
    if (filtros.cliente) consulta = consulta.eq("cliente_id", filtros.cliente);
    // La serie llega de la URL: solo letras y cifras, o no se filtra.
    if (filtros.serie && /^[A-Z0-9]{2,4}$/.test(filtros.serie)) consulta = consulta.eq("serie", filtros.serie);

    if (filtros.desde) consulta = consulta.gte("fecha_emision", filtros.desde);
    if (filtros.hasta) consulta = consulta.lte("fecha_emision", filtros.hasta);

    const tipo = TIPOS.find((t) => t === filtros.tipo);
    if (tipo) consulta = consulta.eq("tipo", tipo);
    const estado = ESTADOS.find((e) => e === filtros.estado);
    if (estado) consulta = consulta.eq("estado", estado);
    const sunat = SUNAT.find((s) => s === filtros.sunat);
    if (sunat) consulta = consulta.eq("estado_sunat", sunat);
    // Por el estado de su retención (175), el mismo que ve Cobranzas: las
    // facturas del Excel cuentan si se les cobró una retención. Son pocas,
    // así que se buscan antes en la vista y se filtra por id.
    const estadoCr = ({ sin: "falta_cr", falta: "falta_cr", por_cobrar: "por_cobrar", recibido: "cr_recibido" } as const)[
      filtros.cr as "sin" | "falta" | "por_cobrar" | "recibido"
    ];
    if (estadoCr) {
      const { data: conEse } = await supabase
        .from("v_retenciones")
        .select("comprobante_id")
        .eq("estado_retencion", estadoCr);
      const ids = (conEse ?? []).map((r) => String(r.comprobante_id));
      // Sin ninguna, un id que no existe: `in ()` vacío no lo acepta PostgREST.
      consulta = consulta.in("id", ids.length > 0 ? ids : ["00000000-0000-0000-0000-000000000000"]);
    }

    if (filtros.q) {
      /*
        También por el NOMBRE del cliente (auditoría 14/10): «OVOSUR» no
        encontraba nada, y es lo primero que escribe Willy. PostgREST no deja
        un `or` sobre la tabla embebida, así que se buscan antes los clientes.
      */
      const q = filtros.q.replace(/[,()]/g, " ").trim();
      const { data: clientes } = await supabase
        .from("clientes")
        .select("id")
        .ilike("razon_social", `%${q}%`)
        .limit(50);
      const ids = (clientes ?? []).map((c) => c.id as string);
      consulta = consulta.or(
        [`numero.ilike.%${q}%`, `orden_compra_cliente.ilike.%${q}%`, ...(ids.length > 0 ? [`cliente_id.in.(${ids.join(",")})`] : [])].join(","),
      );
    }

    const { data, error } = await consulta;
    if (error) return fallo(error, "facturacion/listarComprobantes");

    const crudas = (data ?? []) as unknown as Array<
      Record<string, unknown> & {
        clientes: { razon_social: string; numero_documento: string | null } | null;
        cotizaciones: { numero: string } | null;
        perfiles: { nombre: string } | null;
      }
    >;

    const todas: ComprobanteLista[] = crudas.map((c) => {
      // En soles (116), la fila en soles: total guardado y saldo al mismo cambio.
      const tc = c.moneda === "PEN" && c.pen_total != null ? Number(c.tipo_cambio) : 0;
      const totalDoc = tc > 0 ? Number(c.pen_total) : Number(c.total ?? 0);
      const saldoDoc =
        tc > 0
          ? Number(c.saldo ?? 0) <= 0 || !(Number(c.total) > 0)
            ? 0
            : Math.min(totalDoc, Math.round(((totalDoc * Number(c.saldo)) / Number(c.total)) * 100) / 100)
          : Number(c.saldo ?? 0);
      return {
      id: String(c.id),
      tipo: c.tipo as TipoComprobante,
      numero: String(c.numero),
      fecha_emision: String(c.fecha_emision),
      fecha_vencimiento: (c.fecha_vencimiento as string | null) ?? null,
      cliente: c.clientes?.razon_social ?? null,
      cliente_documento: c.clientes?.numero_documento ?? null,
      cotizacion_numero: c.cotizaciones?.numero ?? null,
      total: totalDoc,
      pagado: Math.round((totalDoc - saldoDoc) * 100) / 100,
      saldo: saldoDoc,
      moneda: tc > 0 ? "PEN" : "USD",
      estado_retencion: null,
      estado: c.estado as EstadoComprobante,
      estado_sunat: c.estado_sunat as EstadoSunat,
      vendedor: c.perfiles?.nombre ?? null,
      };
    });

    /*
      El corte usa el MISMO número que el límite.

      Aquí estaba la segunda mitad del fallo del selector de filas: se pedían
      `limite + 1` para saber si hay siguiente, pero se cortaba por
      `POR_PAGINA` —una constante— así que con 25 pedidas se pintaban 26.
    */
    const porPagina = filtros.limite ?? POR_PAGINA;
    const hayMas = todas.length > porPagina;
    const recortadas = hayMas ? todas.slice(0, porPagina) : todas;

    /*
      Yendo hacia atrás, la fila «de más» es la que sobra por ARRIBA y el orden
      viene invertido. Se recorta primero y se da la vuelta después: al revés
      se descartaría la fila equivocada.
    */
    const sinRetencion = atras ? [...recortadas].reverse() : recortadas;

    // La retención de las facturas de la página (175): una consulta, por id.
    const { data: rets } = await supabase
      .from("v_retenciones")
      .select("comprobante_id, estado_retencion")
      .in("comprobante_id", sinRetencion.length > 0 ? sinRetencion.map((f) => f.id) : ["00000000-0000-0000-0000-000000000000"]);
    const estadoDe = new Map((rets ?? []).map((r) => [String(r.comprobante_id), r.estado_retencion]));
    const filas = sinRetencion.map((f) => ({
      ...f,
      estado_retencion: ESTADOS_RETENCION.find((e) => e === estadoDe.get(f.id)) ?? null,
    }));

    const claves = new Map(
      crudas.map((c) => [String(c.id), { fecha: String(c.fecha_emision), creado: String(c.creado_en), numero: String(c.numero) }]),
    );
    const primera = cursorDe(claves.get(filas[0]?.id ?? ""));
    const ultima = cursorDe(claves.get(filas[filas.length - 1]?.id ?? ""));

    return {
      ok: true,
      datos: {
        filas,
        /*
          Yendo hacia atrás siempre hay siguiente —se viene de ahí—; yendo
          hacia adelante, siempre hay anterior salvo en la primera página. Sin
          esto, el botón contrario al que se acaba de pulsar se apaga.
        */
        siguiente: atras ? ultima : hayMas ? ultima : null,
        anterior: atras ? (hayMas ? primera : null) : filtros.cursor ? primera : null,
      },
    };
  } catch (e) {
    return fallo(e, "facturacion/listarComprobantes");
  }
}

/** La ficha de un comprobante, con sus líneas. */
export async function detalleComprobante(
  id: string,
  /** Sin sesión (el reenvío automático a SUNAT, 183) se lee con el de servicio. */
  cliente?: ClienteBase,
): Promise<Resultado<ComprobanteDetalle | null>> {
  try {
    const supabase = cliente ?? (await clienteServidor());

    /*
      `guias_remision` se pide con el nombre de la clave delante, y no puede
      ir sin él: desde la 084 hay DOS caminos entre comprobantes y guías —la
      columna vieja `guia_id` y la tabla `comprobante_guias`—, y ante dos
      PostgREST no elige, tumba la consulta entera (PGRST201). Se vio el
      21/09: la factura se emitía bien y su ficha no cargaba.
    */
    const { data, error } = await supabase
      .from("comprobantes")
      .select(
        `id, tipo, serie, correlativo, numero, cliente_id, cotizacion_id,
         orden_compra_cliente, referencia_id, motivo_nota_codigo,
         fecha_emision, fecha_vencimiento, condicion_pago, dias_credito,
         mostrar_cuenta,
         op_gravada, op_exonerada, op_inafecta, descuento_global, igv, total,
         total_letras, pagado, saldo, estado, estado_sunat, baja_rechazada_por_plazo,
         sunat_codigo_respuesta, sunat_mensaje, sunat_enviado_en, sunat_hash_cdr,
         detraccion_aplica, detraccion_porcentaje, detraccion_monto, detraccion_codigo,
         retencion_aplica, retencion_monto,
         moneda, tipo_cambio, pen_gravada, pen_descuento, pen_igv, pen_total, pen_retencion,
         observaciones, motivo_anulacion, creado_en,
         clientes(razon_social, numero_documento, tipo_documento, direccion, email),
         cotizaciones(numero), pedidos(id, numero),
         guias_remision!comprobantes_guia_id_fkey(numero),
         comprobante_guias(orden, guias_remision(numero)),
         comprobante_cuotas(numero, fecha_vencimiento, monto, pagado),
         perfiles!comprobantes_vendedor_id_fkey(nombre),
         comprobante_items(
           id, producto_id, orden, codigo, marca, descripcion, unidad_codigo,
           cantidad, valor_unitario, descuento_pct, importe
         )`,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) return fallo(error, "facturacion/detalleComprobante");
    if (!data) return { ok: true, datos: null };

    const c = data as unknown as Record<string, unknown> & {
      clientes: {
        razon_social: string;
        numero_documento: string | null;
        tipo_documento: string | null;
        direccion: string | null;
        email: string | null;
      } | null;
      cotizaciones: { numero: string } | null;
      perfiles: { nombre: string } | null;
      comprobante_items: Array<{
        id: string;
        producto_id: string | null;
        orden: number;
        codigo: string | null;
        marca: string | null;
        descripcion: string | null;
        unidad_codigo: string | null;
        cantidad: number;
        valor_unitario: number;
        descuento_pct: number;
        importe: number | null;
      }> | null;
    };

    // El número del documento referenciado por una nota se pide aparte: la
    // autorreferencia de `comprobantes` a sí misma se puede anidar, pero
    // hacerlo aquí obliga a desambiguar tres relaciones en el mismo select y
    // el resultado es ilegible por ahorrar una consulta que casi nunca ocurre.
    let referenciaNumero: string | null = null;
    if (c.referencia_id) {
      const { data: ref } = await supabase
        .from("comprobantes")
        .select("numero")
        .eq("id", c.referencia_id as string)
        .maybeSingle();
      referenciaNumero = ref?.numero ?? null;
    }

    const lineas: LineaComprobante[] = (c.comprobante_items ?? [])
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((i) => ({
        id: String(i.id),
        producto_id: i.producto_id,
        codigo: i.codigo ?? "—",
        descripcion: i.descripcion ?? "—",
        unidad: i.unidad_codigo ?? "NIU",
        cantidad: Number(i.cantidad ?? 0),
        valor_unitario: Number(i.valor_unitario ?? 0),
        marca: (i.marca as string | null) ?? null,
        descuento_pct: Number(i.descuento_pct ?? 0),
        // `importe` es columna generada: se usa la de la base, no se recalcula.
        importe: Number(i.importe ?? 0),
      }));

    return {
      ok: true,
      datos: {
        id: String(c.id),
        tipo: c.tipo as TipoComprobante,
        serie: String(c.serie),
        correlativo: Number(c.correlativo),
        numero: String(c.numero),
        cliente_id: String(c.cliente_id),
        cliente: c.clientes?.razon_social ?? null,
        cliente_documento: c.clientes?.numero_documento ?? null,
        cliente_tipo_documento: c.clientes?.tipo_documento ?? null,
        cliente_direccion: c.clientes?.direccion ?? null,
        cliente_email: c.clientes?.email ?? null,
        cotizacion_id: (c.cotizacion_id as string | null) ?? null,
        cotizacion_numero: c.cotizaciones?.numero ?? null,
        pedido: (c.pedidos as { id: string; numero: string } | null) ?? null,
        orden_compra_cliente: (c.orden_compra_cliente as string | null) ?? null,
        referencia_id: (c.referencia_id as string | null) ?? null,
        referencia_numero: referenciaNumero,
        motivo_nota_codigo: (c.motivo_nota_codigo as string | null) ?? null,
        fecha_emision: String(c.fecha_emision),
        fecha_vencimiento: (c.fecha_vencimiento as string | null) ?? null,
        condicion_pago: String(c.condicion_pago ?? "contado"),
        // La moneda del documento, desde la 116 (antes era siempre "USD": la
        // columna no existía). El pie la usa para ordenar las cuentas.
        moneda: c.moneda === "PEN" ? "PEN" : "USD",
        tipo_cambio: Number(c.tipo_cambio) > 0 ? Number(c.tipo_cambio) : null,
        pen:
          c.moneda === "PEN" && c.pen_total != null
            ? {
                gravada: Number(c.pen_gravada ?? 0),
                descuento: Number(c.pen_descuento ?? 0),
                igv: Number(c.pen_igv ?? 0),
                total: Number(c.pen_total ?? 0),
                retencion: Number(c.pen_retencion ?? 0),
              }
            : null,
        // Por defecto SÍ, como decidió la 029: Willy dijo que es «una
        // práctica recomendable que ya lleve pre-impresa la cuenta».
        mostrar_cuenta: c.mostrar_cuenta !== false,
        /*
          Todas las guías que ampara, no solo la primera.

          `comprobantes.guia_id` conserva la primera —es lo que mantiene la
          protección de no anular una guía facturada— y `comprobante_guias`
          tiene las demás desde la 084. Si hay varias se imprimen separadas
          por coma; si la tabla está vacía se cae a la columna, que es como
          quedaron las facturas anteriores a la 084.
        */
        guia_numero: (() => {
          const varias = ((c.comprobante_guias ?? []) as GuiaVinculada[])
            .slice()
            .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
            .map((g) => g.guias_remision?.numero)
            .filter((n): n is string => Boolean(n));
          if (varias.length > 0) return varias.join(", ");
          return (c.guias_remision as { numero?: string } | null)?.numero ?? null;
        })(),
        // Ordenadas por número, que es como se leen: la 1 vence antes que la 2.
        cuotas: ((c.comprobante_cuotas ?? []) as Record<string, unknown>[])
          .map((q) => ({
            numero: Number(q.numero ?? 0),
            fecha_vencimiento: String(q.fecha_vencimiento),
            monto: Number(q.monto ?? 0),
            pagado: Number(q.pagado ?? 0),
          }))
          .sort((a, b) => a.numero - b.numero),
        dias_credito: Number(c.dias_credito ?? 0),
        op_gravada: Number(c.op_gravada ?? 0),
        op_exonerada: Number(c.op_exonerada ?? 0),
        op_inafecta: Number(c.op_inafecta ?? 0),
        descuento_global: Number(c.descuento_global ?? 0),
        igv: Number(c.igv ?? 0),
        total: Number(c.total ?? 0),
        total_letras: (c.total_letras as string | null) ?? null,
        pagado: Number(c.pagado ?? 0),
        saldo: Number(c.saldo ?? 0),
        estado: c.estado as EstadoComprobante,
        estado_sunat: c.estado_sunat as EstadoSunat,
        baja_rechazada_por_plazo: Boolean((c as { baja_rechazada_por_plazo?: boolean | null }).baja_rechazada_por_plazo),
        sunat_codigo_respuesta: (c.sunat_codigo_respuesta as string | null) ?? null,
        sunat_mensaje: (c.sunat_mensaje as string | null) ?? null,
        sunat_enviado_en: (c.sunat_enviado_en as string | null) ?? null,
        sunat_hash_cdr: (c.sunat_hash_cdr as string | null) ?? null,
        detraccion_aplica: Boolean(c.detraccion_aplica),
        detraccion_porcentaje: Number(c.detraccion_porcentaje ?? 0),
        detraccion_monto: Number(c.detraccion_monto ?? 0),
        detraccion_codigo: (c.detraccion_codigo as string | null) ?? null,
        retencion_aplica: Boolean(c.retencion_aplica),
        retencion_monto: Number(c.retencion_monto ?? 0),
        vendedor: c.perfiles?.nombre ?? null,
        observaciones: (c.observaciones as string | null) ?? null,
        motivo_anulacion: (c.motivo_anulacion as string | null) ?? null,
        creado_en: String(c.creado_en),
        lineas,
      },
    };
  } catch (e) {
    return fallo(e, "facturacion/detalleComprobante");
  }
}

/**
 * Cotizaciones aprobadas que todavía no se han facturado.
 *
 * Es de donde nace un comprobante. Salen las que tienen algo PENDIENTE de
 * facturar, que desde la 047 no es lo mismo que «las que no tienen ninguna
 * factura»: una cotización se puede entregar en dos veces.
 *
 * Facturar dos veces lo mismo lo impide `cantidad_atendida`, y lo vigila
 * también un check en la base. No hace falta esconder la cotización entera
 * para eso, y esconderla dejaba la segunda mitad sin forma de emitirse.
 */
export async function cotizacionesFacturables(): Promise<
  Resultado<{ id: string; numero: string; fecha: string; cliente: string; total: number }[]>
> {
  try {
    const supabase = await clienteServidor();

    const { data, error } = await supabase
      .from("cotizaciones")
      .select(
        `id, numero, fecha, total, clientes(razon_social),
         cotizacion_items(cantidad, cantidad_aprobada, cantidad_atendida,
                          valor_unitario, descuento_pct)`,
      )
      .eq("estado", "aprobada")
      .order("numero", { ascending: false })
      .limit(100);

    if (error) return fallo(error, "facturacion/cotizacionesFacturables");

    const filas = (data ?? []) as unknown as Array<
      Record<string, unknown> & {
        clientes: { razon_social: string } | null;
        cotizacion_items: Array<{
          cantidad: number;
          cantidad_aprobada: number | null;
          cantidad_atendida: number | null;
          valor_unitario: number;
          descuento_pct: number;
        }> | null;
      }
    >;

    return {
      ok: true,
      datos: filas
        .map((c) => {
          const pendientes = (c.cotizacion_items ?? [])
            .map((l) => ({ ...l, cantidad: pendienteDe(l) }))
            .filter((l) => l.cantidad > 0);
          return { c, pendientes };
        })
        // Se queda lo que TIENE algo pendiente, en vez de descartar lo que ya
        // tiene un comprobante.
        //
        // El filtro viejo excluía toda cotización con una factura encima, para
        // no facturar dos veces. Pero desde la 047 se puede facturar en partes,
        // y aquel filtro escondía la segunda mitad para siempre: la cotización
        // se quedaba con 2 unidades vivas que ya no había forma de emitir. Lo
        // que impide facturar de más ahora es `cantidad_atendida`, que es
        // exacto y lo vigila también la base.
        .filter(({ pendientes }) => pendientes.length > 0)
        .map(({ c, pendientes }) => ({
          id: String(c.id),
          numero: String(c.numero),
          fecha: String(c.fecha),
          cliente: c.clientes?.razon_social ?? "—",
          // Lo que queda por facturar, no el total de la cotización: es el
          // número con el que se elige en el desplegable.
          total: totalesDe(pendientes).total,
        })),
    };
  } catch (e) {
    return fallo(e, "facturacion/cotizacionesFacturables");
  }
}

/** Una cotización con todo lo que hace falta para emitir su comprobante. */
/** Una fila de `comprobante_guias` con su guía, tal como llega de PostgREST. */
interface GuiaVinculada {
  orden: number | null;
  guias_remision: { numero: string } | null;
}

/** Lo que PostgREST devuelve de `guias_remision` en la consulta de abajo. */
interface GuiaDeCotizacion {
  id: string;
  numero: string;
  fecha_emision: string;
  estado: string;
  orden_compra_cliente?: string | null;
  comprobante_guias?: { comprobantes: { estado: string; tipo: string; anulada_con_nota?: boolean | null } | null }[] | null;
  guia_items?: { cotizacion_item_id: string | null; producto_id: string; cantidad: number }[] | null;
}

/**
 * Ya ampara una factura o boleta viva: no se vuelve a ofrecer (revisión del 15/10).
 * La que anuló una nota de crédito (01/02) ya no la ampara (212): es la misma
 * regla que `guia_esta_facturada` en la base.
 */
const yaFacturada = (g: GuiaDeCotizacion) =>
  (g.comprobante_guias ?? []).some(
    (x) =>
      x.comprobantes &&
      x.comprobantes.estado !== "anulado" &&
      !x.comprobantes.anulada_con_nota &&
      (x.comprobantes.tipo === "factura" || x.comprobantes.tipo === "boleta"),
  );

/**
 * El tope de cada línea es lo que salió en TODAS las guías emitidas y sin
 * facturar (157). Cuál de ellas ampara la factura lo decide quien emite, y
 * para cuadrarlo va `despacho`: qué lleva cada guía de cada línea. La pantalla
 * y la Server Action lo comprueban igual, con `cuadreConGuias`.
 *
 * Antes la acción releía esto con las guías marcadas y RECORTABA en silencio:
 * la previa enseñaba 3, se marcaba una guía de 1 y salía una factura de 1.
 */
export async function cotizacionParaFacturar(
  id: string,
): Promise<Resultado<CotizacionFacturable | null>> {
  try {
    const supabase = await clienteServidor();

    const { data, error } = await supabase
      .from("cotizaciones")
      .select(
        `id, numero, fecha, cliente_id, orden_compra_cliente, total, moneda, tipo_cambio, condiciones,
         clientes(razon_social, numero_documento, tipo_documento, direccion, condicion_pago, dias_credito, agente_retencion),
         cotizacion_items(
           id, producto_id, orden, codigo, descripcion, unidad_codigo,
           cantidad, cantidad_aprobada, cantidad_atendida,
           valor_unitario, descuento_pct, importe, medida_largo, medida_unidad
         ),
         guias_remision(id, numero, fecha_emision, estado, orden_compra_cliente,
           comprobante_guias(comprobantes(estado, tipo, anulada_con_nota)),
           guia_items(cotizacion_item_id, producto_id, cantidad))`,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) return fallo(error, "facturacion/cotizacionParaFacturar");
    if (!data) return { ok: true, datos: null };

    const c = data as unknown as Record<string, unknown> & {
      clientes: {
        razon_social: string;
        numero_documento: string | null;
        tipo_documento: string | null;
        direccion: string | null;
        condicion_pago: string;
        dias_credito: number;
        agente_retencion: boolean | null;
      } | null;
      cotizacion_items: Array<{
        id: string;
        producto_id: string;
        orden: number;
        codigo: string | null;
        descripcion: string | null;
        unidad_codigo: string | null;
        cantidad: number;
        cantidad_aprobada: number | null;
        cantidad_atendida: number | null;
        valor_unitario: number;
        descuento_pct: number;
        importe: number | null;
        medida_largo: number | null;
        medida_unidad: string | null;
      }> | null;
    };

    const lineasCrudas = (c.cotizacion_items ?? [])
      .slice()
      .sort((a, b) => a.orden - b.orden);

    /*
      Cuánto hay en el estante de cada uno.

      Aparte y no en el `select` de arriba porque `stock` no cuelga de
      `cotizaciones`: PostgREST no sabe llegar de una a la otra. Y si falla, la
      pantalla tiene que abrir igual —se factura sin saber el stock, que es
      exactamente lo que se hacía hasta hoy— así que el error no se propaga.
    */
    const stockPorProducto = new Map<string, number>();
    const idsProducto = [...new Set(lineasCrudas.map((l) => l.producto_id))];
    if (idsProducto.length > 0) {
      const { data: saldos } = await supabase
        .from("stock")
        .select("producto_id, cantidad")
        .in("producto_id", idsProducto);
      for (const s of saldos ?? []) {
        stockPorProducto.set(String(s.producto_id), Number(s.cantidad ?? 0));
      }
    }

    /*
      Cuánto salió en las guías que todavía no ampara ninguna factura (157).

      Se factura lo DESPACHADO, no lo confirmado: con una guía de 1 de 3 se
      facturaban las 3, y la segunda guía —la de las otras 2— se quedaba sin
      facturar para siempre. `emitir_comprobante` lo rechaza en la base con
      la misma cuenta; aquí es para que la pantalla no ofrezca lo que la base
      va a rechazar.

      A diferencia del stock, si esto falla la pantalla NO abre: es un tope, y
      sin él ofrecería facturar de más.
    */
    const guiasLibres = ((c.guias_remision ?? []) as GuiaDeCotizacion[]).filter(
      (g) => g.estado === "emitida" && !yaFacturada(g),
    );
    const filasDe = (guias: GuiaDeCotizacion[]): FilaDespacho[] =>
      guias.flatMap((g) =>
        (g.guia_items ?? []).map((gi) => ({
          guia_id: g.id,
          cotizacion_item_id: gi.cotizacion_item_id,
          producto_id: gi.producto_id,
          cantidad: Number(gi.cantidad ?? 0),
        })),
      );

    // Un kit sale como sus piezas: hace falta cuántas lleva de cada una.
    const piezasDeKit = new Map<string, Map<string, number>>();
    if (idsProducto.length > 0) {
      const { data: kits, error: errKits } = await supabase
        .from("productos")
        .select("id, kit_componentes!kit_componentes_kit_id_fkey(producto_id, cantidad)")
        .in("id", idsProducto)
        .eq("es_kit", true);
      if (errKits) return fallo(errKits, "facturacion/cotizacionParaFacturar/kits");
      const piezasPorKit = new Map<string, Map<string, number>>();
      for (const k of (kits ?? []) as unknown as {
        id: string;
        kit_componentes: { producto_id: string; cantidad: number }[] | null;
      }[]) {
        piezasPorKit.set(
          k.id,
          new Map((k.kit_componentes ?? []).map((p) => [p.producto_id, Number(p.cantidad)])),
        );
      }
      for (const l of lineasCrudas) {
        const piezas = piezasPorKit.get(l.producto_id);
        if (piezas) piezasDeKit.set(l.id, piezas);
      }
    }

    const despachado = despachadoPorLinea(filasDe(guiasLibres), piezasDeKit);
    // Lo que se puede facturar hoy de la línea: lo confirmado y no facturado,
    // sin pasar de lo que salió.
    const facturableDe = (l: (typeof lineasCrudas)[number], porLinea: Map<string, number>) =>
      Math.min(pendienteDe(l), porLinea.get(l.id) ?? 0);

    return {
      ok: true,
      datos: {
        id: String(c.id),
        numero: String(c.numero),
        fecha: String(c.fecha),
        cliente_id: String(c.cliente_id),
        cliente: c.clientes?.razon_social ?? "—",
        cliente_documento: c.clientes?.numero_documento ?? null,
        cliente_tipo_documento: c.clientes?.tipo_documento ?? null,
        cliente_direccion: c.clientes?.direccion ?? null,
        // La de la guía sigue yendo primero (14/10), pero la elige
        // `ordenCompraPropuesta` entre las guías MARCADAS (30/11): aquí se
        // miraban también las ya facturadas.
        orden_compra_cliente: (c.orden_compra_cliente as string | null) ?? null,
        // La factura propone la condición que se ofreció en la cotización
        // («FACTURA A 30 DIAS»), no la de la ficha del cliente (30/12).
        condicion_pago: condicionDePago(c.condiciones as string | null, c.clientes).condicion,
        dias_credito: condicionDePago(c.condiciones as string | null, c.clientes).dias,
        total: Number(c.total ?? 0),
        moneda: c.moneda === "PEN" ? "PEN" : "USD",
        tipo_cambio: Number(c.tipo_cambio) > 0 ? Number(c.tipo_cambio) : null,
        cliente_agente_retencion: Boolean(c.clientes?.agente_retencion),
        lineas_ya_facturadas: lineasCrudas.filter((l) => pendienteDe(l) <= 0).length,
        lineas_sin_despachar: lineasCrudas.filter(
          (l) => pendienteDe(l) > 0 && facturableDe(l, despachado) <= 0,
        ).length,
        /*
          Solo las EMITIDAS. Una guía en borrador no tiene número todavía, y
          una anulada no ampara nada — vincularla sería decir que la
          mercadería viajó con un documento que ya no existe.
        */
        guias: guiasLibres
          .map((g) => ({
            id: g.id,
            numero: g.numero,
            fecha: g.fecha_emision,
            orden_compra_cliente: g.orden_compra_cliente ?? null,
          }))
          .sort((a, b) => a.numero.localeCompare(b.numero)),
        // Las de BORRADOR, solo para poder decir «emite la que ya tienes» en
        // vez de «no hay ninguna» y mandar a hacer una segunda (17/09).
        guias_borrador: ((c.guias_remision ?? []) as GuiaDeCotizacion[])
          .filter((g) => g.estado === "borrador")
          .map((g) => ({ id: g.id, numero: g.numero }))
          .sort((a, b) => a.numero.localeCompare(b.numero)),
        guias_facturadas: ((c.guias_remision ?? []) as GuiaDeCotizacion[])
          .filter((g) => g.estado === "emitida" && yaFacturada(g))
          .map((g) => ({ id: g.id, numero: g.numero }))
          .sort((a, b) => a.numero.localeCompare(b.numero)),
        // Guía por guía, y solo de lo que todavía se debe facturar.
        despacho: guiasLibres.flatMap((g) =>
          [...despachadoPorLinea(filasDe([g]), piezasDeKit)].flatMap(([lineaId, unidades]) => {
            const l = lineasCrudas.find((x) => x.id === lineaId);
            const tope = l ? Math.min(pendienteDe(l), unidades) : 0;
            return l && tope > 0
              ? [{ guia_id: g.id, linea_id: lineaId, codigo: l.codigo ?? "—", unidades: tope }]
              : [];
          }),
        ),
        lineas: lineasCrudas
          // Solo lo que queda por facturar Y ya salió. Una línea ya entregada
          // entera no puede volver a salir en otro comprobante, y una que no
          // ha salido todavía no se factura (157).
          .filter((i) => facturableDe(i, despachado) > 0)
          .map((i) => {
            const cantidad = facturableDe(i, despachado);
            return {
              linea_id: i.id,
              producto_id: i.producto_id,
              codigo: i.codigo ?? "—",
              descripcion: i.descripcion ?? "—",
              unidad: i.unidad_codigo ?? "NIU",
              medida: medidaDeFila(i.medida_largo, i.medida_unidad),
              cantidad,
              cantidad_cotizada: Number(i.cantidad ?? 0),
              cantidad_atendida: Number(i.cantidad_atendida ?? 0),
              stock: stockPorProducto.get(i.producto_id) ?? 0,
              valor_unitario: Number(i.valor_unitario ?? 0),
              descuento_pct: Number(i.descuento_pct ?? 0),
              // El importe se recalcula sobre lo PENDIENTE. El de la tabla
              // es el de la línea entera, y con una factura parcial daría
              // un total que no cuadra con las cantidades que se emiten.
              importe: redondear2(
                cantidad *
                  Number(i.valor_unitario ?? 0) *
                  (1 - Number(i.descuento_pct ?? 0) / 100),
              ),
            };
          }),
      },
    };
  } catch (e) {
    return fallo(e, "facturacion/cotizacionParaFacturar");
  }
}

/**
 * Los motivos de nota del catálogo, para el desplegable.
 *
 * Se traen los DOS tipos de golpe —crédito y débito— y la pantalla filtra: son
 * trece filas en total, y pedirlos otra vez al cambiar de tipo sería un viaje
 * al servidor para nada.
 */
export async function motivosNota(): Promise<
  Resultado<{ codigo: string; descripcion: string; tipo: string }[]>
> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("motivos_nota")
      .select("codigo, descripcion, tipo")
      .eq("activo", true)
      .order("tipo")
      .order("codigo");

    if (error) return fallo(error, "facturacion/motivosNota");
    return {
      ok: true,
      datos: (data ?? []).map((m) => ({
        codigo: String(m.codigo),
        descripcion: String(m.descripcion),
        tipo: String(m.tipo),
      })),
    };
  } catch (e) {
    return fallo(e, "facturacion/motivosNota");
  }
}

/**
 * Cuánto se ha acreditado ya sobre un comprobante con notas de crédito.
 *
 * Sin este dato se podrían emitir dos notas por el total y acabar acreditando
 * el doble de lo que se facturó. Devuelve 0 ante cualquier fallo: la pantalla
 * enseña un aviso, pero la comprobación de verdad la repite la acción antes de
 * emitir.
 */
export async function yaAcreditadoDe(comprobanteId: string): Promise<number> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("comprobantes")
      .select("total")
      .eq("referencia_id", comprobanteId)
      .eq("tipo", "nota_credito")
      .neq("estado", "anulado");

    if (error) return 0;
    return (
      Math.round((data ?? []).reduce((a, n) => a + Number(n.total ?? 0), 0) * 100) / 100
    );
  } catch {
    return 0;
  }
}

/** El CR de una factura (120), si ya se registró. */
export async function crDe(
  comprobanteId: string,
): Promise<{ nombre: string; numero_cr: string | null; subido_en: string } | null> {
  try {
    const supabase = await clienteServidor();
    const { data } = await supabase
      .from("comprobante_retenciones")
      .select("nombre, numero_cr, subido_en")
      .eq("comprobante_id", comprobanteId)
      .maybeSingle();
    return data ? { nombre: String(data.nombre), numero_cr: data.numero_cr ?? null, subido_en: String(data.subido_en) } : null;
  } catch {
    return null;
  }
}

/** La serie con la que sale cada tipo de nota, y si es de prueba. */
export type SeriesDeNota = Partial<Record<"nota_credito" | "nota_debito", { serie: string; prueba: boolean }>>;

/**
 * Las series PREDETERMINADAS de nota (auditoría 14/10).
 *
 * La nota salía siempre en «FC01» —escrito en el código—, que es la serie de
 * prueba: en producción la base la rechaza (093) y no se habría podido emitir
 * ni una. Ahora sale la que se marque en «SUNAT y numeración», igual que la
 * factura (desde el 28/10; antes la factura leía otro campo, ver
 * `serieFacturaPredeterminada`). Solo series de factura (F…): las boletas se
 * quitaron.
 */
export async function seriesDeNota(): Promise<SeriesDeNota> {
  try {
    const supabase = await clienteServidor();
    const { data } = await supabase
      .from("series_documento")
      .select("tipo, serie, es_prueba")
      .in("tipo", ["nota_credito", "nota_debito"])
      .eq("predeterminada", true)
      .eq("activo", true)
      .like("serie", "F%");
    const r: SeriesDeNota = {};
    for (const s of data ?? []) {
      r[s.tipo as "nota_credito" | "nota_debito"] = { serie: String(s.serie), prueba: Boolean(s.es_prueba) };
    }
    return r;
  } catch {
    return {};
  }
}

/**
 * La serie PREDETERMINADA de la factura (auditoría SUNAT 28/10, B1).
 *
 * La factura tomaba la serie del campo «Serie factura» del formulario de
 * credenciales (`config_sunat.serie_factura`), y la tabla «Series y
 * correlativos» —la que dice «Por defecto», la que manda a cambiar el aviso
 * de la 093 y la que ya usaban las notas, la guía y la cotización— no la
 * movía. Marcar F002 «Usar por defecto» dejaba la factura en F001, y en
 * producción la base la rechazaba pidiendo hacer lo que ya estaba hecho.
 *
 * Ahora hay una sola fuente: la tabla. `null` si no hay ninguna marcada.
 */
export async function serieFacturaPredeterminada(): Promise<{ serie: string; prueba: boolean } | null> {
  try {
    const supabase = await clienteServidor();
    const { data } = await supabase
      .from("series_documento")
      .select("serie, es_prueba")
      .eq("tipo", "factura")
      .eq("predeterminada", true)
      .eq("activo", true)
      .like("serie", "F%")
      .limit(1)
      .maybeSingle();
    return data ? { serie: String(data.serie), prueba: Boolean(data.es_prueba) } : null;
  } catch {
    return null;
  }
}

/** Una nota emitida sobre un comprobante, para enlazarla desde su ficha. */
export interface NotaDelComprobante {
  id: string;
  numero: string;
  tipo: string;
  fecha_emision: string;
  total: number;
  moneda: "USD" | "PEN";
  pen_total: number | null;
  estado: string;
}

/**
 * Las notas que corrigen a un comprobante (auditoría 14/10).
 *
 * La ficha de la factura decía «Cobrado» sin nombrar la nota que la dejó en
 * cero, y desde la nota «Corrige a» era texto plano: el camino solo iba de la
 * nota a la factura, y ni eso se podía pulsar.
 */
export async function notasDe(comprobanteId: string): Promise<NotaDelComprobante[]> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("comprobantes")
      .select("id, numero, tipo, fecha_emision, total, moneda, pen_total, estado")
      .eq("referencia_id", comprobanteId)
      .order("fecha_emision");
    if (error) return [];
    return (data ?? []).map((n) => ({
      id: String(n.id),
      numero: String(n.numero),
      tipo: String(n.tipo),
      fecha_emision: String(n.fecha_emision),
      total: Number(n.total ?? 0),
      moneda: n.moneda === "PEN" ? "PEN" : "USD",
      pen_total: n.pen_total == null ? null : Number(n.pen_total),
      estado: String(n.estado),
    }));
  } catch {
    return [];
  }
}

/**
 * Las guías EMITIDAS de un cliente, para el «+» de la factura.
 *
 * Luis, 17/09: *«si ya tiene una guía me trae la guía, y un botón de más si
 * quiere agregar manualmente una guía, ya sea generada —input de búsqueda
 * inteligente— o una nueva»*. Y Willy lo había pedido igual (48:10): *«a veces
 * hay que hacer una factura de dos guías»*, a lo que se respondió en la
 * reunión con *«le puedo jalar la guía y un botoncito de agregar más»*.
 *
 * Por CLIENTE y no por cotización, que es justo el caso que faltaba: la
 * pantalla ya listaba las guías de esa cotización sola, y lo que no se podía
 * era amparar con una factura una guía que salió de otro pedido del mismo
 * cliente. `vincular_guias_comprobante` (084) lo permite —solo exige el mismo
 * cliente—, así que la regla de la base y la de la pantalla ya coinciden.
 *
 * Las ya facturadas vienen MARCADAS en vez de escondidas: si alguien busca una
 * guía y no aparece, lo siguiente que hace es volver a emitirla. Verla y leer
 * por qué no se puede vale más que no verla.
 */
export async function guiasDelCliente(
  clienteId: string,
): Promise<Resultado<GuiaDelCliente[]>> {
  try {
    const supabase = await clienteServidor();

    const { data, error } = await supabase
      .from("guias_remision")
      .select("id, numero, fecha_emision, cotizaciones(numero)")
      .eq("cliente_id", clienteId)
      .eq("estado", "emitida")
      .order("numero", { ascending: false })
      .limit(200);

    if (error) return fallo(error, "facturacion/guiasDelCliente");

    const filas = (data ?? []) as unknown as Array<{
      id: string;
      numero: string;
      fecha_emision: string;
      cotizaciones: { numero: string } | null;
    }>;
    if (filas.length === 0) return { ok: true, datos: [] };

    /*
      Cuáles ya están amparadas.

      Se preguntan las dos vías a la vez —`comprobantes.guia_id`, que es la
      vieja, y `comprobante_guias`, la de la 084— porque conviven: las
      facturas anteriores a esa migración solo tienen la columna. Mirar una
      sola dejaría pasar la mitad.
    */
    const ids = filas.map((f) => f.id);
    const [{ data: viejas }, { data: nuevas }] = await Promise.all([
      supabase
        .from("comprobantes")
        .select("guia_id, anulada_con_nota")
        .in("guia_id", ids)
        .neq("estado", "anulado"),
      supabase
        .from("comprobante_guias")
        .select("guia_id, comprobantes!inner(estado, anulada_con_nota)")
        .in("guia_id", ids)
        .neq("comprobantes.estado", "anulado"),
    ]);

    // La anulada con nota de crédito (212) ya no ampara su guía.
    const facturadas = new Set<string>();
    for (const c of (viejas ?? []) as { guia_id: string | null; anulada_con_nota: boolean | null }[]) {
      if (c.guia_id && !c.anulada_con_nota) facturadas.add(String(c.guia_id));
    }
    for (const c of (nuevas ?? []) as unknown as { guia_id: string; comprobantes: { anulada_con_nota: boolean | null } | null }[]) {
      if (!c.comprobantes?.anulada_con_nota) facturadas.add(String(c.guia_id));
    }

    return {
      ok: true,
      datos: filas.map((f) => ({
        id: f.id,
        numero: f.numero,
        fecha: f.fecha_emision,
        cotizacion: f.cotizaciones?.numero ?? null,
        yaFacturada: facturadas.has(f.id),
      })),
    };
  } catch (e) {
    return fallo(e, "facturacion/guiasDelCliente");
  }
}

/**
 * Las cuatro cifras de arriba de la lista (07/10). Salen de
 * `tablero_facturacion` (104), con el periodo y el cliente de la lista: así la
 * pantalla y el tablero no pueden decir cifras distintas del mismo mes.
 */
export interface IndicadoresFacturacion {
  venta: number;
  total: number;
  documentos: number;
  saldo: number;
  vencido: number;
  notas: number;
  notasMonto: number;
  anuladas: number;
  sunatAceptado: number;
  sunatPendiente: number;
  sunatProblema: number;
}

export async function indicadoresFacturacion(filtros: {
  desde?: string;
  hasta?: string;
  cliente?: string;
}): Promise<Resultado<IndicadoresFacturacion>> {
  try {
    const supabase = await clienteServidor();
    const esFecha = (v?: string) => Boolean(v && /^\d{4}-\d{2}-\d{2}$/.test(v));
    const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(new Date());
    const cliente = filtros.cliente && /^[0-9a-f-]{36}$/i.test(filtros.cliente) ? filtros.cliente : null;
    const { data, error } = await supabase.rpc("tablero_facturacion", {
      p_desde: esFecha(filtros.desde) ? (filtros.desde as string) : "2000-01-01",
      p_hasta: esFecha(filtros.hasta) ? (filtros.hasta as string) : hoy,
      p_grano: "anio",
      ...(cliente ? { p_cliente: cliente } : {}),
    });
    if (error) return fallo(error);
    const r = ((data ?? {}) as { resumen?: Record<string, unknown> }).resumen ?? {};
    const n = (k: string) => Number(r[k] ?? 0);
    return {
      ok: true,
      datos: {
        venta: n("venta"),
        total: n("total"),
        documentos: n("documentos"),
        saldo: n("saldo"),
        vencido: n("vencido"),
        notas: n("notas"),
        notasMonto: n("notas_monto"),
        anuladas: n("anuladas"),
        sunatAceptado: n("sunat_aceptado"),
        sunatPendiente: n("sunat_pendiente"),
        sunatProblema: n("sunat_problema"),
      },
    };
  } catch (e) {
    return fallo(e);
  }
}



/** Una factura en borrador, en la lista (176). */
export interface BorradorFacturaLista {
  id: string;
  cotizacion_id: string;
  cotizacion_numero: string | null;
  cliente: string | null;
  total: number;
  moneda: "USD" | "PEN";
  creado_por: string | null;
  actualizado_en: string;
}

/**
 * Las facturas en borrador (176), la última tocada arriba. Son pocas —las que
 * esperan que alguien las revise—, así que van todas.
 */
export async function borradoresFactura(): Promise<Resultado<BorradorFacturaLista[]>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("facturas_borrador")
      .select(
        "id, cotizacion_id, total, moneda, actualizado_en, cotizaciones(numero), clientes(razon_social), perfiles(nombre)",
      )
      .order("actualizado_en", { ascending: false })
      .limit(100);
    if (error) return fallo(error, "facturacion/borradoresFactura");
    const filas = (data ?? []) as unknown as Array<{
      id: string;
      cotizacion_id: string;
      total: number;
      moneda: string;
      actualizado_en: string;
      cotizaciones: { numero: string } | null;
      clientes: { razon_social: string } | null;
      perfiles: { nombre: string } | null;
    }>;
    return {
      ok: true,
      datos: filas.map((b) => ({
        id: String(b.id),
        cotizacion_id: String(b.cotizacion_id),
        cotizacion_numero: b.cotizaciones?.numero ?? null,
        cliente: b.clientes?.razon_social ?? null,
        total: Number(b.total ?? 0),
        moneda: b.moneda === "PEN" ? "PEN" : "USD",
        creado_por: b.perfiles?.nombre ?? null,
        actualizado_en: String(b.actualizado_en),
      })),
    };
  } catch (e) {
    return fallo(e, "facturacion/borradoresFactura");
  }
}

/** Un borrador para abrirlo en la pantalla de emitir (176). */
export async function borradorFactura(
  id: string,
): Promise<{ id: string; cotizacion_id: string; datos: unknown } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const supabase = await clienteServidor();
    const { data } = await supabase
      .from("facturas_borrador")
      .select("id, cotizacion_id, datos")
      .eq("id", id)
      .maybeSingle();
    return data ? { id: String(data.id), cotizacion_id: String(data.cotizacion_id), datos: data.datos } : null;
  } catch {
    return null;
  }
}
