import { redondear2 } from "@rodatech/config";
import { ajustarCantidad } from "@/lib/cantidad";

import type { CotizacionDespachable, GuiaDetalle, ModalidadTraslado } from "./tipos";
import { conMedida, textoMedida, type Medida } from "@/lib/medida";

/**
 * El estado de la guía en preparación, como reducer PURO.
 *
 * Mismo patrón que cotizaciones, recepciones y compras: entra un estado y una
 * acción, sale un estado. Sin React, sin fetch, sin reloj — las claves de fila
 * salen de la línea de cotización, que ya es única.
 *
 * La guía es lo que saca el stock del almacén, así que las reglas de aquí no
 * son de formulario: despachar de más deja el kardex diciendo que salió algo
 * que nunca se vendió.
 */

/** Peso a tres decimales, que es la precisión de `guias_remision.peso_bruto_kg`. */
const redondear3 = (n: number): number =>
  Math.round((n + Number.EPSILON) * 1000) / 1000;

/**
 * El peso como lo escribe una persona, no como lo guarda la base (QA 20/10:
 * se ponía «20» y salía «20.000 kg»). Entero sin decimales —«20»—, y con
 * decimales al menos dos —«10.50», «0.125»—, que es como se escribe un peso.
 */
export function formatoPeso(n: number): string {
  const r = redondear3(Number(n) || 0);
  if (Number.isInteger(r)) return String(r);
  return r.toFixed(3).replace(/0$/, "");
}

export interface LineaDespacho {
  /** Clave estable: el id de la línea de cotización, que ya es única. */
  key: string;
  cotizacionItemId: string;
  productoId: string;
  codigo: string;
  descripcion: string;
  unidad: string;
  /**
   * El largo de cada pieza (208). Con él, la descripción de la guía lleva
   * «— 2 piezas de 4.50 m», calculado sobre lo que sale en ESTA guía.
   */
  medida?: Medida | null;
  /** Lo que pide la cotización. */
  pedido: number;
  /** Lo que ya salió en guías anteriores. */
  despachado: number;
  /** Lo que va en ESTA guía. */
  cantidad: number;
  /** Peso unitario del maestro. Cero si nadie lo registró. */
  pesoUnitario: number;
  /**
   * Lo que hay hoy en el almacén. Puede ser negativo (002).
   *
   * Está aquí solo para poder AVISAR. No entra en ningún bloqueo ni en el
   * payload: Willy emite la guía y luego sale a recoger la compra (42:27), y
   * eso es una decisión suya que la pantalla no discute.
   */
  stock: number;
}

export interface EstadoGuiaEnCurso {
  cotizacionId: string | null;
  clienteId: string | null;
  /** ISO `aaaa-mm-dd`. Lo fija la pantalla al montar; el dominio no lee reloj. */
  fechaEmision: string;
  fechaTraslado: string;
  motivoCodigo: string;
  /**
   * La orden de compra del cliente (14/10). Sale de la cotización si ya la
   * tenía, y se escribe aquí si llegó después. Luis: *«¿por qué no puedo
   * poner las órdenes de compra?»*.
   */
  ordenCompra: string;
  direccionLlegada: string;
  ubigeoLlegada: string;
  modalidad: ModalidadTraslado;
  transportistaDocumento: string;
  transportistaRazonSocial: string;
  transportistaPlaca: string;
  conductorDocumento: string;
  conductorNombre: string;
  conductorLicencia: string;
  /** El celular de quien lleva la caja. Willy 38:41: «nombre, celular y DNI». */
  conductorTelefono: string;
  /**
   * Va a pie: privado SIN vehículo (062).
   *
   * Willy: *«¿no hay la opción peatonal? la que vaya a pie, pues»*. No es una
   * modalidad nueva —el catálogo 18 de SUNAT solo tiene pública y privada—:
   * es que no hay placa que declarar, y quien responde es una persona.
   */
  aPie: boolean;
  numeroBultos: number;
  /**
   * Peso bruto declarado a mano, en kilos. `null` significa «calcúlalo del
   * maestro».
   *
   * Existe porque hoy NINGÚN producto tiene peso registrado y el cálculo
   * automático daría cero — y la base rechaza una guía con peso cero
   * (`guia_peso_pos`). Willy llamó al peso *«lo más importante»* (02:46), así
   * que la salida no es quitar la validación: es dejar declararlo mientras el
   * maestro se completa.
   */
  pesoDeclarado: number | null;
  entregadoPor: string;
  observaciones: string;
  lineas: LineaDespacho[];
}

