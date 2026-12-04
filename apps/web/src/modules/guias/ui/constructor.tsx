"use client";

import { useActionState, useEffect, useMemo, useReducer, useRef, useState, useTransition } from "react";
import { pasoCantidad } from "@/lib/cantidad";
import { useRouter } from "next/navigation";
import { Combobox, Button, Input, SelectNativo, Textarea } from "@rodatech/ui";

import { cargarCotizacion } from "../acciones/cargar";
import { generarGuia, type ResultadoGuia } from "../acciones/generar";
import { actualizarGuia } from "../acciones/actualizar";
import { OrdenCompra } from "./orden-compra";
import {
  aPayload,
  aPayloadEdicion,
  avisos as calcularAvisos,
  bloqueosBorrador,
  bloqueosEmision,
  estadoInicial,
  type EstadoGuiaEnCurso,
  faltaPeso,
  formatoPeso,
  pesoCalculado,
  pesoEfectivo,
  reducir,
} from "../dominio/constructor";
import { ETIQUETA_MODALIDAD, type ModalidadTraslado, type MotivoTraslado } from "../dominio/tipos";
import type { ConductorMaestro, VehiculoMaestro } from "@/modules/transporte";

import { Pencil, Plus } from "lucide-react";
import { SelectorUbigeoCascada } from "@/modules/clientes/ui/selector-ubigeo";
import { ElegirDireccion } from "./elegir-direccion";
import { departamentosUbigeo, distritosUbigeo, provinciasUbigeo } from "@/modules/clientes/acciones/ubigeo";
import { nombreDelUbigeo } from "@/modules/configuracion/acciones/ubigeo";

import { DialogoAgencia } from "./dialogo-agencia";
import { TransportePropio } from "./transporte-propio";
import { sinEnvioConEnter } from "@/lib/formularios";
import { useBorrador } from "@/componentes/borrador";
import { PanelModulo } from "@/componentes/panel-modulo";
import { textoMedida, type Medida } from "@/lib/medida";

/**
 * Preparación de una guía de remisión.
 *
 * La guía se guarda en BORRADOR. Emitirla —que es lo que saca el stock del
 * almacén— es un botón aparte, en la ficha. Willy lo pidió así (§2.2): la guía
 * se prepara cuando se cierra la venta y se completa cuando el camión ya tiene
 * placa y conductor.
 *
 * Por eso esta pantalla enseña DOS listas de pendientes: lo que falta para
 * guardar, y lo que además faltará para emitir. Enseñar solo la segunda haría
 * que pareciera que no se puede guardar todavía, que es justo lo contrario.
 */
/** Una agencia del maestro, para el atajo del transporte público. */
export interface AgenciaOpcion {
  id: string;
  razon_social: string;
  nombre_corto: string | null;
  numero_documento: string | null;
  /** Para «Editar» (FS-07): sin ellos, corregir el RUC borraría el teléfono. */
  telefono?: string | null;
  direccion?: string | null;
}

