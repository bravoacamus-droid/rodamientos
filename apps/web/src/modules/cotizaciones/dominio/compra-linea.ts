import { aUsdSinIgv, type Moneda } from "@/modules/compras/dominio/comparador";

import { saleDelAlmacen } from "./situacion-linea";
import { redondear2, redondear4 } from "./totales";
import { ajustarCantidad } from "@/lib/cantidad";

/**
 * A quién se le compra cada línea de la cotización, y a cuánto (111).
 *
 * Willy, en la hoja que le dibujó a Luis el 09/10: el 6308 2RS se cotiza por
 * 10 piezas; un proveedor tiene 7 y otro 3, a precios distintos, y el costo de
 * la línea es **(PC2 × 7 + PC3 × 3) / 10**. Luis: *«se tiene que convertir en
 * uno solo, porque tiene que salir el precio de costo de los dos»*.
 *
 * Puro: sin React y sin red. La base hace la misma cuenta al guardar
 * (`guardar_proveedores_de_lineas`) y es la que manda; esto es para verla en
 * vivo mientras se apunta.
 */

export type { Moneda };

export interface ProveedorLinea {
  proveedorId: string;
  nombre: string;
  /** Cuántas se le compran. 0 = solo se apunta su precio. */
  cantidad: number;
  /** Tal como lo dijo: en su moneda, con o sin IGV. Null = todavía no se sabe. */
  precio: number | null;
  moneda: Moneda;
  incluyeIgv: boolean;
  tipoCambio: number | null;
  /** El día que lo dijo (yyyy-mm-dd). Null = hoy. */
  fecha: string | null;
}

/** Lo que vale para el margen: dólares sin IGV. Null si falta algo. */
export function costoUsd(p: ProveedorLinea): number | null {
  return aUsdSinIgv(p.precio, p.moneda, p.tipoCambio, p.incluyeIgv);
}

/** En qué moneda dio su precio un proveedor: lo que se elige en «Moneda». */
export interface MonedaDePrecio {
  moneda: Moneda;
  incluyeIgv: boolean;
}

/**
 * En qué moneda arranca un proveedor recién añadido al análisis (22/12).
 *
 * Antes arrancaba SIEMPRE en «$ sin IGV». En la CT02-001375 Willy puso tres
 * líneas de GALLEGOS en soles y se le escapó la cuarta en dólares: S/ 20 se
 * guardó como $20, la línea salió con pérdida y, al mezclar monedas, la orden
 * de compra salió en dólares a un proveedor que cotizó en soles.
 *
 * Luis, 22/12, la regla: *«si yo hice mi cotización en soles, mi análisis de
 * compra tiene que ser en soles; si es dólares, pues en dólares; lo más seguro
 * que también sea mixta, pero ya sería convertir con el precio de SUNAT»*.
 *
 * Por orden:
 *  1. Ese proveedor en ESTA cotización: si ya dio precio en soles en otra
 *     línea, lo va a dar en soles en esta (lo que pasó en la CT02-001375).
 *  2. La moneda de la cotización, sin IGV.
 * Se puede cambiar fila por fila: lo mixto se convierte con el cambio SUNAT.
 *
 * `enEstaCotizacion` va en el orden en que se pusieron: lo último, al final.
 */
export function monedaParaNuevo(
  proveedorId: string,
  enEstaCotizacion: readonly Pick<ProveedorLinea, "proveedorId" | "moneda" | "incluyeIgv">[],
  monedaCotizacion: Moneda = "USD",
): MonedaDePrecio {
  const deEl = [...enEstaCotizacion].reverse().find((p) => p.proveedorId === proveedorId);
  if (deEl) return { moneda: deEl.moneda, incluyeIgv: deEl.incluyeIgv };
  return { moneda: monedaCotizacion, incluyeIgv: false };
}

