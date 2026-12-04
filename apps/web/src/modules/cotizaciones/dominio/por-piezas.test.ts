import { describe, expect, it } from "vitest";

import { aPayload, estadoInicial, reducir, type ProductoParaCotizar } from "./constructor";
import { armarCotizacionImpresa } from "./impresion";

/** La cadena de la CT02-1337: en metros en el catálogo (16/11). */
const CADENA: ProductoParaCotizar = {
  id: "p-asa60",
  codigo: "CA-ASA60-1",
  descripcion: "CADENA NORMA ASA, SIMPLE, PASO 3/4\"",
  marca: "SWF",
  unidad: "MTR",
  stock: 0,
  precio_venta: 6.2,
  costo_promedio: 4,
};
const RODAMIENTO: ProductoParaCotizar = { ...CADENA, id: "p-6209", codigo: "6209", unidad: "NIU" };

const con = (p: ProductoParaCotizar) => reducir(estadoInicial(), { tipo: "agregar", producto: p });

describe("por piezas en la cotización (208, 04/12)", () => {
  it("3 piezas de 4.5 m dejan la cantidad en 13.5 m y la medida en la línea", () => {
    const e0 = con(CADENA);
    const key = e0.lineas[0]!.key;
    const e = reducir(e0, { tipo: "medida", key, medida: { largo: 4.5, unidad: "MTR" }, piezas: 3 });
    expect(e.lineas[0]!.cantidad).toBe(13.5);
    expect(e.lineas[0]!.medida).toEqual({ largo: 4.5, unidad: "MTR" });
  });

  it("340 cm es una pieza de 3.40 m", () => {
    const e0 = con(CADENA);
    const e = reducir(e0, { tipo: "medida", key: e0.lineas[0]!.key, medida: { largo: 340, unidad: "CMT" }, piezas: 1 });
    expect(e.lineas[0]!.cantidad).toBe(3.4);
  });

  it("viaja a la base el largo y su unidad; sin medida, nulos", () => {
    const e0 = con(CADENA);
    const sin = aPayload(e0).items[0]!;
    expect([sin.medida_largo, sin.medida_unidad]).toEqual([null, null]);
    const e = reducir(e0, { tipo: "medida", key: e0.lineas[0]!.key, medida: { largo: 4.5, unidad: "MTR" }, piezas: 3 });
    const item = aPayload(e).items[0]!;
    expect([item.cantidad, item.medida_largo, item.medida_unidad]).toEqual([13.5, 4.5, "MTR"]);
  });

  it("quitarla vuelve a metros sin tocar la cantidad", () => {
    const e0 = con(CADENA);
    const key = e0.lineas[0]!.key;
    const e1 = reducir(e0, { tipo: "medida", key, medida: { largo: 4.5, unidad: "MTR" }, piezas: 3 });
    const e2 = reducir(e1, { tipo: "medida", key, medida: null });
    expect(e2.lineas[0]!.medida).toBeNull();
    expect(e2.lineas[0]!.cantidad).toBe(13.5);
  });

  it("un producto por unidades no va por piezas", () => {
    const e0 = con(RODAMIENTO);
    const e = reducir(e0, { tipo: "medida", key: e0.lineas[0]!.key, medida: { largo: 4.5, unidad: "MTR" }, piezas: 3 });
    expect(e.lineas[0]!.medida).toBeNull();
    expect(e.lineas[0]!.cantidad).toBe(1);
  });

  it("si la ficha pasa a unidades, la medida se cae (la base la rechazaría)", () => {
    const e0 = con(CADENA);
    const key = e0.lineas[0]!.key;
    const e1 = reducir(e0, { tipo: "medida", key, medida: { largo: 4.5, unidad: "MTR" }, piezas: 3 });
    const e2 = reducir(e1, {
      tipo: "fichaActualizada",
      key,
      datos: {
        codigo: CADENA.codigo,
        marca: CADENA.marca,
        descripcion: CADENA.descripcion,
        costoUnitario: 4,
        precioMinimo: 0,
        precioLista: 6.2,
        unidad: "NIU",
      },
    });
    expect(e2.lineas[0]!.medida).toBeNull();
    expect(aPayload(e2).items[0]!.medida_largo).toBeNull();
  });

  it("el papel dice «3 piezas de 4.50 m» pegado a la descripción", () => {
    const impresa = armarCotizacionImpresa({
      emisor: {} as never,
      numero: "CT02-001400",
      fecha: "2026-12-04",
      validezDias: 7,
      cliente: { razonSocial: "X", documento: null, tipoDocumento: null, direccion: null, contacto: null },
      vendedor: null,
      tiempoEntrega: null,
      condiciones: null,
      observaciones: null,
      ordenCompraCliente: null,
      mostrarDescuento: false,
      lineas: [
        {
          codigo: "CA-ASA60-1",
          marca: "SWF",
          descripcion: "CADENA NORMA ASA, SIMPLE",
          cantidad: 13.5,
          unidad: "MTR",
          valorUnitario: 6.2,
          descuentoPct: 0,
          medida: { largo: 4.5, unidad: "MTR" },
        },
      ],
    });
    expect(impresa.lineas[0]!.descripcion).toBe("CADENA NORMA ASA, SIMPLE — 3 piezas de 4.50 m");
  });
});
