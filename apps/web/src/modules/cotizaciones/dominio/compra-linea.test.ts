import { describe, expect, it } from "vitest";

import {
  cantidadParaElSiguiente,
  margenSobreCosto,
  monedaParaNuevo,
  precioConMargen,
  proponerOrdenes,
  proponerPendientes,
  proveedoresAPayload,
  resumirCompra,
  resumirConAlmacen,
  type ProveedorLinea,
} from "./compra-linea";

const prov = (id: string, cantidad: number, precio: number | null, extra: Partial<ProveedorLinea> = {}): ProveedorLinea => ({
  proveedorId: id,
  nombre: id.toUpperCase(),
  cantidad,
  precio,
  moneda: "USD",
  incluyeIgv: false,
  tipoCambio: null,
  fecha: null,
  ...extra,
});

describe("la hoja de Willy (09/10)", () => {
  it("dos proveedores: (PC2 × 7 + PC3 × 3) / 10", () => {
    const r = resumirCompra(10, [prov("p2", 7, 10), prov("p3", 3, 12)]);
    expect(r.costo).toBe(10.6);
    expect(r.falta).toBe(0);
    expect(r.sobra).toBe(0);
  });

  it("con 8 de 10, el siguiente proveedor nace con 2", () => {
    expect(cantidadParaElSiguiente(10, [prov("p2", 8, 10)])).toBe(2);
    expect(resumirCompra(10, [prov("p2", 8, 10)]).falta).toBe(2);
  });

  it("se puede comprar de más para stock, y el costo pesa todas", () => {
    const r = resumirCompra(10, [prov("p2", 8, 10), prov("p3", 4, 13)]);
    expect(r.sobra).toBe(2);
    expect(r.costo).toBe(11);
  });

  it("un precio apuntado sin cantidad no pesa en el costo", () => {
    const r = resumirCompra(5, [prov("p1", 5, 10), prov("p2", 0, 2)]);
    expect(r.costo).toBe(10);
  });

  it("en soles con IGV se lleva a dólares sin IGV", () => {
    const r = resumirCompra(3, [prov("p3", 3, 49.56, { moneda: "PEN", tipoCambio: 3.5, incluyeIgv: true })]);
    expect(r.costo).toBe(12);
  });

  it("sin precio o en soles sin tipo de cambio, la fila queda incompleta", () => {
    const r = resumirCompra(5, [prov("a", 5, null), prov("b", 5, 40, { moneda: "PEN" })]);
    expect(r.incompletas).toBe(2);
    expect(r.costo).toBeNull();
    expect(proveedoresAPayload([prov("a", 5, null)])).toEqual([]);
  });
});

describe("el margen", () => {
  it("es sobre el costo y da el precio para cada margen", () => {
    expect(margenSobreCosto(13, 10)).toBeCloseTo(0.3);
    expect(margenSobreCosto(13, null)).toBeNull();
    expect(precioConMargen(10.6, 0.3)).toBe(13.78);
  });
});

describe("las órdenes de compra", () => {
  const linea = (cantidad: number, confirmada: number, proveedores: ProveedorLinea[]) => ({
    productoId: "prod",
    codigo: "6308 2RS",
    cantidad,
    confirmada,
    unidad: "NIU",
    proveedores,
  });

  it("una por proveedor, con lo que se le compra a cada uno", () => {
    const o = proponerOrdenes([
      { ...linea(8, 8, [prov("p1", 8, 5)]), productoId: "a", codigo: "6205" },
      linea(10, 10, [prov("p2", 7, 10), prov("p3", 3, 12), prov("p4", 0, 9)]),
    ]);
    expect(o.map((x) => [x.proveedorId, x.items.map((i) => i.cantidad)])).toEqual([
      ["p1", [8]],
      ["p2", [7]],
      ["p3", [3]],
    ]);
  });

  it("si confirma menos, deja de comprar primero lo más caro", () => {
    const o = proponerOrdenes([linea(10, 8, [prov("p2", 7, 10), prov("p3", 3, 12)])]);
    expect(o.map((x) => [x.proveedorId, x.items[0]?.cantidad])).toEqual([
      ["p2", 7],
      ["p3", 1],
    ]);
  });

  it("lo no confirmado no se compra", () => {
    expect(proponerOrdenes([linea(10, 0, [prov("p2", 10, 10)])])).toEqual([]);
  });

  it("si el stock llegó después del análisis, no se propone comprar (04/11)", () => {
    // PED-26-00002: 24 fajas analizadas sin stock; luego entraron 24.
    expect(proponerOrdenes([{ ...linea(24, 24, [prov("p2", 24, 5.13)]), stock: 24 }])).toEqual([]);
    // Con «Comprar igual», sí.
    expect(proponerOrdenes([{ ...linea(24, 24, [prov("p2", 24, 5.13)]), stock: 24, comprarIgual: true }])).toHaveLength(1);
    // Con menos de lo que falta entregar, también.
    expect(proponerOrdenes([{ ...linea(24, 24, [prov("p2", 24, 5.13)]), stock: 20 }])).toHaveLength(1);
    // Lo ya entregado no cuenta: quedan 4 por entregar y hay 4.
    expect(proponerOrdenes([{ ...linea(24, 24, [prov("p2", 24, 5.13)]), stock: 4, atendida: 20 }])).toEqual([]);
  });

  it("en soles, la orden va en soles y sin IGV", () => {
    const [o] = proponerOrdenes([
      linea(3, 3, [prov("p3", 3, 49.56, { moneda: "PEN", tipoCambio: 3.5, incluyeIgv: true })]),
    ]);
    expect(o?.moneda).toBe("PEN");
    expect(o?.tipoCambio).toBe(3.5);
    expect(o?.items[0]?.costo).toBe(42);
  });
});

