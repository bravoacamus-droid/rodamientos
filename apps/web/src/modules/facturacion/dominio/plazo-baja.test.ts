import { describe, expect, it } from "vitest";

import { plazoDeBaja } from "./plazo-baja";

describe("el plazo para anular una factura aceptada (07/12)", () => {
  it("F002-00000600, emitida el 30/11: el 07/12 es el último día", () => {
    const p = plazoDeBaja("2026-11-30", "2026-12-07");
    expect(p.ultimoDia).toBe("2026-12-07");
    expect(p.quedan).toBe(0);
    expect(p.vencido).toBe(false);
    expect(p.tono).toBe("urgente");
  });

  it("al día siguiente ya venció: nota de crédito", () => {
    const p = plazoDeBaja("2026-11-30", "2026-12-08");
    expect(p.vencido).toBe(true);
    expect(p.texto).toMatch(/nota de crédito/);
  });

  it("emitida hoy: quedan 7", () => {
    const p = plazoDeBaja("2026-12-07", "2026-12-07");
    expect(p.quedan).toBe(7);
    expect(p.texto).toBe("Quedan 7 días para anularla, hasta el 14/12.");
  });

  it("cruza el fin de año", () => {
    expect(plazoDeBaja("2026-12-28", "2026-12-30").ultimoDia).toBe("2027-01-04");
  });
});
