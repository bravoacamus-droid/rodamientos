"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Pencil, TriangleAlert, Truck } from "lucide-react";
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
  buttonVariants,
  cn,
} from "@rodatech/ui";

import { emitirGuia } from "../acciones/emitir";
import { faltaParaEmitir } from "../dominio/emitir";
import { formatoPeso } from "../dominio/constructor";
import { ETIQUETA_MODALIDAD, type GuiaDetalle } from "../dominio/tipos";

/**
 * Emitir la guía: el botón que **saca el stock del almacén**.
 *
 * Desde el 14/10 la ventana CONFIRMA lo que la guía ya dice, no vuelve a
 * pedirlo. Antes repetía el transporte en cajas sueltas —las mismas que Luis
 * pidió quitar del formulario (§BS)— y exigía placa siempre, así que una guía
 * «a pie» no se podía emitir. Lo que falte se completa con «Editar», que es
 * el mismo formulario con el que se preparó.
 *
 * Y dice EXPLÍCITAMENTE lo que va a pasar con el stock. Emitir no se deshace
 * con un botón: revertirlo es anular la guía, que es un movimiento en sentido
 * contrario y solo lo puede hacer gerencia.
 */
export function EmitirGuia({ guia }: { guia: GuiaDetalle }) {
  const unidades = guia.lineas.reduce((a, l) => a + l.cantidad, 0);
  const enNegativo = guia.lineas.filter((l) => l.stock != null && l.cantidad > l.stock);
  const router = useRouter();
  const [abierto, setAbierto] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [enviando, enviar] = React.useTransition();
  /*
    Sin orden de compra del cliente, pregunta antes de emitir, igual que la
    factura (Luis, 28/12: *«pon el aviso también en la orden de compra de la
    guía»*). Sigue siendo opcional (206): pregunta, no bloquea.
  */
  const [preguntaSinOrden, setPreguntaSinOrden] = React.useState(false);

  if (guia.estado !== "borrador") return null;

  const sinOrden = !guia.orden_compra_cliente?.trim();

  const falta = faltaParaEmitir(guia);
  const transporte =
    guia.modalidad_traslado === "01"
      ? `${ETIQUETA_MODALIDAD["01"]} · ${guia.transportista_razon_social ?? "agencia"}${guia.transportista_documento ? ` (RUC ${guia.transportista_documento})` : ""}`
      : guia.a_pie
        ? `Peatonal · lo lleva ${guia.conductor_nombre ?? "—"}${guia.conductor_documento ? ` (DNI ${guia.conductor_documento})` : ""}`
        : `${ETIQUETA_MODALIDAD["02"]} · ${guia.transportista_placa ?? "sin placa"}${guia.conductor_nombre ? ` · ${guia.conductor_nombre}` : ""}`;

  const confirmar = () => {
    setError(null);
    enviar(async () => {
      const r = await emitirGuia(guia.id);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setAbierto(false);
      router.refresh();
    });
  };

  const Fila = ({ ok, etiqueta, valor }: { ok: boolean; etiqueta: string; valor: string }) => (
    <li className="flex items-start gap-2 py-1.5">
      {ok ? (
        <Check className="mt-0.5 size-5 shrink-0 text-[var(--ok)]" aria-hidden="true" />
      ) : (
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-[var(--warn)]" aria-hidden="true" />
      )}
      <span className="text-base">
        <span className="text-[var(--fg-muted)]">{etiqueta}:</span> {valor}
      </span>
    </li>
  );

  return (
    <Dialog
      open={abierto}
      onOpenChange={(v) => {
        setAbierto(v);
        if (!v) {
          setError(null);
          setPreguntaSinOrden(false);
        }
      }}
    >
      {/* La acción principal de un borrador (27/11): sólida, con icono y en
          negrita, del mismo alto que los demás botones de la ficha. */}
      <DialogTrigger className={cn(buttonVariants(), "text-base font-bold")}>
        <Truck aria-hidden="true" />
        Emitir y despachar
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Emitir {guia.numero}</DialogTitle>
          <DialogDescription>
            Al emitir salen del almacén <strong>{unidades.toLocaleString("es-PE")}</strong>{" "}
            {unidades === 1 ? "unidad" : "unidades"} ({guia.lineas.length}{" "}
            {guia.lineas.length === 1 ? "producto" : "productos"}) y el kardex registra la
            salida. Deshacerlo es anular la guía, y eso solo lo puede hacer Gerencia.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul className="flex flex-col divide-y divide-[var(--border-soft)]">
            {/* Opcional desde el 30/11 (Willy). Desde el 28/12 sale en ámbar
                si falta: algunos clientes la exigen (Línea Pet, F002-624). */}
            <Fila
              ok={!sinOrden}
              etiqueta="Orden de compra del cliente"
              valor={guia.orden_compra_cliente?.trim() || "sin orden (es opcional, pero algunos clientes la exigen)"}
            />
            <Fila
              ok={!falta.some((f) => /RUC|DNI|vehículo/.test(f))}
              etiqueta="Transporte"
              valor={transporte}
            />
            <Fila ok={guia.peso_bruto_kg > 0} etiqueta="Peso bruto" valor={`${formatoPeso(guia.peso_bruto_kg)} kg`} />
          </ul>

          {/*
            El stock que queda en negativo, también aquí (auditoría 14/10): el
            constructor lo avisaba, y en el momento de emitir —que es cuando
            sale de verdad— no. No bloquea: el negativo es deliberado (002).
          */}
          {enNegativo.length > 0 ? (
            <div className="mt-3 rounded-md border border-[var(--warn)] bg-[var(--warn-bg)] p-3 text-sm">
              <p className="font-medium">El stock quedará en negativo:</p>
              <ul className="mt-1 list-disc pl-5">
                {enNegativo.map((l) => (
                  <li key={l.id}>
                    <span className="font-mono">{l.codigo}</span>: salen {l.cantidad}, hay {l.stock}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {falta.length > 0 ? (
            <div className="mt-3 rounded-md border border-[var(--warn)] bg-[var(--warn-bg)] p-3 text-sm">
              <p>
                Antes de emitir falta <strong>{falta.join(", ")}</strong>.
              </p>
              <Link
                href={`/guias/${guia.id}/editar`}
                className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm font-medium hover:bg-[var(--surface-2)]"
              >
                <Pencil className="size-4" aria-hidden="true" />
                Editar la guía
              </Link>
            </div>
          ) : null}

          {error ? (
            <p className="anim-entrada mt-3 rounded-sm border border-[var(--danger)] bg-[var(--danger-bg)] p-2.5 text-sm text-[var(--danger)]">
              {error}
            </p>
          ) : null}
        </DialogBody>
        {preguntaSinOrden ? (
          <p
            role="alert"
            className="flex items-start gap-2 border-t border-[var(--border)] px-4 pt-3 text-base font-medium text-[var(--warn)]"
          >
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <span>
              Esta guía va <strong>sin orden de compra del cliente</strong>. Algunos clientes la
              rechazan sin ella. ¿Seguro que la emites así?
            </span>
          </p>
        ) : null}
        <DialogFooter>
          {preguntaSinOrden ? (
            <Link href={`/guias/${guia.id}/editar`} className={cn(buttonVariants({ variant: "outline" }))}>
              <Pencil aria-hidden="true" />
              No, poner la orden
            </Link>
          ) : (
            <Button type="button" variant="outline" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
          )}
          <Button
            type="button"
            onClick={sinOrden && !preguntaSinOrden ? () => setPreguntaSinOrden(true) : confirmar}
            disabled={falta.length > 0 || enviando}
          >
            {enviando ? "Emitiendo…" : preguntaSinOrden ? "Sí, emitir sin orden" : "Emitir y sacar del almacén"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
