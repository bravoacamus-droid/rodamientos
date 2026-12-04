import { conMedida, textoMedida, type Medida } from "@/lib/medida";
import { IGV } from "@rodatech/config";
// Por la ruta propia y no por la raíz del paquete: el papel se pinta también
// en el navegador (en soles, 13/10), y la raíz arrastra la firma del XML.
import { montoEnLetras } from "@rodatech/sunat/letras";

import { textoEntrega, type Disponibilidad } from "./disponibilidad";
import { numerosDeItem } from "./numeracion";
import { importeLinea, redondear2 } from "./totales";
import { unidadLegible } from "./unidades";

/**
 * La cotización lista para el papel.
 *
 * Existe aparte de `armarCotizacionImpresa` de `@rodatech/sunat` —que vino de
 * itech y se dejó tal cual— porque el formato de Rodatech ES el cambio. Aquel
 * modelo tiene líneas de `{descripcion, cantidad, unitario, importe}`: sin
 * marca, sin código y sin descuento, justo las tres columnas que Willy pidió
 * corregir. Adaptarlo habría sido reescribirlo.
 *
 * Las seis correcciones (13:25, 14:18, 14:54, 15:52) viven aquí, y por eso
 * están probadas:
 *
 *   C1  Solo VALOR unitario. No existe la columna «precio unitario»
 *       (valor x 1.18). Es la que le costó ventas: el cliente comparaba el
 *       precio con IGV contra el valor de la competencia y lo veía caro.
 *   C2  La marca en columna propia, no dentro de la descripción.
 *   C3  El código NO se repite dentro de la descripción.
 *   C4  Código · Marca · Descripción · Cantidad · U.M. · Valor unitario ·
 *       [Descuento] · Importe
 *   C5  El descuento es una casilla habilitable: si no se activó, la columna
 *       ni aparece.
 *   C6  Dólares siempre. Desde el 13/10, con una excepción solo de PAPEL:
 *       verla e imprimirla en soles al tipo de cambio del día
 *       ({@link enSoles}). Lo guardado sigue en dólares.
 */

export interface EmisorImpreso {
  razonSocial: string;
  nombreComercial: string | null;
  ruc: string;
  direccion: string | null;
  telefono: string | null;
  email: string | null;
  web: string | null;
  logoUrl: string | null;
}

export interface LineaCruda {
  /**
   * El largo de cada pieza (208): con él, la descripción del papel lleva
   * «— 3 piezas de 4.50 m», calculado sobre la cantidad que se imprime.
   */
  medida?: Medida | null;
  codigo: string;
  marca: string | null;
  descripcion: string;
  cantidad: number;
  unidad: string;
  valorUnitario: number;
  descuentoPct: number;
  /** 040. Sin valor se asume inmediata, que es lo que era antes de existir. */
  disponibilidad?: Disponibilidad;
  /** Plazo propio de la línea. Null = el habitual de su tipo. */
  diasEntrega?: number | null;
  /**
   * Si esta línea es un KIT, lo que lleva dentro.
   *
   * Willy, 16/09 (10:35): *«puedes indicar kit de reparación de máquina tal y
   * debajo puede aparecer una lista. Pero no son varios ítems de la factura:
   * todo eso es un solo ítem que tiene un solo precio. Solamente se podría
   * indicar lo que contiene, pero no precios detallados por cada parte»*.
   *
   * Por eso son `{ cantidad, texto }` y NO llevan importe. El precio de cada
   * pieza es información interna, y detallarlo en el papel invita al cliente a
   * comprarlas sueltas por su cuenta — que es justo lo contrario de vender un
   * kit.
   *
   * Y cuidado con SUNAT: esto va como parte de la DESCRIPCIÓN del ítem, nunca
   * como líneas con importe 0. Un comprobante con líneas a cero se rechaza.
   */
  contiene?: { cantidad: number; codigo: string; descripcion: string }[];
  /** La nota de la línea (112), debajo de la descripción. */
  nota?: string | null;
  /**
   * Para el número de ítem (169): lo que identifica la línea y de cuál es
   * alternativa. Sin ellos, cada línea es un ítem normal (1, 2, 3…).
   */
  id?: string | number;
  alternativaDe?: string | number | null;
}