export interface ResumenCompra {
  /** Cuántas se compran en total (las de cantidad > 0). */
  compradas: number;
  /** Lo que falta para la cantidad cotizada; 0 si ya se cubre. */
  falta: number;
  /** Lo que se compra de más, para stock. */
  sobra: number;
  /** El promedio ponderado en USD sin IGV. Null si no hay nada comprable. */
  costo: number | null;
  /** Filas con algo por resolver: sin precio, o en soles sin tipo de cambio. */
  incompletas: number;
}

export function resumirCompra(cantidad: number, proveedores: readonly ProveedorLinea[]): ResumenCompra {
  let compradas = 0;
  let suma = 0;
  let incompletas = 0;
  for (const p of proveedores) {
    const usd = costoUsd(p);
    if (usd === null) {
      incompletas++;
      continue;
    }
    if (p.cantidad > 0) {
      compradas += p.cantidad;
      suma += p.cantidad * usd;
    }
  }
  compradas = redondear2(compradas);
  return {
    compradas,
    falta: redondear2(Math.max(0, cantidad - compradas)),
    sobra: redondear2(Math.max(0, compradas - cantidad)),
    costo: compradas > 0 ? redondear4(suma / compradas) : null,
    incompletas,
  };
}

export interface ResumenConAlmacen extends ResumenCompra {
  /** Lo que sale del almacén porque lo comprado no cubre la línea. */
  delAlmacen: number;
  /** El costo de lo comprado solo, para la fórmula. */
  costoCompra: number | null;
}

/**
 * La línea entera: lo comprado más lo que pone el almacén (210).
 *
 * CT02-001372, 07/12: 6 × 3216-B-2RSR-TVH, 4 en el almacén a 157 y 2
 * compradas. Se eligió «usar las 4 y comprar 2», pero la línea decía
 * «faltan 4» y costaba 180.78, el promedio de las 2 compradas solas. Lo que
 * lo comprado no cubre sale del almacén —salvo «Comprar igual»— y pesa con
 * el costo del almacén. Sin ese costo (0) no se mezcla: bajaría el costo de
 * mentira. La base hace la misma cuenta al guardar (210).
 */
export function resumirConAlmacen(
  cantidad: number,
  proveedores: readonly ProveedorLinea[],
  almacen: { stock: number; costo: number; comprarIgual?: boolean },
): ResumenConAlmacen {
  const r = resumirCompra(cantidad, proveedores);
  const delAlmacen =
    r.costo === null || almacen.comprarIgual ? 0 : redondear2(Math.min(Math.max(almacen.stock, 0), r.falta));
  const costo =
    r.costo !== null && delAlmacen > 0 && almacen.costo > 0
      ? redondear4((r.compradas * r.costo + delAlmacen * almacen.costo) / (r.compradas + delAlmacen))
      : r.costo;
  return { ...r, falta: redondear2(r.falta - delAlmacen), delAlmacen, costo, costoCompra: r.costo };
}

/**
 * Cuántas se le ponen al proveedor que se añade: lo que falta.
 *
 * Luis: *«el segundo producto, le piden 10; su primer proveedor solo tiene 8,
 * entonces tiene que añadir otro proveedor […] que recalcule: tiene que salir
 * 2»*. Si ya está cubierto, 0 — se está apuntando un precio, no comprando.
 */
export function cantidadParaElSiguiente(cantidad: number, proveedores: readonly ProveedorLinea[]): number {
  const puestas = proveedores.reduce((s, p) => s + (p.cantidad > 0 ? p.cantidad : 0), 0);
  return redondear2(Math.max(0, cantidad - puestas));
}

/** El margen sobre el COSTO (023): (venta − costo) / costo. */
export function margenSobreCosto(venta: number, costo: number | null): number | null {
  if (costo === null || !(costo > 0) || !Number.isFinite(venta)) return null;
  return (venta - costo) / costo;
}

/** El precio de venta que da ese margen sobre el costo, redondeado a centavos. */
export function precioConMargen(costo: number, margen: number): number {
  return redondear2(costo * (1 + margen));
}

/** Los márgenes que se ofrecen con un clic. */
export const MARGENES_RAPIDOS = [0.2, 0.3, 0.4, 0.5] as const;

