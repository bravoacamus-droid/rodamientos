import { conMedida, textoMedida, type Medida } from "@/lib/medida";
import { IGV, importeConDescuento, redondear2 } from "@rodatech/config";

import type { CotizacionFacturable, TipoComprobante } from "./tipos";

/**
 * Reglas de emisión, puras y probables sin base de datos.
 *
 * Lo que decide aquí acaba en un XML que SUNAT valida y puede rechazar, así
 * que cada regla lleva escrito de dónde sale. Los rechazos de SUNAT son
 * caros: el correlativo se quema igual y hay que emitir otro documento.
 */

/** Tipos de documento de identidad del catálogo 06. */
export const DOC_SUNAT = {
  SIN_DOCUMENTO: "0",
  DNI: "1",
  CARNET_EXTRANJERIA: "4",
  RUC: "6",
  PASAPORTE: "7",
} as const;

export type DocSunat = (typeof DOC_SUNAT)[keyof typeof DOC_SUNAT];

/** Traduce el tipo de documento del maestro de clientes al catálogo 06. */
export function docSunatDe(tipo: string | null): DocSunat {
  switch ((tipo ?? "").toUpperCase()) {
    case "RUC":
      return DOC_SUNAT.RUC;
    case "DNI":
      return DOC_SUNAT.DNI;
    case "CE":
      return DOC_SUNAT.CARNET_EXTRANJERIA;
    case "PASAPORTE":
      return DOC_SUNAT.PASAPORTE;
    default:
      return DOC_SUNAT.SIN_DOCUMENTO;
  }
}

/**
 * ¿Factura o boleta?
 *
 * La regla es del negocio, no de la pantalla: **factura solo con RUC**. Un
 * comprobante tipo 01 con un receptor que no es RUC lo rechaza SUNAT (error
 * 2017), y el correlativo ya se gastó.
 *
 * Willy vende casi todo a empresas, así que lo normal será factura; la boleta
 * es para el técnico que compra un rodamiento suelto.
 */
export function tipoSugerido(tipoDocumento: string | null): TipoComprobante {
  return docSunatDe(tipoDocumento) === DOC_SUNAT.RUC ? "factura" : "boleta";
}

export interface Bloqueo {
  campo: "cliente" | "documento" | "lineas" | "tipo" | "montos" | "guia" | "cantidades" | "ordenCompra";
  mensaje: string;
}

/**
 * La orden de compra del cliente, obligatoria en la FACTURA (30/11).
 *
 * Willy, por llamada con Luis: *«en la guía la orden del cliente es
 * opcional… pero cuando va a hacer la factura, sí o sí tiene que ingresar la
 * orden del cliente, porque ahí sí se imprime»*. Antes la exigía la guía y la
 * factura la heredaba; ahora que la guía puede ir sin ella, la pide aquí.
 *
 * Solo la factura: la boleta es para el técnico que compra suelto, que no
 * tiene orden. La base lo repite en `emitir_comprobante` (206).
 */
export function bloqueoOrdenCompra(tipo: TipoComprobante, ordenCompra: string | null | undefined): Bloqueo[] {
  if (tipo !== "factura" || ordenCompra?.trim()) return [];
  return [
    {
      campo: "ordenCompra",
      mensaje: "Falta la orden de compra del cliente: sale impresa en la factura y es obligatoria.",
    },
  ];
}

/**
 * La orden de compra que se PROPONE al facturar: la de las guías que amparan
 * esta factura (la más reciente que la lleve) y, si ninguna la tiene, la de
 * la cotización.
 *
 * Solo las guías MARCADAS (30/11). Antes se miraban todas las de la
 * cotización, también las ya facturadas; mientras la O/C fue obligatoria en
 * la guía no se notaba, porque la última siempre traía la suya. Opcional, la
 * guía nueva sin orden habría heredado la de una entrega anterior, y saldría
 * impresa en la factura. Vacío se ve y se pide; una equivocada no.
 */
export function ordenCompraPropuesta(
  cot: Pick<CotizacionFacturable, "guias" | "orden_compra_cliente">,
  guiasMarcadas: readonly string[],
): string {
  const conOrden = cot.guias
    .filter((g) => guiasMarcadas.includes(g.id) && g.orden_compra_cliente?.trim())
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.numero.localeCompare(a.numero));
  return conOrden[0]?.orden_compra_cliente?.trim() ?? cot.orden_compra_cliente?.trim() ?? "";
}

