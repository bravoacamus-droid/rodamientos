import { describe, expect, it } from "vitest";
import { condicionDePago } from "./condicion-pago";

const contado = { condicion_pago: "contado", dias_credito: 0 };
const creditoCero = { condicion_pago: "credito", dias_credito: 0 };

describe("condicionDePago", () => {
  it("manda la de la cotización sobre la del cliente (CT02-001408)", () => {
    expect(condicionDePago("FACTURA A 30 DIAS", contado)).toEqual({ condicion: "credito", dias: 30, deLaCotizacion: true });
  });

  it("el crédito a cero días del cliente no gana a «FACTURA A 30 DIAS» (CT02-001407)", () => {
    expect(condicionDePago("FACTURA A 30 DIAS", creditoCero).dias).toBe(30);
  });

  it("reconoce el catálogo entero y lo escrito a mano", () => {
    expect(condicionDePago("CONTADO", creditoCero)).toMatchObject({ condicion: "contado", dias: 0 });
    expect(condicionDePago("FACTURA 120 DIAS", contado)).toMatchObject({ condicion: "credito", dias: 120 });
    expect(condicionDePago("Crédito a 45 días", contado)).toMatchObject({ condicion: "credito", dias: 45 });
    expect(condicionDePago("ENTREGA INMEDIATA\nFACTURA A 60 DIAS", contado)).toMatchObject({ dias: 60 });
  });

  it("la entrega o la fabricación no son pago: cae a la del cliente", () => {
    expect(condicionDePago("ENTREGA EN 01 DIA", { condicion_pago: "credito", dias_credito: 15 })).toEqual({
      condicion: "credito",
      dias: 15,
      deLaCotizacion: false,
    });
    expect(condicionDePago("FABRICACION 01 DIA", contado).deLaCotizacion).toBe(false);
    expect(condicionDePago(null, null)).toEqual({ condicion: "contado", dias: 0, deLaCotizacion: false });
  });
});
