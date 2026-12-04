import { describe, expect, it } from "vitest";

import {
  aPayload,
  avisos,
  bloqueosBorrador,
  bloqueosEmision,
  estadoInicial,
  faltaPeso,
  formatoPeso,
  pesoCalculado,
  pesoEfectivo,
  reducir,
  type Accion,
  type EstadoGuiaEnCurso,
} from "./constructor";
import type { CotizacionDespachable } from "./tipos";

const HOY = "2026-08-25";

/** Una cotización con una línea a medio despachar, que es el caso interesante. */
const COT: CotizacionDespachable = {
  id: "11111111-1111-1111-1111-111111111111",
  numero: "COT1-000001",
  fecha: HOY,
  cliente_id: "22222222-2222-2222-2222-222222222222",
  cliente: "MINERA LOS ANDES S.A.C.",
  cliente_documento: "20100047218",
  cliente_direccion: "Av. Industrial 1200, Ate",
  cliente_ubigeo: "150103",
  orden_compra_cliente: "OC-4471",
  lineas: [
    {
      cotizacion_item_id: "aaaa1111-1111-1111-1111-111111111111",
      producto_id: "p1",
      codigo: "6205-2RS1/C3",
      descripcion: "RODAMIENTO RIGIDO DE BOLAS 1 HIL.",
      unidad: "NIU",
      cantidad: 20,
      despachado: 5,
      peso_kg: 0.13,
      stock: 3,
    },
    {
      cotizacion_item_id: "bbbb2222-2222-2222-2222-222222222222",
      producto_id: "p2",
      codigo: "7210 BEP",
      descripcion: "RODAMIENTO DE BOLAS DE CONTACTO ANG.",
      unidad: "NIU",
      cantidad: 6,
      despachado: 6,
      peso_kg: 0.55,
      stock: 0,
    },
  ],
};

function construir(...acciones: Accion[]): EstadoGuiaEnCurso {
  return acciones.reduce(reducir, estadoInicial(HOY));
}

const conCotizacion = (...extra: Accion[]) =>
  construir({ tipo: "cargarCotizacion", cotizacion: COT }, ...extra);

describe("cargarCotizacion", () => {
  it("precarga SOLO lo que falta por despachar", () => {
    const estado = conCotizacion();

    // La segunda línea está entera despachada: no aparece. Volver a
    // proponerla es la forma más fácil de sacar lo mismo dos veces.
    expect(estado.lineas).toHaveLength(1);
    expect(estado.lineas[0]!.codigo).toBe("6205-2RS1/C3");
    expect(estado.lineas[0]!.cantidad).toBe(15);
  });

  it("toma la dirección del cliente como destino por defecto", () => {
    const estado = conCotizacion();
    expect(estado.direccionLlegada).toBe("Av. Industrial 1200, Ate");
    expect(estado.ubigeoLlegada).toBe("150103");
  });

  it("las claves son las de la línea de cotización, que ya son únicas", () => {
    const a = conCotizacion();
    const b = conCotizacion();
    expect(a.lineas.map((l) => l.key)).toEqual(b.lineas.map((l) => l.key));
  });
});

describe("cantidad", () => {
  const key = "aaaa1111-1111-1111-1111-111111111111";

  /**
   * Es la regla que de verdad importa: la guía saca stock, y sacar de más deja
   * el kardex diciendo que salió algo que nunca se vendió. No lo arregla
   * ningún documento posterior.
   */
  it("no deja despachar más de lo que queda pendiente", () => {
    const estado = conCotizacion({ tipo: "cantidad", key, valor: 99 });
    expect(estado.lineas[0]!.cantidad).toBe(15);
  });

  it("deja despachar menos", () => {
    const estado = conCotizacion({ tipo: "cantidad", key, valor: 4 });
    expect(estado.lineas[0]!.cantidad).toBe(4);
  });

  it("una cantidad basura cae a cero, no a uno", () => {
    // Cero significa «esta línea no va en esta guía», que es distinto de
    // «va una unidad».
    const estado = conCotizacion({ tipo: "cantidad", key, valor: Number.NaN });
    expect(estado.lineas[0]!.cantidad).toBe(0);
  });

  it("una clave que no existe no rompe nada", () => {
    const estado = conCotizacion({ tipo: "cantidad", key: "no-existe", valor: 5 });
    expect(estado.lineas[0]!.cantidad).toBe(15);
  });
});

