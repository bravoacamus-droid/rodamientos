import type { Medida } from "@/lib/medida";
/**
 * Tipos del módulo de guías de remisión.
 *
 * La guía es el documento que acompaña el movimiento FÍSICO de la mercadería,
 * y es **aquí donde el stock deja el almacén** — no en la factura. Lo dice el
 * propio comentario de `emitir_guia()` en 004_funciones.sql, y por eso
 * `emitir_comprobante` trae `descargar_stock` en false por defecto.
 *
 * Nace en BORRADOR a propósito: Willy pidió vista previa antes de emitir
 * (§2.2), y la restricción `guia_transporte_ok` solo exige los datos del
 * transporte cuando la guía deja de ser borrador. O sea que se puede preparar
 * a medias, imprimirla para revisarla, y completarla cuando el camión ya tiene
 * placa y conductor.
 */

/** Los tres estados de `estado_guia`. */
export type EstadoGuia = "borrador" | "emitida" | "anulada";

export const ETIQUETA_ESTADO: Record<EstadoGuia, string> = {
  borrador: "Borrador",
  emitida: "Emitida",
  anulada: "Anulada",
};

/*
  Aquí vivía TONO_ESTADO, el mapa de tonos con el que se pintaba el estado con
  un `Badge` a secas. Se va el 11/09, cuando la ficha siguió al listado y pasó
  a `EstadoBadge`: no lo importa ya nadie, y un mapa de tonos a mano es lo que
  hace que vuelva a aparecer un estado sin punto. El catálogo —incluido que una
  guía emitida es AZUL y no verde, porque emitirla no cierra nada— vive en
  `packages/ui/src/dominio/estado-badge.tsx`.
*/

/**
 * Modalidad de traslado (catálogo 18 de SUNAT).
 *
 * Solo hay dos y cambian qué datos son obligatorios: en público hace falta el
 * transportista con su RUC; en privado, la placa del vehículo. La base lo
 * exige con `guia_transporte_ok`.
 */
export type ModalidadTraslado = "01" | "02";

export const ETIQUETA_MODALIDAD: Record<ModalidadTraslado, string> = {
  "01": "Transporte público",
  "02": "Transporte privado",
};

/** Un motivo del catálogo 20 de SUNAT. */
export interface MotivoTraslado {
  codigo: string;
  descripcion: string;
}

/** Una fila del listado. */
export interface GuiaLista {
  id: string;
  numero: string;
  fecha_emision: string;
  fecha_traslado: string;
  cliente: string | null;
  cliente_documento: string | null;
  cotizacion_numero: string | null;
  motivo: string | null;
  direccion_llegada: string | null;
  peso_bruto_kg: number;
  numero_bultos: number;
  estado: EstadoGuia;
  estado_sunat: string;
  items: number;
}

/** Una línea de la guía. */
export interface LineaGuia {
  id: string;
  producto_id: string;
  codigo: string;
  descripcion: string;
  unidad: string;
  cantidad: number;
  peso_kg: number;
  /** La marca que se imprime (07/12). Null si no tiene. */
  marca?: string | null;
  /**
   * Lo que hay ahora en el almacén, para avisar al emitir si queda en
   * negativo (auditoría 14/10). `null` en un kit: sale por sus piezas (086).
   */
  stock?: number | null;
}

/** La ficha completa. */
export interface GuiaDetalle {
  id: string;
  serie: string;
  correlativo: number;
  numero: string;
  cliente_id: string;
  cliente: string | null;
  cliente_documento: string | null;
  /** Para el papel, como su formato (15/10). */
  cliente_telefono: string | null;
  cliente_direccion: string | null;
  /** El distrito escrito, no el código del ubigeo. */
  partida_lugar: string | null;
  llegada_lugar: string | null;
  cotizacion_id: string | null;
  cotizacion_numero: string | null;
  /** El pedido del que sale (130): desde la guía se llega a él. */
  pedido: { id: string; numero: string } | null;
  orden_compra_cliente: string | null;
  fecha_emision: string;
  fecha_traslado: string;
  motivo_codigo: string;
  motivo_descripcion: string | null;
  ubigeo_partida: string | null;
  direccion_partida: string | null;
  ubigeo_llegada: string | null;
  direccion_llegada: string | null;
  peso_bruto_kg: number;
  unidad_peso: string;
  numero_bultos: number;
  modalidad_traslado: ModalidadTraslado;
  transportista_documento: string | null;
  transportista_razon_social: string | null;
  transportista_placa: string | null;
  conductor_documento: string | null;
  conductor_nombre: string | null;
  conductor_licencia: string | null;
  conductor_telefono: string | null;
  /** Privado SIN vehículo: alguien lo lleva a pie (062). */
  a_pie: boolean;
  entregado_por: string | null;
  recibido_por: string | null;
  estado: EstadoGuia;
  estado_sunat: string;
  sunat_mensaje: string | null;
  observaciones: string | null;
  motivo_anulacion: string | null;
  creado_en: string;
  lineas: LineaGuia[];
  /** El comprobante que se emitió contra esta guía, si ya existe. */
  comprobante: { id: string; numero: string } | null;
  /** Las facturas de esta guía anuladas con nota de crédito 01/02 (212). */
  facturasAnuladas?: { id: string; numero: string }[];
}

/** Filtros del listado. Viajan en los search params, así que todo es texto. */
export interface FiltrosGuias {
  /** La serie (COT1, CT02, F002…). Luis, 12/10: hay dos de cada una. */
  serie?: string;
  q?: string;
  cliente?: string;
  estado?: string;
  desde?: string;
  hasta?: string;
  cursor?: string;
  /**
   * Hacia dónde se mueve el cursor.
   *
   * `ant` es la página anterior: el mismo keyset del revés —`gt` en vez de
   * `lt` y orden ascendente— y las filas se devuelven dadas la vuelta. Sin
   * esto, el cursor solo sabía avanzar.
   */
  direccion?: "sig" | "ant";
  /**
   * Filas por página, ya validado.
   *
   * Lo pone la página leyendo `?n=` con `leerTamano`, no llega crudo de la
   * URL: es un límite de consulta y aceptar cualquier número es aceptar que
   * alguien pida cien mil filas.
   */
  limite?: number;
}

/** Una cotización aprobada con mercadería pendiente de despachar. */
export interface CotizacionDespachable {
  id: string;
  numero: string;
  fecha: string;
  cliente_id: string;
  cliente: string;
  cliente_documento: string | null;
  cliente_direccion: string | null;
  cliente_ubigeo: string | null;
  orden_compra_cliente: string | null;
  lineas: {
    cotizacion_item_id: string;
    producto_id: string;
    codigo: string;
    descripcion: string;
    unidad: string;
    /** El largo de cada pieza, si se vende por piezas (208). */
    medida?: Medida | null;
    cantidad: number;
    /** Cuánto se despachó ya en guías anteriores. */
    despachado: number;
    /** Peso unitario del maestro. Cero si nadie lo registró. */
    peso_kg: number;
    /**
     * Lo que hay HOY en el almacén de este producto.
     *
     * No impide nada —Willy emite la guía y sale a recoger la compra
     * (42:27)—, pero sin el dato la pantalla no puede ni avisar, que es lo
     * que faltaba: cotizaciones dice «sin stock» y la guía, que es donde el
     * stock sale de verdad, no decía nada.
     *
     * Puede venir NEGATIVO, y es deliberado (002).
     */
    stock: number;
  }[];
}