export type CampoTexto =
  | "fechaEmision"
  | "fechaTraslado"
  | "motivoCodigo"
  | "ordenCompra"
  | "direccionLlegada"
  | "ubigeoLlegada"
  | "transportistaDocumento"
  | "transportistaRazonSocial"
  | "transportistaPlaca"
  | "conductorDocumento"
  | "conductorNombre"
  | "conductorLicencia"
  | "conductorTelefono"
  | "entregadoPor"
  | "observaciones";

export type Accion =
  | { tipo: "campo"; campo: CampoTexto; valor: string }
  | { tipo: "modalidad"; valor: ModalidadTraslado }
  | { tipo: "aPie"; valor: boolean }
  | { tipo: "bultos"; valor: number }
  | { tipo: "peso"; valor: number | null }
  | { tipo: "cantidad"; key: string; valor: number }
  | { tipo: "quitar"; key: string }
  | { tipo: "cargarCotizacion"; cotizacion: CotizacionDespachable }
  | { tipo: "cargar"; estado: EstadoGuiaEnCurso };

export function estadoInicial(hoy: string): EstadoGuiaEnCurso {
  return {
    cotizacionId: null,
    clienteId: null,
    fechaEmision: hoy,
    fechaTraslado: hoy,
    // 01 = Venta. Es lo que hace Willy el 99 % de las veces.
    motivoCodigo: "01",
    ordenCompra: "",
    direccionLlegada: "",
    ubigeoLlegada: "",
    // 02 = transporte privado: reparte él con su propio vehículo.
    modalidad: "02",
    transportistaDocumento: "",
    transportistaRazonSocial: "",
    transportistaPlaca: "",
    conductorDocumento: "",
    conductorNombre: "",
    conductorLicencia: "",
    conductorTelefono: "",
    aPie: false,
    numeroBultos: 1,
    pesoDeclarado: null,
    entregadoPor: "",
    observaciones: "",
    lineas: [],
  };
}

const cantidadValida = (n: number, tope: number, unidad: string) => {
  if (!Number.isFinite(n) || n <= 0) return 0;
  // Nunca por encima de lo que queda por despachar: pasarse deja el kardex
  // diciendo que salió algo que no se vendió, y eso no lo arregla ningún
  // documento posterior. Y según la unidad (16/11): 2.5 metros sí, 2.5
  // rodamientos no.
  return Math.min(ajustarCantidad(n, unidad), redondear2(tope));
};