describe("peso", () => {
  it("lo calcula del maestro cuando los productos lo tienen", () => {
    const estado = conCotizacion();
    // 15 × 0.13 = 1.95
    expect(pesoCalculado(estado)).toBe(1.95);
    expect(pesoEfectivo(estado)).toBe(1.95);
    expect(faltaPeso(estado)).toBe(false);
  });

  /**
   * El caso de HOY: ningún producto del catálogo tiene peso, así que el
   * cálculo da cero y la base rechaza la guía con `guia_peso_pos`.
   */
  it("sin pesos en el maestro, avisa de que falta", () => {
    const sinPeso: CotizacionDespachable = {
      ...COT,
      lineas: COT.lineas.map((l) => ({ ...l, peso_kg: 0 })),
    };
    const estado = construir({ tipo: "cargarCotizacion", cotizacion: sinPeso });

    expect(pesoCalculado(estado)).toBe(0);
    expect(faltaPeso(estado)).toBe(true);
    expect(bloqueosBorrador(estado).some((b) => b.campo === "peso")).toBe(true);
  });

  it("el peso declarado a mano manda sobre el del maestro", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 12.5 });
    expect(pesoEfectivo(estado)).toBe(12.5);
    expect(faltaPeso(estado)).toBe(false);
  });

  it("un peso cero o negativo se trata como «no declarado»", () => {
    expect(conCotizacion({ tipo: "peso", valor: 0 }).pesoDeclarado).toBeNull();
    expect(conCotizacion({ tipo: "peso", valor: -3 }).pesoDeclarado).toBeNull();
  });

  it("redondea a tres decimales, que es lo que guarda la columna", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 1.23456 });
    expect(estado.pesoDeclarado).toBe(1.235);
  });
});

describe("modalidad", () => {
  it("pasar a público suelta la placa", () => {
    const estado = conCotizacion(
      { tipo: "campo", campo: "transportistaPlaca", valor: "ABC-123" },
      { tipo: "modalidad", valor: "01" },
    );
    expect(estado.transportistaPlaca).toBe("");
  });

  it("pasar a privado suelta los datos del transportista", () => {
    const estado = conCotizacion(
      { tipo: "modalidad", valor: "01" },
      { tipo: "campo", campo: "transportistaDocumento", valor: "20100070970" },
      { tipo: "modalidad", valor: "02" },
    );
    expect(estado.transportistaDocumento).toBe("");
  });

  it("pasar a público suelta también al conductor", () => {
    // Luis, 07/09: *«en transporte público, ya sea de las agencias, no es
    // necesario poner conductor, DNI del conductor, licencia, si esos datos no
    // se pueden saber»*. Cuando despacha una agencia, quién conduce lo declara
    // ella en su guía de transportista.
    const estado = conCotizacion(
      { tipo: "campo", campo: "conductorNombre", valor: "JUAN PEREZ" },
      { tipo: "campo", campo: "conductorDocumento", valor: "45678912" },
      { tipo: "campo", campo: "conductorLicencia", valor: "Q45678912" },
      { tipo: "modalidad", valor: "01" },
    );
    expect(estado.conductorNombre).toBe("");
    expect(estado.conductorDocumento).toBe("");
    expect(estado.conductorLicencia).toBe("");
  });

  it("en público el conductor no viaja al payload aunque esté escrito", () => {
    // El cinturón además del tirante: si algún día una pantalla deja escribirlo
    // sin pasar por el reducer, un dato que nadie ha comprobado no puede
    // acabar impreso en un documento fiscal.
    const estado = conCotizacion({ tipo: "peso", valor: 2 });
    const payload = aPayload({
      ...estado,
      modalidad: "01",
      conductorNombre: "JUAN PEREZ",
      conductorDocumento: "45678912",
      conductorLicencia: "Q45678912",
    });
    expect(payload.conductor_nombre).toBeNull();
    expect(payload.conductor_documento).toBeNull();
    expect(payload.conductor_licencia).toBeNull();
  });

  it("en privado sí viaja", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 });
    const payload = aPayload({
      ...estado,
      modalidad: "02",
      conductorNombre: "JUAN PEREZ",
      conductorDocumento: "45678912",
      conductorLicencia: "Q45678912",
    });
    expect(payload.conductor_nombre).toBe("JUAN PEREZ");
    expect(payload.conductor_documento).toBe("45678912");
    expect(payload.conductor_licencia).toBe("Q45678912");
  });
});