describe("otro pedido con la misma cotización (121)", () => {
  const linea = (cantidad: number, confirmada: number, proveedores: ProveedorLinea[]) => ({
    productoId: "prod",
    codigo: "6308 2RS",
    cantidad,
    confirmada,
    unidad: "NIU",
    proveedores,
  });

  it("20 cotizados, 20 ya pedidos y 20 más confirmados: propone los 20 nuevos al mismo proveedor y precio", () => {
    const o = proponerPendientes([linea(20, 40, [prov("p2", 20, 10)])], new Map([["p2:prod", 20]]));
    expect(o).toHaveLength(1);
    expect(o[0]?.items[0]?.cantidad).toBe(20);
    expect(o[0]?.items[0]?.costo).toBe(10);
  });

  it("ya pedido todo: no propone nada", () => {
    expect(proponerPendientes([linea(20, 20, [prov("p2", 20, 10)])], new Map([["p2:prod", 20]]))).toEqual([]);
  });

  it("sin nada pedido, lo de siempre", () => {
    expect(proponerPendientes([linea(10, 8, [prov("p2", 7, 10), prov("p3", 3, 12)])], new Map())).toEqual(
      proponerOrdenes([linea(10, 8, [prov("p2", 7, 10), prov("p3", 3, 12)])]),
    );
  });
});

describe("lo que pone el almacén (210, CT02-001372)", () => {
  const compra = [prov("omni", 1, 166.55), prov("otro", 1, 195)];

  it("4 del almacén a 157 y 2 compradas: no faltan, y el costo es de las 6", () => {
    const r = resumirConAlmacen(6, compra, { stock: 4, costo: 157 });
    expect(r.delAlmacen).toBe(4);
    expect(r.falta).toBe(0);
    expect(r.costoCompra).toBe(180.775);
    expect(r.costo).toBe(164.925);
  });

  it("con «Comprar igual» el almacén no pone nada", () => {
    const r = resumirConAlmacen(6, compra, { stock: 4, costo: 157, comprarIgual: true });
    expect(r.delAlmacen).toBe(0);
    expect(r.falta).toBe(4);
    expect(r.costo).toBe(180.775);
  });

  it("si el almacén no alcanza, sigue faltando lo que falta", () => {
    const r = resumirConAlmacen(6, compra, { stock: 1, costo: 157 });
    expect(r.delAlmacen).toBe(1);
    expect(r.falta).toBe(3);
  });

  it("sin costo del almacén no se mezcla: un cero lo bajaría de mentira", () => {
    const r = resumirConAlmacen(6, compra, { stock: 4, costo: 0 });
    expect(r.falta).toBe(0);
    expect(r.costo).toBe(180.775);
  });

  it("sin nada analizado no hay costo ni nada del almacén", () => {
    const r = resumirConAlmacen(6, [], { stock: 4, costo: 157 });
    expect(r.costo).toBeNull();
    expect(r.delAlmacen).toBe(0);
  });
});

describe("la moneda con la que arranca un proveedor nuevo (22/12)", () => {
  const fila = (proveedorId: string, moneda: "USD" | "PEN", incluyeIgv = false) => ({ proveedorId, moneda, incluyeIgv });

  it("sin nada que mirar, en dólares sin IGV, como antes", () => {
    expect(monedaParaNuevo("g", [])).toEqual({ moneda: "USD", incluyeIgv: false });
  });

  it("la CT02-001375: GALLEGOS ya cotizó en soles en esta cotización, la cuarta también", () => {
    const antes = [fila("g", "PEN"), fila("g", "PEN"), fila("otro", "USD")];
    expect(monedaParaNuevo("g", antes)).toEqual({ moneda: "PEN", incluyeIgv: false });
  });

  it("manda lo último que dijo ese proveedor en esta cotización", () => {
    expect(monedaParaNuevo("g", [fila("g", "USD"), fila("g", "PEN", true)])).toEqual({ moneda: "PEN", incluyeIgv: true });
  });

  it("si aquí no está, la moneda de la cotización", () => {
    expect(monedaParaNuevo("g", [fila("otro", "USD")], "PEN")).toEqual({ moneda: "PEN", incluyeIgv: false });
    expect(monedaParaNuevo("g", [fila("otro", "PEN")], "USD")).toEqual({ moneda: "USD", incluyeIgv: false });
  });

  it("lo que ya dijo el proveedor manda sobre la moneda de la cotización (mixta)", () => {
    expect(monedaParaNuevo("g", [fila("g", "PEN")], "USD")).toEqual({ moneda: "PEN", incluyeIgv: false });
  });
});