export function reducir(
  estado: EstadoGuiaEnCurso,
  accion: Accion,
): EstadoGuiaEnCurso {
  switch (accion.tipo) {
    case "cargar":
      return accion.estado;

    case "campo":
      return { ...estado, [accion.campo]: accion.valor };

    case "modalidad": {
      // Al cambiar de modalidad se sueltan los datos de la otra. Guardar la
      // placa de su camioneta en una guía de transporte público ensucia el
      // documento y confunde a quien lo lea después.
      //
      // Con el conductor pasa lo mismo, y lo dijo Luis (07/09): *«en
      // transporte público, ya sea de las agencias, no es necesario poner
      // conductor, DNI del conductor, licencia, si esos datos no se pueden
      // saber»*. Cuando despacha una agencia, quién conduce lo declara ella
      // en su propia guía de transportista; el remitente no lo sabe ni tiene
      // por qué inventárselo.
      if (accion.valor === "01") {
        return {
          ...estado,
          modalidad: "01",
          transportistaPlaca: "",
          conductorDocumento: "",
          conductorNombre: "",
          conductorLicencia: "",
          conductorTelefono: "",
          // Ir a pie es privado (062). Una guía pública marcada «a pie» diría
          // dos cosas a la vez: que la lleva una agencia y que la lleva
          // alguien andando.
          aPie: false,
        };
      }
      return {
        ...estado,
        modalidad: "02",
        transportistaDocumento: "",
        transportistaRazonSocial: "",
      };
    }

    case "aPie":
      // Al pasar a pie se suelta la placa, y la licencia con ella: quien cruza
      // la calle con una caja no conduce nada. Dejarlas puestas imprimiría en
      // la guía un vehículo que no salió.
      return accion.valor
        ? { ...estado, aPie: true, transportistaPlaca: "", conductorLicencia: "" }
        : { ...estado, aPie: false };

    case "bultos":
      return {
        ...estado,
        numeroBultos:
          Number.isFinite(accion.valor) && accion.valor > 0
            ? Math.floor(accion.valor)
            : 1,
      };

    case "peso":
      return {
        ...estado,
        pesoDeclarado:
          accion.valor === null || !Number.isFinite(accion.valor) || accion.valor <= 0
            ? null
            : redondear3(accion.valor),
      };

    case "cantidad": {
      const linea = estado.lineas.find((l) => l.key === accion.key);
      if (!linea) return estado;
      const tope = redondear2(linea.pedido - linea.despachado);
      return {
        ...estado,
        lineas: estado.lineas.map((l) =>
          l.key === accion.key
            ? { ...l, cantidad: cantidadValida(accion.valor, tope, l.unidad) }
            : l,
        ),
      };
    }

    case "quitar":
      return { ...estado, lineas: estado.lineas.filter((l) => l.key !== accion.key) };

    case "cargarCotizacion": {
      const c = accion.cotizacion;
      // Se precarga solo lo que FALTA por salir. Despachar en dos veces es lo
      // normal, y volver a proponer lo ya entregado es la forma más fácil de
      // sacar el mismo material dos veces del almacén.
      const pendientes = c.lineas
        .map((l) => ({ ...l, falta: redondear2(l.cantidad - l.despachado) }))
        .filter((l) => l.falta > 0);

      return {
        ...estado,
        cotizacionId: c.id,
        clienteId: c.cliente_id,
        // La dirección del cliente es el destino por defecto, pero se puede
        // cambiar: se entrega en obra más veces de las que se entrega en la
        // oficina fiscal.
        direccionLlegada: c.cliente_direccion ?? "",
        ubigeoLlegada: c.cliente_ubigeo ?? "",
        ordenCompra: c.orden_compra_cliente ?? "",
        lineas: pendientes.map((l) => ({
          key: l.cotizacion_item_id,
          cotizacionItemId: l.cotizacion_item_id,
          productoId: l.producto_id,
          codigo: l.codigo,
          descripcion: l.descripcion,
          unidad: l.unidad,
          medida: l.medida ?? null,
          pedido: l.cantidad,
          despachado: l.despachado,
          cantidad: l.falta,
          pesoUnitario: l.peso_kg,
          stock: l.stock,
        })),
      };
    }

    default:
      return estado;
  }
}

// ---------------------------------------------------------------------------
// Selectores
// ---------------------------------------------------------------------------

/** Peso calculado del maestro. Cero si ningún producto lo tiene registrado. */
export function pesoCalculado(estado: EstadoGuiaEnCurso): number {
  return redondear3(
    estado.lineas.reduce((a, l) => a + l.pesoUnitario * l.cantidad, 0),
  );
}

/** El peso que va a viajar: el declarado si lo hay, si no el del maestro. */
export function pesoEfectivo(estado: EstadoGuiaEnCurso): number {
  return estado.pesoDeclarado ?? pesoCalculado(estado);
}

/** ¿Hay que pedir el peso a mano porque el maestro no lo sabe? */
export function faltaPeso(estado: EstadoGuiaEnCurso): boolean {
  return estado.lineas.length > 0 && pesoEfectivo(estado) <= 0;
}

export interface Bloqueo {
  campo:
    | "cotizacion"
    | "lineas"
    | "destino"
    | "peso"
    | "fecha"
    | "transporte";
  mensaje: string;
}

/**
 * Por qué NO se puede guardar el borrador todavía.
 *
 * Es la lista corta: un borrador puede estar a medias a propósito. Lo que
 * exige la base para GUARDAR es cotización aprobada, ítems, destino y peso
 * mayor que cero.
 */
