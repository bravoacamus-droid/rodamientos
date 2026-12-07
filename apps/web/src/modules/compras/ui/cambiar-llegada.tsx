"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock } from "lucide-react";
import {
  Button,
  Campo,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  buttonVariants,
  cn,
} from "@rodatech/ui";

import { cambiarLlegada } from "../acciones/llegada";

/**
 * «Poner la fecha de llegada» / «Cambiar la llegada» (07/12): en la ficha de
 * la compra y en Importaciones. Ver `acciones/llegada.ts` para el porqué.
 */
export function CambiarLlegada({
  id,
  numero,
  fechaEstimada,
  courier,
  tracking,
  importacion,
  maritima,
  className,
}: {
  id: string;
  numero: string;
  fechaEstimada: string | null;
  courier: string | null;
  tracking: string | null;
  importacion: boolean;
  maritima: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [abierto, setAbierto] = React.useState(false);
  const [fecha, setFecha] = React.useState(fechaEstimada?.slice(0, 10) ?? "");
  const [quien, setQuien] = React.useState(courier ?? "");
  const [numeroEnvio, setNumeroEnvio] = React.useState(tracking ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pendiente, iniciar] = React.useTransition();

  // Al abrir, lo que está guardado ahora (useState no sigue a las props).
  function alAbrir(v: boolean) {
    if (v) {
      setFecha(fechaEstimada?.slice(0, 10) ?? "");
      setQuien(courier ?? "");
      setNumeroEnvio(tracking ?? "");
      setError(null);
    }
    setAbierto(v);
  }

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    iniciar(async () => {
      const r = await cambiarLlegada({
        id,
        fecha_estimada: fecha || null,
        courier: quien.trim() || null,
        tracking: numeroEnvio.trim() || null,
      });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setAbierto(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={abierto} onOpenChange={alAbrir}>
      <DialogTrigger className={cn(buttonVariants({ variant: "outline" }), "w-fit px-3", className)}>
        <CalendarClock className="size-4" aria-hidden="true" />
        {fechaEstimada ? "Cambiar la llegada" : "Poner la fecha de llegada"}
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>¿Cuándo llega {numero}?</DialogTitle>
          <DialogDescription>
            Se puede cambiar las veces que haga falta hasta que llegue. No toca el costo ni el stock.
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          <form id={`llegada-${id}`} onSubmit={guardar} className="flex flex-col gap-4">
            <Campo id={`llegada-fecha-${id}`} label="Fecha estimada de llegada">
              <Input
                id={`llegada-fecha-${id}`}
                type="date"
                className="w-48"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </Campo>
            {importacion ? (
              <>
                <Campo id={`llegada-courier-${id}`} label={maritima ? "Naviera o agente de carga" : "Courier"}>
                  <Input
                    id={`llegada-courier-${id}`}
                    value={quien}
                    onChange={(e) => setQuien(e.target.value)}
                    placeholder={maritima ? "Naviera o agente" : "Ej.: DHL"}
                  />
                </Campo>
                <Campo
                  id={`llegada-tracking-${id}`}
                  label={maritima ? "N.° de BL o contenedor" : "Tracking o guía aérea"}
                >
                  <Input
                    id={`llegada-tracking-${id}`}
                    value={numeroEnvio}
                    onChange={(e) => setNumeroEnvio(e.target.value)}
                    placeholder="Número de seguimiento"
                  />
                </Campo>
              </>
            ) : null}
            {error ? (
              <p role="alert" className="text-base text-[var(--danger)]">
                {error}
              </p>
            ) : null}
          </form>
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setAbierto(false)}>
            Cancelar
          </Button>
          <Button type="submit" form={`llegada-${id}`} disabled={pendiente}>
            {pendiente ? "Guardando…" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