/**
 * Por qué NO se puede emitir todavía.
 *
 * Devuelve motivos, no un booleano. Y son motivos concretos: cada uno
 * corresponde a un rechazo real de SUNAT que sería mucho más caro descubrir
 * después, con el correlativo quemado.
 */
export function bloqueosEmision(
  cotizacion: CotizacionFacturable,
  tipo: TipoComprobante,
  /** Las guías marcadas para amparar la factura. Sin ellas no se cuadra. */
  guiasMarcadas?: readonly string[],
): Bloqueo[] {
  const lista: Bloqueo[] = [];
  const doc = docSunatDe(cotizacion.cliente_tipo_documento);
  const numero = (cotizacion.cliente_documento ?? "").trim();

  if (tipo === "factura") {
    if (doc !== DOC_SUNAT.RUC) {
      lista.push({
        campo: "tipo",
        mensaje:
          "Una factura exige RUC. Este cliente no lo tiene: emite boleta, o completa su RUC en la ficha.",
      });
    } else if (!/^(10|15|17|20)\d{9}$/.test(numero)) {
      lista.push({
        campo: "documento",
        mensaje: `El RUC ${numero || "(vacío)"} no tiene un formato válido.`,
      });
    }
  }

  if (tipo === "boleta") {
    // La boleta admite receptor sin documento, pero solo por debajo del
    // umbral. Por encima, SUNAT exige identificar al comprador.
    if (doc === DOC_SUNAT.SIN_DOCUMENTO && cotizacion.total > 700) {
      lista.push({
        campo: "documento",
        mensaje:
          "Una boleta de más de 700 necesita el documento del comprador. Complétalo en su ficha.",
      });
    }
    if (doc === DOC_SUNAT.DNI && !/^\d{8}$/.test(numero)) {
      lista.push({
        campo: "documento",
        mensaje: `El DNI ${numero || "(vacío)"} no tiene ocho dígitos.`,
      });
    }
  }

  /*
    Sin guía emitida no se factura.

    Luis, 17/09: *«no debería emitir la factura si no tengo la guía hecha;
    aparte, la guía va sujeta a la cotización — si no, no deja facturar»*.

    Es el orden que fijó Willy y está en la primera página del proyecto: la
    guía va ANTES que la factura porque los productos técnicos se revisan, y
    con la guía sellada por el almacén del cliente es con lo que se puede
    facturar sin arriesgar una anulación. Facturar antes de despachar es
    prometer por escrito algo que todavía no salió.

    Hasta hoy esto era una costumbre y no una regla: la pantalla no lo pedía y
    la Server Action tampoco, así que se podía emitir sin guía sin que nada
    chistara. Y el 17/09 salió que NINGUNA factura tenía guía.

    Solo cuentan las EMITIDAS: un borrador no ha movido mercadería. Eso ya lo
    filtra `cotizacionParaFacturar`, así que aquí basta con contar.
  */
  if (cotizacion.guias.length === 0) {
    const facturadas = cotizacion.guias_facturadas.map((g) => g.numero);
    if (facturadas.length === 0) {
      lista.push({
        campo: "guia",
        mensaje:
          "Todavía no hay ninguna guía emitida de esta cotización. La mercadería sale primero: emite la guía y luego factura.",
      });
    } else if (cotizacion.lineas_sin_despachar > 0) {
      // Hay guía, pero ya está facturada y lo que queda no salió en ninguna
      // (157). Decir «no hay ninguna guía emitida» era falso.
      lista.push({
        campo: "guia",
        mensaje: `${facturadas.length === 1 ? `La guía ${facturadas[0]} ya está facturada` : `Las guías ${unirNumeros(facturadas)} ya están facturadas`}, y lo que queda por facturar todavía no salió en ninguna. Emite la guía de lo que falta y luego factura.`,
      });
    }
    // Con todo facturado no falta ninguna guía: lo dice el aviso de las líneas.
  }

  if (cotizacion.lineas.length === 0) {
    // Los tres casos acaban sin líneas y llevan a sitios distintos: uno se
    // arregla editando la cotización, otro emitiendo la guía de lo que falta
    // (157: se factura lo que salió), y el último no se arregla, ya está hecho.
    if (cotizacion.lineas_sin_despachar > 0) {
      // Sin ninguna guía emitida ya lo dice el aviso de arriba.
      if (cotizacion.guias.length > 0) {
        lista.push({
          campo: "lineas",
          mensaje:
            "Lo que queda por facturar todavía no salió en una guía. Emite la guía de lo que falta y luego factura.",
        });
      }
    } else {
      lista.push({
        campo: "lineas",
        mensaje:
          cotizacion.lineas_ya_facturadas > 0
            ? "Ya se facturó todo lo que el cliente confirmó de esta cotización."
            : "La cotización no tiene líneas.",
      });
    }
  }

  // Una línea a valor cero no es ilegal, pero un comprobante ENTERO a cero sí
  // es siempre un error de captura.
  if (cotizacion.lineas.length > 0 && cotizacion.total <= 0) {
    lista.push({
      campo: "montos",
      mensaje: "El total es cero. Revisa los precios antes de emitir.",
    });
  }

  if (guiasMarcadas && cotizacion.guias.length > 0) {
    lista.push(...cuadreConGuias(cotizacion, cotizacion.lineas, guiasMarcadas));
  }

  return lista;
}