describe("bloqueos", () => {
  it("sin cotización no se guarda", () => {
    const lista = bloqueosBorrador(estadoInicial(HOY));
    expect(lista.some((b) => b.campo === "cotizacion")).toBe(true);
  });

  it("con todo lo mínimo, el borrador se guarda", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 });
    expect(bloqueosBorrador(estado)).toEqual([]);
  });

  it("sin dirección de entrega no se guarda", () => {
    const estado = conCotizacion({ tipo: "campo", campo: "direccionLlegada", valor: "  " });
    expect(bloqueosBorrador(estado).some((b) => b.campo === "destino")).toBe(true);
  });

  it("todas las líneas en cero es no despachar nada", () => {
    const estado = conCotizacion({
      tipo: "cantidad",
      key: "aaaa1111-1111-1111-1111-111111111111",
      valor: 0,
    });
    expect(bloqueosBorrador(estado).some((b) => b.campo === "lineas")).toBe(true);
  });

  /**
   * La separación borrador/emisión es la que pidió Willy: preparar la guía al
   * cerrar la venta, completarla cuando el camión ya tiene placa. La base hace
   * lo mismo con `guia_transporte_ok`.
   */
  it("el borrador NO exige transporte, pero emitir SÍ", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 });

    expect(bloqueosBorrador(estado)).toEqual([]);
    expect(bloqueosEmision(estado).some((b) => b.campo === "transporte")).toBe(true);
  });

  it("con placa, el transporte privado ya puede emitir", () => {
    const estado = conCotizacion(
      { tipo: "peso", valor: 2 },
      { tipo: "campo", campo: "transportistaPlaca", valor: "ABC-123" },
    );
    expect(bloqueosEmision(estado)).toEqual([]);
  });

  it("el transporte público pide RUC y no placa", () => {
    const conPlaca = conCotizacion(
      { tipo: "peso", valor: 2 },
      { tipo: "modalidad", valor: "01" },
      { tipo: "campo", campo: "transportistaPlaca", valor: "ABC-123" },
    );
    expect(bloqueosEmision(conPlaca).some((b) => b.campo === "transporte")).toBe(true);

    const conRuc = conCotizacion(
      { tipo: "peso", valor: 2 },
      { tipo: "modalidad", valor: "01" },
      { tipo: "campo", campo: "transportistaDocumento", valor: "20100070970" },
    );
    expect(bloqueosEmision(conRuc)).toEqual([]);
  });
});

describe("avisos", () => {
  it("avisa de un despacho parcial y de cuánto queda", () => {
    const estado = conCotizacion({
      tipo: "cantidad",
      key: "aaaa1111-1111-1111-1111-111111111111",
      valor: 10,
    });
    const lista = avisos(estado);
    expect(lista.some((a) => a.mensaje.includes("Quedan 5"))).toBe(true);
  });

  it("un despacho completo no molesta", () => {
    const estado = conCotizacion({ tipo: "campo", campo: "ubigeoLlegada", valor: "150103" });
    expect(avisos(estado).some((a) => a.key.startsWith("aaaa"))).toBe(false);
  });

  it("avisa si el peso a mano no cuadra con el del maestro", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 50 });
    expect(avisos(estado).some((a) => a.key === "peso")).toBe(true);
  });

  it("avisa de que falta el ubigeo, que SUNAT va a pedir", () => {
    const estado = conCotizacion({ tipo: "campo", campo: "ubigeoLlegada", valor: "" });
    expect(avisos(estado).some((a) => a.key === "ubigeo")).toBe(true);
  });

  /*
    §4.3 — la guía se puede emitir sin stock, pero se dice.

    Willy, 42:27: *«yo emito mi guía y salgo a recoger las compras que ya
    hice»*. Así que esto avisa y NO bloquea, y estos tests vigilan las dos
    mitades: que el aviso salga, y que no se cuele en los bloqueos.

    En el ejemplo, p1 pide 20, ya salieron 5 —así que en esta guía caben 15—
    y en almacén hay 3. Es el caso de Willy tal cual.
  */
  it("avisa cuando sale más de lo que hay, y dice cuánto hay", () => {
    const aviso = avisos(conCotizacion()).find((a) => a.key === "stock");
    expect(aviso).toBeDefined();
    // Cada producto en su fila, no amontonados en la frase (UI1-10).
    expect(aviso!.detalle).toEqual([expect.stringContaining("6205-2RS1/C3")]);
    expect(aviso!.detalle![0]).toContain("hay 3");
    expect(aviso!.mensaje).not.toContain("6205-2RS1/C3");
  });

  it("no avisa si lo que sale cabe en lo que hay", () => {
    const estado = conCotizacion({
      tipo: "cantidad",
      key: "aaaa1111-1111-1111-1111-111111111111",
      valor: 2,
    });
    expect(avisos(estado).some((a) => a.key === "stock")).toBe(false);
  });

  it("justo lo que hay NO es falta de stock", () => {
    const estado = conCotizacion({
      tipo: "cantidad",
      key: "aaaa1111-1111-1111-1111-111111111111",
      valor: 3,
    });
    expect(avisos(estado).some((a) => a.key === "stock")).toBe(false);
  });

  it("una línea en cero no avisa, aunque no haya stock", () => {
    // Si no sale nada de esa línea, no hay nada de lo que avisar.
    const estado = conCotizacion({
      tipo: "cantidad",
      key: "aaaa1111-1111-1111-1111-111111111111",
      valor: 0,
    });
    expect(avisos(estado).some((a) => a.key === "stock")).toBe(false);
  });

  it("la falta de stock NO impide guardar ni emitir: es decisión de Willy", () => {
    const estado = conCotizacion(
      { tipo: "campo", campo: "transportistaPlaca", valor: "AUE169" },
      { tipo: "peso", valor: 2 },
    );
    expect(avisos(estado).some((a) => a.key === "stock")).toBe(true);
    expect(bloqueosBorrador(estado)).toEqual([]);
    expect(bloqueosEmision(estado)).toEqual([]);
  });
});

