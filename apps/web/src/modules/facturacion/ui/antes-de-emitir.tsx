"use client";

/**
 * El paso que faltaba entre teclear la factura y gastar el correlativo.
 *
 * ---------------------------------------------------------------------------
 * Qué se decidía a ciegas
 * ---------------------------------------------------------------------------
 * Hasta el 08/09, «Emitir F001» hacía tres cosas de golpe y sin enseñar
 * ninguna: escribía el documento, decidía por su cuenta que las cuentas
 * bancarias iban impresas, y lo dejaba sin mandar a SUNAT. Lo único que se veía
 * antes de pulsar era una columna de totales.
 *
 * Y un comprobante no es un borrador: el correlativo se gasta aunque el
 * documento salga mal, y corregirlo después es una nota de crédito. Es la
 * pantalla del ERP donde más caro sale equivocarse y era la que menos
 * enseñaba.
 *
 * Luis, 08/09: *«lo que falta antes de facturar… un botón o algo por si quiere
 * mandar a SUNAT, como lo que va a imprimir, si quieres que salga las cuentas o
 * no, aparte de la vista previa, como se va a enviar o imprimir»*.
 *
 * ---------------------------------------------------------------------------
 * Las dos casillas
 * ---------------------------------------------------------------------------
 * · **Las cuentas.** Willy, 07/09 (13:21): *«al momento de elaborar la factura
 *   tiene un botón que se puede activar o no, según tú desees, para que figure
 *   en la factura los números de cuenta»* — *«a veces ocupa mucho espacio, a
 *   veces no es necesario»*. La columna existe desde la 029 y el documento la
 *   imprime desde entonces; el botón no se construyó nunca y salían siempre.
 *
 * · **El envío.** Sigue siendo un paso aparte en la base —el comprobante nace
 *   `pendiente` y se puede emitir sin certificado, que es lo que hace falta
 *   hoy—, pero encadenarlo desde aquí ahorra tener que ir a buscar el
 *   documento a otra pantalla para mandarlo.
 *
 * La vista previa es el MISMO componente que imprime (`DocumentoComprobante`),
 * no una maqueta parecida. Una previa que se pinta aparte se desincroniza del
 * papel de verdad, y entonces deja de servir justo para lo que se hizo.
 */

import * as React from "react";
import Link from "next/link";
import { Eye, Plus, Save, TriangleAlert } from "lucide-react";
import {
  Button,
  campoBase,
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
  buttonVariants,
  cn,
  formatearFecha,
  Switch,
} from "@rodatech/ui";

import { buscarGuiasDelCliente } from "../acciones/cargar";

import type { CuentaParaPagar } from "@/componentes/cuentas-para-pagar";
import type { EmisorHoja } from "@/componentes/hoja-documento";

import type {
  ComprobanteDetalle,
  CotizacionFacturable,
  GuiaDelCliente,
  LineaComprobante,
  TipoComprobante,
} from "../dominio/tipos";
import { DocumentoComprobante } from "./documento";
import { enMonedaDocumento, totalesDe } from "../dominio/emision";
import { montoEnLetras } from "@rodatech/sunat/letras";
import { montoRetencion } from "../dominio/retencion";

export interface OpcionesEmision {
  mostrarCuenta: boolean;
  enviarSunat: boolean;
  /**
   * La operación está sujeta a RETENCIÓN del IGV.
   *
   * Willy, 16/09 (45:03): *«si hay detracción… digo la retención. Para mi caso
   * es retención porque yo vendo productos»*.
   *
   * No se puede deducir: depende de que el CLIENTE sea agente de retención
   * designado por SUNAT, y eso no está en la ficha del cliente todavía. Por
   * eso es una casilla y no un automatismo.
   */
  retencion: boolean;
  /**
   * Las guías de remisión que ampara este comprobante.
   *
   * Willy, 16/09 (48:10): *«a veces hay que hacer una factura de dos guías;
   * no puede estar dos guías asociadas, ¿cómo saldría?»*. Van los ids; los
   * números los pone el documento.
   */
  guias: string[];
}