export function bloqueosBorrador(estado: EstadoGuiaEnCurso): Bloqueo[] {
  const lista: Bloqueo[] = [];

  if (!estado.cotizacionId) {
    lista.push({
      campo: "cotizacion",
      mensaje: "Elige la cotización aprobada que se va a despachar.",
    });
  }

  const conCantidad = estado.lineas.filter((l) => l.cantidad > 0);
  if (conCantidad.length === 0) {
    lista.push({
      campo: "lineas",
      mensaje: "No hay ninguna línea con cantidad a despachar.",
    });
  }

  if (!estado.direccionLlegada.trim()) {
    lista.push({ campo: "destino", mensaje: "Falta la dirección de entrega." });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(estado.fechaTraslado)) {
    lista.push({ campo: "fecha", mensaje: "La fecha de traslado no es válida." });
  }

  // `guia_peso_pos` rechaza una guía con peso cero, y con razón: es el dato
  // que el transportista necesita. Hoy ningún producto tiene peso, así que
  // esto salta siempre hasta que se declare a mano.
  if (conCantidad.length > 0 && pesoEfectivo(estado) <= 0) {
    lista.push({
      campo: "peso",
      mensaje:
        "Falta el peso bruto. Ninguno de estos productos lo tiene registrado, así que hay que declararlo aquí.",
    });
  }

  return lista;
}

/**
 * Lo que además hace falta para EMITIR.
 *
 * La base solo exige los datos del transporte cuando la guía deja de ser
 * borrador (`guia_transporte_ok`). Esa es justo la separación que pidió Willy:
 * preparar la guía cuando se cierra la venta, completarla cuando el camión ya
 * tiene placa y conductor.
 */
export function bloqueosEmision(estado: EstadoGuiaEnCurso): Bloqueo[] {
  const lista = bloqueosBorrador(estado);

  // La O/C del cliente NO bloquea la guía desde el 30/11 (Willy): se exige
  // al facturar, que es donde sale impresa sí o sí (ver `faltaParaEmitir`).

  if (estado.modalidad === "01") {
    if (!estado.transportistaDocumento.trim()) {
      lista.push({
        campo: "transporte",
        mensaje: "En transporte público hace falta el RUC del transportista.",
      });
    }
  } else if (estado.aPie) {
    // A pie no hay placa que pedir; lo que identifica a quien responde de la
    // mercadería es su DNI. Es el mismo cambio que hizo la 062 en la base.
    if (!estado.conductorDocumento.trim()) {
      lista.push({
        campo: "transporte",
        mensaje: "Si es peatonal, hace falta el DNI de quien la lleva.",
      });
    }
  } else if (!estado.transportistaPlaca.trim()) {
    lista.push({
      campo: "transporte",
      mensaje: "En transporte privado hace falta la placa del vehículo.",
    });
  }

  return lista;
}

export interface Aviso {
  key: string;
  mensaje: string;
  /**
   * Una fila por producto, cuando el aviso habla de varios. Van aparte y no
   * dentro de la frase (UI1-10, 27/10): «UKFC208D1 (salen 1, hay 0) ·
   * UCFC207D1 (…) · H2308 (…)» seguidos en un párrafo no se leían.
   */
  detalle?: string[];
}

/** Lo que conviene mirar dos veces, pero NO impide guardar. */
export function avisos(estado: EstadoGuiaEnCurso): Aviso[] {
  const lista: Aviso[] = [];

  for (const l of estado.lineas) {
    const falta = redondear2(l.pedido - l.despachado);
    if (l.cantidad > 0 && l.cantidad < falta) {
      lista.push({
        key: l.key,
        mensaje: `${l.codigo}: salen ${l.cantidad} de ${falta}. Quedan ${redondear2(falta - l.cantidad)} por despachar en otra guía.`,
      });
    }
  }

  /*
    Lo que sale sin haberlo (§4.3).

    Willy, 42:27: *«una vez que me confirman, me envían una orden de compra, yo
    emito mi guía y salgo a recoger las compras que ya hice»*. Así que esto NO
    bloquea, igual que en la cotización.

    Pero se dice, y hasta el 17/09 no se decía en ninguna parte: la base acepta
    el saldo negativo por diseño (002), las Server Actions no lo miran y la
    pantalla tampoco. Con 787 de 793 productos a cero, casi cualquier guía
    dejaba el almacén en negativo sin que quien la preparaba se enterase. El
    único que hablaba era el motor de alertas (021), después de que la
    mercadería ya hubiera salido.

    Va en UN solo aviso y no en uno por línea: con seis líneas sin stock,
    seis avisos iguales empujan fuera de la pantalla al del peso y al del
    ubigeo, que sí piden hacer algo. Los códigos van en `detalle`, uno por
    fila: dentro de la frase se amontonaban (UI1-10).
  */
  const sinStock = estado.lineas.filter((l) => l.cantidad > 0 && l.stock < l.cantidad);
  if (sinStock.length > 0) {
    lista.push({
      key: "stock",
      mensaje:
        sinStock.length === 1
          ? "Un producto sale con más de lo que hay en almacén. El saldo quedará en negativo al emitir:"
          : `${sinStock.length} líneas salen con más de lo que hay en almacén. El saldo quedará en negativo al emitir:`,
      detalle: sinStock.map((l) => `${l.codigo} — salen ${l.cantidad}, hay ${l.stock}`),
    });
  }

  if (estado.pesoDeclarado !== null && pesoCalculado(estado) > 0) {
    lista.push({
      key: "peso",
      mensaje: `El peso se declaró a mano (${estado.pesoDeclarado} kg) y el maestro calculaba ${pesoCalculado(estado)} kg.`,
    });
  }

  if (!estado.ubigeoLlegada.trim()) {
    // No bloquea porque la base lo acepta nulo, pero SUNAT lo va a pedir
    // cuando se envíe la GRE.
    lista.push({
      key: "ubigeo",
      mensaje: "Sin ubigeo de llegada. SUNAT lo exige al enviar la guía electrónica.",
    });
  }

  return lista;
}

