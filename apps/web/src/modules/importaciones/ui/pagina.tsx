import { Suspense } from "react";
import Link from "next/link";
import {
  CifraAnimada,
  EstadoBadge,
  EstadoError,
  EstadoVacio,
  Skeleton,
  formatearMoneda,
} from "@rodatech/ui";
import { misPermisos } from "@/lib/permisos";
import { CambiarLlegada } from "@/modules/compras/ui/cambiar-llegada";

import { importaciones } from "../api/consultas";
import {
  claveEstadoTransito,
  diasDeAtraso,
  diasParaLlegar,
  estadoTransito,
  incidenciaGastos,
  resumir,
} from "../dominio/transito";
import {
  type FiltrosImportaciones,
  type Importacion,
} from "../dominio/tipos";
import { FiltrosImportacionesBarra } from "./filtros";
import { PanelGastos } from "./gastos";
import { PanelModulo } from "@/componentes/panel-modulo";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function uno(v: string | string[] | undefined): string | undefined {
  const valor = Array.isArray(v) ? v[0] : v;
  return valor && valor.length > 0 ? valor : undefined;
}

/*
  Con separador de miles y el «$» pegado a la cifra. Era `$ ${n.toFixed(2)}`:
  «$ 2600.00» sin coma, y con un espacio normal que dejaba partir el signo de
  su número (revisión por módulos del 02/10).
*/
// `formatearMoneda` ya pega el signo a la cifra (espacio de no separaci\u00f3n).
const dinero = (n: number) => formatearMoneda(n);

/** Los roles que `permisos_rol` deja escribir en `gastos_importacion`. */

/**
 * Importaciones.
 *
 * Willy compra fuera en envíos pequeños por courier, no en contenedores
 * (30:01), así que esto no es un módulo de landed cost con DUA y ad valorem:
 * es «¿dónde está mi pedido y cuánto me va a costar puesto aquí?».
 *
 * El reparto de los gastos sobre el costo ya lo hacía la base —y estaba MAL:
 * hasta la migración 022, dos entregas parciales de la misma compra cargaban
 * los gastos completos cada una—. Lo que faltaba era esto: ver lo que está
 * fuera y poder detallar en qué se fue el dinero.
 *
 * Ordenado por lo que urge: lo atrasado arriba, después lo que viene por fecha
 * de llegada, y lo ya recibido al final. Es el orden en que alguien pregunta
 * «¿qué falta?».
 */