/** «T001-1», «T001-1 y T001-2», «T001-1, T001-2 y T001-3». */
function unirNumeros(numeros: readonly string[]): string {
  if (numeros.length <= 1) return numeros.join("");
  return `${numeros.slice(0, -1).join(", ")} y ${numeros[numeros.length - 1]}`;
}

/**
 * Que la factura lleve lo mismo que las guías que la amparan (157).
 *
 * La tabla ofrece, de cada línea, lo que salió en TODAS las guías libres de la
 * cotización; quien factura marca cuáles amparan esta factura. Las dos cosas
 * se pueden descuadrar, y en los dos sentidos sale caro:
 *
 * - **De más**: se factura lo que la guía marcada no llevó. La base lo rechaza
 *   («Se factura más de lo que salió en la guía»); hasta el 27/10 la acción lo
 *   recortaba en silencio y salía una factura menor que la previa aprobada.
 * - **De menos**: la guía queda facturada y no se puede volver a declarar, así
 *   que lo que llevó y no se facturó se queda sin cobrar. Si el cliente
 *   devolvió parte, lo que toca es facturar lo que salió y emitir después una
 *   nota de crédito por la devolución, que reingresa el stock (153).
 *
 * `lineas` son las que se van a emitir, con su cantidad: una línea en cero o
 * quitada cuenta como cero. Las guías marcadas que no son de esta cotización
 * (el «+») no se cuadran aquí: no se sabe qué llevan de ella, y la base sí
 * las cuenta.
 */
export function cuadreConGuias(
  cotizacion: Pick<CotizacionFacturable, "guias" | "despacho">,
  lineas: readonly { linea_id: string; cantidad: number }[],
  guiasMarcadas: readonly string[],
): Bloqueo[] {
  const marcadas = new Set(guiasMarcadas);
  const numeroDe = new Map(cotizacion.guias.map((g) => [g.id, g.numero]));

  const porLinea = new Map<
    string,
    { codigo: string; lleva: number; conMarcadas: string[]; otras: string[] }
  >();
  for (const d of cotizacion.despacho) {
    const fila = porLinea.get(d.linea_id) ?? {
      codigo: d.codigo,
      lleva: 0,
      conMarcadas: [],
      otras: [],
    };
    const numero = numeroDe.get(d.guia_id) ?? "—";
    if (marcadas.has(d.guia_id)) {
      fila.lleva = redondear2(fila.lleva + d.unidades);
      fila.conMarcadas.push(numero);
    } else {
      fila.otras.push(numero);
    }
    porLinea.set(d.linea_id, fila);
  }

  const sale = new Map<string, number>();
  for (const l of lineas) {
    sale.set(l.linea_id, redondear2((sale.get(l.linea_id) ?? 0) + Math.max(l.cantidad, 0)));
  }

  const lista: Bloqueo[] = [];
  for (const [lineaId, f] of porLinea) {
    const factura = sale.get(lineaId) ?? 0;
    const llevan =
      f.conMarcadas.length === 0
        ? "ninguna de las guías marcadas lo lleva"
        : f.conMarcadas.length === 1
          ? `la guía ${f.conMarcadas[0]} lleva ${f.lleva}`
          : `las guías ${unirNumeros(f.conMarcadas)} llevan ${f.lleva}`;
    if (factura > f.lleva + 0.005) {
      lista.push({
        campo: "cantidades",
        mensaje:
          f.otras.length > 0
            ? `${f.codigo}: se facturan ${factura} y ${llevan}. Marca también ${f.otras.length === 1 ? `la guía ${f.otras[0]}` : `las guías ${unirNumeros(f.otras)}`}, o baja la cantidad a ${f.lleva}.`
            : `${f.codigo}: se facturan ${factura} y ${llevan}. Baja la cantidad a ${f.lleva}.`,
      });
    } else if (factura < f.lleva - 0.005) {
      const falta = redondear2(f.lleva - factura);
      lista.push({
        campo: "cantidades",
        mensaje: `${f.codigo}: ${llevan} y se facturan ${factura}. Una guía facturada ya no se puede volver a facturar, así que ${falta === 1 ? "esa 1 se quedaría" : `esas ${falta} se quedarían`} sin cobrar. Factura ${f.lleva}; si el cliente devolvió parte, emite después una nota de crédito por la devolución.`,
      });
    }
  }
  return lista;
}

