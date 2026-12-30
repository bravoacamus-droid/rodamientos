import Link from "next/link";
import { notFound } from "next/navigation";
import { mensajeParaPersona } from "@rodatech/sunat/red";
import {
  ArrowRight,
  Ban,
  BadgeCheck,
  Building2,
  CircleCheck,
  Clock,
  FileArchive,
  FileCode,
  FileText,
  HandCoins,
  Landmark,
  Package,
  Percent,
  Printer,
  Receipt,
  Truck,
  Wallet,
} from "lucide-react";
import {
  Button,
  EstadoBadge,
  EstadoError,
  KpiCard,
  Moneda,
  buttonVariants,
  cn,
  formatearFecha,
} from "@rodatech/ui";
import { misPermisos } from "@/lib/permisos";
import { HistorialDocumento } from "@/modules/bitacora/ui/historial-documento";
import { ETIQUETA_MEDIO, VoucherDelPago, pagosDe } from "@/modules/cobranzas";

import { estadoConfiguracion } from "../api/configuracion";
import { crDe, detalleComprobante, motivosNota, notasDe, seriesDeNota, yaAcreditadoDe } from "../api/consultas";
import { enlacesDelComprobante } from "../api/ficha-enlaces";
import { RegistrarCr } from "./registrar-cr";
import { cuotasNetas } from "../dominio/retencion";
import { ETIQUETA_SUNAT, ETIQUETA_TIPO } from "../dominio/tipos";
import { EmisorNota } from "./emisor-nota";
import { AnularComprobante } from "./anular-comprobante";
import { plazoDeBaja } from "../dominio/plazo-baja";
import { BotonBaja } from "@/modules/sunat/ui/botones";
import { EnviarASunat } from "./enviar-sunat";
import { abreviaturaUnidad } from "@rodatech/config";
import { Volver } from "@/componentes/volver";
import { BotonDescargarPdf } from "@/componentes/boton-pdf";
import { cuentasParaCobrar, emisorParaImprimir } from "@/lib/emisor";
import { nombreArchivo } from "@/lib/pdf-hoja";
import { VistaPreviaDocumento } from "@/modules/cotizaciones/ui/detalle/vista-previa";
import { DocumentoComprobante } from "./documento";
import { hojaDeComprobante } from "./papel";
import { qrDeComprobante } from "../api/qr";
import { enMonedaDelDocumento } from "../dominio/moneda-documento";
import { AvisoFicha, CabeceraFicha, DatoFicha, PasosDelFlujo, TituloBloque } from "./ficha";

/**
 * Ficha de un comprobante.
 *
 * Es un documento fiscal: no hay botón de editar, y no lo habrá. Corregir una
 * factura emitida se hace con una nota de crédito, que es otro documento con su
 * propio correlativo. Ese es el diseño que impone SUNAT y el que evita que un
 * número ya declarado cambie de contenido.
 */