export default async function PaginaImportaciones({ searchParams }: Props) {
  const sp = await searchParams;

  const filtros: FiltrosImportaciones = {
    q: uno(sp.q),
    // Por defecto se enseña solo lo abierto. Lo que ya llegó no es una
    // importación que seguir, es una compra: vive en /compras.
    abiertas: uno(sp.abiertas) ?? "1",
  };

  const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(
    new Date(),
  );

  // Los gastos se le cuelgan a una compra ya registrada: «Compras · Editar» (143).
  const puedeGastos = (await misPermisos()).tiene("compras", "editar");

  return (
    <div className="flex flex-col gap-5">
      <PanelModulo ruta="/importaciones">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Importaciones</h1>
          <p className="text-sm text-[var(--fg-muted)]">
            Lo que viene de fuera: dónde está, cuándo llega y cuánto suman los
            gastos que lo encarecen.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-3 sm:grid-cols-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          }
        >
          <Indicadores filtros={{ abiertas: "1" }} hoy={hoy} />
        </Suspense>
      </PanelModulo>

      <section className="card pt-4">
        <FiltrosImportacionesBarra />
        <Suspense
          key={JSON.stringify(filtros)}
          fallback={<Skeleton className="h-96 w-full" />}
        >
          <Listado filtros={filtros} hoy={hoy} puedeGastos={puedeGastos} />
        </Suspense>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------

/**
 * Las tarjetas van SIEMPRE sobre lo abierto, ignorando el filtro.
 *
 * Un contador que se mueve con el filtro no sirve para decidir: «hay 40.000
 * fuera» tiene que decir lo mismo se esté buscando lo que se esté buscando.
 */
async function Indicadores({
  filtros,
  hoy,
}: {
  filtros: FiltrosImportaciones;
  hoy: string;
}) {
  const r = await importaciones(filtros, hoy);
  if (!r.ok) {
    return <EstadoError titulo="No se pudieron cargar las importaciones" detalle={r.error} />;
  }

  const s = resumir(r.datos, hoy);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="card anim-entrada p-3">
        <p className="text-sm text-[var(--fg-muted)]">En camino</p>
        <p className="mt-0.5 text-xl font-semibold">
          <CifraAnimada valor={s.enCamino} decimales={0} />
        </p>
        <p className="mt-0.5 text-sm text-[var(--fg-subtle)]">
          {s.enCamino === 0 ? "no hay nada fuera" : "pedidos sin llegar del todo"}
        </p>
      </div>

      <div className="card anim-entrada p-3">
        <p className="text-sm text-[var(--fg-muted)]">Atrasadas</p>
        <p
          className={`mt-0.5 text-xl font-semibold ${s.atrasadas > 0 ? "text-[var(--danger)]" : ""}`}
        >
          <CifraAnimada valor={s.atrasadas} decimales={0} />
        </p>
        <p className="mt-0.5 text-sm text-[var(--fg-subtle)]">
          {s.atrasadas === 0 ? "todo dentro de plazo" : "pasaron su fecha estimada"}
        </p>
      </div>

      <div className="card anim-entrada p-3">
        {/* «Dinero fuera» no decía de qué: es lo que vale lo que está en camino
            (revisión por módulos del 02/10). */}
        <p className="text-sm text-[var(--fg-muted)]">Valor en camino</p>
        <p className="mt-0.5 text-xl font-semibold">
          <CifraAnimada valor={s.valorEnCamino} decimales={2} prefijo="$ " />
        </p>
        <p className="mt-0.5 text-sm text-[var(--fg-subtle)]">
          {s.gastosEnCamino > 0
            ? `más ${dinero(s.gastosEnCamino)} en gastos`
            : "sin gastos anotados"}
        </p>
      </div>
    </div>
  );
}