/** Lo que va a la base: el precio tal cual lo dijo el proveedor. */
export function proveedoresAPayload(proveedores: readonly ProveedorLinea[]) {
  return proveedores
    .filter((p) => costoUsd(p) !== null)
    .map((p) => ({
      proveedor_id: p.proveedorId,
      cantidad: p.cantidad,
      costo_unitario: p.precio,
      moneda: p.moneda,
      incluye_igv: p.incluyeIgv,
      tipo_cambio: p.moneda === "PEN" ? p.tipoCambio : null,
      fecha: p.fecha,
    }));
}

// ---------------------------------------------------------------------------
// Las órdenes de compra
// ---------------------------------------------------------------------------

export interface LineaConfirmada {
  productoId: string;
  codigo: string;
  /** Lo cotizado. */
  cantidad: number;
  /** Lo que el cliente confirmó. */
  confirmada: number;
  unidad: string;
  proveedores: readonly ProveedorLinea[];
  /**
   * Lo que hay en el almacén, lo ya atendido y «Comprar igual» (04/11). Si
   * el almacén alcanza para lo que falta entregar, no se propone comprar:
   * el análisis era de cuando no había. Sin estos datos, como antes.
   */
  stock?: number;
  atendida?: number;
  comprarIgual?: boolean;
}

/** ¿Esta línea ya la cubre el almacén? Entonces no lleva orden (186). */
export function cubiertaPorElAlmacen(l: LineaConfirmada): boolean {
  if (l.stock === undefined) return false;
  return saleDelAlmacen({
    productoId: l.productoId,
    esKit: false,
    necesita: Math.max(0, l.confirmada - (l.atendida ?? 0)),
    stock: l.stock,
    comprarIgual: l.comprarIgual ?? false,
  });
}

export interface ItemOrden {
  productoId: string;
  codigo: string;
  cantidad: number;
  /** En la moneda de la orden, SIN IGV: así lo espera `crear_compra`. */
  costo: number;
  unidad: string;
}

export interface OrdenPropuesta {
  proveedorId: string;
  nombre: string;
  moneda: Moneda;
  tipoCambio: number | null;
  items: ItemOrden[];
}

/** El precio sin IGV, en la moneda en que lo dio. */
function netoEnSuMoneda(p: ProveedorLinea, igv: number): number {
  const precio = p.precio ?? 0;
  return redondear4(p.incluyeIgv ? precio / (1 + igv) : precio);
}

/**
 * De lo confirmado a las órdenes de compra: una por proveedor.
 *
 * Si el cliente confirma MENOS de lo cotizado, se deja de comprar primero lo
 * más caro: con 7 a $10 y 3 a $12, confirmar 8 compra 7 + 1. Lo que se había
 * decidido comprar de más para stock se respeta, porque fue una decisión.
 *
 * La moneda de la orden es la del proveedor si todo lo suyo vino en soles;
 * si mezcla, en dólares. Las cantidades son enteras (Luis, 21/09).
 */
