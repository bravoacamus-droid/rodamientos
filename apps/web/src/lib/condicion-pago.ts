/**
 * La condición de pago de una cotización: la que eligió quien cotiza.
 *
 * Luis, 30/12, con la CT02-001408 (GRUPO KLAUS): *«la última cotización tiene
 * dos condiciones de pago»*. En las condiciones Willy eligió «FACTURA A 30
 * DIAS», y la «Forma de pago» del papel y la tarjeta de la ficha decían «Al
 * contado»: salían de `clientes.condicion_pago`, que no se edita desde que se
 * quitó del formulario del cliente (20/10). En la CT02-001407 decía «A crédito ·
 * 0 días», porque los clientes del Excel entraron a crédito 0.
 *
 * Manda lo que se escribió en la cotización —el catálogo de condiciones trae
 * «CONTADO» y «FACTURA A 30/60/90 DIAS», y se puede escribir a mano—. Si las
 * condiciones no dicen nada del pago, se cae a la del cliente, como antes.
 *
 * Solo reconoce lo inequívoco: «CONTADO», o «FACTURA»/«CRÉDITO» con un número
 * de días. «ENTREGA EN 01 DIA» o «FABRICACION 01 DIA» no son pago.
 */

export interface CondicionPago {
  condicion: "contado" | "credito";
  dias: number;
  /** Sale de las condiciones de la cotización y no de la ficha del cliente. */
  deLaCotizacion: boolean;
}

const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();

export function condicionDePago(
  condiciones: string | null | undefined,
  cliente: { condicion_pago?: string | null; dias_credito?: number | null } | null | undefined,
): CondicionPago {
  for (const linea of (condiciones ?? "").split(/\r?\n|;/)) {
    const t = sinTildes(linea).trim();
    if (!t) continue;
    const plazo = t.match(/\b(?:FACTURA|CREDITO)\b\D*?(\d{1,3})\s*DIAS?\b/);
    if (plazo) {
      const dias = Number(plazo[1]);
      return dias > 0
        ? { condicion: "credito", dias, deLaCotizacion: true }
        : { condicion: "contado", dias: 0, deLaCotizacion: true };
    }
    if (/\bCONTADO\b/.test(t)) return { condicion: "contado", dias: 0, deLaCotizacion: true };
  }
  const dias = Number(cliente?.dias_credito ?? 0);
  return {
    condicion: cliente?.condicion_pago === "credito" ? "credito" : "contado",
    dias: Number.isFinite(dias) && dias > 0 ? Math.trunc(dias) : 0,
    deLaCotizacion: false,
  };
}