export function ConstructorGuia({
  cotizaciones,
  motivos,
  agencias = [],
  vehiculos = [],
  conductores = [],
  hoy,
  cotizacionInicial,
  edicion,
}: {
  cotizaciones: { id: string; numero: string; fecha: string; cliente: string }[];
  motivos: MotivoTraslado[];
  /**
   * El transporte propio (060). Como las agencias, pueden llegar vacíos: son
   * atajos para no teclear, y sin ellos la placa y el conductor se escriben
   * como se escribían antes.
   */
  vehiculos?: VehiculoMaestro[];
  conductores?: ConductorMaestro[];
  /**
   * Las agencias habituales (26/08, 22:31). Puede llegar vacía: si el maestro
   * falla o está sin poblar, el RUC y la razón social se siguen tecleando como
   * antes. Es un atajo, no un requisito.
   */
  agencias?: AgenciaOpcion[];
  /** La fecha la fija el servidor: el dominio no lee reloj. */
  hoy: string;
  cotizacionInicial?: string | null;
  /**
   * Editar una guía en borrador con ESTE mismo formulario (14/10). Luis: *«en
   * vez de corregir, ¿no sería editar, y mandar el mismo formato como se creó
   * la guía? Más fácil»*. Llega con el estado ya armado
   * (`estadoParaEditar`) y guarda con `actualizarGuia`.
   */
  edicion?: {
    guiaId: string;
    numero: string;
    cotizacion: { numero: string; cliente: string };
    estado: EstadoGuiaEnCurso;
  };
}) {
  const router = useRouter();
  const [estado, despachar] = useReducer(reducir, edicion?.estado ?? estadoInicial(hoy));

  const [cotizacionId, setCotizacionId] = useState(cotizacionInicial ?? "");

  /*
    La cotización de la que se vino, si se vino de una.

    Se busca en la lista para poder ENSEÑARLA con su número y su cliente. Si no
    estuviera —porque ya se despachó entera—, aquí no se llega: la pantalla lo
    resuelve antes y lo explica (`pagina-nueva.tsx`).
  */
  const laDeLaQueVengo = edicion
    ? edicion.cotizacion
    : cotizacionInicial
      ? (cotizaciones.find((c) => c.id === cotizacionInicial) ?? null)
      : null;
  // Qué agencia se eligió. Solo controla el desplegable: lo que viaja a la
  // guía son el RUC y la razón social ya copiados, no el id.
  const [agenciaId, setAgenciaId] = useState("");

  /*
    Las que se han dado de alta desde aquí, aparte de las que trajo el servidor.

    Se guardan sumadas y no en una copia de `agencias` porque una copia se
    queda congelada: `useState(agencias)` no vuelve a leer la prop, así que un
    `router.refresh()` posterior no se vería. Sumando, la lista del servidor
    manda y esto solo rellena el hueco hasta que llegue.
  */
  const [agenciasNuevas, setAgenciasNuevas] = useState<AgenciaOpcion[]>([]);
  /*
    Las corregidas aquí con «Editar» (FS-07, 27/10), por id. Mismo patrón que
    las nuevas: parches encima de la lista del servidor.
  */
  const [agenciasEditadas, setAgenciasEditadas] = useState<Record<string, AgenciaOpcion>>({});
  /** El diálogo de la agencia: cerrado, dando de alta una, o corrigiendo esa. */
  const [dialogoAgencia, setDialogoAgencia] = useState<null | "nueva" | AgenciaOpcion>(null);

  const listaAgencias = useMemo(() => {
    const vistas = new Set(agencias.map((a) => a.id));
    return [...agencias, ...agenciasNuevas.filter((a) => !vistas.has(a.id))].map(
      (a) => agenciasEditadas[a.id] ?? a,
    );
  }, [agencias, agenciasNuevas, agenciasEditadas]);
  const agenciaElegida = listaAgencias.find((a) => a.id === agenciaId) ?? null;

  /** Lo mismo que elegirla en el desplegable: la guía copia el RUC y la razón social, no el id. */
  const copiarAgencia = (a: AgenciaOpcion) => {
    despachar({ tipo: "campo", campo: "transportistaDocumento", valor: a.numero_documento ?? "" });
    despachar({ tipo: "campo", campo: "transportistaRazonSocial", valor: a.razon_social });
  };

  /*
    Dónde está parada la cascada del distrito de entrega (FS-06, 27/10).

    La guía solo guarda el CÓDIGO (`ubigeoLlegada`), y lo rellena la
    cotización al cargarse con el del cliente. La cascada necesita además el
    departamento y la provincia para enseñarlo, así que cuando el código llega
    de fuera se pregunta qué distrito es — con `nombreDelUbigeo`, la misma
    consulta que ya usa «Datos de la empresa». Cuando lo elige la persona, la
    cascada ya los trae y no se pregunta nada.
  */
  const [lugar, setLugar] = useState({ codigo: "", departamento: "", provincia: "", distrito: "" });
  useEffect(() => {
    const codigo = estado.ubigeoLlegada;
    if (codigo === lugar.codigo) return;
    if (!/^[0-9]{6}$/.test(codigo)) {
      setLugar({ codigo, departamento: "", provincia: "", distrito: "" });
      return;
    }
    let vigente = true;
    void nombreDelUbigeo(codigo).then((r) => {
      if (!vigente) return;
      // «Distrito · Provincia, Departamento»: ninguno de los nombres del
      // padrón del INEI lleva « · » ni coma.
      const [distrito = "", resto = ""] = r.ok ? r.nombre.split(" · ") : [];
      const [provincia = "", departamento = ""] = resto.split(", ");
      setLugar({ codigo, departamento, provincia, distrito });
    });
    return () => {
      vigente = false;
    };
  }, [estado.ubigeoLlegada, lugar.codigo]);
  const [cargando, cargar] = useTransition();
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [resultado, guardar, guardando] = useActionState<ResultadoGuia | null, FormData>(
    async (previo, formData) => {
      let r: ResultadoGuia;
      if (edicion) {
        // Editar: la misma pantalla, otra acción. Lo que viaja lo arma el
        // dominio (`aPayloadEdicion`), con los productos incluidos.
        const crudo = formData.get("edicion");
        const a = await actualizarGuia(typeof crudo === "string" ? JSON.parse(crudo) : null);
        r = a.ok
          ? { ok: true, id: edicion.guiaId, numero: edicion.numero, pesoBrutoKg: 0 }
          : { ok: false, error: a.error };
      } else {
        r = await generarGuia(previo, formData);
      }
      if (r.ok) {
        // Ya está en la base: el borrador sobra.
        olvidarBorrador();
        router.push(`/guias/${r.id}`);
        if (edicion) router.refresh();
      }
      return r;
    },
    null,
  );

  /*
    Lo que se está preparando, guardado solo en el navegador (13/10). Luis:
    *«cuando esté creando un usuario o rellenando algo, que me salga seguir o
    comenzar desde cero»*.

    La clave lleva la cotización de la que se vino: un borrador de la guía de
    la COT A no tiene nada que hacer al abrir la de la COT B.

    `valeLaPena` no mira las líneas a secas: al venir de una cotización se
    cargan solas, y eso no es algo que se pierda. Mira lo que se TECLEA.
  */
  const saltarCarga = useRef(false);
  const cargaVigente = useRef(0);
  const { aviso: avisoBorrador, olvidar: olvidarBorrador } = useBorrador({
    // Al editar, su propia clave: el borrador de la guía T001-… no tiene nada
    // que hacer al preparar una nueva, ni al revés.
    formulario: edicion ? "guia-edicion" : "guia",
    id: edicion ? edicion.guiaId : (cotizacionInicial ?? null),
    datos: { estado, cotizacionId, agenciaId },
    valeLaPena: (d) => guiaTocada(d.estado),
    recuperar: (d) => {
      // Que la carga de la cotización no pise lo recuperado: ni la que dispare
      // el cambio de `cotizacionId`, ni una que ya estuviera en vuelo.
      cargaVigente.current += 1;
      if (d.cotizacionId !== cotizacionId) saltarCarga.current = true;
      setCotizacionId(d.cotizacionId);
      setAgenciaId(d.agenciaId);
      despachar({ tipo: "cargar", estado: d.estado });
    },
  });

  useEffect(() => {
    if (!cotizacionId) return;
    if (saltarCarga.current) {
      saltarCarga.current = false;
      return;
    }
    setErrorCarga(null);
    const esta = cargaVigente.current;
    cargar(async () => {
      const r = await cargarCotizacion(cotizacionId);
      if (esta !== cargaVigente.current) return;
      if (!r.ok) {
        setErrorCarga(r.error);
        return;
      }
      if (!r.datos) {
        setErrorCarga("La cotización ya no está disponible.");
        return;
      }
      despachar({ tipo: "cargarCotizacion", cotizacion: r.datos });
    });
  }, [cotizacionId]);

  const bloqueos = useMemo(() => bloqueosBorrador(estado), [estado]);
  const paraEmitir = useMemo(() => bloqueosEmision(estado), [estado]);
  const avisos = useMemo(() => calcularAvisos(estado), [estado]);
  const sinPeso = faltaPeso(estado);
  const calculado = pesoCalculado(estado);
  const efectivo = pesoEfectivo(estado);

  // Lo que faltará al emitir, quitando lo que ya bloquea guardar: no tiene
  // sentido repetir «falta el peso» en las dos listas.
  const soloEmision = paraEmitir.filter(
    (b) => !bloqueos.some((x) => x.campo === b.campo && x.mensaje === b.mensaje),
  );

  const esPublico = estado.modalidad === "01";

  return (
    <form action={guardar} onKeyDown={sinEnvioConEnter} className="flex flex-col gap-5">
      <input type="hidden" name="guia" value={JSON.stringify(aPayload(estado))} />
      {edicion ? (
        <input type="hidden" name="edicion" value={JSON.stringify(aPayloadEdicion(edicion.guiaId, estado))} />
      ) : null}
      {/* La cabecera de marca, como la factura que se emite (27/11). */}
      <PanelModulo ruta="/guias">
      <header className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {edicion ? `Editar guía ${edicion.numero}` : "Preparar guía de remisión"}
          </h1>
          <span className="anim-crecer mt-3 block h-2 w-32 -skew-x-[30deg] rounded-sm bg-accent-400" aria-hidden="true" />
          <p className="mt-3 max-w-2xl text-lg text-white">
            {edicion
              ? "Sigue siendo un borrador: la mercadería no ha salido del almacén."
              : "Se guarda como borrador. El stock sale al emitirla, no ahora."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              // Cancelar es decidir no seguir: no se ofrece otra vez.
              olvidarBorrador();
              router.push(edicion ? `/guias/${edicion.guiaId}` : "/guias");
            }}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={bloqueos.length > 0 || guardando}>
            {guardando ? "Guardando…" : edicion ? "Guardar cambios" : "Guardar borrador"}
          </Button>
        </div>
      </header>
      </PanelModulo>

      {avisoBorrador}

      {resultado && !resultado.ok ? (
        <p className="anim-entrada rounded-md border border-[var(--danger)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger)]">
          {resultado.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {/* --------------------------------------------- Qué se despacha */}
          {/* `@container`: las líneas van en tarjetas cuando la tabla no cabe
              (revisión por módulos del 02/10). */}
          <section className="card @container p-4">
            {/*
              Si se vino DESDE una cotización, no se pregunta cuál.

              Luis, 17/09: *«si le estoy dando de mi cotización "generar guía",
              debería ser directo, no preguntarme si ver la misma cotización u
              otra»*. Y tiene razón: pulsar «Generar guía» en la COT1-000008 ya
              dice cuál. Dejar el desplegable delante convierte una respuesta
              en una pregunta, y encima con la respuesta ya puesta.

              El desplegable sigue existiendo para quien entra por el menú, que
              ahí sí hay que elegir. Y para volverse atrás está «Cancelar», que
              está arriba desde siempre.
            */}
            {laDeLaQueVengo ? (
              <div>
                <span className="text-sm text-[var(--fg-muted)]">Se despacha de</span>
                <p className="text-base font-semibold">
                  {laDeLaQueVengo.numero}
                  <span className="ml-2 font-normal text-[var(--fg-muted)]">
                    {laDeLaQueVengo.cliente}
                  </span>
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <label htmlFor="guia-cotizacion" className="text-sm font-medium">
                  Cotización aprobada <span className="text-[var(--danger)]">*</span>
                </label>
                {/* Con buscador (07/10): por número o por cliente. */}
                <Combobox
                  id="guia-cotizacion"
                  opciones={cotizaciones.map((c) => ({ valor: c.id, etiqueta: `${c.numero} · ${c.cliente}` }))}
                  valor={cotizacionId || null}
                  onCambio={(v) => setCotizacionId(v ?? "")}
                  placeholder="Elige una cotización…"
                  placeholderBusqueda="Número o cliente…"
                  textoVacio="Ninguna cotización coincide."
                />
                {cotizaciones.length === 0 ? (
                  <span className="text-sm text-[var(--fg-muted)]">
                    No hay cotizaciones aprobadas con mercadería pendiente de salir.
                  </span>
                ) : null}
              </div>
            )}

            {cargando ? (
              <p className="anim-latido mt-3 text-sm text-[var(--fg-muted)]">
                Trayendo lo que falta por despachar…
              </p>
            ) : null}

            {errorCarga ? (
              <p className="mt-3 rounded-sm border border-[var(--danger)] bg-[var(--danger-bg)] p-2.5 text-sm text-[var(--danger)]">
                {errorCarga}
              </p>
            ) : null}

            {estado.lineas.length > 0 ? (
              <>
              {/*
                En el teléfono, una tarjeta por línea.

                Revisión por módulos del 02/10: a 390 px la tabla de seis
                columnas se desplazaba de lado y «Sale ahora» —el único campo
                que se teclea— quedaba fuera de la vista; la descripción,
                además, salía cortada con puntos suspensivos.
              */}
              <ul className="anim-entrada mt-4 flex flex-col gap-2.5 border-t border-[var(--border-soft)] pt-4 @2xl:hidden">
                {estado.lineas.map((l) => {
                  const falta = l.cantidad > 0 && l.stock < l.cantidad;
                  return (
                    <li key={l.key} className="rounded-md border border-[var(--border)] p-3">
                      <p className="whitespace-nowrap font-mono text-sm font-semibold">{l.codigo}</p>
                      <p className="text-sm">{l.descripcion}</p>
                      <DesglosePiezas cantidad={l.cantidad} medida={l.medida} unidad={l.unidad} />
                      <dl className="mt-2 grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <dt className="text-[var(--fg-muted)]">Pedido</dt>
                          <dd className="tabular">{l.pedido}</dd>
                        </div>
                        <div>
                          <dt className="text-[var(--fg-muted)]">{edicion ? "En otras guías" : "Ya salió"}</dt>
                          <dd className="tabular">{l.despachado || "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-[var(--fg-muted)]">Hay</dt>
                          <dd
                            className={`tabular ${falta ? "font-semibold text-[var(--warn)]" : ""}`}
                          >
                            {l.stock}
                          </dd>
                        </div>
                      </dl>
                      <label className="mt-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">Sale ahora</span>
                        <Input
                          type="number"
                          min={0}
                          max={l.pedido - l.despachado}
                          step={pasoCantidad(l.unidad)}
                          value={l.cantidad}
                          onChange={(e) =>
                            despachar({
                              tipo: "cantidad",
                              key: l.key,
                              valor: Number(e.target.value),
                            })
                          }
                          className="w-28 text-right tabular"
                        />
                      </label>
                      {/* El aviso con palabras: en la tabla va en el `title`,
                          y en un teléfono no hay ratón que lo enseñe. */}
                      {falta ? (
                        <p className="mt-1 text-sm font-medium text-[var(--warn)]">
                          Salen {l.cantidad} y hay {l.stock}. Se puede emitir igual: el
                          saldo quedará en negativo.
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <div className="scroll-x anim-entrada mt-4 hidden border-t border-[var(--border-soft)] pt-4 @2xl:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="cabecera-tabla">
                      <th className="py-2 pr-3 font-medium">Código</th>
                      <th className="py-2 pr-3 font-medium">Descripción</th>
                      <th className="py-2 pr-3 text-right font-medium">Pedido</th>
                      <th className="py-2 pr-3 text-right font-medium">{edicion ? "En otras guías" : "Ya salió"}</th>
                      {/* «Hay» y no «Stock»: es la palabra que se usa
                          hablando —«¿hay?»— y cabe en menos sitio. */}
                      <th className="py-2 pr-3 text-right font-medium">Hay</th>
                      <th className="py-2 pr-3 text-right font-medium">Sale ahora</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estado.lineas.map((l, i) => (
                      <tr
                        key={l.key}
                        className="anim-entrada border-b border-[var(--border-soft)] last:border-0"
                        style={{ animationDelay: `${Math.min(i, 6) * 24}ms` }}
                      >
                        <td className="py-2 pr-3 font-mono text-sm">{l.codigo}</td>
                        <td className="max-w-xs py-2 pr-3">
                          <span className="block truncate" title={l.descripcion}>
                            {l.descripcion}
                          </span>
                          <DesglosePiezas cantidad={l.cantidad} medida={l.medida} unidad={l.unidad} />
                        </td>
                        <td className="py-2 pr-3 text-right tabular">{l.pedido}</td>
                        <td className="py-2 pr-3 text-right tabular text-[var(--fg-muted)]">
                          {l.despachado || "—"}
                        </td>

                        {/*
                          Lo que hay en el almacén.

                          No impide despachar —Willy emite la guía y sale a
                          recoger la compra (42:27)—, pero hasta hoy no se
                          decía en ninguna parte y con 787 de 793 productos a
                          cero casi cualquier guía dejaba saldo negativo sin
                          que se enterase quien la preparaba.

                          Se marca la LÍNEA y no el número suelto: lo que
                          importa no es que haya poco, es que salga más de lo
                          que hay. Un producto con 2 unidades del que salen 2
                          no tiene ningún problema.
                        */}
                        <td className="py-2 pr-3 text-right">
                          <span
                            className={`tabular ${
                              l.cantidad > 0 && l.stock < l.cantidad
                                ? "font-semibold text-[var(--warn)]"
                                : "text-[var(--fg-muted)]"
                            }`}
                            title={
                              l.cantidad > 0 && l.stock < l.cantidad
                                ? `Salen ${l.cantidad} y hay ${l.stock}. Se puede emitir igual: el saldo quedará en negativo.`
                                : undefined
                            }
                          >
                            {l.stock}
                          </span>
                        </td>

                        <td className="py-2 pr-3 text-right">
                          <Input
                            type="number"
                            min={0}
                            max={l.pedido - l.despachado}
                            step={pasoCantidad(l.unidad)}
                            value={l.cantidad}
                            onChange={(e) =>
                              despachar({
                                tipo: "cantidad",
                                key: l.key,
                                valor: Number(e.target.value),
                              })
                            }
                            className="w-24 text-right tabular"
                            aria-label={`Cantidad a despachar de ${l.codigo}`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            ) : null}
          </section>

          {/* --------------------------------------------------- Traslado */}
          {estado.lineas.length > 0 ? (
            <section className="anim-entrada card p-4">
              <h2 className="mb-3 text-sm font-semibold">Traslado</h2>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Motivo</span>
                  <SelectNativo
                    value={estado.motivoCodigo}
                    onChange={(e) =>
                      despachar({ tipo: "campo", campo: "motivoCodigo", valor: e.target.value })
                    }
                  >
                    {motivos.map((m) => (
                      <option key={m.codigo} value={m.codigo}>
                        {m.descripcion}
                      </option>
                    ))}
                  </SelectNativo>
                </label>

                {/* La orden de compra del cliente (14/10). Willy, 42:27:
                    *«una vez que me confirman, me envían una orden de
                    compra, yo emito mi guía»* — es el papel con el que sale. */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label htmlFor="guia-oc" className="text-sm font-medium">
                    Orden de compra del cliente{" "}
                    <span className="font-normal text-[var(--fg-muted)]">(opcional)</span>
                  </label>
                  <OrdenCompra
                    id="guia-oc"
                    valor={estado.ordenCompra}
                    onCambio={(v) => despachar({ tipo: "campo", campo: "ordenCompra", valor: v })}
                    clienteId={estado.clienteId}
                  />
                  {/* Willy, 30/11: opcional en la guía, obligatoria en la factura. */}
                  <p className="text-sm text-[var(--fg-muted)]">
                    {estado.ordenCompra.trim()
                      ? "Pasará sola a la factura."
                      : "La guía se puede emitir sin ella. En la factura sí es obligatoria."}
                  </p>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Fecha de traslado</span>
                  <Input
                    type="date"
                    value={estado.fechaTraslado}
                    onChange={(e) =>
                      despachar({ tipo: "campo", campo: "fechaTraslado", valor: e.target.value })
                    }
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Bultos</span>
                  <Input
                    type="number"
                    min={1}
                    value={estado.numeroBultos}
                    onChange={(e) => despachar({ tipo: "bultos", valor: Number(e.target.value) })}
                    className="tabular"
                  />
                </label>
              </div>

              <div className="mt-3 flex flex-col gap-3">
                {/* La fiscal o un local ya usado, con su distrito (195). */}
                <ElegirDireccion
                  clienteId={estado.clienteId}
                  direccionActual={estado.direccionLlegada}
                  onElegir={(direccion, ubigeo) => {
                    despachar({ tipo: "campo", campo: "direccionLlegada", valor: direccion });
                    despachar({ tipo: "campo", campo: "ubigeoLlegada", valor: ubigeo });
                  }}
                />
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">
                    Dirección de entrega <span className="text-[var(--danger)]">*</span>
                  </span>
                  <Input
                    value={estado.direccionLlegada}
                    onChange={(e) =>
                      despachar({
                        tipo: "campo",
                        campo: "direccionLlegada",
                        valor: e.target.value,
                      })
                    }
                    placeholder="Dónde se descarga la mercadería"
                  />
                  <span className="text-sm text-[var(--fg-subtle)]">
                    Se puede corregir a mano. Si cambias de local, cambia también el
                    distrito de abajo.
                  </span>
                </label>

                {/*
                  El distrito se ELIGE, no se teclea su código (FS-06, 27/10).
                  Antes era «Código del distrito de llegada (6 cifras,
                  SUNAT)» con 150101 de ejemplo: jerga, y obligaba a saberse
                  el ubigeo justo cuando se entrega en obra, que es cuando no
                  es el del cliente. El código sigue debajo, para quien lo
                  quiera ver; es lo único que viaja a la guía.
                */}
                <fieldset className="flex flex-col gap-1">
                  <legend className="mb-1 text-sm font-medium">Distrito de entrega</legend>
                  <SelectorUbigeoCascada
                    id="guia-ubigeo-llegada"
                    codigo={lugar.codigo}
                    departamento={lugar.departamento}
                    provincia={lugar.provincia}
                    ayudaDistrito={null}
                    onElegir={(v) => {
                      setLugar(v);
                      despachar({ tipo: "campo", campo: "ubigeoLlegada", valor: v.codigo });
                    }}
                    cargarDepartamentos={departamentosUbigeo}
                    cargarProvincias={provinciasUbigeo}
                    cargarDistritos={distritosUbigeo}
                  />
                  <span className="text-sm text-[var(--fg-muted)]">
                    {estado.ubigeoLlegada ? (
                      <>
                        Código SUNAT del distrito:{" "}
                        <span className="tabular font-medium text-[var(--fg)]">{estado.ubigeoLlegada}</span>
                      </>
                    ) : (
                      "Sale el del cliente al elegir la cotización. Cámbialo si se entrega en otro distrito."
                    )}
                  </span>
                </fieldset>
              </div>

              {/* --------------------------------------------------- Peso */}
              <div className="mt-3 border-t border-[var(--border-soft)] pt-3">
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">
                    Peso bruto (kg) <span className="text-[var(--danger)]">*</span>
                  </span>
                  <Input
                    type="number"
                    min={0}
                    step="0.001"
                    value={estado.pesoDeclarado ?? (calculado > 0 ? calculado : "")}
                    onChange={(e) =>
                      despachar({
                        tipo: "peso",
                        valor: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="w-40 tabular"
                  />
                </label>

                {/* El peso es «lo más importante» según Willy (02:46) y hoy
                    ningún producto lo tiene en el maestro. En vez de dejar que
                    falle el guardado con un error de restricción, se explica y
                    se pide. */}
                {sinPeso ? (
                  <p className="anim-entrada mt-2 rounded-sm border border-[var(--warn)] bg-[var(--warn-bg)] p-2.5 text-sm">
                    Ninguno de estos productos tiene el peso registrado en el catálogo,
                    así que hay que declararlo aquí. Si lo registras en la ficha de cada
                    producto, la próxima vez sale solo.
                  </p>
                ) : calculado > 0 ? (
                  <p className="mt-1 text-sm text-[var(--fg-subtle)]">
                    Calculado del catálogo: {formatoPeso(calculado)} kg. Puedes cambiarlo si
                    la balanza dice otra cosa.
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* -------------------------------------------------- Transporte */}
          {estado.lineas.length > 0 ? (
            <section className="anim-entrada card p-4">
              <div className="mb-3">
                <h2 className="text-sm font-semibold">Transporte</h2>
                <p className="mt-0.5 text-sm text-[var(--fg-muted)]">
                  Se puede dejar a medias: hace falta para <strong>emitir</strong>, no
                  para guardar el borrador.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Modalidad</span>
                  <SelectNativo
                    value={estado.modalidad}
                    onChange={(e) =>
                      despachar({
                        tipo: "modalidad",
                        valor: e.target.value as ModalidadTraslado,
                      })
                    }
                  >
                    {(["02", "01"] as ModalidadTraslado[]).map((m) => (
                      <option key={m} value={m}>
                        {ETIQUETA_MODALIDAD[m]}
                      </option>
                    ))}
                  </SelectNativo>
                </label>

                {esPublico ? (
                  <>
                    {/* El atajo de las agencias habituales (26/08, 22:31).
                        Rellena el RUC y la razón social, que siguen siendo
                        editables: la guía guarda LO QUE DIGA ella el día que
                        se emite, no una referencia que pueda cambiar después.

                        El bloque va SIEMPRE, aunque la lista llegue vacía.
                        Antes desaparecía sin agencias cargadas, y con él se
                        iba el botón de dar de alta la primera — justo cuando
                        más falta hace. */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <label htmlFor="guia-agencia" className="text-sm font-medium">
                          Agencia
                        </label>
                        {/*
                          Botón de verdad y no un enlace. Luis, sobre otra
                          pantalla: *«una persona que no sabe que tiene que
                          darle click ahí»*. El texto en azul lo ve quien ya
                          sabe que está.

                          `size="sm"` para que quepa junto a la etiqueta, pero
                          con el texto a 14px: nada por debajo de eso, que es
                          lo que subimos para que Willy leyera la pantalla.
                        */}
                        {/* «Editar» al lado, como el vehículo y la persona
                            del transporte propio (FS-07, 27/10): corregir el
                            RUC o el teléfono de la agencia obligaba a ir a
                            /transporte y perder la guía. */}
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-sm"
                            disabled={!agenciaElegida}
                            title={agenciaElegida ? undefined : "Elige antes una agencia de la lista"}
                            onClick={() => agenciaElegida && setDialogoAgencia(agenciaElegida)}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                            Editar
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-sm"
                            onClick={() => setDialogoAgencia("nueva")}
                          >
                            <Plus className="size-4" aria-hidden="true" />
                            Nueva agencia
                          </Button>
                        </div>
                      </div>
                      <SelectNativo
                        id="guia-agencia"
                        value={agenciaId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setAgenciaId(id);
                          const a = listaAgencias.find((x) => x.id === id);
                          if (a) copiarAgencia(a);
                        }}
                      >
                        <option value="">
                          {listaAgencias.length > 0
                            ? "Otra / a mano…"
                            : "Todavía no hay ninguna guardada"}
                        </option>
                        {listaAgencias.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.nombre_corto ?? a.razon_social}
                          </option>
                        ))}
                      </SelectNativo>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-sm font-medium">RUC del transportista</span>
                      <Input
                        value={estado.transportistaDocumento}
                        onChange={(e) =>
                          despachar({
                            tipo: "campo",
                            campo: "transportistaDocumento",
                            valor: e.target.value.replace(/\D/g, "").slice(0, 11),
                          })
                        }
                        className="tabular"
                        inputMode="numeric"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-sm font-medium">Razón social</span>
                      <Input
                        value={estado.transportistaRazonSocial}
                        onChange={(e) =>
                          despachar({
                            tipo: "campo",
                            campo: "transportistaRazonSocial",
                            valor: e.target.value,
                          })
                        }
                      />
                    </label>
                  </>
                ) : (
                  <>
                    {/*
                      ¿Va a pie? (062)

                      Willy: *«no, nosotros por lo general voy en mi carro
                      nomás… ¿y no hay la opción peatonal?»* — *«la que vaya a
                      pie, pues»*.

                      Va aquí, dentro de privado, y no como una tercera opción
                      del desplegable de modalidad: el catálogo 18 de SUNAT
                      tiene dos y solo dos, y un `03` inventado haría que
                      rechazaran la guía. A pie ES privado; lo que cambia es
                      que no hay vehículo.
                    */}
                    <label className="flex items-center gap-2 self-end pb-2">
                      <input
                        type="checkbox"
                        checked={estado.aPie}
                        onChange={(e) =>
                          despachar({ tipo: "aPie", valor: e.target.checked })
                        }
                        className="size-4"
                      />
                      <span className="text-sm font-medium">
                        Peatonal (va a pie, sin vehículo)
                      </span>
                    </label>

                  </>
                )}
              </div>

              {/*
                El vehículo y quién la lleva, ELEGIDOS del maestro (14/10), con
                «Nuevo» y «Editar» al lado. Solo en transporte privado: en el
                público lo declara la agencia en su propia guía (Luis, 07/09).
              */}
              {esPublico ? null : (
                <div className="mt-3">
                  <TransportePropio
                    aPie={estado.aPie}
                    vehiculos={vehiculos}
                    conductores={conductores}
                    valor={{
                      placa: estado.transportistaPlaca,
                      conductorNombre: estado.conductorNombre,
                      conductorDocumento: estado.conductorDocumento,
                      conductorLicencia: estado.conductorLicencia,
                      conductorTelefono: estado.conductorTelefono,
                    }}
                    onCambio={(p) => {
                      if (p.placa !== undefined) despachar({ tipo: "campo", campo: "transportistaPlaca", valor: p.placa });
                      if (p.conductorNombre !== undefined) despachar({ tipo: "campo", campo: "conductorNombre", valor: p.conductorNombre });
                      if (p.conductorDocumento !== undefined) despachar({ tipo: "campo", campo: "conductorDocumento", valor: p.conductorDocumento });
                      if (p.conductorLicencia !== undefined) despachar({ tipo: "campo", campo: "conductorLicencia", valor: p.conductorLicencia });
                      if (p.conductorTelefono !== undefined) despachar({ tipo: "campo", campo: "conductorTelefono", valor: p.conductorTelefono });
                    }}
                  />
                </div>
              )}

              <label className="mt-3 flex flex-col gap-1">
                <span className="text-sm font-medium">Observaciones</span>
                <Textarea
                  value={estado.observaciones}
                  onChange={(e) =>
                    despachar({
                      tipo: "campo",
                      campo: "observaciones",
                      valor: e.target.value,
                    })
                  }
                  rows={2}
                  placeholder="Lo que salga impreso al pie de la guía."
                />
              </label>
            </section>
          ) : null}
        </div>

        {/* -------------------------------------------------- Resumen */}
        <aside className="w-full shrink-0 lg:w-80">
          <div className="card sticky top-4 flex flex-col gap-3 p-4">
            <h2 className="text-sm font-semibold">Resumen</h2>

            <dl className="flex flex-col gap-1.5 text-sm">
              <Fila
                etiqueta="Líneas"
                valor={String(estado.lineas.filter((l) => l.cantidad > 0).length)}
              />
              <Fila etiqueta="Bultos" valor={String(estado.numeroBultos)} />
              <Fila
                etiqueta="Peso bruto"
                valor={efectivo > 0 ? `${formatoPeso(efectivo)} kg` : "—"}
                fuerte
              />
            </dl>

            {bloqueos.length > 0 ? (
              <div className="rounded-sm border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                <p className="mb-1 text-sm font-medium">Falta para guardar:</p>
                <ul className="flex flex-col gap-0.5 text-sm text-[var(--fg-muted)]">
                  {bloqueos.map((b) => (
                    <li key={b.campo}>· {b.mensaje}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Lo que faltará DESPUÉS. Enseñarlo aparte evita que parezca que
                no se puede guardar todavía, que es justo lo contrario. */}
            {soloEmision.length > 0 ? (
              <div className="rounded-sm border border-[var(--border-soft)] bg-[var(--surface-2)] p-2.5">
                <p className="mb-1 text-sm font-medium">
                  Y para emitirla después hará falta:
                </p>
                <ul className="flex flex-col gap-0.5 text-sm text-[var(--fg-muted)]">
                  {soloEmision.map((b, i) => (
                    <li key={`${b.campo}-${i}`}>· {b.mensaje}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {avisos.length > 0 ? (
              <div className="anim-entrada rounded-sm border border-[var(--warn)] bg-[var(--warn-bg)] p-2.5">
                <p className="mb-1 text-sm font-medium">Conviene mirar:</p>
                <ul className="flex flex-col gap-1 text-sm">
                  {avisos.map((a, i) => (
                    <li key={`${a.key}-${i}`}>
                      · {a.mensaje}
                      {a.detalle && a.detalle.length > 0 ? (
                        <ul className="mt-0.5 flex flex-col gap-0.5 pl-4">
                          {a.detalle.map((d) => (
                            <li key={d} className="font-medium">
                              {d}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {estado.lineas.length > 0 && bloqueos.length === 0 ? (
              <p className="text-sm text-[var(--fg-muted)]">
                Se guarda como <strong>borrador</strong>. El stock no se mueve hasta que
                la emitas desde su ficha.
              </p>
            ) : null}
          </div>
        </aside>
      </div>

      {/*
        Fuera del bloque del transporte público a propósito: si viviera dentro,
        cambiar la modalidad mientras está abierto lo desmontaría de golpe y se
        perdería lo tecleado.
      */}
      <DialogoAgencia
        abierto={dialogoAgencia !== null}
        agencia={dialogoAgencia !== null && dialogoAgencia !== "nueva" ? dialogoAgencia : undefined}
        onCerrar={() => setDialogoAgencia(null)}
        onGuardada={(a) => {
          if (dialogoAgencia !== null && dialogoAgencia !== "nueva") {
            setAgenciasEditadas((previas) => ({ ...previas, [a.id]: a }));
          } else {
            setAgenciasNuevas((previas) => [...previas, a]);
          }
          setAgenciaId(a.id);
          // Lo mismo que hace elegirla en el desplegable: la guía guarda el
          // RUC y la razón social copiados, no el id. Al corregirla, también:
          // si se arregló el RUC es para que salga bien en esta guía.
          copiarAgencia(a);
          setDialogoAgencia(null);
        }}
      />
    </form>
  );
}

/**
 * Si hay algo tecleado que se perdería. La dirección y el ubigeo no cuentan:
 * los rellena la cotización al cargarse, y sin la de partida no se distingue
 * si se corrigieron.
 */
function guiaTocada(e: EstadoGuiaEnCurso): boolean {
  return Boolean(
    e.transportistaDocumento ||
      e.transportistaRazonSocial ||
      e.transportistaPlaca ||
      e.conductorNombre ||
      e.conductorDocumento ||
      e.conductorLicencia ||
      e.conductorTelefono ||
      e.observaciones ||
      e.aPie ||
      e.modalidad !== "02" ||
      e.motivoCodigo !== "01" ||
      e.pesoDeclarado !== null ||
      e.numeroBultos !== 1 ||
      e.fechaTraslado !== e.fechaEmision ||
      // Una cantidad cambiada: al cargar, cada línea propone todo lo que falta.
      e.lineas.some((l) => Math.abs(l.cantidad - (l.pedido - l.despachado)) > 0.005),
  );
}

function Fila({
  etiqueta,
  valor,
  fuerte,
}: {
  etiqueta: string;
  valor: string;
  fuerte?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <dt className="text-[var(--fg-muted)]">{etiqueta}</dt>
      <dd className={`tabular ${fuerte ? "text-base font-semibold" : ""}`}>{valor}</dd>
    </div>
  );
}

/** «2 piezas de 4.50 m» (208): lo que sale impreso en la guía, sobre lo que se despacha. */
function DesglosePiezas({ cantidad, medida, unidad }: { cantidad: number; medida?: Medida | null; unidad: string }) {
  const texto = textoMedida(cantidad, medida ?? null, unidad);
  return texto ? <span className="block text-sm font-medium">{texto}</span> : null;
}