export function proponerOrdenes(lineas: readonly LineaConfirmada[], igv = 0.18): OrdenPropuesta[] {
  const porProveedor = new Map<string, { nombre: string; filas: { linea: LineaConfirmada; p: ProveedorLinea; cantidad: number }[] }>();

  for (const linea of lineas) {
    if (!(linea.confirmada > 0)) continue;
    if (cubiertaPorElAlmacen(linea)) continue;
    const comprables = linea.proveedores.filter((p) => p.cantidad > 0 && costoUsd(p) !== null);
    if (comprables.length === 0) continue;

    let quitar = Math.max(0, linea.cantidad - linea.confirmada);
    const cantidades = new Map(comprables.map((p) => [p.proveedorId, p.cantidad]));
    // Del más caro al más barato.
    for (const p of [...comprables].sort((a, b) => (costoUsd(b) ?? 0) - (costoUsd(a) ?? 0))) {
      if (quitar <= 0) break;
      const tiene = cantidades.get(p.proveedorId) ?? 0;
      const menos = Math.min(tiene, quitar);
      cantidades.set(p.proveedorId, tiene - menos);
      quitar -= menos;
    }

    for (const p of comprables) {
      // Según la unidad (16/11): 7.5 metros de cadena se piden como 7.5.
      const cantidad = ajustarCantidad(cantidades.get(p.proveedorId) ?? 0, linea.unidad);
      if (cantidad <= 0) continue;
      const grupo = porProveedor.get(p.proveedorId) ?? { nombre: p.nombre, filas: [] };
      grupo.filas.push({ linea, p, cantidad });
      porProveedor.set(p.proveedorId, grupo);
    }
  }

  return [...porProveedor.entries()]
    .map(([proveedorId, g]) => {
      const enSoles = g.filas.every((f) => f.p.moneda === "PEN");
      const moneda: Moneda = enSoles ? "PEN" : "USD";
      return {
        proveedorId,
        nombre: g.nombre,
        moneda,
        tipoCambio: enSoles ? (g.filas[0]?.p.tipoCambio ?? null) : null,
        items: g.filas.map((f) => ({
          productoId: f.linea.productoId,
          codigo: f.linea.codigo,
          cantidad: f.cantidad,
          costo: enSoles ? netoEnSuMoneda(f.p, igv) : (costoUsd(f.p) ?? 0),
          unidad: f.linea.unidad,
        })),
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

/** Lo guardado en `cotizacion_item_proveedores`, de vuelta a la pantalla. */
export function proveedoresGuardados(
  filas: readonly {
    proveedor_id: string;
    orden: number;
    cantidad: number | string;
    costo_unitario: number | string;
    moneda: string;
    incluye_igv: boolean;
    tipo_cambio: number | string | null;
    fecha: string;
    proveedores: { razon_social: string } | null;
  }[] | null | undefined,
): ProveedorLinea[] {
  return [...(filas ?? [])]
    .sort((a, b) => a.orden - b.orden)
    .map((f) => ({
      proveedorId: f.proveedor_id,
      nombre: f.proveedores?.razon_social ?? "—",
      cantidad: Number(f.cantidad),
      precio: Number(f.costo_unitario),
      moneda: f.moneda === "PEN" ? "PEN" : "USD",
      incluyeIgv: f.incluye_igv,
      tipoCambio: f.tipo_cambio === null ? null : Number(f.tipo_cambio),
      fecha: f.fecha,
    }));
}

/**
 * Lo que FALTA pedir a cada proveedor, contando lo ya pedido (121).
 *
 * Con «Atender otro pedido» lo confirmado pasa de lo cotizado: 20 cotizados,
 * 20 + 20 confirmados. El análisis dice a quién y a cuánto se compraba para
 * 20; para 40 se escala con las mismas proporciones y los mismos costos, y se
 * resta lo que ya se le pidió a cada proveedor. Así sale la orden del pedido
 * nuevo y no se repite la del primero. Sin pedido repetido, es lo de siempre:
 * `proponerOrdenes` menos lo ya pedido.
 *
 * `pedido` va por «proveedor:producto», en unidades.
 */
export function proponerPendientes(
  lineas: readonly LineaConfirmada[],
  pedido: ReadonlyMap<string, number>,
  igv = 0.18,
): OrdenPropuesta[] {
  const escaladas = lineas.map((l) => {
    if (!(l.confirmada > l.cantidad)) return l;
    const total = l.proveedores.filter((p) => p.cantidad > 0).reduce((a, p) => a + p.cantidad, 0);
    if (!(total > 0)) return l;
    const factor = l.confirmada / total;
    return {
      ...l,
      cantidad: l.confirmada,
      proveedores: l.proveedores.map((p) => ({ ...p, cantidad: p.cantidad * factor })),
    };
  });
  return proponerOrdenes(escaladas, igv)
    .map((o) => ({
      ...o,
      items: o.items
        .map((i) => ({ ...i, cantidad: i.cantidad - (pedido.get(`${o.proveedorId}:${i.productoId}`) ?? 0) }))
        .filter((i) => i.cantidad > 0),
    }))
    .filter((o) => o.items.length > 0);
}