/** El payload que espera `generar_guia_desde_cotizacion()`. */
export function aPayload(estado: EstadoGuiaEnCurso) {
  const esPublico = estado.modalidad === "01";
  return {
    cotizacion_id: estado.cotizacionId,
    fecha_emision: estado.fechaEmision,
    fecha_traslado: estado.fechaTraslado,
    motivo_codigo: estado.motivoCodigo,
    orden_compra_cliente: estado.ordenCompra.trim() || null,
    direccion_llegada: estado.direccionLlegada.trim() || null,
    ubigeo_llegada: estado.ubigeoLlegada.trim() || null,
    // Se manda SIEMPRE el peso efectivo. Dejar que la función lo calcule
    // significaría cero mientras el maestro no tenga pesos, y el insert
    // fallaría contra `guia_peso_pos` con un mensaje que no ayuda.
    peso_bruto_kg: pesoEfectivo(estado),
    numero_bultos: estado.numeroBultos,
    modalidad_traslado: estado.modalidad,
    transportista_documento: esPublico
      ? estado.transportistaDocumento.trim() || null
      : null,
    transportista_razon_social: esPublico
      ? estado.transportistaRazonSocial.trim() || null
      : null,
    // A pie no hay placa: mandar una vacía es lo mismo que no mandarla, pero
    // mandar la de ayer imprimiría un vehículo que no salió.
    transportista_placa:
      esPublico || estado.aPie ? null : estado.transportistaPlaca.trim() || null,
    a_pie: !esPublico && estado.aPie,
    // El conductor es cosa del transporte privado. En público lo declara la
    // agencia en su guía de transportista, y el remitente no lo sabe: mandarlo
    // aquí sería poner en un documento fiscal un dato que nadie ha comprobado.
    conductor_documento: esPublico ? null : estado.conductorDocumento.trim() || null,
    conductor_nombre: esPublico ? null : estado.conductorNombre.trim() || null,
    // Sin licencia si va a pie: no conduce nada.
    conductor_licencia:
      esPublico || estado.aPie ? null : estado.conductorLicencia.trim() || null,
    conductor_telefono: esPublico ? null : estado.conductorTelefono.trim() || null,
    entregado_por: estado.entregadoPor.trim() || null,
    observaciones: estado.observaciones.trim() || null,
    // Nace en borrador SIEMPRE. Emitir es un segundo paso, y es el que mueve
    // el stock.
    estado: "borrador",
    items: estado.lineas
      .filter((l) => l.cantidad > 0)
      .map((l) => ({
        producto_id: l.productoId,
        cotizacion_item_id: l.cotizacionItemId,
        codigo: l.codigo,
        // 208: «— 2 piezas de 4.50 m» si se vende por piezas, sobre lo que
        // sale en esta guía. Es lo que lee el almacén y lo que va a SUNAT.
        descripcion: conMedida(l.descripcion, textoMedida(l.cantidad, l.medida ?? null, l.unidad)),
        cantidad: l.cantidad,
        unidad_codigo: l.unidad,
        peso_kg: redondear3(l.pesoUnitario * l.cantidad),
      })),
  };
}

