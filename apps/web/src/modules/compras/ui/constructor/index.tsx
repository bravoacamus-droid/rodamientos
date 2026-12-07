"use client";

import { useActionState, useEffect, useMemo, useReducer, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBorrador } from "@/componentes/borrador";
import { PanelModulo } from "@/componentes/panel-modulo";
import { Save } from "lucide-react";
import {
  Button,
  Input,
  SelectNativo,
  Table,
  TableContenedor,
  TBody,
  Textarea,
  THead,
  formatearFecha,
  toast,
} from "@rodatech/ui";

import { costosDelProveedor } from "../../acciones/costos";
import { quienEsperaAhora } from "../../acciones/esperando";
import { avisosDeCantidad, type QuienEsperaProducto } from "../../dominio/listos";
import { registrarCompra, type ResultadoCompra } from "../../acciones/registrar";
import { completarCompra, type ResultadoCompletar } from "../../acciones/completar";
import { subirDocumentoCompra } from "../../acciones/adjuntos";
import {
  aPayload,
  aplicarPlantilla,
  type PlantillaCompra,
  avisos as calcularAvisos,
  bloqueos as calcularBloqueos,
  estadoInicial,
  reducir,
  totalesDe,
  type ProductoParaComprar,
} from "../../dominio/constructor";
import { enDolares } from "../../dominio/moneda";
import { InputSugerencias } from "@/componentes/input-sugerencias";
import { BuscadorProveedores } from "@/modules/proveedores/ui/buscador";
import type { ProveedorOpcion } from "@/modules/proveedores/dominio/opcion";
import { BuscadorCompra } from "./buscador";
import { FilaCompra, TarjetaCompra, type ExtrasLinea } from "./linea";
import { BloqueMoneda } from "./moneda";
import { GastosDeCompra } from "./gastos";
import { FacturaArchivo } from "./factura-archivo";
import {
  COURIERS_DE_SIEMPRE,
  ETIQUETA_MODALIDAD,
  MODALIDADES,
  costeoEstimado,
  gastosSegunPesos,
  modalidadDe,
  type Modalidad,
} from "../../dominio/gastos";

/**
 * Registro de una compra.
 *
 * Todo el estado vive en `dominio/constructor.ts` como reducer puro, así que
 * este componente solo conecta cables: despacha acciones y pinta lo que sale.
 *
 * Comprar NO mueve stock. Willy, 25:21: *"el stock se mueve al recibir la
 * mercadería"*. Por eso aquí no hay ni una palabra de kardex: lo que se está
 * registrando es el compromiso con el proveedor.
 */
/**
 * La orden de un pedido a la que se le registra la factura (128). Con ella,
 * el mismo formulario no crea una compra: completa la que ya salió de la
 * cotización. Proveedor fijo, cantidades del pedido, y el resto como siempre.
 */
export interface OrdenAFacturar {
  compraId: string;
  numero: string;
  /** El pedido del que es (130): a donde se vuelve al guardar. */
  pedidoId: string;
  pedido: string;
  cotizacionId: string;
  cotizacion: string;
  cliente: string;
  /** «Orden 2 de 3». */
  posicion: number;
  de: number;
}

