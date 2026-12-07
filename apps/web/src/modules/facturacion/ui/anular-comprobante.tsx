"use client";

import * as React from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Ban, CalendarClock, TriangleAlert } from "lucide-react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Textarea,
  buttonVariants,
  cn,
} from "@rodatech/ui";

import { BotonBaja } from "@/modules/sunat/ui/botones";

import { anularComprobante, type ResultadoAnulacionComprobante } from "../acciones/nota";
import type { PlazoBaja } from "../dominio/plazo-baja";

/**
 * «Anular» en la ficha de la factura (07/12).
 *
 * `anularComprobante` y la comunicación de baja estaban escritas desde la 004
 * y la 125, y ninguna pantalla llamaba a la primera: una factura emitida no se
 * podía anular. Luis, 07/12: *«solo hay emitir pero no anular… su cliente le
 * pasó otro número de orden y ahora tiene que… emitir de nuevo»*.
 *
 * Al anularla, su guía queda libre para facturarla otra vez
 * (`guia_esta_facturada` no cuenta las anuladas). Si SUNAT ya la aceptó,
 * queda «baja solicitada» y aquí mismo se comunica la baja.
 */
export function AnularComprobante({
  id,
  numero,
  fechaEmision,
  plazo,
  aceptada,
  cobrado,
  guias,
}: {
  id: string;
  numero: string;
  /** AAAA-MM-DD: la baja se comunica por fecha de emisión. */
  fechaEmision: string;
  /** Solo si SUNAT ya la aceptó: entonces hay plazo para la baja. */
  plazo: PlazoBaja | null;
  aceptada: boolean;
  cobrado: number;
  guias: string[];
}) {
  const router = useRouter();
  const [abierto, setAbierto] = React.useState(false);
  const [estado, accion, pendiente] = useActionState<ResultadoAnulacionComprobante | null, FormData>(
    anularComprobante,
    null,
  );

  React.useEffect(() => {
    if (estado?.ok) router.refresh();
  }, [estado, router]);

  /*
    Lo que impide anular, dicho en el botón y no después del clic: vencido el
    plazo o con cobros, se corrige con nota de crédito.
  */
  const impide = cobrado > 0.005
    ? `Ya tiene cobros: anularla dejaría un pago colgado de una factura que no existe. Emite una nota de crédito.`
    : plazo?.vencido
      ? plazo.texto
      : null;

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger className={cn(buttonVariants({ variant: "outline" }), "px-3 text-[var(--danger)]")}>
        <Ban className="size-4" aria-hidden="true" />
        Anular
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Anular {numero}</DialogTitle>
          <DialogDescription>
            La factura queda anulada: no se cobra ni cuenta en las ventas.
            {guias.length > 0 ? (
              <>
                {" "}
                {guias.length === 1 ? "Su guía" : "Sus guías"} <strong>{guias.join(", ")}</strong>{" "}
                {guias.length === 1 ? "queda libre" : "quedan libres"} para facturarla otra vez.
              </>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-4">
          {plazo ? (
            <p
              className={cn(
                "flex items-start gap-2 rounded-md border px-3 py-2 text-base font-medium",
                plazo.tono === "ok"
                  ? "border-[var(--border)] bg-[var(--surface-2)]"
                  : plazo.tono === "aviso"
                    ? "border-[var(--warn)] bg-[var(--warn-bg)] text-[var(--warn)]"
                    : "border-[var(--danger)] bg-[var(--danger-bg)] text-[var(--danger)]",
              )}
            >
              <CalendarClock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              {plazo.texto}
            </p>
          ) : null}

          {estado?.ok ? (
            <div className="flex flex-col gap-3">
              <p role="status" className="text-base font-semibold text-[var(--ok)]">
                {estado.numero} quedó anulada.
              </p>
              {estado.requiereBaja ? (
                <>
                  <p className="text-base">
                    Ahora falta decírselo a SUNAT: pulsa <strong>Comunicar la baja</strong>. Si no se comunica, para
                    SUNAT la factura sigue viva.
                  </p>
                  {/* SUNAT recibe la baja por fecha de emisión: van juntas las de ese día. */}
                  <BotonBaja fecha={fechaEmision} />
                </>
              ) : null}
            </div>
          ) : impide ? (
            <p className="flex items-start gap-2 rounded-md border border-[var(--warn)] bg-[var(--warn-bg)] px-3 py-2 text-base">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-[var(--warn)]" aria-hidden="true" />
              {impide}
            </p>
          ) : (
            <form id={`anular-${id}`} action={accion} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={id} />
              <label className="flex flex-col gap-1">
                <span className="text-base font-medium">¿Por qué se anula?</span>
                <Textarea
                  name="motivo"
                  required
                  minLength={5}
                  maxLength={500}
                  rows={3}
                  placeholder="Por ejemplo: el cliente pasó otra orden de compra"
                />
                <span className="text-sm text-[var(--fg-muted)]">
                  {aceptada ? "Es el motivo que se le manda a SUNAT con la baja." : "Queda en la ficha de la factura."}
                </span>
              </label>
              {estado && !estado.ok ? (
                <p role="alert" className="text-base text-[var(--danger)]">
                  {estado.error}
                </p>
              ) : null}
            </form>
          )}
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setAbierto(false)}>
            {estado?.ok ? "Cerrar" : "No anular"}
          </Button>
          {!estado?.ok && !impide ? (
            <Button type="submit" form={`anular-${id}`} variant="danger" disabled={pendiente}>
              <Ban className="size-4" aria-hidden="true" />
              {pendiente ? "Anulando…" : `Sí, anular ${numero}`}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
