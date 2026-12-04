/**
 * Lo que se vende por largo, contado en piezas (04/12).
 *
 * Luis, por Willy: *«algunos productos tienen que ser dinámicos con la unidad
 * de medida… lo venden 3.40 metros o cm, o son 3 fierros de 4.5… tiene que
 * descontar los metros… pueda poner la cantidad y los metros o cm, lo que
 * sea»*. Es lo que falló el 16/11 con la cadena CA-ASA60-1 de la CT02-1337:
 * se vendieron «3 und» que eran tres varillas de 1.5 m, el stock (en metros)
 * quedó en −3 y la orden de compra no dejaba pedir los 4.5 m.
 *
 * La regla: la CANTIDAD de la línea sigue en la unidad del producto (metros),
 * que es lo que mueve el stock, lo que se compra y lo que va a SUNAT. Al lado
 * se guarda solo el LARGO DE CADA PIEZA —«4.50 m», «340 cm»—, y las piezas
 * salen de dividir: 13.50 m ÷ 4.50 m = 3 piezas.
 *
 * No se guarda el número de piezas a propósito. Si se guardara, cualquier
 * cambio de la cantidad por otro camino —una guía parcial, una factura de lo
 * despachado, un pedido que se recorta— dejaría el papel diciendo «3 piezas»
 * con 9 metros. Calculadas, nunca mienten: con 9 m dicen «2 piezas de
 * 4.50 m», y con 10 m —que no son piezas enteras— no dicen nada.
 *
 * Puro: sin React ni base. La MISMA lista de unidades está en la 208
 * (`cotiz_item_medida_ok`): si se toca una, se toca la otra.
 */

/** Las unidades de largo, con cuántos metros es cada una. */
export const UNIDADES_LARGO = {
  MTR: { abreviatura: "m", nombre: "metro", metros: 1 },
  CMT: { abreviatura: "cm", nombre: "centímetro", metros: 0.01 },
  MMT: { abreviatura: "mm", nombre: "milímetro", metros: 0.001 },
} as const;

export type UnidadLargo = keyof typeof UNIDADES_LARGO;

/** «metro» o «metros»; para lo que no es de largo, el código tal cual. */
export function nombreDeLargo(u: string, plural = false): string {
  const n = esUnidadLargo(u) ? UNIDADES_LARGO[u].nombre : u;
  return plural && esUnidadLargo(u) ? `${n}s` : n;
}

/** El largo de cada pieza, en su propia unidad: «340 cm» se guarda como 340 CMT. */
export interface Medida {
  largo: number;
  unidad: UnidadLargo;
}

export function esUnidadLargo(u: string | null | undefined): u is UnidadLargo {
  return typeof u === "string" && u in UNIDADES_LARGO;
}

/** ¿El producto se vende por largo? Solo a esos se les ofrece «por piezas». */
export const sePuedeContarEnPiezas = esUnidadLargo;

/** Lo que viene de la base (`medida_largo`, `medida_unidad`), o null. */
export function medidaDeFila(largo: unknown, unidad: unknown): Medida | null {
  const n = Number(largo);
  if (largo === null || largo === undefined || !Number.isFinite(n) || n <= 0) return null;
  const u = String(unidad ?? "").trim().toUpperCase();
  return esUnidadLargo(u) ? { largo: n, unidad: u } : null;
}

/** El largo de una pieza en la unidad de la LÍNEA (la del producto). */
export function largoEnUnidad(m: Medida, unidadLinea: string): number | null {
  if (!esUnidadLargo(unidadLinea)) return null;
  return (m.largo * UNIDADES_LARGO[m.unidad].metros) / UNIDADES_LARGO[unidadLinea].metros;
}

const redondear2 = (n: number) => Math.round(n * 100) / 100;
const redondear4 = (n: number) => Math.round(n * 10000) / 10000;

/** 3 piezas de 4.5 m, con la línea en metros → 13.5. Dos decimales, como la base. */
export function cantidadDePiezas(piezas: number, m: Medida, unidadLinea: string): number {
  const l = largoEnUnidad(m, unidadLinea);
  if (l === null || !Number.isFinite(piezas) || piezas <= 0) return 0;
  return redondear2(piezas * l);
}

/**
 * Cuántas piezas son esa cantidad, o null si no son piezas ENTERAS.
 *
 * Con tolerancia de un céntimo de la unidad: 3 × 1.333 m se guarda como
 * 4.00 m (la base lleva dos decimales) y siguen siendo 3 piezas.
 */
export function piezasDe(cantidad: number, m: Medida | null, unidadLinea: string): number | null {
  if (!m) return null;
  const l = largoEnUnidad(m, unidadLinea);
  if (l === null || l <= 0 || !Number.isFinite(cantidad) || cantidad <= 0) return null;
  const n = Math.round(cantidad / l);
  return n >= 1 && Math.abs(n * l - cantidad) <= 0.01 + 1e-9 ? n : null;
}

/** «4.50», «6», «340», «0.125»: dos decimales si los tiene, hasta cuatro. */
export function numeroDeLargo(n: number): string {
  if (Number.isInteger(n)) return String(n);
  const s = redondear4(n).toFixed(4).replace(/0+$/, "");
  const decimales = s.split(".")[1]?.length ?? 0;
  return decimales < 2 ? redondear4(n).toFixed(2) : s;
}

/** «4.50 m», «340 cm». */
export function textoLargo(m: Medida): string {
  return `${numeroDeLargo(m.largo)} ${UNIDADES_LARGO[m.unidad].abreviatura}`;
}

/** «3 piezas de 4.50 m», «1 pieza de 340 cm». */
export function textoPiezas(piezas: number, m: Medida): string {
  return `${piezas} ${piezas === 1 ? "pieza" : "piezas"} de ${textoLargo(m)}`;
}

/**
 * Lo que se imprime para ESA cantidad: «3 piezas de 4.50 m», o null si la
 * línea no va por piezas o la cantidad no son piezas enteras.
 */
export function textoMedida(cantidad: number, m: Medida | null, unidadLinea: string): string | null {
  const n = piezasDe(cantidad, m, unidadLinea);
  return n === null || !m ? null : textoPiezas(n, m);
}

/** El desglose que se pega al final de una descripción, para no duplicarlo. */
const DESGLOSE_PEGADO = / — \d+ piezas? de [\d.]+ (m|cm|mm)$/;

/**
 * La descripción con su desglose al final: «CADENA ASA 60 — 3 piezas de
 * 4.50 m». Así sale igual en el papel, el PDF, el WhatsApp, la guía y la
 * factura (y en el XML que va a SUNAT, que es donde el cliente lo busca).
 *
 * Si ya llevaba uno —una guía en borrador que se vuelve a guardar— se cambia,
 * no se repite.
 */
export function conMedida(descripcion: string, texto: string | null): string {
  const base = descripcion.replace(DESGLOSE_PEGADO, "");
  return texto ? `${base} — ${texto}` : base;
}

/** El precio de una pieza, dado el de la unidad de la línea (el de un metro). */
export function precioDePieza(valorUnitario: number, m: Medida, unidadLinea: string): number | null {
  const l = largoEnUnidad(m, unidadLinea);
  return l === null ? null : redondear4(valorUnitario * l);
}

/** Al revés: lo que vale un metro si la pieza vale tanto. Cuatro decimales, como la base. */
export function valorUnitarioDePieza(precioPieza: number, m: Medida, unidadLinea: string): number | null {
  const l = largoEnUnidad(m, unidadLinea);
  return l === null || l <= 0 || !Number.isFinite(precioPieza) || precioPieza < 0
    ? null
    : redondear4(precioPieza / l);
}