export interface DatosImpresion {
  emisor: EmisorImpreso;
  numero: string;
  /** AAAA-MM-DD: una columna `date` es un día, no un instante. */
  fecha: string;
  validezDias: number;
  cliente: {
    razonSocial: string;
    documento: string | null;
    tipoDocumento: string | null;
    direccion: string | null;
    contacto: string | null;
  };
  vendedor: string | null;
  tiempoEntrega: string | null;
  /** Ya compuesta: «Crédito a 30 días». La arma `formaDePago`. */
  formaPago?: string | null;
  condiciones: string | null;
  observaciones: string | null;
  ordenCompraCliente: string | null;
  mostrarDescuento: boolean;
  /** C7 (01/09, 8:38): la columna de entrega también es opcional. */
  mostrarDisponibilidad?: boolean;
  lineas: LineaCruda[];
}

export interface LineaImpresa {
  /** «1», «1.1», «2»… (169): una alternativa lleva el número de su principal. */
  n: string;
  codigo: string;
  marca: string;
  descripcion: string;
  cantidad: number;
  unidad: string;
  valorUnitario: number;
  descuentoPct: number;
  importe: number;
  /** Ya resuelto a texto: «Inmediata», «15 días · exterior». */
  entrega: string;
  /** Lo que lleva dentro, si es un kit. Sin precios, a propósito. */
  contiene: { cantidad: number; texto: string }[];
  /** La nota de la línea, o null. */
  nota: string | null;
}

export interface CotizacionImpresa {
  emisor: EmisorImpreso;
  numero: string;
  fecha: string;
  validaHasta: string;
  validezDias: number;
  cliente: DatosImpresion["cliente"];
  vendedor: string | null;
  tiempoEntrega: string | null;
  /** Ya compuesta: «Crédito a 30 días». La arma `formaDePago`. */
  formaPago: string | null;
  condiciones: string | null;
  observaciones: string | null;
  ordenCompraCliente: string | null;
  /** C6: dólares, salvo que se pida el papel en soles ({@link enSoles}). */
  moneda: "USD" | "PEN";
  simbolo: "$" | "S/";
  /** Solo en soles: a cuánto se convirtió y de qué día es. */
  tipoCambio: { valor: number; fecha: string } | null;
  /** C5: si es false, la columna de descuento no se dibuja. */
  mostrarDescuento: boolean;
  /** C7: igual, para la columna de entrega. */
  mostrarDisponibilidad: boolean;
  /** C4, en este orden. */
  columnas: string[];
  lineas: LineaImpresa[];
  subtotal: number;
  descuento: number;
  opGravada: number;
  igv: number;
  tasaIgv: number;
  total: number;
  enLetras: string;
}


/**
 * Suma días a una fecha AAAA-MM-DD.
 *
 * Se opera al mediodía de Lima para que ni el UTC ni el cambio de horario
 * muevan el resultado en un día: una cotización que dice «válida hasta el 5»
 * y vence el 4 es una discusión con el cliente.
 */
export function sumarDias(fecha: string, dias: number): string {
  const base = Date.parse(`${fecha}T12:00:00-05:00`);
  if (Number.isNaN(base)) return fecha;
  const d = new Date(base + dias * 86_400_000);
  const enLima = new Date(d.getTime() - 5 * 3_600_000);
  return enLima.toISOString().slice(0, 10);
}

/**
 * Limpia la descripción de lo que C2 y C3 sacaron a su propia columna.
 *
 * El maestro viejo traía cosas como «SKF 6205-2RS1/C3 RODAMIENTO RIGIDO…»,
 * con la marca y el código embebidos. Si se imprimieran tal cual, la marca
 * saldría dos veces y el código también, que es exactamente lo que Willy
 * quiere dejar de ver.
 */