describe("aPayload", () => {
  it("nace SIEMPRE en borrador: emitir es otro paso, y es el que mueve stock", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 });
    expect(aPayload(estado).estado).toBe("borrador");
  });

  it("manda el peso efectivo, no deja que lo calcule la función", () => {
    // Si lo calculara ella daría cero mientras el maestro no tenga pesos, y el
    // insert fallaría contra `guia_peso_pos` con un mensaje que no ayuda.
    const estado = conCotizacion({ tipo: "peso", valor: 7.5 });
    expect(aPayload(estado).peso_bruto_kg).toBe(7.5);
  });

  it("no manda las líneas en cero", () => {
    const estado = conCotizacion(
      { tipo: "peso", valor: 2 },
      { tipo: "cantidad", key: "aaaa1111-1111-1111-1111-111111111111", valor: 0 },
    );
    expect(aPayload(estado).items).toEqual([]);
  });

  it("en privado no viaja el transportista, y al revés", () => {
    const privado = aPayload(
      conCotizacion(
        { tipo: "peso", valor: 2 },
        { tipo: "campo", campo: "transportistaPlaca", valor: "ABC-123" },
      ),
    );
    expect(privado.transportista_placa).toBe("ABC-123");
    expect(privado.transportista_documento).toBeNull();

    const publico = aPayload(
      conCotizacion(
        { tipo: "peso", valor: 2 },
        { tipo: "modalidad", valor: "01" },
        { tipo: "campo", campo: "transportistaDocumento", valor: "20100070970" },
      ),
    );
    expect(publico.transportista_documento).toBe("20100070970");
    expect(publico.transportista_placa).toBeNull();
  });

  it("arrastra el vínculo con la línea de cotización", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 });
    // Sin esto no se puede saber cuánto queda por despachar de cada línea.
    expect(aPayload(estado).items[0]!.cotizacion_item_id).toBe(
      "aaaa1111-1111-1111-1111-111111111111",
    );
  });
});