export interface TotalesComprobante {
  gravada: number;
  igv: number;
  total: number;
  /** Cuánto se descontó frente al precio de lista. */
  descuento: number;
}

/**
 * Totales del comprobante.
 *
 * Réplica de lo que hace `emitir_comprobante()` en Postgres: el importe se
 * redondea POR LÍNEA —`comprobante_items.importe` es columna generada— y luego
 * se suman las líneas ya redondeadas. Sumar con todos los decimales y
 * redondear al final daría un total distinto al que se guarda, y la resta de
 * céntimos entre la cabecera y el detalle es exactamente por lo que SUNAT
 * observa un comprobante.
 *
 * Usa `importeConDescuento`, no `redondear2(cantidad × precio)`: con valores
 * unitarios de cuatro decimales la multiplicación en coma flotante se come
 * medio céntimo.
 */
export function totalesDe(
  lineas: readonly {
    cantidad: number;
    valor_unitario: number;
    descuento_pct?: number;
  }[],
  igvPct = IGV * 100,
): TotalesComprobante {
  let gravada = 0;
  let bruto = 0;

  for (const l of lineas) {
    const dscto = l.descuento_pct ?? 0;
    bruto = redondear2(bruto + importeConDescuento(l.cantidad, l.valor_unitario, 0));
    // El descuento va como TERCER factor, no aplicado antes al precio.
    // `cantidad × (valor × factor)` redondea el precio con descuento a cuatro
    // decimales por el camino; Postgres multiplica los tres con precisión
    // completa y redondea UNA vez, al final. Con descuentos que no son redondos
    // —12,5 %, 7,5 %— las dos cuentas se separan por un céntimo.
    gravada = redondear2(
      gravada + importeConDescuento(l.cantidad, l.valor_unitario, dscto),
    );
  }

  const igv = redondear2((gravada * igvPct) / 100);

  return {
    gravada,
    igv,
    total: redondear2(gravada + igv),
    descuento: redondear2(bruto - gravada),
  };
}

/**
 * ¿Aplica detracción (SPOT)?
 *
 * Solo en facturas, y solo por encima del umbral. La boleta nunca lleva
 * detracción: es un régimen de comprobantes con RUC, y la base lo impide con
 * la restricción `comp_boleta_sin_spot`.
 */
export function aplicaDetraccion(
  tipo: TipoComprobante,
  total: number,
  umbral: number,
): boolean {
  return tipo === "factura" && total > umbral;
}

/** Monto de la detracción, redondeado como lo hace la base. */
export function montoDetraccion(total: number, porcentaje: number): number {
  return redondear2((total * porcentaje) / 100);
}

export interface Cuota {
  numero: number;
  monto: number;
  vencimiento: string;
}

/**
 * Cronograma de cuotas para una venta al crédito.
 *
 * SUNAT no admite «al crédito» a secas desde 2022: exige el detalle con
 * importe y vencimiento de cada cuota, o rechaza con el error 3251. Aquí se
 * genera una sola cuota por el total, que es como trabaja Willy —a 30, 60 o
 * 90 días, de una vez—, pero la forma admite varias sin cambiar nada.
 *
 * `desde` entra como texto `aaaa-mm-dd` a propósito: el dominio no lee reloj,
 * para que dos ejecuciones iguales den el mismo resultado.
 */
export function cuotasDe(
  total: number,
  diasCredito: number,
  desde: string,
  partes = 1,
): Cuota[] {
  if (diasCredito <= 0 || partes < 1) return [];

  const base = new Date(`${desde}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) return [];

  const cuotas: Cuota[] = [];
  // Se reparte a partes iguales y el ÚLTIMO absorbe el descuadre del
  // redondeo: si no, la suma de las cuotas no da el total y SUNAT lo rechaza.
  const cuota = redondear2(total / partes);
  let acumulado = 0;

  for (let i = 1; i <= partes; i++) {
    const monto = i === partes ? redondear2(total - acumulado) : cuota;
    acumulado = redondear2(acumulado + monto);

    const vence = new Date(base);
    vence.setUTCDate(vence.getUTCDate() + Math.round((diasCredito * i) / partes));

    cuotas.push({
      numero: i,
      monto,
      vencimiento: vence.toISOString().slice(0, 10),
    });
  }

  return cuotas;
}

/** Fecha de vencimiento de la venta al crédito. */
export function vencimientoDe(desde: string, diasCredito: number): string | null {
  if (diasCredito <= 0) return null;
  const base = new Date(`${desde}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) return null;
  base.setUTCDate(base.getUTCDate() + diasCredito);
  return base.toISOString().slice(0, 10);
}

