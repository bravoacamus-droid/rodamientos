import Link from "next/link";
import { Receipt } from "lucide-react";
import { Badge, Moneda, formatearFecha } from "@rodatech/ui";

import { ChipIcono } from "../ficha/piezas";

import type { ComprobanteDelPedido } from "../../api/consultas";

/**
 * Lo que ya se le facturó de este pedido.
 *
 * El enlace entre pedido y comprobante existía desde siempre y solo iba en un
 * sentido: la factura decía de qué cotización nacía, y la cotización no sabía
 * nada de sus facturas.
 *
 * Con el facturado por partes (047) eso deja al pedido contando media
 * historia: se le emitió 1 de 5 unidades y la ficha seguía enseñando las 5
 * como si no hubiera pasado nada. Quien la abre no puede saber si ya se cobró
 * algo, ni cuánto queda vivo.
 *
 * El SALDO va al lado del total a propósito: un pedido puede estar facturado
 * entero y sin cobrar un centavo, y son dos situaciones muy distintas.
 *
 * Server Component: son datos, no hay nada que tocar.
 */
export function YaFacturado({
  comprobantes,
}: {
  comprobantes: ComprobanteDelPedido[];
}) {
  if (comprobantes.length === 0) return null;

  // Las anuladas con nota (212) salen en la lista con su nota y no suman:
  // la F002-624 y la F002-627 que la reemplaza daban «Facturado en total»
  // el doble de lo vendido (revisión de trazabilidad, 30/12).
  const vigentes = comprobantes.filter((c) => !c.anuladaCon);
  const facturado = vigentes.reduce((a, c) => a + c.total, 0);
  const porCobrar = vigentes.reduce((a, c) => a + c.saldo, 0);

  return (
    <section className="card elev-1 border-l-4 border-l-[var(--ok)] p-4 print:hidden">
      <div className="mb-3 flex items-start gap-3">
        <ChipIcono icono={Receipt} tono="entra" chico />
        <div className="min-w-0">
      <h2 className="text-xl font-bold text-[var(--titulo)]">Lo que ya se le facturó</h2>
      <p className="text-base text-[var(--fg-muted)]">
        {vigentes.length === 1
          ? "Un comprobante salió de este pedido"
          : `${vigentes.length} comprobantes salieron de este pedido`}
        {vigentes.length === 0 ? "" : porCobrar > 0 ? " · queda saldo por cobrar" : " · todo cobrado"}
        {vigentes.length < comprobantes.length
          ? ` · ${comprobantes.length - vigentes.length === 1 ? "uno anulado" : `${comprobantes.length - vigentes.length} anulados`} con nota de crédito`
          : ""}
        .
      </p>
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-[var(--border-soft)]">
        {comprobantes.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <Link
              href={`/facturacion/${c.id}`}
              className="font-mono text-base font-semibold text-brand-600 underline-offset-4 hover:underline"
            >
              {c.numero}
            </Link>
            <span className="text-sm text-[var(--fg-subtle)]">
              {formatearFecha(c.fecha)}
            </span>
            {c.estado_sunat !== "aceptado" ? (
              <Badge tone="neutral" size="xs">
                {c.estado_sunat === "pendiente" ? "sin enviar" : c.estado_sunat}
              </Badge>
            ) : null}

            <span className="ml-auto flex items-center gap-3 text-sm">
              <Moneda valor={c.total} tamano="sm" className={c.anuladaCon ? "line-through" : undefined} />
              {c.anuladaCon ? (
                <span className="text-sm text-[var(--danger)]">
                  anulada con{" "}
                  <Link href={`/facturacion/${c.anuladaCon.id}`} className="font-mono font-semibold underline">
                    {c.anuladaCon.numero}
                  </Link>
                </span>
              ) : c.saldo > 0 ? (
                <span className="text-sm text-[var(--warn)]">
                  debe <Moneda valor={c.saldo} tamano="sm" />
                </span>
              ) : (
                <span className="text-sm text-[var(--ok)]">cobrado</span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {vigentes.length > 1 || vigentes.length < comprobantes.length ? (
        <p className="mt-2 border-t border-[var(--border-soft)] pt-2 text-sm">
          <span className="text-[var(--fg-muted)]">Facturado en total </span>
          <Moneda valor={facturado} tamano="sm" />
          {porCobrar > 0 ? (
            <>
              <span className="text-[var(--fg-muted)]"> · por cobrar </span>
              <Moneda valor={porCobrar} tamano="sm" />
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}