export function limpiarDescripcion(
  descripcion: string,
  codigo: string,
  marca: string | null,
): string {
  let out = descripcion.trim();

  const quitar = (aguja: string) => {
    if (!aguja) return;
    // Se compara sin distinguir mayúsculas y solo como palabra suelta, para no
    // mutilar una descripción que contenga el texto por casualidad.
    const escapado = aguja.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(^|\\s)${escapado}(?=\\s|$)`, "gi"), "$1").trim();
  };

  quitar(codigo);
  if (marca) quitar(marca);

  return out.replace(/\s{2,}/g, " ").replace(/^[-–·,\s]+|[-–·,\s]+$/g, "").trim();
}

export function armarCotizacionImpresa(d: DatosImpresion): CotizacionImpresa {
  // Sobre las líneas que van al papel: si el principal no va (el cliente no
  // lo quiso), su alternativa sale como ítem normal.
  const numeros = numerosDeItem(
    d.lineas.map((l, i) => ({ id: l.id ?? `#${i}`, alternativaDe: l.alternativaDe ?? null })),
  );
  const lineas: LineaImpresa[] = d.lineas.map((l, i) => ({
    n: numeros[i] ?? String(i + 1),
    codigo: l.codigo,
    // C2: columna propia. Sin marca se pone una raya, no vacío: una celda en
    // blanco en un papel se lee como un olvido.
    marca: l.marca?.trim() || "—",
    // C3: fuera el código (y la marca) de la descripción.
    descripcion: conMedida(
      limpiarDescripcion(l.descripcion, l.codigo, l.marca),
      textoMedida(l.cantidad, l.medida ?? null, l.unidad),
    ),
    cantidad: l.cantidad,
    unidad: unidadLegible(l.unidad),
    valorUnitario: l.valorUnitario,
    descuentoPct: l.descuentoPct,
    importe: importeLinea({
      cantidad: l.cantidad,
      valorUnitario: l.valorUnitario,
      descuentoPct: l.descuentoPct,
    }),
    contiene: (l.contiene ?? []).map((c) => ({
      cantidad: c.cantidad,
      // Al componente se le aplica la misma limpieza que a la línea (C3): su
      // descripción no repite el código, porque el código ya va delante.
      texto: `${c.codigo} ${limpiarDescripcion(c.descripcion, c.codigo, null)}`.trim(),
    })),
    // Resuelto aquí y no en la plantilla: el texto que lee el cliente sale de
    // una sola función, y así el PDF y lo que se manda por WhatsApp dicen lo
    // mismo sin que nadie tenga que acordarse.
    entrega: textoEntrega(l.disponibilidad ?? "inmediata", l.diasEntrega ?? null),
    nota: l.nota?.trim() || null,
  }));

  const { subtotal, descuento, igv, total } = totalesDe(lineas);

  // C5: la columna de descuento solo se dibuja si se activó Y hay algo que
  // mostrar. Activarla y que salga una columna de ceros es peor que no tenerla.
  const conDescuento = d.mostrarDescuento && descuento > 0;

  /*
    Cuándo se dibuja la columna «Entrega».

    Regla vieja: solo si el interruptor está puesto Y algo no es inmediato. El
    motivo era bueno —activarla y que salga «Inmediata» en las seis líneas es
    peor que no tenerla— pero se le escapaba el caso que importa.

    Willy, 16/09, simulando una cotización de tres ítems, uno de importación a
    15 días: *«sale este mensaje, pero no se indica qué ítem es de
    importación»*. Arriba ponía «Parte inmediato, el resto hasta 15 días» —que
    lo calcula el sistema solo, mire el interruptor o no— y en la tabla no
    había forma de saber cuál era cuál. El papel se contradecía a sí mismo, y
    el cliente que lo lee tiene que llamar para preguntar.

    Así que hay dos motivos para dibujarla, y el primero no admite interruptor:

      1. **Las líneas no prometen lo mismo.** Entonces la frase de arriba es
         ambigua por definición y la columna es la única que la desambigua.
         Esconderla es publicar una promesa que no se puede cumplir a ciegas.
      2. El interruptor está puesto y algo no es inmediato — lo de siempre,
         para cuando se quiere detallar aunque todas coincidan.

    Si TODAS prometen lo mismo, manda el interruptor, TAMBIÉN cuando todo
    es inmediato. Hasta el 06/10 la columna no salía con todo inmediato
    aunque se encendiera («diría lo mismo en cada línea»), y Luis cotizó a
    COFACO con el interruptor puesto y el papel sin la columna: un
    interruptor que se enciende y no hace nada es peor que no tenerlo.
    Willy la quiere —«Inmediata» en cada línea también es una promesa—, y
    quien no la quiera la deja apagada.
  */
  const entregas = new Set(
    d.lineas.map(
      (l) => `${l.disponibilidad ?? "inmediata"}|${l.diasEntrega ?? ""}`,
    ),
  );
  const prometenCosasDistintas = entregas.size > 1;
  const conEntrega = prometenCosasDistintas || (d.mostrarDisponibilidad ?? false);

  return {
    emisor: d.emisor,
    numero: d.numero,
    fecha: d.fecha,
    validaHasta: sumarDias(d.fecha, d.validezDias),
    validezDias: d.validezDias,
    cliente: d.cliente,
    vendedor: d.vendedor,
    tiempoEntrega: d.tiempoEntrega,
    formaPago: d.formaPago ?? null,
    condiciones: d.condiciones,
    observaciones: d.observaciones,
    ordenCompraCliente: d.ordenCompraCliente,
    moneda: "USD",
    simbolo: "$",
    tipoCambio: null,
    mostrarDescuento: conDescuento,
    mostrarDisponibilidad: conEntrega,
    // C4, en este orden exacto. La entrega se cuela entre U.M. y el valor:
    // cierra el bloque de «qué y cuándo» antes de empezar el de «cuánto».
    columnas: [
      "Código",
      "Marca",
      "Descripción",
      "Cant.",
      "U.M.",
      ...(conEntrega ? ["Entrega"] : []),
      "Valor unit.",
      ...(conDescuento ? ["Dscto."] : []),
      "Importe",
    ],
    lineas,
    subtotal,
    descuento,
    opGravada: subtotal,
    igv,
    tasaIgv: IGV,
    total,
    // El segundo parámetro es la etiqueta literal que se pega al final, no un
    // código: pasar "USD" imprimía «SESENTA CON 60/100 USD». En un documento
    // peruano la leyenda va con el nombre de la moneda.
    enLetras: montoEnLetras(total, "DÓLARES AMERICANOS"),
  };
}