describe("va a pie", () => {
  /*
    Willy, 38:16: *«no, nosotros por lo general voy en mi carro nomás… ¿y no
    hay la opción peatonal?»* — *«la que vaya a pie, pues»*. Y qué apuntar
    (38:41): *«nombre, celular y DNI»*.

    No es una tercera modalidad: el catálogo 18 de SUNAT tiene dos, `01`
    público y `02` privado. Inventarse un `03` haría que rechazaran la guía.
  */
  it("sigue siendo transporte privado de cara a SUNAT", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 }, { tipo: "aPie", valor: true });
    expect(aPayload(estado).modalidad_traslado).toBe("02");
    expect(aPayload(estado).a_pie).toBe(true);
  });

  it("suelta la placa y la licencia: quien va andando no conduce", () => {
    const estado = conCotizacion(
      { tipo: "campo", campo: "transportistaPlaca", valor: "ABC123" },
      { tipo: "campo", campo: "conductorLicencia", valor: "Q45678912" },
      { tipo: "aPie", valor: true },
    );
    expect(estado.transportistaPlaca).toBe("");
    expect(estado.conductorLicencia).toBe("");
  });

  it("para emitir pide el DNI de quien la lleva, no una placa", () => {
    const estado = conCotizacion({ tipo: "peso", valor: 2 }, { tipo: "aPie", valor: true });
    const faltan = bloqueosEmision(estado);
    expect(faltan.some((b) => /DNI de quien la lleva/.test(b.mensaje))).toBe(true);
    expect(faltan.some((b) => /placa/.test(b.mensaje))).toBe(false);
  });

  it("con el DNI puesto ya se puede emitir sin vehículo", () => {
    const estado = conCotizacion(
      { tipo: "peso", valor: 2 },
      { tipo: "aPie", valor: true },
      { tipo: "campo", campo: "conductorNombre", valor: "JUAN PEREZ" },
      { tipo: "campo", campo: "conductorDocumento", valor: "45678912" },
    );
    expect(bloqueosEmision(estado).some((b) => b.campo === "transporte")).toBe(false);
  });

  it("pasar a público lo desmarca: no lo lleva una agencia y alguien andando a la vez", () => {
    const estado = conCotizacion(
      { tipo: "aPie", valor: true },
      { tipo: "modalidad", valor: "01" },
    );
    expect(estado.aPie).toBe(false);
  });
});

describe("la orden de compra del cliente (14/10)", () => {
  it("sale de la cotización y viaja en el payload", () => {
    const estado = conCotizacion();
    expect(estado.ordenCompra).toBe("OC-4471");
    expect(aPayload(estado).orden_compra_cliente).toBe("OC-4471");
  });

  it("si llegó después se escribe en la guía, y vacía no manda nada", () => {
    const conOtra = reducir(conCotizacion(), { tipo: "campo", campo: "ordenCompra", valor: " OC-9001 " });
    expect(aPayload(conOtra).orden_compra_cliente).toBe("OC-9001");
    const vacia = reducir(conCotizacion(), { tipo: "campo", campo: "ordenCompra", valor: "  " });
    expect(aPayload(vacia).orden_compra_cliente).toBeNull();
  });

  it("es opcional para emitir la guía: se exige en la factura (Willy, 30/11)", () => {
    const lista = conCotizacion(
      { tipo: "peso", valor: 2 },
      { tipo: "campo", campo: "transportistaPlaca", valor: "ABC-123" },
      { tipo: "campo", campo: "ordenCompra", valor: "" },
    );
    expect(bloqueosEmision(lista)).toEqual([]);
  });
});

describe("formatoPeso", () => {
  it("enseña lo que se escribió, sin ceros de relleno (QA 20/10)", () => {
    expect(formatoPeso(20)).toBe("20");
    expect(formatoPeso(10.5)).toBe("10.50");
    expect(formatoPeso(10.25)).toBe("10.25");
    expect(formatoPeso(0.125)).toBe("0.125");
    expect(formatoPeso(3.1)).toBe("3.10");
  });
});

describe("por piezas (208): la guía dice las piezas que salen en ELLA", () => {
  const CADENA: CotizacionDespachable = {
    ...COT,
    lineas: [
      {
        cotizacion_item_id: "cccc3333-3333-3333-3333-333333333333",
        producto_id: "p3",
        codigo: "CA-ASA60-1",
        descripcion: "CADENA NORMA ASA, SIMPLE",
        unidad: "MTR",
        medida: { largo: 4.5, unidad: "MTR" },
        cantidad: 13.5,
        despachado: 0,
        peso_kg: 0,
        stock: 20,
      },
    ],
  };

  it("entera: 3 piezas de 4.50 m", () => {
    const e = construir({ tipo: "cargarCotizacion", cotizacion: CADENA });
    expect(aPayload(e).items[0]!.descripcion).toBe("CADENA NORMA ASA, SIMPLE — 3 piezas de 4.50 m");
  });

  it("parcial: 9 m son 2 piezas", () => {
    const e0 = construir({ tipo: "cargarCotizacion", cotizacion: CADENA });
    const e = reducir(e0, { tipo: "cantidad", key: e0.lineas[0]!.key, valor: 9 });
    expect(aPayload(e).items[0]!.descripcion).toBe("CADENA NORMA ASA, SIMPLE — 2 piezas de 4.50 m");
  });
});