export function AntesDeEmitir({
  cot,
  lineas,
  tipo,
  serie,
  fecha,
  condicion,
  dias,
  vencimiento,
  cuotas,
  totales,
  observaciones,
  ordenCompra,
  emisor,
  cuentas,
  puedeEnviar,
  opciones,
  onCambiar,
  previaAbierta,
  onPrevia,
  emitir,
}: {
  cot: CotizacionFacturable;
  /** Lo que se va a emitir de verdad, ya recortado a lo pendiente. */
  lineas: CotizacionFacturable["lineas"];
  tipo: TipoComprobante;
  serie: string;
  fecha: string;
  condicion: string;
  dias: number;
  vencimiento: string | null;
  cuotas: { numero: number; monto: number; vencimiento: string }[];
  totales: { gravada: number; descuento: number; igv: number; total: number };
  observaciones: string;
  /**
   * La O/C tecleada al facturar, que manda sobre la de la cotización.
   *
   * Se pasa aparte y no se lee de `cot` porque `cot` es lo que se cotizó y
   * esto es lo que se está escribiendo ahora. Sin este cable, la previa
   * enseñaba la de la cotización —casi siempre vacía— mientras el comprobante
   * se emitía con la buena: una previa que no enseña lo que va a salir es
   * peor que no tenerla.
   */
  ordenCompra: string;
  emisor: EmisorHoja;
  cuentas: readonly CuentaParaPagar[];
  /**
   * Hay certificado y credenciales SOL.
   *
   * Sin esto la casilla de mandar a SUNAT no se puede marcar, y en vez de
   * deshabilitarla en silencio se dice por qué: con los datos de hoy es el
   * caso normal, y una casilla apagada sin explicación se lee como un fallo.
   */
  puedeEnviar: boolean;
  opciones: OpcionesEmision;
  onCambiar: (o: OpcionesEmision) => void;
  /**
   * La previa la puede abrir también el botón de ARRIBA (14/10). Luis: *«en
   * facturas falta vista previa antes de emitir»* — estaba, pero aquí abajo,
   * al final de la columna, y no se encontraba.
   */
  previaAbierta?: boolean;
  onPrevia?: (abierta: boolean) => void;
  /**
   * Se emite DESDE la previa (20/10). Luis: *«antes de emitir, ¿no sería
   * guardar, así vea la vista previa, y una vez que guarde ya emite?»*. El
   * botón de arriba ya no emite a ciegas: abre esto, y el de aquí abajo es el
   * que gasta el número. Es un botón de envío del formulario de fuera
   * (`form=`), porque el diálogo se pinta en un portal fuera de él.
   */
  emitir?: {
    formId: string;
    listo: boolean;
    emitiendo: boolean;
    /** Por qué no se puede todavía (la guía, sobre todo). */
    motivo: string | null;
    /**
     * Guardarla como borrador desde la previa (176). Willy, 31/10: llenar,
     * ver la vista previa y guardar, para emitirla después.
     */
    guardar?: { onGuardar: () => void; guardando: boolean };
  };
}) {
  const [viendoPropio, setViendoPropio] = React.useState(false);
  const viendo = previaAbierta ?? viendoPropio;
  const cambiarViendo = onPrevia ?? setViendoPropio;

  /*
    Una factura SIN orden de compra del cliente pregunta antes de emitir.

    Luis, 28/12, tras el rechazo de la F002-624 por Línea Pet: *«yo sé que la
    orden de compra del cliente es opcional, pero antes de facturar le diga…
    ¿está seguro que va a emitir una factura sin orden de compra del cliente?
    … así no se olvida, es como una ayuda»*. Sigue siendo opcional (211): es
    una pregunta, no un candado. Solo la factura; la boleta no lleva orden.
  */
  const sinOrden = tipo === "factura" && !ordenCompra.trim();
  const [preguntaSinOrden, setPreguntaSinOrden] = React.useState(false);
  const setViendo = (abierta: boolean) => {
    if (!abierta) setPreguntaSinOrden(false);
    cambiarViendo(abierta);
  };
  /** «No, poner la orden»: cierra la previa y deja el cursor en el campo. */
  const ponerLaOrden = () => {
    setViendo(false);
    window.setTimeout(() => {
      const campo = document.getElementById("fac-oc");
      campo?.scrollIntoView({ block: "center" });
      campo?.focus();
    }, 150);
  };

  /*
    Las guías que se añaden A MANO, además de las de esta cotización.

    Luis, 17/09: *«si ya tiene una guía me trae la guía, y un botón de más si
    quiere agregar manualmente una guía, ya sea generada —input de búsqueda
    inteligente— o una nueva»*. Y Willy lo pidió igual (48:10): *«a veces hay
    que hacer una factura de dos guías»*.

    Van en estado local y no en `cot` porque `cot` es lo que trajo el
    servidor de ESA cotización; esto es lo que está decidiendo quien factura.
    Al marcarlas entran en `opciones.guias` como las demás, así que el resto
    de la pantalla —la previa, el payload— no se entera de la diferencia.
  */
  const [extras, setExtras] = React.useState<
    { id: string; numero: string; fecha: string }[]
  >([]);

  /** Las de la cotización más las añadidas. El orden es el de aparición. */
  const guiasVisibles = [...cot.guias, ...extras];

  /*
    La boleta no retiene NUNCA, y la pantalla lo respeta antes de preguntarlo.

    `comp_boleta_sin_spot` lo prohíbe en la tabla y `emitir_comprobante` fuerza
    el `false` para boletas, así que enseñar la casilla en una boleta sería
    ofrecer algo que la base va a ignorar. Se calcula aquí y no se manda: la
    regla sigue viviendo abajo.
  */
  const puedeRetener = tipo === "factura";
  const retiene = puedeRetener && opciones.retencion;

  /*
    El 3 % está fijo en la pantalla y sale de la configuración al emitir.

    Es el porcentaje del régimen de retenciones del IGV y lleva ahí desde 2014,
    pero está en `configuracion.retencion_porcentaje` porque cambia por norma —
    igual que el umbral de la detracción—. Aquí se usa solo para enseñar el
    número en la previa; el que cuenta es el de la base.
  */
  const retencionPct = 3;

  /*
    El borrador que se pinta.

    Es un `ComprobanteDetalle` armado a mano con lo que hay en pantalla, no
    una lectura de la base: el documento todavía no existe. Lo que sí es real
    es todo lo que lleva dentro —las mismas líneas, los mismos totales y el
    mismo componente—, así que lo que se ve es lo que va a salir.

    El número va con puntos suspensivos a propósito. El correlativo lo asigna
    Postgres al emitir, con bloqueo de fila; inventar aquí «F001-00000007»
    sería enseñar un dato que puede no ser el suyo si alguien emite entre
    medias, y en un documento fiscal eso no es un detalle.
  */
  const borrador: ComprobanteDetalle = {
    id: "",
    tipo,
    serie,
    correlativo: 0,
    numero: `${serie}-·······`,
    cliente_id: cot.cliente_id,
    cliente: cot.cliente,
    cliente_documento: cot.cliente_documento,
    cliente_tipo_documento: cot.cliente_tipo_documento,
    cliente_direccion: cot.cliente_direccion,
    cliente_email: null,
    cotizacion_id: cot.id,
    cotizacion_numero: cot.numero,
    pedido: null,
    orden_compra_cliente: ordenCompra.trim() || null,
    referencia_id: null,
    referencia_numero: null,
    motivo_nota_codigo: null,
    fecha_emision: fecha,
    fecha_vencimiento: vencimiento,
    condicion_pago: condicion,
    dias_credito: dias,
    // En soles (116), los totales en soles con la misma cuenta que la base.
    moneda: cot.moneda,
    tipo_cambio: cot.tipo_cambio,
    pen: (() => {
      if (cot.moneda !== "PEN" || !cot.tipo_cambio) return null;
      const t = totalesDe(enMonedaDocumento(lineas, cot.tipo_cambio));
      return {
        gravada: t.gravada,
        descuento: 0,
        igv: t.igv,
        total: t.total,
        retencion: retiene ? montoRetencion(t.total) : 0,
      };
    })(),
    mostrar_cuenta: opciones.mostrarCuenta,
    // En la previa se arman los números de las marcadas; al emitir salen de
    // la base. El documento los pinta igual en los dos casos.
    guia_numero:
      guiasVisibles
        .filter((g) => opciones.guias.includes(g.id))
        .map((g) => g.numero)
        .join(", ") || null,
    cuotas: cuotas.map((q) => ({
      numero: q.numero,
      fecha_vencimiento: q.vencimiento,
      monto: q.monto,
      pagado: 0,
    })),
    op_gravada: totales.gravada,
    op_exonerada: 0,
    op_inafecta: 0,
    descuento_global: totales.descuento,
    igv: totales.igv,
    total: totales.total,
    /*
      Al emitir lo pone `numero_a_letras` en Postgres. En la previa salía en
      blanco y Luis lo echó en falta (15/10): se usa `montoEnLetras`, el que
      ya va en el XML de SUNAT y escribe igual que la base
      («… CON 83/100 DOLARES AMERICANOS»).
    */
    total_letras: montoEnLetras(
      cot.moneda === "PEN" && cot.tipo_cambio
        ? totalesDe(enMonedaDocumento(lineas, cot.tipo_cambio)).total
        : totales.total,
      cot.moneda === "PEN" ? "SOLES" : "DOLARES AMERICANOS",
    ),
    pagado: 0,
    saldo: totales.total,
    estado: "emitido",
    estado_sunat: "pendiente",
    sunat_codigo_respuesta: null,
    sunat_mensaje: null,
    sunat_enviado_en: null,
    sunat_hash_cdr: null,
    detraccion_aplica: false,
    detraccion_porcentaje: 0,
    detraccion_monto: 0,
    detraccion_codigo: null,
    /*
      En la PREVIA el monto se calcula aquí; al emitir lo calcula la base.

      Son dos sitios para la misma fórmula y es a propósito: el documento
      todavía no existe, así que no hay nada que leer. Lo que se manda a
      emitir sigue siendo solo `aplica` —el porcentaje y el monto los pone
      `emitir_comprobante` con el 3 % de la configuración—, de modo que esta
      cuenta no puede cambiar lo que se guarda. Solo lo que se ve antes.
    */
    retencion_aplica: retiene,
    retencion_monto: retiene ? Math.round(totales.total * retencionPct) / 100 : 0,
    vendedor: null,
    observaciones: observaciones.trim() || null,
    motivo_anulacion: null,
    creado_en: fecha,
    lineas: lineas.map((l, i): LineaComprobante => ({
      id: `previa-${i}`,
      producto_id: l.producto_id,
      codigo: l.codigo,
      marca: null,
      descripcion: l.descripcion,
      unidad: l.unidad,
      cantidad: l.cantidad,
      valor_unitario: l.valor_unitario,
      descuento_pct: l.descuento_pct,
      importe: l.importe,
    })),
  };

  return (
    <section className="card elev-1 flex flex-col gap-4 p-5">
      <div>
        <h2 className="text-xl font-bold">Cómo va a salir</h2>
        <p className="text-sm text-[var(--fg-muted)]">
          Una vez emitido, el número se gasta y solo se corrige con una nota de
          crédito. Mira cómo va a quedar.
        </p>
      </div>

      {/*
        Las guías que ampara, arriba del todo.

        Willy, 16/09 (48:10): *«a veces hay que hacer una factura de dos
        guías: seis o dos guías y tienen una sola factura»*. Es el caso normal
        de esta casa —el pedido sale en dos despachos y se factura una vez— y
        hasta hoy no había dónde anotarlo. Peor: `guia_id` existía desde la
        002 y la Server Action **no la mandaba nunca**, así que ninguna
        factura tenía guía y el rótulo del documento no salía jamás.

        Van marcadas de entrada, no sin marcar: lo normal es facturar lo que
        se despachó. Y van como una LISTA y no como un desplegable con «+
        agregar otra», porque con dos o tres guías la lista se lee de un
        vistazo y el desplegable obliga a abrirlo para saber cuáles hay.

        Y si no hay ninguna emitida, esto YA NO se esconde: se dice, y se dice
        que sin ella no se factura.

        La primera versión lo daba por opcional —«no todas las ventas pasan por
        guía, la de mostrador se factura y se lleva»— y eso era mío, no de
        Willy. Luis, 17/09: *«no debería emitir la factura si no tengo la guía
        hecha; la guía va sujeta a la cotización, si no, no deja facturar»*. El
        orden guía→factura es decisión de Willy y está en la primera página del
        proyecto.
      */}
      {guiasVisibles.length > 0 ? (
        <div className="rounded-md border border-[var(--border)] p-3">
          <p className="text-sm font-medium">
            {guiasVisibles.length === 1
              ? "Guía de remisión que ampara"
              : "Guías de remisión que ampara"}
          </p>
          <p className="mt-0.5 text-sm text-[var(--fg-muted)]">
            Sus números salen impresos en el comprobante.
          </p>
          <div className="mt-2 flex flex-col gap-1">
            {guiasVisibles.map((g) => {
              const marcada = opciones.guias.includes(g.id);
              return (
                <label
                  key={g.id}
                  className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-sm px-1 text-sm hover:bg-[var(--surface-2)]"
                >
                  <input
                    type="checkbox"
                    checked={marcada}
                    onChange={(e) =>
                      onCambiar({
                        ...opciones,
                        guias: e.target.checked
                          ? [...opciones.guias, g.id]
                          : opciones.guias.filter((x) => x !== g.id),
                      })
                    }
                    className="size-4 shrink-0 accent-brand-600"
                  />
                  <span className="font-medium">{g.numero}</span>
                  <span className="text-[var(--fg-muted)]">{formatearFecha(g.fecha)}</span>
                </label>
              );
            })}
          </div>

          {/*
            El «+», que es lo que pidió Luis.

            Busca entre las guías EMITIDAS del mismo cliente, no solo las de
            esta cotización: es justo el caso que faltaba —una factura que
            ampara una guía salida de otro pedido del mismo cliente—, y la base
            ya lo permite desde la 084, que solo exige el mismo cliente.
          */}
          <BuscadorDeGuias
            clienteId={cot.cliente_id}
            cotizacionId={cot.id}
            yaPuestas={guiasVisibles.map((g) => g.id)}
            onElegir={(g) => {
              setExtras((xs) => [...xs, g]);
              onCambiar({ ...opciones, guias: [...opciones.guias, g.id] });
            }}
          />
        </div>
      ) : null}

      {/* La retención ya no se marca aquí: se elige ARRIBA, lo primero
          (14/10, Willy: «lo primero que tengo que activar es el botón con
          retención o sin retención»). La previa de abajo la respeta. */}

      {/* Un interruptor y no una casilla (20/10, Luis: «falta un botón de
          activar o desactivar si quiere que vaya su número de cuenta»): el
          mismo que la retención, con su palabra al lado. */}
      <InterruptorCuentas
        id="fac-cuentas-sw"
        activo={opciones.mostrarCuenta}
        onCambiar={(v) => onCambiar({ ...opciones, mostrarCuenta: v })}
        sinCuentas={cuentas.length === 0}
      />

      {/*
        Sin certificado, una nota y no una casilla gris deshabilitada: Luis,
        mirando el teléfono el 02/10, dijo de unas así que «parecían rotas».
        No hay nada que elegir, solo algo que saber (revisión por módulos del
        02/10).
      */}
      {!puedeEnviar ? (
        <p className="rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm">
          <span className="font-medium">No se manda a SUNAT al emitir.</span>{" "}
          <span className="text-[var(--fg-muted)]">
            Falta el certificado y las credenciales SOL. Se emite igual y queda
            pendiente: se envía después desde su ficha.
          </span>
        </p>
      ) : null}

      {puedeEnviar ? (
      <Casilla
        marcada={opciones.enviarSunat}
        onCambiar={(v) => onCambiar({ ...opciones, enviarSunat: v })}
        titulo="Mandarlo a SUNAT al emitir"
        detalle="Si no lo marcas, queda emitido y pendiente: se manda después desde su ficha."
      />
      ) : null}

      <Button type="button" variant="outline" onClick={() => setViendo(true)}>
        <IconoOjo />
        Ver cómo va a quedar
      </Button>

      <Dialog open={viendo} onOpenChange={setViendo}>
        {/* Ancho de hoja: la previa no sirve si el documento sale comprimido
            a la mitad, porque justo lo que se viene a comprobar es si algo
            —las cuentas, sin ir más lejos— ocupa demasiado. */}
        {/*
          En columna y sin deslizarse ella: solo se desliza el papel.

          En el celular (Luis, 29/10: «la vista previa por celular rompe el
          diseño») el diálogo medía más que la pantalla —cabecera, interruptor,
          70 % de alto de papel y el pie— y «Sí, emitir» y «Volver a corregir»
          quedaban DEBAJO del borde: a 390 × 844 el pie empezaba en el píxel
          890. Para llegar a ellos había que deslizar el papel hasta el final y
          luego el diálogo, dos desplazamientos anidados que nadie adivina. Así
          la cabecera y el pie se quedan fijos y el papel toma lo que sobra. En
          escritorio el tope del 70 % sigue (`sm:`), y se ve igual que antes.
        */}
        <DialogContent className="flex max-w-4xl flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>Así va a salir</DialogTitle>
          </DialogHeader>
          {/* También aquí: se ve el papel cambiar al pulsarlo. */}
          <div className="border-b border-[var(--border)] px-4 py-2">
            <InterruptorCuentas
              id="fac-cuentas-sw-previa"
              activo={opciones.mostrarCuenta}
              onCambiar={(v) => onCambiar({ ...opciones, mostrarCuenta: v })}
              sinCuentas={cuentas.length === 0}
            />
          </div>
          <DialogBody className="min-h-0 flex-1 overflow-y-auto bg-[var(--surface-2)] p-4 sm:max-h-[70vh]">
            {/* La hoja se desliza de lado DENTRO de su caja, como en la
                «Vista previa» de la ficha: sin esto se deslizaba el cuerpo
                entero, y la nota de abajo se iba con ella. */}
            <div className="overflow-x-auto">
              <DocumentoComprobante
                c={borrador}
                emisor={emisor}
                cuentas={opciones.mostrarCuenta ? cuentas : []}
              />
            </div>
            <p className="mt-3 text-center text-sm text-[var(--fg-muted)]">
              El número y el importe en letras se asignan al emitir. Todo lo
              demás es lo que va a salir impreso.
            </p>
          </DialogBody>
          {emitir ? (
            /* En el celular, el aviso en su renglón y los dos botones a lo
               ancho, mitad y mitad: un botón de 130 px arrinconado a la
               derecha es el que menos se ve, y es el que gasta el número. */
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] px-4 py-3">
              {emitir.motivo ? (
                <p className="w-full text-base font-medium text-[var(--warn)] sm:mr-auto sm:w-auto">{emitir.motivo}</p>
              ) : preguntaSinOrden ? (
                <p
                  role="alert"
                  className="flex w-full items-start gap-2 text-base font-medium text-[var(--warn)] sm:mr-auto sm:w-auto sm:max-w-xl"
                >
                  <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  <span>
                    Esta factura va <strong>sin orden de compra del cliente</strong>. Algunos clientes la
                    rechazan sin ella. ¿Seguro que la emites así?
                  </span>
                </p>
              ) : (
                <p className="w-full text-sm text-[var(--fg-muted)] sm:mr-auto sm:w-auto">
                  Al emitir se gasta el número {serie} y ya no se puede cambiar.
                </p>
              )}
              {preguntaSinOrden ? (
                <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={ponerLaOrden}>
                  No, poner la orden
                </Button>
              ) : (
                <Button type="button" variant="outline" className="flex-1 sm:flex-none" onClick={() => setViendo(false)}>
                  Volver a corregir
                </Button>
              )}
              {emitir.guardar && !preguntaSinOrden ? (
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 sm:flex-none"
                  onClick={emitir.guardar.onGuardar}
                  disabled={emitir.guardar.guardando || emitir.emitiendo}
                >
                  <Save className="size-[18px] shrink-0" aria-hidden="true" />
                  {emitir.guardar.guardando ? "Guardando…" : "Guardar borrador"}
                </Button>
              ) : null}
              {sinOrden && !preguntaSinOrden ? (
                // Primero pregunta; el que emite es el de abajo.
                <Button
                  type="button"
                  disabled={!emitir.listo}
                  className="flex-1 sm:flex-none"
                  onClick={() => setPreguntaSinOrden(true)}
                >
                  {`Sí, emitir ${serie}`}
                </Button>
              ) : (
                <Button type="submit" form={emitir.formId} disabled={!emitir.listo} className="flex-1 sm:flex-none">
                  {emitir.emitiendo ? "Emitiendo…" : preguntaSinOrden ? "Sí, emitir sin orden" : `Sí, emitir ${serie}`}
                </Button>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}

/** Imprimir o no los números de cuenta, con su palabra al lado. */
function InterruptorCuentas({
  id,
  activo,
  onCambiar,
  sinCuentas,
}: {
  id: string;
  activo: boolean;
  onCambiar: (v: boolean) => void;
  sinCuentas: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-[var(--border)] p-3">
      <label htmlFor={id} className="flex min-w-0 cursor-pointer flex-col">
        <span className="text-sm font-semibold">Números de cuenta en la factura</span>
        <span className="text-sm text-[var(--fg-muted)]">
          {sinCuentas
            ? "No hay cuentas cargadas: aunque lo actives, no saldría ninguna."
            : activo
              ? "Salen al pie, para que el cliente sepa dónde pagar."
              : "No salen."}
        </span>
      </label>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-sm font-semibold ${activo ? "text-brand-700 dark:text-brand-300" : "text-[var(--fg-muted)]"}`}>
          {activo ? "Sí van" : "No van"}
        </span>
        <Switch id={id} tamano="lg" checked={activo} onCheckedChange={onCambiar} />
      </div>
    </div>
  );
}

/**
 * Una casilla con su explicación debajo.
 *
 * Toda la fila es pulsable y mide 44 px de alto: un cuadrito de 16 px es un
 * blanco imposible para Willy, y el texto de al lado no era pulsable — así que
 * el único sitio donde funcionaba el clic era el peor de todos.
 */
function Casilla({
  marcada,
  deshabilitada,
  onCambiar,
  titulo,
  detalle,
}: {
  marcada: boolean;
  deshabilitada?: boolean;
  onCambiar: (v: boolean) => void;
  titulo: string;
  detalle: string;
}) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-[var(--border)] p-3 transition-colors ${
        deshabilitada
          ? "cursor-not-allowed opacity-60"
          : "hover:bg-[var(--surface-2)]"
      }`}
    >
      <input
        type="checkbox"
        checked={marcada}
        disabled={deshabilitada}
        onChange={(e) => onCambiar(e.target.checked)}
        // `accent-brand-600`, la clase de Tailwind. La marca es una escala de
        // Tailwind y no un token CSS: escribirla como variable la deja sin
        // declarar, y el guardián de tokens lo tumba —a mí me lo tumbó—.
        // Aquí no se puede ni citar la forma mala: ese test escanea el
        // archivo entero, comentarios incluidos.
        className="mt-0.5 size-5 shrink-0 accent-brand-600"
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium">{titulo}</span>
        <span className="block text-sm text-[var(--fg-muted)]">{detalle}</span>
      </span>
    </label>
  );
}

function IconoOjo() {
  return <Eye aria-hidden="true" className="size-[18px] shrink-0" />;
}

/**
 * El «+» para amparar una guía que no salió de esta cotización.
 *
 * Luis, 17/09: *«un botón de más si quiere agregar manualmente una guía, ya sea
 * generada —input de búsqueda inteligente— o una nueva»*.
 *
 * ---------------------------------------------------------------------------
 * Por qué una lista filtrable y no un campo donde teclear el número
 * ---------------------------------------------------------------------------
 * Porque el número de guía es lo que se IMPRIME en un documento fiscal. Un
 * campo libre admite `T001-2` o un número que no existe, y eso no se descubre
 * hasta que el cliente reclama. Eligiendo de la lista, lo que entra es un id
 * real de una guía real, emitida y de este cliente — y la base lo vuelve a
 * comprobar al vincular.
 *
 * Se teclea igual: el campo filtra por número o por cotización, que es como se
 * busca de verdad («la del pedido de agosto»).
 */
function BuscadorDeGuias({
  clienteId,
  cotizacionId,
  yaPuestas,
  onElegir,
}: {
  clienteId: string;
  cotizacionId: string;
  yaPuestas: string[];
  onElegir: (g: { id: string; numero: string; fecha: string }) => void;
}) {
  const [abierto, setAbierto] = React.useState(false);
  const [cargando, iniciar] = React.useTransition();
  const [todas, setTodas] = React.useState<GuiaDelCliente[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [texto, setTexto] = React.useState("");

  // Se piden al ABRIR y no al montar: la mayoría de las facturas se emiten sin
  // tocar esto, y sería una consulta por cada pantalla para nada.
  function abrir() {
    setAbierto(true);
    if (todas !== null) return;
    iniciar(async () => {
      const r = await buscarGuiasDelCliente(clienteId);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setTodas(r.datos);
    });
  }

  const busca = texto.trim().toLowerCase();
  const candidatas = (todas ?? [])
    .filter((g) => !yaPuestas.includes(g.id))
    .filter(
      (g) =>
        !busca ||
        g.numero.toLowerCase().includes(busca) ||
        (g.cotizacion ?? "").toLowerCase().includes(busca),
    );

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={abrir}
        className="mt-2 inline-flex h-control-md items-center gap-1.5 rounded-md border border-[var(--border)] px-3 text-sm font-medium transition-colors hover:bg-[var(--surface-2)]"
      >
        <Plus className="size-4 shrink-0" aria-hidden="true" />
        Añadir otra guía
      </button>
    );
  }

  return (
    <div className="mt-3 border-t border-[var(--border-soft)] pt-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Buscar otra guía de este cliente</span>
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Por número de guía o de cotización…"
          aria-label="Buscar una guía de este cliente"
          autoFocus
          className={`${campoBase} h-control-md px-3 text-sm`}
        />
      </label>

      {cargando ? (
        <p className="anim-latido mt-2 text-sm text-[var(--fg-muted)]">
          Trayendo sus guías…
        </p>
      ) : null}

      {error ? (
        <p className="mt-2 rounded-sm border border-[var(--danger)] bg-[var(--danger-bg)] p-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {todas !== null && candidatas.length === 0 && !cargando ? (
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          {todas.length === 0
            ? "Este cliente no tiene ninguna otra guía emitida."
            : "Ninguna guía coincide, o ya están todas puestas."}
        </p>
      ) : null}

      <div className="mt-2 flex max-h-48 flex-col gap-1 overflow-y-auto">
        {candidatas.map((g) => (
          <button
            key={g.id}
            type="button"
            // Una guía ya amparada por otro comprobante NO se puede volver a
            // facturar: sería cobrar dos veces el mismo despacho. Se enseña
            // apagada y con el motivo, porque esconderla llevaría a emitir
            // otra guía creyendo que esta se perdió.
            disabled={g.yaFacturada}
            onClick={() => {
              onElegir({ id: g.id, numero: g.numero, fecha: g.fecha });
              setAbierto(false);
              setTexto("");
            }}
            className="flex min-h-9 items-center gap-2.5 rounded-sm px-2 text-left text-sm transition-colors enabled:hover:bg-[var(--surface-2)] disabled:opacity-60"
          >
            <span className="font-medium">{g.numero}</span>
            <span className="text-[var(--fg-muted)]">{formatearFecha(g.fecha)}</span>
            {g.cotizacion ? (
              <span className="text-[var(--fg-muted)]">· {g.cotizacion}</span>
            ) : null}
            {g.yaFacturada ? (
              <span className="ml-auto text-[var(--warn)]">ya facturada</span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Dos botones con borde y no dos enlaces subrayados: Willy tiene que
          ver que se pulsan (CLAUDE.md §1; revisión por módulos del 02/10). */}
      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            setAbierto(false);
            setTexto("");
          }}
          className={buttonVariants({ variant: "outline", size: "md" })}
        >
          Cerrar la búsqueda
        </button>
        {/*
          «O una nueva», que es la otra mitad de lo que pidió Luis.

          Dice que se SALE de aquí, porque se sale: esta pantalla no ha emitido
          nada —el correlativo no se gasta hasta pulsar Emitir— pero lo tecleado
          en ella, la orden de compra y las observaciones, se pierde. Es mejor
          decirlo en el enlace que descubrirlo al volver.
        */}
        <Link
          href={`/guias/nueva?cotizacion=${cotizacionId}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "md" }),
            "h-auto min-h-[2.375rem] whitespace-normal py-2 text-center",
          )}
        >
          ¿No está? Preparar una guía nueva (sales de aquí)
        </Link>
      </div>
    </div>
  );
}