/** Una línea de la cotización vista desde la guía que se edita (115). */
export interface LineaParaEditar {
  cotizacion_item_id: string;
  producto_id: string;
  codigo: string;
  descripcion: string;
  unidad: string;
  /** 208. */
  medida?: Medida | null;
  confirmado: number;
  /** Lo que llevan las OTRAS guías no anuladas. */
  otras: number;
  /** Lo que lleva esta guía hoy. */
  enEsta: number;
  peso_kg: number;
  stock: number;
}

/**
 * El formulario de «Nueva guía», relleno con una guía en borrador (14/10).
 *
 * Luis: *«en vez de corregir, ¿no sería editar, y mandar el mismo formato
 * como se creó la guía? Más fácil»*. La pantalla de editar ES la de crear;
 * esto es lo que la rellena.
 *
 * El tope de cada línea sale solo: `pedido − despachado`, con «despachado» =
 * lo que llevan las OTRAS guías. Así la misma acción `cantidad` del reducer
 * que limita al crear limita al editar, sin un caso aparte.
 */
export function estadoParaEditar(g: GuiaDetalle, lineas: LineaParaEditar[]): EstadoGuiaEnCurso {
  return {
    cotizacionId: g.cotizacion_id,
    clienteId: g.cliente_id,
    fechaEmision: g.fecha_emision,
    fechaTraslado: g.fecha_traslado,
    motivoCodigo: g.motivo_codigo,
    ordenCompra: g.orden_compra_cliente ?? "",
    direccionLlegada: g.direccion_llegada ?? "",
    ubigeoLlegada: g.ubigeo_llegada ?? "",
    modalidad: g.modalidad_traslado,
    transportistaDocumento: g.transportista_documento ?? "",
    transportistaRazonSocial: g.transportista_razon_social ?? "",
    transportistaPlaca: g.transportista_placa ?? "",
    conductorDocumento: g.conductor_documento ?? "",
    conductorNombre: g.conductor_nombre ?? "",
    conductorLicencia: g.conductor_licencia ?? "",
    conductorTelefono: g.conductor_telefono ?? "",
    aPie: g.a_pie,
    numeroBultos: g.numero_bultos,
    // El peso que se declaró se respeta: puede no ser la suma del maestro.
    pesoDeclarado: g.peso_bruto_kg > 0 ? g.peso_bruto_kg : null,
    entregadoPor: g.entregado_por ?? "",
    observaciones: g.observaciones ?? "",
    lineas: lineas.map((l) => ({
      key: l.cotizacion_item_id,
      cotizacionItemId: l.cotizacion_item_id,
      productoId: l.producto_id,
      codigo: l.codigo,
      descripcion: l.descripcion,
      unidad: l.unidad,
      medida: l.medida ?? null,
      pedido: l.confirmado,
      despachado: l.otras,
      cantidad: l.enEsta,
      pesoUnitario: l.peso_kg,
      stock: l.stock,
    })),
  };
}

/** Lo que espera `actualizarGuia` al guardar la edición. */
export function aPayloadEdicion(guiaId: string, estado: EstadoGuiaEnCurso) {
  const p = aPayload(estado);
  return {
    id: guiaId,
    fecha_traslado: p.fecha_traslado,
    direccion_llegada: p.direccion_llegada ?? "",
    ubigeo_llegada: p.ubigeo_llegada ?? "",
    peso_bruto_kg: p.peso_bruto_kg,
    numero_bultos: p.numero_bultos,
    modalidad_traslado: p.modalidad_traslado,
    a_pie: p.a_pie,
    transportista_documento: p.transportista_documento,
    transportista_razon_social: p.transportista_razon_social,
    transportista_placa: p.transportista_placa,
    conductor_documento: p.conductor_documento,
    conductor_nombre: p.conductor_nombre,
    conductor_licencia: p.conductor_licencia,
    conductor_telefono: p.conductor_telefono,
    entregado_por: p.entregado_por,
    observaciones: p.observaciones,
    orden_compra_cliente: p.orden_compra_cliente,
    motivo_codigo: p.motivo_codigo,
    items: p.items.map((i) => ({ cotizacion_item_id: i.cotizacion_item_id, cantidad: i.cantidad })),
  };
}