async function Listado({
  filtros,
  hoy,
  puedeGastos,
}: {
  filtros: FiltrosImportaciones;
  hoy: string;
  puedeGastos: boolean;
}) {
  const r = await importaciones(filtros, hoy);
  if (!r.ok) {
    return (
      <EstadoError
        titulo="No se pudieron cargar las importaciones"
        descripcion="La consulta no llegó a completarse."
        detalle={r.error}
      />
    );
  }

  if (r.datos.length === 0) {
    const filtrando = Boolean(filtros.q);
    return (
      <EstadoVacio
        titulo={
          filtrando
            ? "Nada coincide con la búsqueda"
            : filtros.abiertas === "1"
              ? "No hay nada en camino"
              : "Todavía no hay importaciones"
        }
        descripcion={
          filtrando
            ? "Prueba con el número de compra, el tracking o el courier."
            : filtros.abiertas === "1"
              ? "Todo lo que se pidió fuera ya llegó."
              : "Una compra aparece aquí cuando se registra con tipo «importación»."
        }
        accion={
          // Decía «quita el filtro» y no daba con qué (revisión del 02/10).
          !filtrando && filtros.abiertas === "1" ? (
            <Link
              href="/importaciones?abiertas=0"
              className="inline-flex h-10 items-center rounded-md border border-[var(--border-strong)] bg-[var(--surface)] elev-1 px-4 text-sm font-medium hover:bg-[var(--surface-2)]"
            >
              Ver todas, también las que ya llegaron
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="@container">
      {/*
        En el teléfono, TARJETAS. Revisión por módulos del 02/10: a 390 la
        tabla se desplazaba de lado y la fecha se partía en tres líneas
        («2026- / 09- / 25»), con el panel de gastos fuera de la vista. Se
        mide esta caja (`@container`) y no la pantalla, como en compras.
      */}
      <ul className="flex flex-col gap-2.5 p-3 @3xl:hidden">
        {r.datos.map((c) => (
          <Tarjeta key={c.id} compra={c} hoy={hoy} puedeGastos={puedeGastos} />
        ))}
      </ul>

      <div className="scroll-x hidden @3xl:block">
      <table className="w-full text-sm">
        <thead>
          <tr className="cabecera-tabla">
            <th className="px-4 py-2.5 font-medium">Compra</th>
            <th className="px-4 py-2.5 font-medium">Proveedor</th>
            <th className="px-4 py-2.5 font-medium">Envío</th>
            <th className="px-4 py-2.5 font-medium">Estado</th>
            <th className="px-4 py-2.5 text-right font-medium">Mercadería</th>
            <th className="px-4 py-2.5 font-medium">Gastos</th>
          </tr>
        </thead>
        <tbody>
          {r.datos.map((c, i) => (
            <Fila key={c.id} compra={c} hoy={hoy} indice={i} puedeGastos={puedeGastos} />
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

/** Lo que la fila y la tarjeta dicen igual: cuándo llega y el panel de gastos. */
function cuandoLlega(compra: Importacion, hoy: string): string {
  // Ya llegada, «nadie prometió fecha» no dice nada útil.
  if (estadoTransito(compra, hoy) === "recibida") return "ya llegó";
  const atraso = diasDeAtraso(compra, hoy);
  const faltan = diasParaLlegar(compra, hoy);
  return atraso > 0
    ? `${atraso} ${atraso === 1 ? "día" : "días"} de retraso`
    : faltan !== null
      ? faltan === 0
        ? "llega hoy"
        : `en ${faltan} ${faltan === 1 ? "día" : "días"}`
      : compra.fecha_estimada
        ? compra.fecha_estimada
        : "nadie prometió fecha";
}

/** Poner o cambiar cuándo llega, aquí mismo (07/12): es donde se mira. */
function Llegada({ compra, className }: { compra: Importacion; className?: string }) {
  return (
    <CambiarLlegada
      id={compra.id}
      numero={compra.numero}
      fechaEstimada={compra.fecha_estimada}
      courier={compra.courier}
      tracking={compra.tracking}
      importacion
      maritima={Boolean(compra.maritima)}
      className={className}
    />
  );
}

function Gastos({ compra, puedeGastos }: { compra: Importacion; puedeGastos: boolean }) {
  const incidencia = incidenciaGastos(compra);
  // El cerrojo de la 022: los gastos se congelan en cuanto entra mercadería.
  const editable = puedeGastos && compra.estado === "registrada";
  return (
    <>
      <PanelGastos
        compraId={compra.id}
        total={compra.gastos}
        subtotal={compra.subtotal}
        editable={editable}
        motivoBloqueo={
          puedeGastos
            ? "Ya entró mercadería: el costo está en el kardex y los gastos se congelan. Se corrige con un ajuste de inventario."
            : "Tu rol no puede tocar los gastos de importación."
        }
      />
      {incidencia !== null && incidencia > 0 ? (
        <span
          className={`mt-1 block text-sm ${incidencia >= 25 ? "text-[var(--warn)]" : "text-[var(--fg-subtle)]"}`}
        >
          encarecen un {incidencia.toFixed(1)} %
        </span>
      ) : null}
    </>
  );
}

function Tarjeta({
  compra,
  hoy,
  puedeGastos,
}: {
  compra: Importacion;
  hoy: string;
  puedeGastos: boolean;
}) {
  const estado = estadoTransito(compra, hoy);
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/compras/${compra.id}`}
            className="whitespace-nowrap font-mono text-sm font-semibold text-brand-600"
          >
            {compra.numero}
          </Link>
          <p className="truncate text-sm font-medium">{compra.proveedor}</p>
        </div>
        <span className="shrink-0">
          <EstadoBadge estado={claveEstadoTransito(estado)} size="xs" />
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
        <div className="min-w-0">
          <dt className="text-[var(--fg-subtle)]">Envío</dt>
          <dd className="break-words">
            {compra.courier ?? "sin courier"}
            {compra.tracking ? (
              <span className="block break-all font-mono text-[var(--fg-muted)]">
                {compra.tracking}
              </span>
            ) : null}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[var(--fg-subtle)]">Llega</dt>
          <dd>{cuandoLlega(compra, hoy)}</dd>
          {puedeGastos && compra.estado !== "recibida" ? <Llegada compra={compra} className="mt-1" /> : null}
        </div>
        <div className="min-w-0">
          <dt className="text-[var(--fg-subtle)]">Mercadería, sin IGV</dt>
          <dd className="tabular whitespace-nowrap">{dinero(compra.subtotal)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[var(--fg-subtle)]">Llegó</dt>
          <dd>
            {compra.lineasRecibidas} de {compra.lineas}{" "}
            {compra.lineas === 1 ? "línea" : "líneas"}
          </dd>
        </div>
      </dl>

      <div className="border-t border-[var(--border-soft)] pt-2">
        <Gastos compra={compra} puedeGastos={puedeGastos} />
      </div>

      <Link
        href={`/compras/${compra.id}`}
        className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[var(--border)] px-3 text-sm font-medium hover:bg-[var(--surface-2)]"
      >
        Ver la compra
      </Link>
    </li>
  );
}

function Fila({
  compra,
  hoy,
  indice,
  puedeGastos,
}: {
  compra: Importacion;
  hoy: string;
  indice: number;
  puedeGastos: boolean;
}) {
  const estado = estadoTransito(compra, hoy);

  return (
    <tr
      className="anim-entrada border-b border-[var(--border-soft)] align-top transition-colors hover:bg-[var(--surface-2)]"
      style={{ animationDelay: `${Math.min(indice, 6) * 24}ms` }}
    >
      <td className="px-4 py-2.5">
        <Link
          href={`/compras/${compra.id}`}
          className="whitespace-nowrap font-mono text-sm font-medium text-brand-600 hover:underline"
        >
          {compra.numero}
        </Link>
        <span className="block whitespace-nowrap text-sm text-[var(--fg-subtle)] tabular">{compra.fecha}</span>
        {compra.documento_proveedor ? (
          <span className="block text-sm text-[var(--fg-subtle)]">
            {compra.documento_proveedor}
          </span>
        ) : null}
      </td>

      <td className="max-w-xs px-4 py-2.5">
        <Link
          href={`/proveedores/${compra.proveedor_id}`}
          className="block truncate hover:underline"
        >
          {compra.proveedor}
        </Link>
        <span className="block text-sm text-[var(--fg-subtle)]">
          {compra.lineasRecibidas} de {compra.lineas}{" "}
          {compra.lineas === 1 ? "línea llegó" : "líneas llegaron"}
        </span>
      </td>

      <td className="px-4 py-2.5">
        {compra.courier ? (
          <span className="block font-medium">{compra.courier}</span>
        ) : (
          <span className="block text-[var(--fg-subtle)]">sin courier</span>
        )}
        {compra.tracking ? (
          <span className="block font-mono text-sm text-[var(--fg-muted)]">
            {compra.tracking}
          </span>
        ) : null}
      </td>

      <td className="whitespace-nowrap px-4 py-2.5">
        <EstadoBadge estado={claveEstadoTransito(estado)} size="xs" />
        <span className="mt-0.5 block text-sm text-[var(--fg-subtle)]">
          {cuandoLlega(compra, hoy)}
        </span>
        {puedeGastos && compra.estado !== "recibida" ? <Llegada compra={compra} className="mt-1.5" /> : null}
      </td>

      <td className="whitespace-nowrap px-4 py-2.5 text-right tabular">
        {dinero(compra.subtotal)}
        <span className="block text-sm text-[var(--fg-subtle)]">sin IGV</span>
      </td>

      <td className="px-4 py-2.5">
        <Gastos compra={compra} puedeGastos={puedeGastos} />
      </td>
    </tr>
  );
}
