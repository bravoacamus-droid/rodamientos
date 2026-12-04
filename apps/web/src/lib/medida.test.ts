import { describe, expect, it } from "vitest";

import {
  cantidadDePiezas,
  conMedida,
  medidaDeFila,
  piezasDe,
  precioDePieza,
  textoMedida,
  valorUnitarioDePieza,
  type Medida,
} from "./medida";

const m45: Medida = { largo: 4.5, unidad: "MTR" };
const cm340: Medida = { largo: 340, unidad: "CMT" };

describe("por piezas: la cantidad sigue en metros (04/12)", () => {
  it("3 piezas de 4.5 m son 13.5 m, y 340 cm son 3.4 m", () => {
    expect(cantidadDePiezas(3, m45, "MTR")).toBe(13.5);
    expect(cantidadDePiezas(1, cm340, "MTR")).toBe(3.4);
  });

  it("la CT02-1337: tres varillas de 1.5 m son 4.5 m", () => {
    expect(cantidadDePiezas(3, { largo: 1.5, unidad: "MTR" }, "MTR")).toBe(4.5);
  });

  it("las piezas salen de la cantidad, también en un despacho parcial", () => {
    expect(piezasDe(13.5, m45, "MTR")).toBe(3);
    expect(piezasDe(9, m45, "MTR")).toBe(2);
    expect(textoMedida(9, m45, "MTR")).toBe("2 piezas de 4.50 m");
  });

  it("si no son piezas enteras, no se dice nada", () => {
    expect(piezasDe(10, m45, "MTR")).toBeNull();
    expect(textoMedida(10, m45, "MTR")).toBeNull();
  });

  it("tolera el redondeo a dos decimales de la base", () => {
    const tercio: Medida = { largo: 1.3333, unidad: "MTR" };
    expect(cantidadDePiezas(3, tercio, "MTR")).toBe(4);
    expect(piezasDe(4, tercio, "MTR")).toBe(3);
  });

  it("singular y centímetros", () => {
    expect(textoMedida(3.4, cm340, "MTR")).toBe("1 pieza de 340 cm");
  });

  it("solo para productos que se miden por largo", () => {
    expect(cantidadDePiezas(3, m45, "NIU")).toBe(0);
    expect(textoMedida(3, m45, "NIU")).toBeNull();
  });

  it("lo que viene de la base: sin largo o con otra unidad, no hay medida", () => {
    expect(medidaDeFila("4.5000", "MTR")).toEqual(m45);
    expect(medidaDeFila(null, null)).toBeNull();
    expect(medidaDeFila(0, "MTR")).toBeNull();
    expect(medidaDeFila(2, "NIU")).toBeNull();
  });
});

describe("el desglose pegado a la descripción", () => {
  it("se añade al final", () => {
    expect(conMedida("CADENA ASA 60", "3 piezas de 4.50 m")).toBe("CADENA ASA 60 — 3 piezas de 4.50 m");
  });

  it("si ya lo llevaba, se cambia y no se repite", () => {
    const una = conMedida("CADENA ASA 60", "3 piezas de 4.50 m");
    expect(conMedida(una, "2 piezas de 4.50 m")).toBe("CADENA ASA 60 — 2 piezas de 4.50 m");
    expect(conMedida(una, null)).toBe("CADENA ASA 60");
  });

  it("no toca una descripción con medidas propias", () => {
    expect(conMedida("CADENA (x1.5m) SWF", null)).toBe("CADENA (x1.5m) SWF");
  });
});

describe("el precio por pieza y por metro", () => {
  it("6.20 el metro son 27.90 la pieza de 4.5 m, y al revés", () => {
    expect(precioDePieza(6.2, m45, "MTR")).toBe(27.9);
    expect(valorUnitarioDePieza(27.9, m45, "MTR")).toBe(6.2);
  });

  it("con piezas en cm", () => {
    expect(valorUnitarioDePieza(34, cm340, "MTR")).toBe(10);
  });
});
