import { describe, it, expect } from "vitest";
import { generarFacturaXml } from "./factura";
import type { Comprobante } from "../dominio/index";

/**
 * La orden de compra del cliente y las guías, DENTRO del XML.
 *
 * Línea Pet rechazó la F002-624 (27/12) «por referencia errónea o no
 * referenciar la orden de compra en el xml». La orden 240035 estaba guardada
 * y salía impresa; el XML no la llevaba, y SUNAT la aceptó igual porque para
 * SUNAT es opcional. Quien la exige es el sistema del cliente, que lee el XML.
 */

function comprobante(extra: Partial<Comprobante> = {}): Comprobante {
  return {
    tipoDocumento: "01",
    serie: "F002",
    correlativo: 624,
    fechaEmision: new Date("2026-12-21T15:00:00Z"),
    moneda: "USD",
    tasaIgv: 18,
    emisor: { ruc: "20000000001", razonSocial: "RODATECH", direccion: "AV DEMO 123", ubigeo: "150132" },
    receptor: { tipoDoc: "6", numDoc: "20601086493", razonSocial: "CLIENTE SAC" },
    items: [
      {
        descripcion: "Rodamiento",
        cantidad: 1,
        unidad: "NIU",
        valorUnitario: 100,
        precioUnitario: 118,
        afectacionIgv: "10",
        igv: 18,
        valorVenta: 100,
      },
    ],
    totales: { gravadas: 100, igv: 18, total: 118 },
    ...extra,
  };
}

describe("referencias de la factura", () => {
  it("lleva la orden de compra en cac:OrderReference", () => {
    const xml = generarFacturaXml(comprobante({ ordenCompra: " 240035 " }));
    expect(xml).toContain("<cac:OrderReference><cbc:ID>240035</cbc:ID></cac:OrderReference>");
  });

  it("lleva cada guía con su tipo 09", () => {
    const xml = generarFacturaXml(comprobante({ guias: ["T002-00000619", "T002-00000620"] }));
    expect(xml.match(/<cac:DespatchDocumentReference>/g)).toHaveLength(2);
    expect(xml).toContain("<cbc:ID>T002-00000619</cbc:ID>");
    expect(xml).toMatch(/<cbc:DocumentTypeCode[^>]*catalogo01[^>]*>09<\/cbc:DocumentTypeCode>/);
  });

  it("van entre la moneda y la firma, como pide el XSD", () => {
    const xml = generarFacturaXml(comprobante({ ordenCompra: "240035", guias: ["T002-00000619"] }));
    const orden = ["<cbc:DocumentCurrencyCode", "<cac:OrderReference>", "<cac:DespatchDocumentReference>", "<cac:Signature>"];
    const pos = orden.map((t) => xml.indexOf(t));
    expect(pos.every((p) => p > 0)).toBe(true);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
  });

  it("sin orden ni guías no deja nodos vacíos", () => {
    const xml = generarFacturaXml(comprobante({ ordenCompra: "  ", guias: [] }));
    expect(xml).not.toContain("OrderReference");
    expect(xml).not.toContain("DespatchDocumentReference");
  });
});