export function ConstructorCompra({
  orden = null,
  sugeridos,
  hoy,
  precarga = [],
  candidatos = [],
  esperan = [],
  elegido = null,
  couriers = [...COURIERS_DE_SIEMPRE],
  plantilla = null,
}: {
  orden?: OrdenAFacturar | null;
  /** Los de siempre y los ya usados, para el desplegable (095). */
  couriers?: string[];
  /** Al «volver a comprar»: lo que se trae de la compra anterior (§AO.5). */
  plantilla?: PlantillaCompra | null;
  /**
   * Los últimos a los que se compró. NO es el maestro: desde la 033 el
   * selector busca contra el servidor, así que la página ya no manda la lista
   * entera —que además venía truncada a 500 sin decirlo—.
   */
  sugeridos: ProveedorOpcion[];
  /** La fecha la fija el servidor: el dominio no lee reloj, para poder probarlo. */
  hoy: string;
  /**
   * Líneas ya puestas al abrir. Viene de la bandeja «Por comprar»: allí se
   * ve qué falta y con qué urgencia, y de nada serviría si al pulsar
   * «Comprar» hubiera que volver a buscar los mismos códigos a mano.
   */
  precarga?: { producto: ProductoParaComprar; cantidad: number }[];
  /**
   * Proveedores que ya venden lo que se está comprando, de más a menos
   * coincidencias. El sistema lo aprendió de las compras anteriores (046);
   * elegirlos a mano teniendo el dato era hacerle buscar lo que ya se sabe.
   */
  candidatos?: {
    /** La ficha ENTERA. Media ficha con un `as` tumba el selector: pasó. */
    proveedor: ProveedorOpcion;
    coincidencias: number;
    deCuantos: number;
  }[];
  /** Los clientes que esperan esto, para que la compra lleve su porqué. */
  esperan?: {
    cliente: string;
    cotizacion: string;
    cotizacion_id: string;
    codigos: string[];
    prometida: string;
  }[];
  /**
   * El proveedor ya elegido, cuando la bandeja repartió lo marcado y este
   * botón traía el suyo. Preguntarlo otra vez sería preguntar dos veces.
   */
  elegido?: ProveedorOpcion | null;
}) {
  const router = useRouter();
  // El estado inicial se calcula UNA vez, aplicando la precarga sobre el
  // estado vacío con el mismo reducer que usa todo lo demás. Hacerlo con un
  // efecto duplicaría las líneas en cuanto React montara dos veces.
  const [estado, despachar] = useReducer(reducir, null, () => {
    const base = elegido
      ? reducir(estadoInicial(hoy), { tipo: "cabecera", campo: "proveedorId", valor: elegido.id })
      : estadoInicial(hoy);
    const conLineas0 = precarga.reduce(
      (e, i) => reducir(e, { tipo: "agregar", producto: i.producto, cantidad: i.cantidad }),
      base,
    );
    // «Volver a comprar» (§AO.5): la modalidad, el courier y los gastos de
    // aquella compra. Los precios los pone el efecto de abajo al fijar el
    // proveedor, con lo que ese proveedor cobró la última vez.
    const conLineas = plantilla ? aplicarPlantilla(conLineas0, plantilla) : conLineas0;
    // El porqué viaja con la compra, no solo en la pantalla: las
    // observaciones se ven en la ficha y es lo que lee quien recibe.
    // Editable, como todo lo que se propone.
    if (esperan.length === 0) return conLineas;
    return reducir(conLineas, {
      tipo: "cabecera",
      campo: "observaciones",
      valor: esperan
        .map(
          (e) =>
            `Para ${e.cliente} (${e.cotizacion}), prometido ${formatearFecha(e.prometida)}.`,
        )
        .join(" "),
    });
  });

  // El proveedor elegido, entero. Antes se buscaba en la lista con un `find`;
  // ahora la lista no está —el elegido puede venir de una búsqueda o de un alta
  // recién hecha— así que la ficha se guarda al elegirla. `estado.proveedorId`
  // sigue siendo la única fuente para el payload: esto es solo para pintar.
  const [proveedor, setProveedor] = useState<ProveedorOpcion | null>(elegido);

  // Lo que este proveedor cobró la última vez, por producto. Se recarga al
  // cambiar de proveedor: es la referencia contra la que se negocia.
  const [ultimosCostos, setUltimosCostos] = useState<
    Record<string, { costo: number; numero: string; fecha: string }>
  >({});
  const [, cargarCostos] = useTransition();

  // La factura del proveedor (PDF o foto), hasta que exista la compra.
  const [factura, setFactura] = useState<File | null>(null);

  /*
    Lo que se está llenando, guardado solo en el navegador. Luis, 13/10:
    *«quiero volver donde me quedé»*. Va el estado entero del reducer y la
    ficha del proveedor, que es lo que pinta el buscador. La factura NO: un
    `File` no cabe en el almacenamiento del navegador, y hay que volver a
    elegirla.
  */
  const { aviso: avisoBorrador, olvidar: olvidarBorrador } = useBorrador({
    formulario: orden ? "compra-orden" : "compra",
    id: orden?.compraId ?? null,
    datos: { estado, proveedor },
    valeLaPena: (d) => Boolean(d.estado.proveedorId || d.estado.lineas.length > 0),
    recuperar: (d) => {
      despachar({ tipo: "cargar", estado: d.estado });
      setProveedor(d.proveedor);
    },
  });

  const [resultado, guardar, guardando] = useActionState<ResultadoCompra | ResultadoCompletar | null, FormData>(
    async (_previo, formData) => {
      const r = orden ? await completarCompra(null, formData) : await registrarCompra(null, formData);
      if (r.ok) {
        /*
          La factura, a la compra recién creada. Si falla, la compra YA está
          guardada: se dice, y se sube desde la ficha, que tiene su botón. No
          se deshace una compra por un archivo.
        */
        if (factura) {
          const datos = new FormData();
          datos.set("compra_id", r.id);
          datos.set("tipo", "factura");
          datos.set("archivo", factura);
          const subida = await subirDocumentoCompra(datos).catch(() => ({
            ok: false as const,
            error: "No se pudo enviar el archivo.",
          }));
          if (!subida.ok) {
            toast.error(`La compra se guardó, pero la factura no se subió: ${subida.error} Súbela desde la ficha.`);
          }
        }
        // Ya está en la base: el borrador sobra.
        olvidarBorrador();
        // La orden vuelve a su pedido: es donde se ve cuál falta.
        router.push(orden ? `/pedidos/${orden.pedidoId}` : `/compras/${r.id}`);
      }
      return r;
    },
    null,
  );

  const totales = useMemo(() => totalesDe(estado), [estado]);
  // Las cifras en la moneda de la factura (06/11): antes ponía «$» siempre.
  const enSoles = estado.moneda === "PEN";
  const simbolo = enSoles ? "S/" : "US$";
  const bloqueos = useMemo(() => {
    // El número de la factura ya no se exige, tampoco en una orden (187).
    // Luis, 04/11: «algunos no le dan».
    return calcularBloqueos(estado);
  }, [estado]);
  const avisos = useMemo(() => calcularAvisos(estado), [estado]);

  useEffect(() => {
    if (!estado.proveedorId) {
      setUltimosCostos({});
      return;
    }
    const id = estado.proveedorId;
    cargarCostos(async () => {
      const r = await costosDelProveedor(id);
      setUltimosCostos(r.ok ? r.datos : {});
      // Y se rellenan, no solo se enseñan. Antes el número estaba debajo
      // del campo y había que copiarlo a mano al campo de arriba, una vez
      // por línea. El reducer solo pisa lo que el sistema había propuesto:
      // lo tecleado se queda.
      if (r.ok) {
        const costos: Record<string, number> = {};
        for (const [producto, u] of Object.entries(r.datos)) costos[producto] = u.costo;
        despachar({ tipo: "costosDelProveedor", costos });
      }
    });
  }, [estado.proveedorId]);

  /*
    «Necesitas comprar más: otros dos clientes esperan esto.»

    Se pregunta al servidor cada vez que cambia la LISTA de productos —no las
    cantidades, que se comparan aquí sin viajar—. Antes esto solo llegaba
    precargado desde la bandeja, así que el que compraba a ojo, que es el que
    más lo necesita, no veía ningún aviso.

    Si la consulta falla no pasa nada: es un aviso sobre una pantalla que tiene
    que dejar comprar igual.
  */
  const productosEnLaCompra = useMemo(
    () =>
      estado.lineas
        .map((l) => l.productoId)
        .filter((id): id is string => Boolean(id))
        .sort()
        .join(","),
    [estado.lineas],
  );

  const [esperandoPorProducto, setEsperandoPorProducto] = useState<
    Record<string, QuienEsperaProducto>
  >({});

  useEffect(() => {
    const ids = productosEnLaCompra ? productosEnLaCompra.split(",") : [];
    if (ids.length === 0) {
      setEsperandoPorProducto({});
      return;
    }
    let vigente = true;
    void quienEsperaAhora(ids).then((r) => {
      if (vigente) setEsperandoPorProducto(r.ok ? r.datos : {});
    });
    return () => {
      vigente = false;
    };
  }, [productosEnLaCompra]);

  const faltantes = useMemo(
    () =>
      avisosDeCantidad(
        estado.lineas
          .filter((l) => l.productoId)
          .map((l) => ({ producto_id: l.productoId, cantidad: l.cantidad })),
        esperandoPorProducto,
      ),
    [estado.lineas, esperandoPorProducto],
  );

  const esImportacion = estado.tipo === "importacion";
  const modalidad = modalidadDe(estado.tipo, estado.via);

  /*
    El costo PUESTO de cada línea, como lo calculará la recepción (097). Es la
    columna «PU LIMA» del Excel de Willy, hecha mientras se registra: así ve
    su margen antes de guardar, que es para lo que hace la hoja.
  */
  // Con el reparto que de verdad vale: sin pesos, todo por valor (02/10).
  const costeo = useMemo(
    () => costeoEstimado(estado.lineas, gastosSegunPesos(estado.lineas, estado.gastos)),
    [estado.lineas, estado.gastos],
  );
  const extrasDe = (key: string): ExtrasLinea => ({
    puesto: totales.gastos > 0 ? (costeo.porLinea[key] ?? null) : null,
    etiquetaPuesto: esImportacion ? "Puesto en Lima" : "Con gastos",
  });

  return (
    <form
      action={guardar}
      className="flex flex-col gap-5"
      /*
        Enter en un campo no guarda la compra: se guarda con el botón.

        Revisión por módulos del 02/10, rellenando a 390: con proveedor y
        un producto puestos, un Enter en el buscador mientras decía
        «buscando…» —o en el n.° de factura, un monto, el tracking— hacía el
        envío implícito del navegador y GUARDABA. Es el mismo fallo que
        guardó dos cotizaciones sin querer; aquí movería stock y costos.
      */
      onKeyDown={(e) => {
        // `contains`: los diálogos van en un portal y React les pasa el
        // evento igual; su Enter es suyo y no se toca.
        if (
          e.key === "Enter" &&
          e.target instanceof HTMLInputElement &&
          e.currentTarget.contains(e.target)
        )
          e.preventDefault();
      }}
    >
      <input
        type="hidden"
        name="compra"
        value={JSON.stringify(orden ? { ...aPayload(estado), compra_id: orden.compraId } : aPayload(estado))}
      />

      {avisoBorrador}

      {/* Sobre el azul de la marca, como las listas y las fichas (27/11):
          el título de 20 px y tres líneas grises no decían qué pantalla era
          ni dónde estaba el botón de guardar. */}
      <PanelModulo ruta="/compras">
      <header className="flex flex-wrap items-end justify-between gap-4">
        {orden ? (
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--titulo)]">
              Registrar compra de la orden {orden.numero}
            </h1>
            <span className="mt-3 block h-2 w-32 -skew-x-[30deg] rounded-sm bg-accent-400" aria-hidden="true" />
            <p className="mt-3 max-w-3xl text-base text-[var(--fg)]">
              Orden {orden.posicion} de {orden.de} del pedido{" "}
              <Link href={`/pedidos/${orden.pedidoId}`} className="font-semibold text-accent-300 underline">
                {orden.pedido} · {orden.cliente}
              </Link>{" "}
              (cotización {orden.cotizacion})
              . Los productos ya están: pon lo que dice la factura del proveedor —cómo llegó, su número,
              el PDF y lo que cobró por cada uno—. Las cantidades son las del pedido.
            </p>
          </div>
        ) : (
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--titulo)] sm:text-4xl">Registrar compra</h1>
          <span className="mt-3 block h-2 w-32 -skew-x-[30deg] rounded-sm bg-accent-400" aria-hidden="true" />
          {/*
            Se dice que es de UN proveedor, y dónde está la otra.

            Luis, 21/09: *«si voy a registrar una compra puedo tener uno o
            varios proveedores… no voy a hacer producto, compra, otro producto,
            otro proveedor, otra compra; mareamos a Willy»*.

            El diagnóstico era justo aunque la pieza ya existiera: la pantalla
            de varios proveedores es «Pedir precios» —una lista de productos,
            los proveedores que quieras, y de ahí salen las compras ya
            repartidas—. Lo que fallaba es que ESTA no decía que era la de uno
            solo, y es a la que se llega buscando «Compras» en el menú.

            Así que lo dice, y lleva. Un aviso que explica y no ofrece camino
            solo consigue que quien lo lee se sienta tonto.
          */}
          <p className="mt-3 max-w-3xl text-base text-[var(--fg)]">
            De <strong>un solo proveedor</strong>. Si vas a repartir la compra
            entre varios,{" "}
            <Link href="/compras/precios" className="font-semibold text-accent-300 underline">
              hazlo desde «Pedir precios»
            </Link>
            : ahí pones todos los productos y todos los proveedores, y salen las
            compras repartidas.
          </p>
          <p className="mt-1 text-base text-[var(--fg-muted)]">
            El stock no se mueve aquí. Se moverá cuando la mercadería llegue y se
            recepcione.
          </p>
        </div>
        )}
        {/*
          En el teléfono, «Cancelar» y «Guardar compra» en la misma fila y a
          medias: «Guardar» caía solo en una tercera línea (revisión por
          módulos del 02/10).
        */}
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          {/*
            Preguntar antes de comprar.

            Aquí se escribe el costo a mano, y quien lo escribe se lo cree.
            Este botón lleva las líneas ya puestas a la consulta de precios,
            que es donde se ve a cuánto lo deja cada proveedor — y de ahí sale
            la compra sola, con el ganador.

            No bloquea nada: registrar una compra ya pactada, sin preguntar a
            nadie, es lo normal y sigue estando a un botón de distancia.
          */}
          {estado.lineas.length > 0 && !orden ? (
            <Button
              type="button"
              variant="outline"
              className="col-span-2"
              onClick={() =>
                router.push(
                  `/compras/pedir-precio?items=${estado.lineas
                    .filter((l) => l.productoId)
                    .map((l) => `${l.productoId}:${l.cantidad}`)
                    .join(",")}`,
                )
              }
            >
              Comparar precios antes
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              // Cancelar es decidir no seguir: no se ofrece otra vez.
              olvidarBorrador();
              router.push(orden ? `/pedidos/${orden.pedidoId}` : "/compras");
            }}
          >
            Cancelar
          </Button>
          <Button type="submit" variant="accent" disabled={bloqueos.length > 0 || guardando}>
            <Save aria-hidden="true" />
            {guardando ? "Guardando…" : "Guardar compra"}
          </Button>
        </div>
      </header>
      </PanelModulo>

      {/*
        «Volver a comprar»: se dice de dónde sale todo y qué hay que mirar.

        Todo lo de abajo es PROPUESTO, y no puede parecer otra cosa: el precio
        es lo que ese proveedor cobró la última vez, y los gastos son los de
        aquel envío. Guardar sin mirar sería registrar una compra con los
        números de otra.
      */}
      {plantilla?.origen === "analisis" ? (
        // Desde el análisis de importación (098): lo decidido allí.
        <div className="rounded-lg border border-[var(--info)] bg-[var(--info-bg)] p-3 text-sm">
          <p className="font-medium">Registrando la compra del análisis {plantilla.numero}</p>
          <p className="mt-1 text-[var(--fg-muted)]">
            El proveedor, las cantidades que decidiste pedir, los precios FOB y los pesos vienen
            del análisis. El courier es el envío de lo que pides, repartido por kilo. Pon el
            número de la proforma confirmada, y el desaduanaje cuando llegue.
          </p>
        </div>
      ) : plantilla && plantilla.origen !== "orden" ? (
        <div className="rounded-lg border border-[var(--info)] bg-[var(--info-bg)] p-3 text-sm">
          <p className="font-medium">
            Volviendo a comprar lo de la {plantilla.numero}
          </p>
          <p className="mt-1 text-[var(--fg-muted)]">
            Proveedor, productos, cantidades y {ETIQUETA_MODALIDAD[plantilla.modalidad].toLowerCase()}
            {plantilla.courier && plantilla.modalidad !== "local" ? ` con ${plantilla.courier}` : ""}{" "}
            vienen de aquella compra. Los precios son lo que ese proveedor cobró la
            última vez.{" "}
            {plantilla.entera
              ? "Los gastos son los de aquel envío: revísalos, que el flete cambia."
              : "Los gastos de aquel envío eran de toda la compra y no se traen."}
          </p>
          {/* Cuando solo se repite un producto, los gastos de aquella vez se
              enseñan como dato —es justo lo que Willy no sabía (§AO.5)— pero
              no se rellenan: eran de todo el envío. */}
          {!plantilla.entera && plantilla.gastos.length > 0 ? (
            <p className="mt-1 text-[var(--fg-muted)]">
              Para saberlo: aquella vez los gastos fueron{" "}
              {plantilla.gastos
                .map((g) => `${g.concepto.toLowerCase()} $ ${g.monto.toFixed(2)}`)
                .join(", ")}
              .
            </p>
          ) : null}
        </div>
      ) : null}

      {resultado && !resultado.ok ? (
        <p role="alert" className="rounded-md border-2 border-[var(--danger)] bg-[var(--danger-bg)] p-3 text-base font-medium text-[var(--danger)]">
          {resultado.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {/* ------------------------------------------------- Cabecera */}
          {/*
            Las columnas las decide el ancho de ESTA tarjeta (`@container`),
            no la pantalla: a 820 con el menú abierto quedan 480 px, y en tres
            columnas el proveedor salía «AU…» con el RUC debajo del botón, y
            el n.° de factura y el PDF cortados (revisión por módulos del 02/10).
          */}
          <section className="card @container p-4">
            <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              {/* La caja de búsqueda ya enseña cómo paga y cuánto tarda en la
                  ficha del elegido, así que aquí solo queda el porqué de que
                  sea lo primero que se rellena. */}
              <div className="flex flex-col gap-1">
                {/* A quién comprárselo, sin buscarlo. ENCIMA del buscador: debajo,
                    el panel de resultados los tapaba al pulsar el campo, y el
                    atajo desaparecía justo cuando se iba a usar. Solo cuando no hay
                    proveedor todavía: una vez elegido, estos botones
                    invitarían a cambiarlo sin motivo. */}
                {orden ? (
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">Proveedor</span>
                    <p className="flex min-h-10 items-center rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-3 text-sm font-semibold">
                      {proveedor?.razon_social ?? "—"}
                      {proveedor?.numero_documento ? (
                        <span className="ml-2 font-normal text-[var(--fg-muted)]">{proveedor.numero_documento}</span>
                      ) : null}
                    </p>
                    <span className="text-sm text-[var(--fg-subtle)]">El de la orden: no se cambia aquí.</span>
                  </div>
                ) : null}
                {!orden && !proveedor && candidatos.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 pb-1">
                    <span className="text-sm text-[var(--fg-subtle)]">
                      Ya te han vendido esto:
                    </span>
                    {candidatos.map((c) => (
                      <button
                        key={c.proveedor.id}
                        type="button"
                        onClick={() => {
                          setProveedor(c.proveedor);
                          despachar({
                            tipo: "cabecera",
                            campo: "proveedorId",
                            valor: c.proveedor.id,
                          });
                        }}
                        className="rounded-full border border-[var(--border-strong)] px-3 py-1 text-sm hover:bg-[var(--surface-2)]"
                      >
                        {c.proveedor.razon_social}
                        <span className="ml-1.5 text-sm text-[var(--fg-subtle)]">
                          {c.coincidencias} de {c.deCuantos}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}

                {orden ? null : <BuscadorProveedores
                  id="com-proveedor"
                  sugeridos={sugeridos}
                  elegido={proveedor}
                  onElegir={(p) => {
                    setProveedor(p);
                    despachar({ tipo: "cabecera", campo: "proveedorId", valor: p.id });
                    /*
                      Un proveedor de importación propone la importación (01/10).
                      Visto en pantalla: elegir a uno de Japón dejaba la compra
                      en «local» y con IGV, que es justo lo que no lleva la
                      factura de un proveedor de fuera. Se propone «aérea» —la
                      más frecuente— solo si sigue en «local»: si alguien ya
                      eligió marítima, eso manda.
                    */
                    if (p.tipo === "importacion" && estado.tipo === "local") {
                      despachar({ tipo: "modalidad", valor: "aerea" });
                      despachar({ tipo: "afectoIgv", valor: false });
                    }
                  }}
                  onQuitar={() => {
                    setProveedor(null);
                    despachar({ tipo: "cabecera", campo: "proveedorId", valor: null });
                  }}
                  hoy={hoy}
                />}
                {proveedor || orden ? null : (
                  <span className="text-sm text-[var(--fg-subtle)]">
                    Es lo primero: los precios que se enseñan son los suyos.
                  </span>
                )}

              </div>

              {/*
                Tres modalidades en un solo selector, aunque la base guarde dos
                cosas —tipo y vía—. Quien registra piensa «esto vino por
                avión», no «importación, vía aérea» (§AO.4, 095).
              */}
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Cómo llegó</span>
                <SelectNativo
                  value={modalidad}
                  onChange={(e) =>
                    despachar({ tipo: "modalidad", valor: e.target.value as Modalidad })
                  }
                >
                  {MODALIDADES.map((m) => (
                    <option key={m} value={m}>
                      {ETIQUETA_MODALIDAD[m]}
                    </option>
                  ))}
                </SelectNativo>
              </label>

              <label className="flex flex-col gap-1">
                {/* La de la FACTURA, no la de hoy (Willy, 05/11, 17:30: «la
                    factura es de ayer… no hay campo para registrar la fecha
                    de la factura»). La de entrada al almacén es la de la
                    recepción. */}
                <span className="text-sm font-medium">Fecha de la factura</span>
                <Input
                  type="date"
                  value={estado.fecha}
                  onChange={(e) =>
                    despachar({ tipo: "cabecera", campo: "fecha", valor: e.target.value })
                  }
                />
              </label>
            </div>

            {/* `grid-cols-1` y no la columna implícita: esa crece con su
                contenido, y el nombre de un PDF largo sacaba la página 60 px
                de lado a 390 (revisión por módulos del 02/10). */}
            <div className="mt-3 grid grid-cols-1 gap-3 @2xl:grid-cols-3">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">
                  N.° de la factura del proveedor <span className="font-normal text-[var(--fg-muted)]">(opcional)</span>
                </span>
                <Input
                  value={estado.documentoProveedor}
                  onChange={(e) =>
                    despachar({
                      tipo: "cabecera",
                      campo: "documentoProveedor",
                      valor: e.target.value,
                    })
                  }
                  placeholder="F001-1234"
                />
              </label>

              <FacturaArchivo archivo={factura} onCambiar={setFactura} />

              {/*
                Aquí iba «Llega el», y se quita.

                Luis, 21/09: *«en compras, "llega el" no debería ir ahí, ya que
                eso viene de las cotizaciones. Si el producto es de inmediato,
                normal; si es de 15 días, va a aparecer; si es de 3 días,
                igual. Ahora, si llega antes, no pasa nada»*.

                Y tiene razón: la fecha que importa es la que se le PROMETIÓ al
                cliente, y esa ya está — en el bloque «Para quién es», unas
                filas más abajo, con su «prometido el…». Pedirla otra vez aquí
                es hacer teclear a mano un dato que el sistema ya sabe, y
                arriesgarse a que las dos versiones no coincidan.

                La columna sigue en la base y la ficha la enseña cuando la hay:
                las compras creadas desde una ronda ya la dejaban vacía, así
                que esto no cambia nada de lo guardado. Lo que se va es la
                obligación de inventarla.
              */}

              <label className="flex items-end gap-2 pb-2">
                <input
                  type="checkbox"
                  checked={estado.afectoIgv}
                  onChange={(e) =>
                    despachar({ tipo: "afectoIgv", valor: e.target.checked })
                  }
                  className="size-4 accent-brand-600"
                />
                <span className="text-sm">La factura lleva IGV</span>
              </label>
            </div>

            {/* En qué moneda vino la factura (042). Va justo debajo de la
                casilla del IGV porque son la misma pregunta hecha dos
                veces: ambas salen de mirar el papel del proveedor. */}
            <div className="mt-3 border-t border-[var(--border-soft)] pt-3">
              <BloqueMoneda
                moneda={estado.moneda}
                tipoCambio={estado.tipoCambio}
                fecha={estado.fecha}
                despachar={despachar}
              />
            </div>

            {/* Los campos de importación solo aparecen cuando lo son. Un
                tracking de DHL en una compra a un proveedor de Lima ensucia el
                histórico para siempre. */}
            {esImportacion ? (
              <div className="mt-3 grid gap-3 border-t border-[var(--border-soft)] pt-3 sm:grid-cols-2">
                {/*
                  El courier se ELIGE, no se teclea. Willy (§AO.4): «este
                  courier lo puedo registrar en un dato maestro, porque esto
                  es selecciones, con una barra desplegable o lo busque».

                  Propone los de siempre y los que ya se han
                  usado en compras anteriores, y deja escribir uno nuevo. Así
                  la lista crece sola con el uso y no hace falta una pantalla
                  aparte para mantenerla —que sería justo la pieza sin camino
                  de siempre—.
                */}
                <div className="flex flex-col gap-1">
                  {/* Con flecha y la lista a la vista (21/10): el `datalist`
                      solo se abría al escribir, y el QA lo dio por roto en el
                      cargo del contacto. */}
                  <label htmlFor="compra-courier" className="text-sm font-medium">
                    {modalidad === "maritima" ? "Naviera o agente de carga" : "Courier"}
                  </label>
                  <InputSugerencias
                    id="compra-courier"
                    valor={estado.courier}
                    onCambio={(v) => despachar({ tipo: "cabecera", campo: "courier", valor: v })}
                    sugerencias={couriers}
                    placeholder={modalidad === "maritima" ? "Elige o escribe" : "Ej.: DHL"}
                  />
                </div>

                <label className="flex flex-col gap-1">
                  {/* El número cambia de nombre con la vía: en aéreo es la guía
                      aérea o tracking; en marítimo, el BL o el contenedor. */}
                  <span className="text-sm font-medium">
                    {modalidad === "maritima" ? "N.° de BL o contenedor" : "Tracking o guía aérea"}
                  </span>
                  <Input
                    value={estado.tracking}
                    onChange={(e) =>
                      despachar({ tipo: "cabecera", campo: "tracking", valor: e.target.value })
                    }
                    placeholder={modalidad === "maritima" ? "MAEU123456789" : "Número de seguimiento"}
                  />
                </label>

                {/* Cuándo llega (07/12): Luis, «no había opción de poner el día
                    que llega». Opcional; se cambia después desde la ficha. */}
                <label className="flex flex-col gap-1">
                  <span className="text-sm font-medium">Fecha estimada de llegada</span>
                  <Input
                    type="date"
                    className="w-48"
                    value={estado.fechaEstimada}
                    onChange={(e) =>
                      despachar({ tipo: "cabecera", campo: "fechaEstimada", valor: e.target.value })
                    }
                  />
                </label>
              </div>
            ) : null}
          </section>

          {/* --------------------------------------------------- Gastos */}
          {/* Solo en importación, como control interno (05/11). En la compra
              local no van: Willy, «nada que ver». */}
          {esImportacion ? (
            <GastosDeCompra
              modalidad={modalidad}
              gastos={estado.gastos}
              moneda={estado.moneda}
              costeo={costeo}
              despachar={despachar}
            />
          ) : null}

          {/* --------------------------------------------------- Líneas */}
          <section className="card @container p-4">
            {orden ? (
              <p className="mb-3 text-sm text-[var(--fg-muted)]">
                Los productos y cantidades del pedido. Corrige el costo si la factura dice otro.
              </p>
            ) : (
            <div className="mb-3">
              <BuscadorCompra
                onElegir={(p) => despachar({ tipo: "agregar", producto: p })}
                ultimosCostos={ultimosCostos}
              />
            </div>
            )}

            {estado.lineas.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--fg-muted)]">
                Busca un producto arriba para empezar. Puedes teclear el código, la
                marca o parte de la descripción.
              </p>
            ) : (
              <>
              {/*
                Tarjetas o tabla según el ancho de ESTA columna, no de la
                pantalla (`@container`). La tabla pide unos 800 px, y al lado
                va el resumen: medido el 25/09, el hueco era de 550 px con una
                pantalla de 1280 y de 870 con la de Willy, de 1600. Con un
                `md:` la tabla salía en los dos y había que deslizarla de lado
                para llegar al costo — también en su propio monitor.
              */}
              <ul className="flex flex-col gap-2.5 @3xl:hidden">
                {estado.lineas.map((l) => (
                  <TarjetaCompra
                    key={l.key}
                    linea={l}
                    ultimoCosto={ultimosCostos[l.productoId]}
                    extras={extrasDe(l.key)}
                    despachar={despachar}
                    fija={Boolean(orden)}
                  />
                ))}
              </ul>
              <div className="hidden @3xl:block">
              <TableContenedor>
                {/*
                  Anchos fijos (Luis, 05/11: «los productos con las cantidades
                  tienen bastante espacio, pero mira cómo se rompe todo a la
                  derecha»). La descripción se quedaba con todo el ancho y el
                  costo, su referencia y el stock se apretaban en un rincón.
                */}
                <Table className="table-fixed">
                  <colgroup>
                    <col className="w-[14%]" />
                    <col />
                    <col className="w-[11%]" />
                    <col className="w-[14rem]" />
                    <col className="w-[11%]" />
                    <col className="w-[9rem]" />
                    {orden ? null : <col className="w-[7.5rem]" />}
                  </colgroup>
                  <THead>
                    <tr>
                      <th className="text-left">Código</th>
                      <th className="text-left">Descripción</th>
                      <th className="text-right">Cantidad</th>
                      <th className="text-right">Costo unit.</th>
                      <th className="text-right">Importe</th>
                      <th className="text-right">Stock</th>
                      {orden ? null : <th />}
                    </tr>
                  </THead>
                  <TBody>
                    {estado.lineas.map((l) => (
                      <FilaCompra
                        key={l.key}
                        linea={l}
                        ultimoCosto={ultimosCostos[l.productoId]}
                        extras={extrasDe(l.key)}
                        despachar={despachar}
                        fija={Boolean(orden)}
                      />
                    ))}
                  </TBody>
                </Table>
              </TableContenedor>
              </div>
              </>
            )}
          </section>

          {/* «Te falta comprar.»

              Pegado a la tabla de líneas y no abajo del todo: es lo único de
              esta pantalla que pide CAMBIAR un número que ya está escrito, y
              un aviso que hay que ir a buscar no se lee.

              Aparece cuando tres clientes distintos llevan el mismo producto y
              la compra se hizo pensando en uno. Nunca cuando sobra: reponer
              almacén es deliberado, y regañar por eso hace que se dejen de
              leer los avisos —incluidos los que sí importan. */}
          {faltantes.length > 0 ? (
            <section className="rounded-md border border-[var(--warn)] bg-[var(--warn-bg)] p-4">
              <h2 className="text-sm font-semibold">
                Te va a faltar para los pedidos que ya tienes
              </h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {faltantes.map((f) => {
                  const linea = estado.lineas.find((l) => l.productoId === f.producto_id);
                  return (
                    <li key={f.producto_id} className="flex flex-wrap items-baseline gap-x-2">
                      <strong className="font-mono text-sm">
                        {linea?.codigo ?? "—"}
                      </strong>
                      <span>
                        llevas {f.llevas} y {f.clientes === 1 ? "un cliente espera" : `${f.clientes} clientes esperan`}{" "}
                        {f.esperan}
                      </span>
                      <span className="ml-auto font-medium">
                        faltan {f.faltan}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-sm text-[var(--fg-muted)]">
                Ya descontado lo que hay en almacén. Puedes comprar de más para
                stock; esto solo avisa de lo que falta.
              </p>
            </section>
          ) : null}

          {/* Para quién es. Cuando la compra nace de la bandeja tiene un
              motivo —alguien confirmó y espera— y ese motivo se perdía: la
              pantalla no lo enseñaba, y quien recibía la mercadería días
              después no sabía que esas ocho unidades ya tenían dueño.

              Va abajo y no arriba a propósito: no es un dato que haya que
              rellenar, es el porqué de lo que se está haciendo. */}
          {esperan.length > 0 ? (
            <section className="card p-4">
              <h2 className="text-xl font-bold">Para quién es</h2>
              <p className="mb-2 text-sm text-[var(--fg-subtle)]">
                Ya está confirmado por estos clientes. Se anota en las
                observaciones para que quien reciba la mercadería lo sepa.
              </p>
              <ul className="flex flex-col gap-1.5 text-sm">
                {esperan.map((e) => (
                  <li key={e.cotizacion_id} className="flex flex-wrap items-baseline gap-x-2">
                    <strong>{e.cliente}</strong>
                    <Link
                      href={`/cotizaciones/${e.cotizacion_id}`}
                      className="font-mono text-sm text-brand-600 hover:underline"
                    >
                      {e.cotizacion}
                    </Link>
                    <span className="text-sm text-[var(--fg-muted)]">
                      {e.codigos.join(", ")}
                    </span>
                    <span className="ml-auto text-sm text-[var(--fg-subtle)]">
                      prometido {formatearFecha(e.prometida)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="card p-4">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Observaciones</span>
              <Textarea
                value={estado.observaciones}
                onChange={(e) =>
                  despachar({
                    tipo: "cabecera",
                    campo: "observaciones",
                    valor: e.target.value,
                  })
                }
                rows={3}
                placeholder="Lo que convenga recordar de esta compra."
              />
            </label>
          </section>
        </div>

        {/* -------------------------------------------------- Resumen */}
        <aside className="w-full shrink-0 lg:w-80">
          <div className="card sticky top-4 flex flex-col gap-3 p-4">
            <h2 className="text-xl font-bold">Resumen</h2>

            {/*
              En la moneda de la factura, y si es en soles, también en
              dólares (06/11). Moisés: «selecciono soles, pongo 160 soles y en
              el resumen aparece 160 dólares… tenemos que tener cuánto es en
              soles, como le manda su proveedor, y para el sistema a cuánto se
              convierte en dólares». Se guarda en soles con su tipo de cambio
              (042); los dólares son los que entran al kardex al recibir.
            */}
            <dl className="flex flex-col gap-1.5 text-sm">
              <Fila etiqueta="Líneas" valor={String(totales.lineas)} />
              <Fila etiqueta="Unidades" valor={totales.unidades.toLocaleString("es-PE")} />
              <div className="my-1 border-t border-[var(--border-soft)]" />
              <Fila etiqueta="Subtotal" valor={`${simbolo} ${totales.subtotal.toFixed(2)}`} />
              <Fila
                etiqueta={estado.afectoIgv ? "IGV (18 %)" : "IGV (no afecto)"}
                valor={`${simbolo} ${totales.igv.toFixed(2)}`}
              />
              <Fila etiqueta="Total" valor={`${simbolo} ${totales.total.toFixed(2)}`} fuerte />

              {enSoles ? (
                <div className="mt-1 flex flex-col gap-1.5 rounded-sm border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                  <p className="text-sm font-medium">
                    {estado.tipoCambio > 0
                      ? `Para el sistema, en dólares (T.C. ${estado.tipoCambio.toFixed(3)})`
                      : "Para el sistema, en dólares"}
                  </p>
                  {estado.tipoCambio > 0 ? (
                    <>
                      <Fila etiqueta="Subtotal" valor={`US$ ${enDolares(totales.subtotal, estado.tipoCambio).toFixed(2)}`} />
                      <Fila etiqueta="IGV" valor={`US$ ${enDolares(totales.igv, estado.tipoCambio).toFixed(2)}`} />
                      <Fila etiqueta="Total" valor={`US$ ${enDolares(totales.total, estado.tipoCambio).toFixed(2)}`} fuerte />
                    </>
                  ) : (
                    <p className="text-sm text-[var(--fg-muted)]">
                      Falta el tipo de cambio: tráelo de SUNAT o escríbelo arriba, junto a la moneda.
                    </p>
                  )}
                </div>
              ) : null}

              {/* En las tres modalidades desde el 25/09: el transporte de una
                  compra local también es costo (§AO.4). */}
              {totales.gastos > 0 ? (
                <>
                  <div className="my-1 border-t border-[var(--border-soft)]" />
                  <Fila etiqueta="Gastos (control interno)" valor={`${simbolo} ${totales.gastos.toFixed(2)}`} />
                  {/* El «$/Kg.» de su hoja (097). */}
                  {costeo.repartePorPeso ? (
                    <Fila
                      etiqueta={`Gastos por kilo (${costeo.kilos.toFixed(1)} kg)`}
                      valor={`${simbolo} ${costeo.porKg.toFixed(2)}/kg`}
                    />
                  ) : null}
                  {/* Referencia: cuánto salió traerla. No cambia el total
                      de la factura ni el costo del stock (192, 05/11). */}
                  <Fila
                    etiqueta="Puesta en Lima, con gastos"
                    valor={`${simbolo} ${totales.costoEnAlmacen.toFixed(2)}`}
                  />
                  <p className="text-sm text-[var(--fg-muted)]">
                    Solo para tu control: no se suma a la factura ni al costo de los productos.
                  </p>
                </>
              ) : null}
            </dl>

            {bloqueos.length > 0 ? (
              <div className="rounded-sm border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                <p className="mb-1 text-sm font-medium">Falta para poder guardar:</p>
                <ul className="flex flex-col gap-0.5 text-sm text-[var(--fg-muted)]">
                  {bloqueos.map((b) => (
                    <li key={b.campo}>· {b.mensaje}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Avisos: no impiden guardar. Son situaciones legítimas que suelen
                ser errores, y bloquearlas obligaría a inventarse un rodeo el
                día que de verdad pasan. */}
            {avisos.length > 0 ? (
              <div className="rounded-sm border border-[var(--warn)] bg-[var(--warn-bg)] p-2.5">
                <p className="mb-1 text-sm font-medium">Conviene mirar:</p>
                <ul className="flex flex-col gap-1 text-sm">
                  {avisos.map((a, i) => (
                    <li key={`${a.key}-${i}`}>
                      <strong className="font-mono">{a.codigo}</strong> · {a.mensaje}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </form>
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