export default async function PaginaDetalleComprobante({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [resultado, perfil, config, motivos, acreditado, emisor, cuentas, notas, series, cr, enlaces, pagos] = await Promise.all([
    detalleComprobante(id),
    misPermisos(),
    estadoConfiguracion(),
    motivosNota(),
    yaAcreditadoDe(id),
    emisorParaImprimir(),
    cuentasParaCobrar(),
    notasDe(id),
    seriesDeNota(),
    crDe(id),
    // De dónde viene y quién la anuló (TR-05, TR-07), y sus cobros (TR-06).
    enlacesDelComprobante(id),
    pagosDe(id),
  ]);

  if (!resultado.ok) {
    return (
      <EstadoError
        titulo="No se pudo cargar el comprobante"
        descripcion="La consulta no llegó a completarse."
        detalle={resultado.error}
      />
    );
  }
  if (!resultado.datos) notFound();

  // En la moneda en que se emitió (116): en soles, todo lo de abajo en soles.
  const c = enMonedaDelDocumento(resultado.datos);
  // El PDF, armado aquí con lo mismo que pinta el papel (14/10).
  // El QR y el hash de la representación impresa (15/10).
  const qr = await qrDeComprobante(resultado.datos, emisor.ruc);
  const hoja = hojaDeComprobante(c, emisor, cuentas, qr);
  const archivo = nombreArchivo(c.numero, c.cliente);
  // Mandar a SUNAT y hacer notas es trabajar sobre la factura; cobrarla, de
  // Cobranzas; la constancia de retención la sube cualquiera de los dos (143).
  const puedeEnviar = perfil.tiene("facturacion", "editar");
  const puedeCobrar = perfil.tiene("cobranzas", "crear");
  // Anular: los mismos que `anular_comprobante()` (143).
  const puedeAnular = perfil.tiene("facturacion", "eliminar");
  const puedeCr = puedeEnviar || puedeCobrar;

  /*
    Auditoría del 14/10: la ficha de una NOTA enseñaba saldo, forma de pago,
    guía y O/C —que no le tocan— y no decía su motivo; y la de una factura no
    llevaba a su cobro ni a las notas que la corrigen.
  */
  const esNota = c.tipo === "nota_credito" || c.tipo === "nota_debito";
  const anulado = c.estado === "anulado";
  // Anulada aquí, viva en SUNAT: la baja se rechazó por plazo (216, F002-611).
  const bajaRechazada = anulado && Boolean(resultado.datos.baja_rechazada_por_plazo);
  const motivoNota = c.motivo_nota_codigo
    ? ((motivos.ok ? motivos.datos : []).find((m) => m.codigo === c.motivo_nota_codigo)?.descripcion ??
      `Código ${c.motivo_nota_codigo}`)
    : null;
  // Con todo ya acreditado no queda nada que corregir: el botón sobra.
  const quedaPorAcreditar = resultado.datos.total - acreditado > 0.005;

  // La fecha del servidor con la zona de Lima: acaba en un documento fiscal,
  // así que no puede depender del reloj del equipo.
  const hoy = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(
    new Date(),
  );
  // El plazo de la baja solo corre si SUNAT ya la aceptó; sin aceptar se anula sin más.
  const plazoBaja = !anulado && c.estado_sunat === "aceptado" ? plazoDeBaja(c.fecha_emision, hoy) : null;

  // Si los enlaces no cargan, la ficha cae al texto de siempre: es un dato de
  // más, no uno sin el que no se pueda trabajar.
  const enl = enlaces.ok ? enlaces.datos : null;
  const anulacion = enl?.anulacion ?? null;
  // Anulada con nota de crédito 01/02 (212): no está cobrada, está anulada.
  const conNota = enl?.anuladaConNota ?? null;
  // Los pagos se guardan en dólares; en una factura en soles, a la misma
  // proporción que el saldo (116), para que sumen lo que dice la tarjeta.
  const original = resultado.datos;
  const factorPagos =
    original.moneda === "PEN" && original.pen && original.total > 0 ? original.pen.total / original.total : 1;
  const puedeSubirVoucher = perfil.tiene("cobranzas", "editar");
  // Con retención si nació así o si al cobrarla se registró una (31/10): las
  // facturas del Excel nacieron sin ella aunque el cliente retenga.
  const retenidaAlCobrar = pagos.ok && pagos.datos.some((p) => p.medio === "retencion");

  return (
    <>
    {/*
      La ficha, en pantalla; al imprimir, solo el papel (14/10). El «Imprimir»
      de la vista previa saca la PÁGINA, y sin esto sacaba la ficha.
    */}
    <div className="flex flex-col gap-5 print:hidden">
      {/*
        La cabecera de ficha del rediseño (27/11): el número grande, el estado
        grande, el cliente en grande y el TOTAL como héroe. Antes el total era
        la tercera de cuatro tarjetas iguales y el número medía 20 px.
      */}
      <CabeceraFicha
        ruta="/facturacion"
        volver={<Volver href="/facturacion">Volver a facturación</Volver>}
        tipo={ETIQUETA_TIPO[c.tipo]}
        numero={c.numero}
        estados={
          <>
            {/* El mismo badge que el listado. Aquí se quedó `Badge` con
                `TONO_SUNAT` —plano y sin punto— cuando la tabla pasó a
                `EstadoBadge`: el estado ante SUNAT es lo que más caro sale
                confundir, y se leía distinto en la lista y en la ficha. */}
            <EstadoBadge
              size="md"
              className="text-base"
              estado={c.estado_sunat}
              etiqueta={ETIQUETA_SUNAT[c.estado_sunat]}
            />
            {/* El mismo de la lista, con su raya y su tachado (UI1-05). */}
            {c.estado === "anulado" ? (
              <EstadoBadge size="md" className="text-base" estado="anulada" etiqueta="Anulado" />
            ) : null}
            {conNota ? (
              <EstadoBadge size="md" className="text-base" estado="anulada" etiqueta={`Anulada con ${conNota.nota.numero}`} />
            ) : null}
            {/* Cobrada o no, con palabra: es lo que más se pregunta de una
                factura después de «¿la aceptó SUNAT?» (27/11). */}
            {!esNota && !anulado && !conNota ? (
              <EstadoBadge
                size="md"
                className="text-base"
                estado={c.saldo <= 0 ? "pagada" : c.pagado > 0 ? "parcial" : "pendiente"}
                etiqueta={c.saldo <= 0 ? "Cobrada" : c.pagado > 0 ? "Cobrada en parte" : "Por cobrar"}
              />
            ) : null}
          </>
        }
        quien={c.cliente ?? "—"}
        quienDetalle={c.cliente_documento}
        junto={<BotonFichaCliente id={c.cliente_id} />}
        cifra={{
          rotulo: "Total",
          valor: <Moneda moneda={c.moneda} valor={c.total} className={HEREDA} />,
          pie: esNota ? (
            c.referencia_numero ? `Corrige a ${c.referencia_numero}` : null
          ) : anulado ? (
            "Anulado: no se cobra"
          ) : conNota ? (
            "Anulada con nota de crédito: no se cobra"
          ) : c.saldo <= 0 ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ok)]">
              <CircleCheck className="size-5" aria-hidden="true" />
              Cobrado entero
            </span>
          ) : (
            <span className="font-semibold text-[var(--warn)]">
              Falta cobrar <Moneda moneda={c.moneda} valor={c.saldo} className="text-inherit text-[length:inherit]" />
            </span>
          ),
        }}
        pasos={
          // Una nota no es un paso de la venta, y una anulada ya no avanza.
          !esNota && !anulado && !conNota ? (
            <PasosDelFlujo actual={c.pagado > 0 || c.saldo <= 0 ? "cobro" : "factura"} terminado={c.saldo <= 0} />
          ) : null
        }
        acciones={
          <>
            {/*
              Descargar e imprimir, iguales que en la guía y la cotización.

              Los dos van a la hoja con `auto=1`, que abre la ventana de
              imprimir sola. Descargar en azul porque con una factura lo
              primero que se hace es mandársela al cliente.

              Los tres con `buttonVariants` (revisión por módulos del 02/10):
              «Imprimir» llevaba el borde fuerte y «Emitir nota» el suave, y
              al lado parecían de dos familias distintas.
            */}
            {/* Vista previa y «Descargar PDF» de verdad, como en la
                cotización (14/10). «Descargar» llevaba a la ventana de
                imprimir del navegador. */}
            <VistaPreviaDocumento numero={c.numero} junto={<BotonDescargarPdf hoja={hoja} nombre={archivo} />}>
              <DocumentoComprobante c={c} emisor={emisor} cuentas={cuentas} qr={qr} />
            </VistaPreviaDocumento>
            {/* Anulado, el PDF no va en azul: no es lo que se le manda a nadie. */}
            <BotonDescargarPdf hoja={hoja} nombre={archivo} variante={anulado ? "outline" : "primary"} />
            {/* El cobro, desde la factura (auditoría 14/10): solo se llegaba
                desde la tarjeta «Falta cobrar» de la lista. */}
            {puedeCobrar && !esNota && !anulado && c.saldo > 0 ? (
              <Link
                href={`/cobranzas?q=${encodeURIComponent(c.numero)}`}
                className={cn(buttonVariants({ variant: "outline" }), "px-3")}
              >
                <HandCoins className="size-4" aria-hidden="true" />
                Registrar cobro
              </Link>
            ) : null}
            <Link
              href={`/facturacion/${c.id}/imprimir?auto=1`}
              className={cn(buttonVariants({ variant: "outline" }), "px-3")}
            >
              <IconoImprimir />
              Imprimir
            </Link>
            {/* Corregir una factura emitida es emitir una nota, no editarla.
                Por eso el botón vive aquí, junto al documento que corrige. */}
            {puedeEnviar && !esNota && (!anulado || bajaRechazada) && quedaPorAcreditar ? (
              <EmisorNota
                // El original, en dólares: la nota se arma en dólares y la
                // base la pasa a soles (116). El diálogo enseña en soles.
                documento={resultado.datos}
                motivos={motivos.ok ? motivos.datos : []}
                hoy={hoy}
                yaAcreditado={acreditado}
                series={series}
              />
            ) : null}
            {/* Anular (07/12): con el plazo de la baja a la vista. */}
            {puedeAnular && !anulado ? (
              <AnularComprobante
                id={c.id}
                numero={c.numero}
                fechaEmision={c.fecha_emision}
                plazo={plazoBaja}
                aceptada={c.estado_sunat === "aceptado"}
                cobrado={c.pagado}
                guias={(enl?.guias ?? []).map((g) => g.numero)}
              />
            ) : null}
          </>
        }
      />

      {/*
        Quién la anuló, cuándo y por qué (TR-07). Decía «No se cobra · El
        comprobante está anulado» y nada más, aunque la base guarda las tres
        cosas. Las bajas por SUNAT no apuntan a la persona: sale sin nombre.
      */}
      {anulacion ? (
        <AvisoFicha tono="peligro" icono={<Ban />} titulo={fraseAnulacion(anulacion.en, anulacion.por)}>
          {anulacion.motivo ? <>Motivo: {anulacion.motivo}</> : null}
        </AvisoFicha>
      ) : null}

      {/*
        216: la baja llegó tarde. SUNAT da 7 días y la rechazó (2957): para
        SUNAT esta factura sigue viva y el cliente la puede usar. Se anula con
        nota de crédito 01, con el botón «Emitir nota» de arriba (F002-611).
      */}
      {bajaRechazada ? (
        <AvisoFicha tono="peligro" icono={<Ban />} titulo="SUNAT rechazó la baja: para SUNAT esta factura sigue viva">
          Se mandó pasado el plazo de 7 días. Anúlala con una nota de crédito, motivo «01 · Anulación de la
          operación», con el botón de arriba. No mueve el stock ni la cotización: eso ya se deshizo al anularla
          aquí.
        </AvisoFicha>
      ) : null}

      {/*
        Anulada con nota (212). Se cuenta qué pasó y adónde ir: a la nota que
        la anuló y a la factura que la reemplaza (F002-624 → FC02-5 → F002-627).
      */}
      {conNota ? (
        <AvisoFicha
          tono="peligro"
          icono={<Ban />}
          titulo={`Anulada con la nota de crédito ${conNota.nota.numero}${conNota.nota.fecha ? ` del ${formatearFecha(conNota.nota.fecha)}` : ""}`}
        >
          No se cobra: la nota la deja en cero.
          {c.estado !== "anulado" ? " Su guía quedó libre para facturarse otra vez." : ""}
          <span className="mt-2 flex flex-wrap gap-2">
            <Link
              href={`/facturacion/${conNota.nota.id}`}
              className="inline-flex min-h-10 items-center rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 font-medium text-brand-700 hover:bg-[var(--surface-2)] dark:text-brand-300"
            >
              Ver la nota {conNota.nota.numero}
            </Link>
            {conNota.reemplazo ? (
              <Link
                href={`/facturacion/${conNota.reemplazo.id}`}
                className="inline-flex min-h-10 items-center rounded-md bg-brand-600 px-3 font-medium text-white hover:bg-brand-700"
              >
                Ver la factura que la reemplaza: {conNota.reemplazo.numero}
              </Link>
            ) : (
              <span className="self-center text-[var(--fg-muted)]">Todavía no se ha vuelto a facturar.</span>
            )}
          </span>
        </AvisoFicha>
      ) : null}

      {/* --------------------------------------------------------- Cifras */}
      {/*
        Las cifras, en 18 px y con su color.

        `Moneda` pone su propio tamaño y color, así que el `text-lg` y el
        verde/ámbar de la tarjeta no le llegaban: el saldo salía en negro de
        14 px tanto si estaba cobrado como si no. Ahora se le pasan a ella
        (revisión por módulos del 02/10). Y una anulada no tiene saldo: decía
        «$ 1,018.17 · pagado 0.00», que se lee como una deuda viva.
      */}
      {/*
        27/11: las tarjetas de cifras del tablero (`KpiCard`), con el filo de
        color que SIGNIFICA algo: verde lo cobrado, ámbar lo que falta. El
        total ya está arriba como héroe, así que aquí van sus partes y lo
        cobrado.
      */}
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @4xl:grid-cols-4">
          <KpiCard
            etiqueta="Gravada"
            icono={<Receipt />}
            valor={<Moneda moneda={c.moneda} valor={c.op_gravada} className={HEREDA} />}
            detalle="sin IGV"
          />
          <KpiCard
            etiqueta="IGV (18 %)"
            icono={<Percent />}
            tono="sale"
            valor={<Moneda moneda={c.moneda} valor={c.igv} className={HEREDA} />}
          />
          {esNota ? (
            <KpiCard
              etiqueta="Motivo"
              icono={<FileText />}
              className="@md:col-span-2"
              valor={<span className="text-xl font-bold">{motivoNota ?? "—"}</span>}
              detalle={c.referencia_numero ? `Corrige a ${c.referencia_numero}` : undefined}
            />
          ) : c.estado === "anulado" ? (
            <KpiCard
              etiqueta="Saldo"
              icono={<Ban />}
              className="@md:col-span-2"
              valor={<span className="text-xl font-bold text-[var(--fg-muted)]">No se cobra</span>}
              detalle="El comprobante está anulado."
            />
          ) : (
            <>
              <KpiCard
                etiqueta="Cobrado"
                icono={<Wallet />}
                tono="entra"
                valor={<Moneda moneda={c.moneda} valor={c.pagado} className={HEREDA} />}
                detalle={
                  pagos.ok
                    ? `${pagos.datos.length} ${pagos.datos.length === 1 ? "cobro registrado" : "cobros registrados"}`
                    : undefined
                }
              />
              <KpiCard
                etiqueta="Falta cobrar"
                icono={c.saldo <= 0 ? <CircleCheck /> : <Clock />}
                tono={c.saldo <= 0 ? "entra" : "revisar"}
                valor={<Moneda moneda={c.moneda} valor={c.saldo} className={HEREDA} />}
                detalle={
                  c.saldo <= 0
                    ? "Cobrado"
                    : c.fecha_vencimiento
                      ? `Vence el ${formatearFecha(c.fecha_vencimiento)}`
                      : "Al contado"
                }
              />
            </>
          )}
        </div>
      </div>

      {c.total_letras ? (
        <p className="card px-4 py-3 text-base">
          <span className="etiqueta-dato mr-1">Son:</span>
          <span className="font-semibold">{c.total_letras}</span>
        </p>
      ) : null}

      {/*
        La guía, a la vista y no en la sexta fila de «Datos» (27/11). Desde la
        089 no se factura sin guía: es lo que justifica que esta factura
        exista, y lo primero que se va a buscar al revisarla.
      */}
      {!esNota ? <BloqueGuias enl={enl} guiaNumero={c.guia_numero} /> : null}

      {/*
        `min-w-0` en las dos columnas: un hijo de rejilla no baja de lo que
        mide su contenido, y a 820 px la tabla del detalle empujaba la página
        201 px de lado (revisión por módulos del 02/10).
      */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* ------------------------------------------------------ Líneas */}
        <section className="card elev-1 @container min-w-0 p-5">
          <TituloBloque
            icono={<Package />}
            extra={
              <span className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm font-semibold text-[var(--fg-muted)] ring-1 ring-inset ring-[var(--border)]">
                {c.lineas.length} {c.lineas.length === 1 ? "producto" : "productos"}
              </span>
            }
          >
            Qué se factura
          </TituloBloque>
          {/*
            La tabla, solo cuando la CAJA pasa de 32 rem (`@lg`: 544 px con
            la letra de 17 px de esta casa).

            Cinco columnas en 414 px se leen arrastrando, y para cruzar el
            código con su importe hay que ir y volver. Luis, 11/09: *«las
            tablas de información de los productos, ponerlos como card»*.

            Revisión por módulos del 02/10: el corte era `md` de la PANTALLA,
            y a 1280 la caja mide 625 px: la tabla salía y se cortaba en
            «V. U…», con el importe fuera. Ahora se mide la caja, y el código
            va encima de la descripción en la misma celda —como en la
            tarjeta—, que es lo que hace que quepan las cifras.

            El comprobante impreso —el que vale— vive en
            `/facturacion/[id]/imprimir` y no se toca: ahí sigue siendo una
            tabla porque es el papel que se le entrega al cliente.
          */}
          <div className="scroll-x hidden @lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="cabecera-tabla">
                  <th className="py-2 pr-3 font-medium">Producto</th>
                  <th className="py-2 pr-3 text-right font-medium">Cant.</th>
                  <th className="py-2 pr-3 text-right font-medium">V. unit.</th>
                  <th className="py-2 text-right font-medium">Importe</th>
                </tr>
              </thead>
              <tbody>
                {c.lineas.map((l, i) => (
                  <tr
                    key={l.id}
                    className="anim-entrada border-b border-[var(--border-soft)] align-top last:border-0"
                    style={{ animationDelay: `${Math.min(i, 6) * 24}ms` }}
                  >
                    <td className="py-2 pr-3">
                      <CodigoLinea id={l.producto_id} codigo={l.codigo} />
                      <span className="block text-[var(--fg-muted)]">{l.descripcion}</span>
                    </td>
                    <td className="whitespace-nowrap py-2 pr-3 text-right tabular">
                      {l.cantidad}{" "}
                      <span className="text-sm text-[var(--fg-subtle)]">
                        {abreviaturaUnidad(l.unidad)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2 pr-3 text-right tabular">
                      {l.valor_unitario.toFixed(c.moneda === "PEN" ? 2 : 4)}
                      {l.descuento_pct > 0 ? (
                        <span className="block text-sm text-[var(--fg-subtle)]">
                          −{l.descuento_pct}%
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2 text-right">
                      <Moneda moneda={c.moneda} valor={l.importe} tamano="sm" enfasis="fuerte" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* --------------------------------------------------- Móvil */}
          <ul className="flex flex-col divide-y divide-[var(--border-soft)] @lg:hidden">
            {c.lineas.map((l) => (
              <li key={l.id} className="flex flex-col gap-1 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <CodigoLinea id={l.producto_id} codigo={l.codigo} />
                  <Moneda
                    moneda={c.moneda}
                    valor={l.importe}
                    tamano="sm"
                    enfasis="fuerte"
                    className="shrink-0"
                  />
                </div>

                <p className="text-sm text-[var(--fg-muted)]">{l.descripcion}</p>

                {/* La cuenta entera: «4 NIU × 25.4000». Sin cabecera que
                    explique las columnas, se escribe la multiplicación. */}
                <p className="text-sm text-[var(--fg-muted)]">
                  <span className="tabular">{l.cantidad}</span> {abreviaturaUnidad(l.unidad)} ×{" "}
                  <span className="tabular">{l.valor_unitario.toFixed(c.moneda === "PEN" ? 2 : 4)}</span>
                  {l.descuento_pct > 0 ? (
                    <span className="text-[var(--fg-subtle)]">
                      {" "}
                      −{l.descuento_pct}%
                    </span>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* ------------------------------------------------------- Datos */}
        <div className="flex flex-col gap-4">
          {/* Lo primero de la columna es lo accionable: el estado del envío. */}
          <section className="card elev-1 p-5 no-print">
            <TituloBloque icono={<Landmark />}>SUNAT</TituloBloque>

            {/*
              Una anulada o dada de baja no se envía. Aquí caía en el aviso
              «está emitido pero no se ha enviado… se envía desde aquí», que
              sobre un documento dado de baja es justo lo contrario de lo que
              hay que hacer (revisión por módulos del 02/10, F002-00000016).
            */}
            {c.estado === "anulado" ||
            c.estado_sunat === "baja_aceptada" ||
            c.estado_sunat === "baja_solicitada" ? (
              <AvisoFicha tono="peligro" icono={<Ban />} titulo={`${ETIQUETA_SUNAT[c.estado_sunat]}.`}>
                <p className="text-[var(--fg-muted)]">
                  Este comprobante está anulado: no se envía a SUNAT ni se cobra.
                </p>
                {/* Anulada aquí y viva en SUNAT hasta que se comunique la baja (07/12). */}
                {c.estado_sunat === "baja_solicitada" && puedeAnular ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-base font-medium">Falta comunicar la baja a SUNAT.</p>
                    <BotonBaja fecha={c.fecha_emision} />
                  </div>
                ) : null}
              </AvisoFicha>
            ) : c.estado_sunat === "aceptado" ? (
              <div className="rounded-xl border border-l-4 border-[var(--ok)] bg-[var(--ok-bg)] p-4 text-base">
                <p className="flex items-center gap-2 font-bold">
                  <BadgeCheck className="size-6 shrink-0 text-[var(--ok)]" aria-hidden="true" />
                  Aceptado por SUNAT
                </p>
                {c.sunat_enviado_en ? (
                  <p className="mt-1 text-sm text-[var(--fg-muted)]">
                    {new Date(c.sunat_enviado_en).toLocaleString("es-PE", { timeZone: "America/Lima" })}
                  </p>
                ) : null}
                {/* Hasta cuándo se puede anular (07/12). */}
                {plazoBaja && !esNota ? (
                  <p className={`mt-2 text-base font-medium ${plazoBaja.tono === "ok" ? "" : plazoBaja.tono === "aviso" ? "text-[var(--warn)]" : "text-[var(--danger)]"}`}>
                    {plazoBaja.texto}
                  </p>
                ) : null}
                {c.sunat_hash_cdr ? (
                  <p className="mt-1 break-all font-mono text-sm text-[var(--fg-muted)]">
                    {c.sunat_hash_cdr}
                  </p>
                ) : null}
                {/* El XML y la constancia (CDR), para el contador y el cliente
                    (02/11). Moisés: «al facturar falta poder descargar XML,
                    CDR». Se guardaban y no había por dónde bajarlos. */}
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button asChild variant="outline">
                    <a href={`/facturacion/${c.id}/sunat?que=xml`} download>
                      <FileCode className="size-4" aria-hidden />
                      Descargar XML
                    </a>
                  </Button>
                  <Button asChild variant="outline">
                    <a href={`/facturacion/${c.id}/sunat?que=cdr`} download>
                      <FileArchive className="size-4" aria-hidden />
                      Descargar CDR
                    </a>
                  </Button>
                </div>
              </div>
            ) : puedeEnviar ? (
              <EnviarASunat
                id={c.id}
                numero={c.numero}
                configurado={config.listo}
                yaAceptado={false}
              />
            ) : (
              <p className="text-sm text-[var(--fg-muted)]">
                {ETIQUETA_SUNAT[c.estado_sunat]}. Tu rol no puede enviarlo.
              </p>
            )}

            {c.sunat_mensaje && c.estado_sunat !== "aceptado" ? (
              <p className="mt-2 text-sm text-[var(--fg-muted)]">
                {/* Los cortes guardados en crudo («fetch failed») se leen en cristiano (21/10). */}
                Último mensaje: {mensajeParaPersona(c.sunat_mensaje)}
              </p>
            ) : null}
          </section>

          <section className="card elev-1 p-5">
            <TituloBloque icono={<FileText />}>Datos del documento</TituloBloque>
            <div className="@container">
            <dl className="grid grid-cols-1 gap-x-5 gap-y-4 @xs:grid-cols-2">
              {/* Fechas como en el papel (20/07/2026), y el vencimiento en su
                  propia línea: a 390 px «vence 2026-07-20» se partía en
                  «2026-07-» y «20» (revisión por módulos del 02/10). */}
              <Dato etiqueta="Emisión" valor={formatearFecha(c.fecha_emision)} />
              {esNota ? (
                <>
                  <Dato etiqueta="Motivo" valor={motivoNota ?? "—"} />
                  {c.referencia_id ? (
                    <Dato
                      etiqueta="Corrige a"
                      valor={
                        <Link href={`/facturacion/${c.referencia_id}`} className="font-medium text-brand-700 underline dark:text-brand-300">
                          {c.referencia_numero ?? "el comprobante"}
                        </Link>
                      }
                    />
                  ) : null}
                </>
              ) : (
                <>
              <Dato
                etiqueta="Pago"
                valor={
                  c.condicion_pago === "credito" ? (
                    <>
                      Crédito a {c.dias_credito} {c.dias_credito === 1 ? "día" : "días"}
                      {c.fecha_vencimiento ? (
                        <span className="block whitespace-nowrap">
                          vence {formatearFecha(c.fecha_vencimiento)}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    "Al contado"
                  )
                }
              />
              {/* Enlazada, como el pedido de abajo (TR-05): era texto, y para
                  ir a ella había que saberse el número y buscarlo. */}
              <Dato
                etiqueta="Cotización"
                valor={
                  enl?.cotizacion ? (
                    <Link href={`/cotizaciones/${enl.cotizacion.id}`} className={ENLACE_DOC}>
                      {enl.cotizacion.numero}
                    </Link>
                  ) : (
                    (c.cotizacion_numero ?? "—")
                  )
                }
              />
              {/* Al pedido que factura (revisión del 15/10). */}
              {c.pedido ? (
                <Dato
                  etiqueta="Pedido"
                  valor={
                    <Link href={`/pedidos/${c.pedido.id}`} className={ENLACE_DOC}>
                      {c.pedido.numero}
                    </Link>
                  }
                />
              ) : null}
              {/* La guía (o las guías) ya no va aquí: tiene su bloque propio
                  debajo de las cifras (27/11, `BloqueGuias`). */}
              <Dato etiqueta="Orden de compra" valor={c.orden_compra_cliente ?? "—"} />
                </>
              )}
              <Dato etiqueta="Vendedor" valor={c.vendedor ?? "—"} />
            </dl>
            </div>

            {/* La retención y las cuotas: estaban solo en el papel. */}
            {!esNota && c.retencion_aplica ? (
              <div className="mt-3 rounded-sm border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-sm">
                <p className="font-medium">
                  Retención del IGV · <Moneda moneda={c.moneda} valor={c.retencion_monto} tamano="sm" />
                </p>
                <p className="mt-0.5 text-[var(--fg-muted)]">
                  Te pagan <Moneda moneda={c.moneda} valor={Math.round((c.total - c.retencion_monto) * 100) / 100} tamano="sm" enfasis="suave" />.
                  Lo retenido se registra en Cobranzas con «Retención».
                </p>
              </div>
            ) : null}
            {/* «Registrar CR» (Willy, 14/10): el comprobante de retención. */}
            {!esNota && (c.retencion_aplica || retenidaAlCobrar) && !anulado ? (
              <div className="mt-3">
                <RegistrarCr comprobanteId={c.id} numero={c.numero} cr={cr} puede={puedeCr} />
              </div>
            ) : null}
            {!esNota && c.cuotas.length > 1 ? (
              <div className="mt-3 text-sm">
                <p className="mb-1 font-medium">Cuotas</p>
                <ul className="flex flex-col gap-0.5">
                  {cuotasNetas(c.cuotas, c.retencion_aplica ? c.retencion_monto : 0).map((q) => (
                    <li key={q.numero} className="flex justify-between gap-2">
                      <span>
                        Cuota {q.numero} · vence {formatearFecha(q.fecha_vencimiento)}
                      </span>
                      <Moneda moneda={c.moneda} valor={q.monto} tamano="sm" />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Las notas que la corrigen, con su enlace. */}
            {notas.length > 0 ? (
              <div className="mt-3 border-t border-[var(--border-soft)] pt-3 text-sm">
                <p className="mb-1 font-medium">{notas.length === 1 ? "Nota que la corrige" : "Notas que la corrigen"}</p>
                <ul className="flex flex-col gap-1">
                  {notas.map((n) => (
                    <li key={n.id} className="flex flex-wrap items-baseline justify-between gap-2">
                      <Link href={`/facturacion/${n.id}`} className="font-mono font-medium text-brand-700 underline dark:text-brand-300">
                        {n.numero}
                      </Link>
                      <span className="text-[var(--fg-muted)]">
                        {formatearFecha(n.fecha_emision)} ·{" "}
                        <Moneda moneda={n.moneda} valor={n.moneda === "PEN" && n.pen_total != null ? n.pen_total : n.total} tamano="sm" />
                        {n.estado === "anulado" ? " · anulada" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {c.detraccion_aplica ? (
              <div className="mt-3 rounded-sm border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-sm">
                <p className="font-medium">
                  Detracción {c.detraccion_porcentaje}% ·{" "}
                  <Moneda moneda={c.moneda} valor={c.detraccion_monto} tamano="sm" />
                </p>
                <p className="mt-0.5 text-[var(--fg-muted)]">
                  El cliente paga{" "}
                  <Moneda moneda={c.moneda} valor={c.total - c.detraccion_monto} tamano="sm" enfasis="suave" /> y
                  deposita el resto en la cuenta de detracciones.
                </p>
              </div>
            ) : null}

            {c.observaciones ? (
              <p className="mt-3 border-t border-[var(--border-soft)] pt-3 text-sm text-[var(--fg-muted)]">
                {c.observaciones}
              </p>
            ) : null}
          </section>

          {/*
            Sus cobros (TR-06): cuándo, cuánto, por qué medio, quién lo
            registró y con qué voucher. Decía «Pagado X» y nada más; el resto
            solo se veía desde Cobranzas. Una nota no se cobra: no lleva esto.
          */}
          {!esNota ? (
            <section className="card elev-1 p-5">
              <TituloBloque icono={<HandCoins />}>Cobros</TituloBloque>
              {!pagos.ok ? (
                <p role="alert" className="text-base text-[var(--danger)]">
                  No se pudieron leer los cobros: {pagos.error}
                </p>
              ) : pagos.datos.length === 0 ? (
                /* El estado vacío dice qué hacer, y lleva el botón (27/11). */
                <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] p-4">
                  <p className="text-base font-semibold">Todavía no se ha cobrado nada.</p>
                  {puedeCobrar && !anulado && c.saldo > 0 ? (
                    <Link
                      href={`/cobranzas?q=${encodeURIComponent(c.numero)}`}
                      className={cn(buttonVariants({ variant: "outline" }), "px-3")}
                    >
                      <HandCoins className="size-4" aria-hidden="true" />
                      Registrar cobro
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              ) : (
                <ul className="flex flex-col divide-y divide-[var(--border-soft)] text-base">
                  {pagos.datos.map((p) => (
                    <li key={p.id} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <Moneda
                          moneda={c.moneda}
                          valor={Math.round(p.monto * factorPagos * 100) / 100}
                          className="text-lg font-bold text-[var(--ok)]"
                        />
                        <span className="tabular">{formatearFecha(p.fecha)}</span>
                        <span>
                          · {ETIQUETA_MEDIO[p.medio] ?? p.medio}
                          {p.referencia ? ` · Op. ${p.referencia}` : ""}
                        </span>
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--fg-muted)]">
                          {p.registrado_por ? `Lo registró ${p.registrado_por}` : "Sin persona apuntada"}
                        </span>
                        <VoucherDelPago pagoId={p.id} tiene={p.tiene_voucher} puedeSubir={puedeSubirVoucher} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}
        </div>
      </div>

      {/* Quién la emitió, la cambió o la anuló (TR-03). */}
      <HistorialDocumento entidad="comprobantes" id={c.id} />
    </div>
    <div className="hidden print:block">
      <DocumentoComprobante c={c} emisor={emisor} cuentas={cuentas} qr={qr} />
    </div>
    </>
  );
}

/** El enlace a otro documento de la cadena: el mismo que el del pedido. */
const ENLACE_DOC = "font-mono font-semibold text-brand-600 underline underline-offset-4";

/** «Anulada el 07/10/2026 por Willy Fernández.», o sin persona si no la hay. */
function fraseAnulacion(en: string | null, por: string | null): string {
  const cuando = en ? ` el ${formatearFecha(en)}` : "";
  const quien = por ? ` por ${por}` : "";
  return `Anulada${cuando}${quien}.`;
}

/**
 * «Ficha del cliente», junto a su nombre (FS-08). Para corregir su dirección
 * fiscal o su teléfono no había camino desde ninguna ficha de documento.
 */
function BotonFichaCliente({ id }: { id: string | null }) {
  if (!id) return null;
  return (
    <Link href={`/clientes/${id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "px-3")}>
      <Building2 className="size-4" aria-hidden="true" />
      Ficha del cliente
    </Link>
  );
}

/**
 * Una cifra de `Moneda` que toma el tamaño, el peso y el color de la caja en
 * la que va (la tarjeta, el héroe). `Moneda` pone los suyos, y sin esto el
 * total del héroe salía a 16 px dentro de una caja de 36 (27/11). Y puede
 * partirse en el espacio del símbolo: con la letra a 24 px, «$ 12,345.67» en
 * 4xl no cabe en un teléfono.
 */
const HEREDA = "text-[length:inherit] font-[inherit] text-inherit whitespace-normal";

/*
  Etiqueta a la izquierda solo si cabe; si no, encima del valor.

  Luis, 29/10: «que se vean bien en móvil y tablet». La etiqueta mide 8 rem
  fijos, y a 1024 px la columna de la derecha deja a la caja unos 190 px:
  al valor le quedaban 60, y salía «05/10 /2026», «Crédit o a 30 días» y el
  vencimiento asomando fuera de la tarjeta (scrollWidth 1058 en una ventana
  de 1024). Se decide por el ancho de la LISTA (`@container` en el `dl`) y
  no por el de la pantalla, porque la columna es estrecha justo en tableta y
  ancha en el celular.

  27/11: ya no va en fila. El rótulo arriba en `etiqueta-dato` y el valor
  debajo en semibold, en una rejilla de dos columnas desde 20 rem de CAJA:
  es el patrón de ficha del rediseño, y con el rótulo encima nunca se parte
  el valor por falta de sitio.
*/
function Dato({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  return <DatoFicha etiqueta={etiqueta} valor={valor} />;
}

/**
 * La guía (o las guías) que ampara la factura, en su propio bloque (27/11).
 *
 * Desde la 089 no se factura sin guía, así que el número de la guía es lo
 * que justifica que esta factura exista. Salía en el papel y no en la ficha:
 * para comprobarlo había que imprimir. Luego pasó a «Datos», en la sexta
 * fila; ahora va con su icono y un botón por guía (TR-05: cada guía es un
 * enlace). Si los enlaces no cargan, sale el número guardado, sin botón.
 */
function BloqueGuias({
  enl,
  guiaNumero,
}: {
  enl: { guias: { id: string; numero: string }[] } | null;
  guiaNumero: string | null;
}) {
  const guias = enl?.guias ?? [];
  const varias = guias.length > 1 || (guias.length === 0 && Boolean(guiaNumero?.includes(",")));
  return (
    <section className="card elev-1 flex flex-col gap-3 border-l-4 border-l-[var(--info)] p-5 @container">
      <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-info-bg text-info ring-1 ring-inset ring-[var(--info)]/20 [&_svg]:size-6"
          >
            <Truck />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-[var(--titulo)]">
              {varias ? "Guías de remisión que ampara" : "Guía de remisión que ampara"}
            </h2>
            <p className="text-base text-[var(--fg-muted)]">
              {guias.length > 0 || guiaNumero
                ? "La mercadería salió con ella. Su número va impreso en la factura."
                : "Esta factura no tiene guía apuntada."}
            </p>
          </div>
        </div>
        {guias.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {guias.map((g) => (
              <li key={g.id}>
                <Link href={`/guias/${g.id}`} className={cn(buttonVariants({ variant: "outline" }), "px-3 font-mono")}>
                  {g.numero}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : guiaNumero ? (
          <p className="break-words font-mono text-lg font-bold">{guiaNumero}</p>
        ) : null}
      </div>
    </section>
  );
}

/**
 * El código de la línea: enlace a la ficha si viene del catálogo.
 *
 * Partido por cualquier carácter si no cabe: hay códigos como
 * «35X58X10-HMSA10RG» que, sin espacios, empujaban la tarjeta de lado.
 */
function CodigoLinea({ id, codigo }: { id: string | null; codigo: string }) {
  return id ? (
    <Link
      href={`/productos/${id}`}
      className="min-w-0 break-all font-mono text-sm font-semibold text-brand-600 hover:underline"
    >
      {codigo}
    </Link>
  ) : (
    <span className="min-w-0 break-all font-mono text-sm font-semibold">{codigo}</span>
  );
}

function IconoImprimir() {
  return <Printer aria-hidden="true" className="size-[18px] shrink-0" />;
}