/**
 * Se suman importes YA redondeados, igual que la columna generada de la base
 * y que `calcularTotales`. Si se sumara con todos los decimales, el total del
 * papel no cuadraría con la suma de la columna que el cliente ve.
 */
function totalesDe(lineas: readonly Pick<LineaImpresa, "cantidad" | "valorUnitario" | "importe">[]) {
  const subtotal = redondear2(lineas.reduce((a, l) => a + l.importe, 0));
  const bruto = redondear2(
    lineas.reduce((a, l) => a + redondear2(l.cantidad * l.valorUnitario), 0),
  );
  const descuento = redondear2(bruto - subtotal);
  const igv = redondear2(subtotal * IGV);
  const total = redondear2(subtotal + igv);
  return { subtotal, descuento, igv, total };
}

/**
 * La misma cotización, en soles (13/10).
 *
 * Luis: *«en cotización a veces lo quieren en soles; ¿podemos poner un botón
 * con el cambio del día traído por SUNAT para imprimir y ver en soles?»*.
 *
 * Es solo el PAPEL: la cotización se guarda, se aprueba y se factura en
 * dólares (C6). Se convierte el valor unitario —redondeado a céntimos, que es
 * lo que el cliente lee— y lo demás se vuelve a sumar desde ahí, así que la
 * columna de importes y los totales cuadran entre sí como en dólares. El
 * total puede diferir en céntimos de «total en dólares × cambio»; lo que no
 * puede es no cuadrar con su propia columna.
 */
export function enSoles(
  c: CotizacionImpresa,
  tipoCambio: { valor: number; fecha: string },
): CotizacionImpresa {
  if (c.moneda === "PEN" || !(tipoCambio.valor > 0)) return c;
  const tc = tipoCambio.valor;
  const lineas = c.lineas.map((l) => {
    const valorUnitario = redondear2(l.valorUnitario * tc);
    return {
      ...l,
      valorUnitario,
      importe: importeLinea({ cantidad: l.cantidad, valorUnitario, descuentoPct: l.descuentoPct }),
    };
  });
  const { subtotal, descuento, igv, total } = totalesDe(lineas);
  return {
    ...c,
    moneda: "PEN",
    simbolo: "S/",
    tipoCambio: { valor: tc, fecha: tipoCambio.fecha },
    lineas,
    subtotal,
    descuento,
    opGravada: subtotal,
    igv,
    total,
    mostrarDescuento: c.mostrarDescuento && descuento > 0,
    enLetras: montoEnLetras(total, "SOLES"),
  };
}

/**
 * La forma de pago, dicha como la diría Willy.
 *
 * Su formato lo imprime en dos sitios —«Forma de pago: CREDITO» en las notas y
 * «FACTURA 30 DIAS» en las condiciones—, y el nuestro no lo imprimía en
 * ninguno. El dato estaba: `clientes.condicion_pago` y `dias_credito` viajan
 * en la cabecera de la cotización desde siempre, y se quedaban ahí.
 *
 * Importa porque es la mitad de lo que el cliente compara. Una cotización a 30
 * días y la misma al contado no son la misma oferta, y si el papel no lo dice
 * la discusión llega al cobrar.
 *
 * Cero días de crédito es CONTADO, no «crédito a cero días»: los 97 clientes
 * que entraron del Excel están todos en cero, y llamarlo crédito prometería un
 * plazo que nadie ha acordado.
 */
export function formaDePago(
  condicion: string | null | undefined,
  dias: number | null | undefined,
): string {
  const d = typeof dias === "number" && Number.isFinite(dias) ? Math.trunc(dias) : 0;
  if ((condicion ?? "").toLowerCase() !== "credito") return "Contado";
  if (d <= 0) return "Crédito";
  return `Crédito a ${d} ${d === 1 ? "día" : "días"}`;
}