/**
 * Unidad de medida del catálogo 03.
 *
 * El maestro ya guarda códigos SUNAT, así que casi siempre pasa tal cual. El
 * respaldo a `NIU` existe para un producto antiguo con la unidad en blanco:
 * mejor emitir con «unidad» que no poder emitir.
 */
export function unidadSunat(codigo: string | null): string {
  const c = (codigo ?? "").trim().toUpperCase();
  return c.length >= 2 ? c : "NIU";
}

/**
 * Las líneas en la moneda del documento (116).
 *
 * En soles, el valor unitario a céntimos —`round(valor × cambio, 2)`— y de ahí
 * los totales con `totalesDe`. Es la misma cuenta que hace
 * `emitir_comprobante` en la base y que el papel de la cotización en soles
 * (`enSoles`): si se separan, la factura impresa no cuadra con la emitida.
 */
export function enMonedaDocumento<T extends { valor_unitario: number }>(
  lineas: readonly T[],
  tipoCambio: number | null,
): T[] {
  if (!tipoCambio || !(tipoCambio > 0)) return [...lineas];
  return lineas.map((l) => ({ ...l, valor_unitario: redondear2(l.valor_unitario * tipoCambio) }));
}

/**
 * Una línea de guía, tal como sale de `guia_items`, para contar lo despachado.
 */
export interface FilaDespacho {
  guia_id: string;
  cotizacion_item_id: string | null;
  /** El producto de la GUÍA: en un kit, la pieza. */
  producto_id: string;
  cantidad: number;
}

/**
 * Cuánto salió en las guías de cada línea de la cotización (157).
 *
 * La misma cuenta que `despacho_por_item` en la base: una línea normal suma
 * sus unidades; un kit sale como sus piezas, y cada pieza dice «cantidad /
 * lo que lleva el kit» kits —se toma una por guía, porque todas dicen lo
 * mismo—. Una fila sin línea de cotización no es de ninguna y no cuenta.
 *
 * `piezasDeKit` va por línea de cotización: pieza → unidades por kit.
 */
export function despachadoPorLinea(
  filas: readonly FilaDespacho[],
  piezasDeKit: ReadonlyMap<string, ReadonlyMap<string, number>>,
): Map<string, number> {
  const porGuia = new Map<string, { linea: string; unidades: number }>();
  for (const f of filas) {
    if (!f.cotizacion_item_id) continue;
    const clave = `${f.guia_id}|${f.cotizacion_item_id}`;
    const piezas = piezasDeKit.get(f.cotizacion_item_id);
    const previo = porGuia.get(clave);
    if (piezas) {
      const porKit = piezas.get(f.producto_id);
      if (!porKit || porKit <= 0) continue;
      const kits = Number(f.cantidad) / porKit;
      porGuia.set(clave, {
        linea: f.cotizacion_item_id,
        unidades: Math.max(previo?.unidades ?? 0, kits),
      });
    } else {
      porGuia.set(clave, {
        linea: f.cotizacion_item_id,
        unidades: (previo?.unidades ?? 0) + Number(f.cantidad),
      });
    }
  }
  const total = new Map<string, number>();
  for (const { linea, unidades } of porGuia.values()) {
    total.set(linea, redondear2((total.get(linea) ?? 0) + unidades));
  }
  return total;
}

/**
 * La descripción que se factura, con «— 3 piezas de 4.50 m» si la línea se
 * vende por piezas (208, 04/12), calculado sobre la cantidad que SE FACTURA:
 * una factura de lo despachado en parte dice las piezas que lleva. Si esa
 * cantidad no son piezas enteras, va sin desglose. La usan la vista previa y
 * la Server Action, para que el papel diga lo mismo que el XML.
 */
export function conSusPiezas<
  L extends { descripcion: string; cantidad: number; unidad: string; medida?: Medida | null },
>(l: L): L {
  return { ...l, descripcion: conMedida(l.descripcion, textoMedida(l.cantidad, l.medida ?? null, l.unidad)) };
}
