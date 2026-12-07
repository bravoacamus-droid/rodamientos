"use client";

import { useState, useTransition } from "react";
/*
  Los iconos salen de lucide, no de `<path>` escritos a mano.

  Luis, 16/09: *«hay que poner buenos iconos, la ✕ y todo eso; tiene que verse
  bien, que todo calce, que tenga buena lógica, porque no es más que un CRUD
  que se repite»*.

  Y esa última frase es el argumento entero. Esta pantalla tenía cinco iconos
  dibujados a mano y dos flechas que eran **caracteres de texto** —«↑», «↓»—,
  así que ni el grosor del trazo ni el tamaño ni el centrado coincidían con
  los de las otras diez pantallas, que ya usaban lucide. Un lápiz de trazo 2
  al lado de una flecha tipográfica no se lee como un juego de botones: se lee
  como una pantalla a medio hacer.

  La librería ya estaba en `package.json` y en el propio menú del sistema de
  diseño. Era otra pieza puesta sin usar.
*/
import {
  ArrowLeftRight,
  Boxes,
  ChevronDown,
  CornerDownRight,
  ChevronUp,
  DollarSign,
  History,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  SquareArrowOutUpRight,
  Trash2,
  Ban,
  PackageCheck,
  PackagePlus,
  RotateCcw,
  Ruler,
  Scale,
  StickyNote,
} from "lucide-react";
import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  SelectNativo,
  Textarea,
} from "@rodatech/ui";

import { historialDe, sustitutosPara, type Sustituto, type VentaAnterior } from "../../acciones/buscar";
import { AnalizarCompra } from "./analizar-compra";
import { OtrosPedidos } from "../otros-pedidos";
import type { DemandaProducto } from "../../dominio/demanda";
import { EditarArticulo } from "./editar-articulo";
import { PreciosYStock } from "./precios-y-stock";
import { DialogoKit } from "./dialogo-kit";
import { DialogoStock } from "@/modules/productos/ui/dialogo-stock";
import type { Accion, LineaConstructor } from "../../dominio/constructor";
import { revisionDe } from "../../dominio/constructor";
import { margenSobreCosto, resumirConAlmacen } from "../../dominio/compra-linea";
import { situacionDeLinea } from "../../dominio/situacion-linea";
import {
  DIAS_POR_DEFECTO,
  DISPONIBILIDADES,
  ETIQUETA_DISPONIBILIDAD,
  prometeDeMas,
  type Disponibilidad,
} from "../../dominio/disponibilidad";
import { importeLinea } from "../../dominio/totales";
import { unidadLegible } from "../../dominio/unidades";
import { admiteDecimales, pasoCantidad } from "@/lib/cantidad";
import {
  UNIDADES_LARGO,
  cantidadDePiezas,
  esUnidadLargo,
  nombreDeLargo,
  piezasDe,
  precioDePieza,
  sePuedeContarEnPiezas,
  textoLargo,
  textoPiezas,
  valorUnitarioDePieza,
  type UnidadLargo,
} from "@/lib/medida";

/**
 * Una línea de la cotización.
 *
 * Concentra la negociación, que es donde Willy pierde o gana el margen:
 *
 *   - El precio y el descuento se pueden bajar libremente, pero el piso se
 *     pinta EN VIVO. Impedir la tecla obliga a adivinar dónde está el límite;
 *     verlo se lo enseña.
 *   - Cuando la línea rompe el piso se dice cuánto falta y cuál es el descuento
 *     máximo que sí cabe. Un "no puedes" sin número no sirve para negociar.
 *   - Si no hay stock, se ofrecen sustitutos ahí mismo (49:56).
 *   - El histórico dice a cuánto se le vendió ANTES a este cliente.
 */

const dolar = (n: number) =>
  n.toLocaleString("es-PE", { style: "currency", currency: "USD" });

interface PropsLinea {
  linea: LineaConstructor;
  /** El ítem de la línea: «1», «1.1», «2»… (169). */
  numero: string;
  /** Lo que diría «Añadir como …» en sus alternativas: «1.3». */
  numeroAlternativa: string;
  /** Las flechas, ya resueltas por grupos (169). */
  puedeSubir: boolean;
  puedeBajar: boolean;
  /** En qué ítem está ya cada producto de la cotización, para avisarlo. */
  enLaCotizacion: Map<string, string>;
  clienteId: string | null;
  mostrarDescuento: boolean;
  despachar: (a: Accion) => void;
  /** Gerencia, admin y compras: los que pueden cambiar un kit (25/09). */
  puedeEditarKit?: boolean;
  /** Gerencia y admin: los que pueden cuadrar el stock (06/10). */
  puedeAjustarStock?: boolean;
  /** Quién más pide este producto (09/10). */
  demanda?: DemandaProducto;
  cotizacionActual?: string | null;
  /**
   * La línea no está en el catálogo (05/11): abre el alta con sus datos y,
   * al crear, la enlaza. Sin esto no se puede aprobar (193).
   */
  onRegistrar?: () => void;
  /**
   * Fila de tabla o tarjeta (revisión de diseño del 02/10). Es el mismo
   * componente y no dos: la línea lleva sus diálogos, sus paneles y sus
   * cargas, y duplicarlos sería tener dos líneas que se pueden desalinear.
   */
  vista?: "fila" | "tarjeta";
}

/** La línea como tarjeta, para cuando la tabla no cabe. */
export function TarjetaLinea(props: Omit<PropsLinea, "vista">) {
  return <FilaLinea {...props} vista="tarjeta" />;
}

export function FilaLinea({
  linea,
  numero,
  numeroAlternativa,
  puedeSubir,
  puedeBajar,
  enLaCotizacion,
  clienteId,
  mostrarDescuento,
  despachar,
  puedeEditarKit = false,
  puedeAjustarStock = false,
  vista = "fila",
  demanda,
  cotizacionActual = null,
  onRegistrar,
}: PropsLinea) {
  /** El cuadre de stock, sin salir de la cotización (06/10). */
  const [cuadrando, setCuadrando] = useState(false);
  const [panel, setPanel] = useState<"ninguno" | "sustitutos" | "historial">("ninguno");
  const [editando, setEditando] = useState(false);
  /** El kit, visto o editado sin salir de la cotización (25/09). */
  const [viendoKit, setViendoKit] = useState<false | "ver" | "editar">(false);
  /** El diálogo de precios y stock (17/09). */
  const [viendo, setViendo] = useState(false);
  /** «Analizar precio de compra» (09/10). */
  const [analizando, setAnalizando] = useState(false);

  // Un kit se trata como kit, no como producto (Luis, 25/09).
  const esKit = Boolean(linea.esKit && linea.productoId);
  const abrirKit = (modo: "ver" | "editar") => setViendoKit(modo);
  const verPreciosYStock = () => (esKit ? setViendoKit("ver") : setViendo(true));
  const [sustitutos, setSustitutos] = useState<Sustituto[]>([]);
  const [historial, setHistorial] = useState<VentaAnterior[]>([]);
  const [cargando, iniciar] = useTransition();

  const revision = revisionDe(linea);
  /*
    Una alternativa (169) se distingue por su número —1.1— y por esta marca,
    con su palabra: una sangría sola no le dice nada a quien no sabe que
    existe. Lo demás de la línea es igual que cualquier otra, porque lo es.
  */
  const esAlternativa = Boolean(linea.alternativaDe);
  const marcaAlternativa = esAlternativa ? (
    <span className="flex items-center gap-1 whitespace-nowrap text-sm font-medium text-[var(--info)]">
      <CornerDownRight className="size-4 shrink-0" aria-hidden />
      Alternativa de {numero.split(".")[0]}
    </span>
  ) : null;
  /** Al editar un pedido aprobado, la línea que el cliente no quiso (114). */
  const excluida = linea.confirmada === 0;
  const avisoExcluida = (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-semibold text-[var(--danger)]">
        No lo quiso: no se compra, no se despacha ni se factura.
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => despachar({ tipo: "incluir", key: linea.key, incluida: true })}
        className="gap-1.5"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Volver a incluir
      </Button>
    </div>
  );

  /*
    El costo de la línea y lo que deja, a la vista (09/10).

    Luis: *«una vez que tenga todos los precios de costo de cada uno, podemos
    poner una lista ahí, antes del final, el precio de costo, porque él después
    le suma el margen de ganancia»*. Una línea del catálogo sin analizar lleva
    el botón en color: es lo que hay que hacer antes de mandarla.
  */
  const puedeAnalizar = linea.productoId !== null && !esKit;
  // 210: lo que lo comprado no cubre lo pone el almacén; no es lo que «falta».
  const compra = resumirConAlmacen(linea.cantidad, linea.proveedores, {
    stock: linea.stock,
    costo: linea.costoAlmacen ?? 0,
    comprarIgual: linea.comprarIgual,
  });
  const analizada = compra.costo !== null;
  /*
    De dónde sale (04/11): con el almacén alcanzando, sale del almacén aunque
    haya un análisis de antes —el stock llegó después—, salvo «Comprar igual».
  */
  const situacion = situacionDeLinea({
    productoId: linea.productoId,
    esKit,
    necesita: linea.confirmada ?? linea.cantidad,
    stock: linea.stock,
    analizada,
    comprarIgual: linea.comprarIgual ?? false,
  });
  const nombreCompra =
    linea.proveedores.filter((p) => p.cantidad > 0).length === 1
      ? linea.proveedores.find((p) => p.cantidad > 0)?.nombre.split(" ")[0]
      : `${linea.proveedores.filter((p) => p.cantidad > 0).length} proveedores`;
  const neto = linea.valorUnitario * (1 - linea.descuentoPct / 100);
  const margenLinea = margenSobreCosto(neto, linea.costoUnitario > 0 ? linea.costoUnitario : null);
  const celdaCosto = (
    <div className="flex flex-col items-start gap-1">
      {analizada || linea.costoUnitario > 0 ? (
        <span className="tabular font-semibold">{dolar(linea.costoUnitario)}</span>
      ) : null}
      {margenLinea !== null ? (
        <span
          className={`text-sm font-medium ${margenLinea < 0 ? "text-[var(--danger)]" : margenLinea < 0.15 ? "text-[var(--warn)]" : "text-[var(--ok)]"}`}
        >
          {margenLinea < 0 ? "pierdes" : "ganas"} {Math.abs(margenLinea * 100).toFixed(2)} %
        </span>
      ) : null}
      {puedeAnalizar ? (
        situacion === "almacen_con_analisis" ? (
          /*
            Se analizó cuando no había y luego llegó (Luis, 04/11: «que
            automáticamente se actualice y tome el stock»). Sale del almacén;
            el análisis queda a la vista, y «Comprar igual» lo reactiva.
          */
          <span className="flex flex-col items-start gap-0.5">
            <span className="rounded-sm bg-[var(--ok-bg)] px-1.5 py-0.5 text-sm font-medium text-[var(--ok)]">
              Del almacén · ya hay {linea.stock}
            </span>
            <span className="text-sm text-[var(--fg-muted)]">
              El análisis ({nombreCompra}) queda de referencia.
            </span>
            <Button
              type="button"
              variant="link"
              onClick={() => despachar({ tipo: "comprarIgual", key: linea.key, valor: true })}
              className="text-sm"
            >
              Comprar igual
            </Button>
          </span>
        ) : analizada ? (
          <span className="flex flex-col items-start gap-0.5">
            <Button type="button" variant="link" onClick={() => setAnalizando(true)} className="text-sm">
              {nombreCompra}
              {compra.delAlmacen > 0 ? ` + ${compra.delAlmacen} del almacén` : ""}
              {compra.falta > 0 ? ` · faltan ${compra.falta}` : ""}
            </Button>
            {linea.comprarIgual && linea.stock > 0 ? (
              // Se compra teniendo: que se vea, y que se pueda deshacer.
              <>
                <span className="text-sm font-medium text-[var(--info)]">Comprar igual · hay {linea.stock}</span>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => despachar({ tipo: "comprarIgual", key: linea.key, valor: false })}
                  className="text-sm"
                >
                  Usar el stock
                </Button>
              </>
            ) : null}
          </span>
        ) : situacion === "almacen" ? (
          /*
            El almacén alcanza (02/11). Moisés, con Willy en vivo: *«si está
            usando el stock ya no debería salirle el analizar costo»*. No es
            algo pendiente: sale del almacén, con su costo. Si aun así quiere
            comprar, «Comprar igual» abre el análisis.
          */
          <span className="flex flex-col items-start gap-0.5">
            <span className="rounded-sm bg-[var(--ok-bg)] px-1.5 py-0.5 text-sm font-medium text-[var(--ok)]">
              Del almacén
            </span>
            <Button type="button" variant="link" onClick={() => setAnalizando(true)} className="text-sm">
              Comprar igual
            </Button>
          </span>
        ) : (
          <Button type="button" variant="accent" size="sm" onClick={() => setAnalizando(true)} className="gap-1 whitespace-nowrap">
            <Scale className="size-4" aria-hidden="true" />
            Analizar
          </Button>
        )
      ) : null}
    </div>
  );
  const importe = importeLinea({
    cantidad: linea.cantidad,
    valorUnitario: linea.valorUnitario,
    descuentoPct: linea.descuentoPct,
  });
  const noAlcanza = linea.productoId !== null && linea.stock < linea.cantidad;
  // «Sin stock» y «no alcanza» no son lo mismo, y decirlo mal cambia la
  // decisión: con 20 de 30 se vende lo que hay y se compra el resto; con 0 hay
  // que salir a buscarlo entero. La pantalla ponía «sin stock» en los dos.
  const sinNada = noAlcanza && linea.stock <= 0;

  // Abren siempre, sin alternar. El toggle tenía sentido cuando el botón era
  // el mismo enlace que abría y cerraba el panel de debajo; con un diálogo se
  // cierra con la equis o con Escape, y un botón que a veces no hace nada
  // visible se siente roto.
  const abrirSustitutos = () => {
    setPanel("sustitutos");
    if (sustitutos.length > 0 || !linea.productoId) return;
    iniciar(async () => {
      const r = await sustitutosPara(linea.productoId as string);
      if (r.ok) setSustitutos(r.datos);
    });
  };

  /*
    Cuántas ventas se han pedido. Willy quiso cinco y un «ver más» (50:01).

    Se guarda el NÚMERO y no un booleano de «ya pedí más» porque el panel se
    cierra y se vuelve a abrir mientras se cotiza, y quien ya desplegó las 25
    no quiere que se le vuelvan a esconder.
  */
  const [cuantasVentas, setCuantasVentas] = useState(5);

  const traerHistorial = (limite: number) => {
    if (!linea.productoId) return;
    setCuantasVentas(limite);
    iniciar(async () => {
      const r = await historialDe(linea.productoId as string, clienteId, limite);
      if (r.ok) setHistorial(r.datos);
    });
  };

  /** ¿Alguna de las ventas que llegaron es de ESTE cliente? */
  const hayDelCliente = historial.some((v) => v.mismo_cliente);

  const abrirHistorial = () => {
    setPanel("historial");
    if (historial.length > 0 || !linea.productoId) return;
    traerHistorial(cuantasVentas);
  };

  /*
    Las piezas de la línea que se pintan igual en la fila de la tabla y en
    la tarjeta del teléfono. Salen de aquí para que las dos editen lo mismo
    con el mismo código: un campo copiado acaba comportándose distinto.
  */
  /*
    Una línea sin producto del catálogo (venida de SIMPLE, o de un clon de
    una de SIMPLE). Luis, 05/11: *«debería salir en la cotización un botón de
    guardar el producto, registrar el producto nuevo»*. En rojo y con su
    palabra: es lo que impide aprobarla.
  */
  const registrar =
    !linea.productoId && onRegistrar ? (
      <Button
        type="button"
        variant="outline"
        onClick={onRegistrar}
        className="mt-1 h-9 gap-1.5 whitespace-nowrap border-[var(--danger)] text-[var(--danger)] hover:border-[var(--danger)] hover:bg-[var(--danger-bg)]"
      >
        <PackagePlus className="size-4" aria-hidden="true" />
        Registrar producto
      </Button>
    ) : null;

  const textoStock = !linea.productoId ? (
    <span className="text-sm font-medium text-[var(--danger)]">no está en el catálogo</span>
  ) : (
    <>
      <span
        className={`text-sm ${noAlcanza ? "font-medium text-[var(--warn)]" : "text-[var(--fg-muted)]"}`}
      >
        {sinNada
          ? "sin stock"
          : noAlcanza
            ? `solo ${linea.stock}`
            : `stock ${linea.stock}`}
      </span>
    </>
  );

  const campoCantidad = (
    <>
      {/* Decimales solo si la unidad se mide (16/11): 3.5 metros sí, 3.5
          rodamientos no. El reducer ajusta lo tecleado a la unidad. */}
      <Input
        type="number"
        min={0}
        step={pasoCantidad(linea.unidad)}
        inputMode={admiteDecimales(linea.unidad) ? "decimal" : "numeric"}
        value={linea.cantidad}
        onChange={(e) =>
          despachar({ tipo: "cantidad", key: linea.key, valor: Number(e.target.value) })
        }
        className="min-w-[4.5rem] text-right tabular"
        aria-label={`Cantidad de ${linea.codigo}`}
      />
    </>
  );

  const campoEntrega = (
    <>
      <SelectNativo
        value={linea.disponibilidad}
        onChange={(e) =>
          despachar({
            tipo: "disponibilidad",
            key: linea.key,
            // El `as` es honesto: las opciones del select SON el enum.
            valor: e.target.value as Disponibilidad,
          })
        }
        // Sin `min-w`, la columna lo estrechaba hasta dejar «Inmedia» y
        // media flecha: una promesa de entrega a medio leer.
        className="h-control-sm min-w-[7rem] text-sm"
        aria-label={`Disponibilidad de ${linea.codigo}`}
      >
        {DISPONIBILIDADES.map((d) => (
          <option key={d} value={d}>
            {ETIQUETA_DISPONIBILIDAD[d]}
          </option>
        ))}
      </SelectNativo>

      {linea.disponibilidad !== "inmediata" ? (
        <div className="mt-1 flex items-center gap-1">
          <Input
            type="number"
            min={1}
            max={365}
            step="1"
            // El plazo habitual se ENSEÑA como valor, en negro, y no como
            // marcador gris: con el «15» en gris claro y la caja de 56 px,
            // Willy creyó que no se podía cambiar (06/10).
            value={linea.diasEntrega ?? DIAS_POR_DEFECTO[linea.disponibilidad] ?? ""}
            onChange={(e) =>
              despachar({
                tipo: "diasEntrega",
                key: linea.key,
                // Vaciar la caja vuelve al plazo habitual, no a cero.
                valor: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            className="h-control-sm w-20 text-right tabular text-base"
            aria-label={`Días de entrega de ${linea.codigo}`}
          />
          <span className="text-sm text-[var(--fg-muted)]">días</span>
        </div>
      ) : null}

      {/* Prometer «inmediata» sin stock no se bloquea —Willy consigue en
          el día casi todo lo que no tiene— pero sí se dice: lo que salga
          en esa columna es una promesa impresa. */}
      {prometeDeMas(linea.disponibilidad, linea.cantidad, linea.stock) ? (
        /*
          El aviso, corto.

          Decía «sin stock para prometer entrega inmediata»: cuarenta
          caracteres dentro de una columna estrecha, que en la pantalla de
          Willy se partían en CUATRO renglones y estiraban la fila entera.
          La frase completa se queda en el `title`, para quien pase el
          ratón; lo que se lee de un vistazo es que algo va mal, y eso cabe
          en dos palabras. La columna de al lado ya dice qué se prometió.
        */
        <span
          className="mt-1 block text-sm font-medium text-[var(--warn)]"
          title={
            sinNada
              ? "No hay stock para prometer entrega inmediata"
              : `Solo hay ${linea.stock} para prometer entrega inmediata`
          }
        >
          {/* En la tarjeta cabe la frase, y hace falta: «sin stock» ya
              sale junto al código, y repetido aquí no decía que el
              problema es la promesa (revisión por módulos del 02/10). */}
          {vista === "tarjeta"
            ? sinNada
              ? "No hay stock para entrega inmediata"
              : `Solo hay ${linea.stock} para entrega inmediata`
            : sinNada
              ? "sin stock"
              : `solo ${linea.stock}`}
        </span>
      ) : null}
    </>
  );

  const campoPrecio = (
    <>
      <Input
        type="number"
        min={0}
        step="0.0001"
        value={linea.valorUnitario}
        onChange={(e) =>
          despachar({ tipo: "precio", key: linea.key, valor: Number(e.target.value) })
        }
        className={`min-w-[5.5rem] text-right tabular ${revision.ok ? "" : "border-[var(--danger)]"}`}
        aria-label={`Valor unitario de ${linea.codigo}`}
      />
      {linea.valorUnitario !== linea.precioLista ? (
        /* Con borde: era un enlace gris subrayado, que es justo lo que
           Willy no ve como botón (revisión por módulos del 02/10). */
        <button
          type="button"
          onClick={() => despachar({ tipo: "volverALista", key: linea.key })}
          className="mt-1 inline-flex min-h-8 items-center self-start rounded-md py-0.5 text-left leading-tight border border-[var(--border)] bg-[var(--surface)] px-2 text-sm font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          title={`Precio de lista: ${dolar(linea.precioLista)}`}
        >
          Volver a {dolar(linea.precioLista)}
        </button>
      ) : null}
    </>
  );

  const campoDescuento = (
    <>
      <Input
        type="number"
        min={0}
        max={100}
        step="0.01"
        value={linea.descuentoPct}
        onChange={(e) =>
          despachar({ tipo: "descuento", key: linea.key, valor: Number(e.target.value) })
        }
        className={`min-w-[4rem] text-right tabular ${revision.ok ? "" : "border-[var(--danger)]"}`}
        aria-label={`Descuento de ${linea.codigo}`}
      />
      {revision.descuentoMaximoPct !== null && revision.ok ? (
        <span className="mt-0.5 block text-sm text-[var(--fg-muted)]">
          máx. {revision.descuentoMaximoPct}%
        </span>
      ) : null}
    </>
  );

  /** `conTexto`: en la tarjeta el botón dice lo que es; en la fila basta el icono con su borde. */
  const menuOpciones = (conTexto: boolean) => (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          title={`Opciones de ${linea.codigo}`}
          aria-label={`Opciones de ${linea.codigo}`}
          className={`inline-flex h-9 items-center justify-center rounded-md border border-[var(--border)] ${conTexto ? "gap-1.5 px-3 text-sm font-medium" : "px-2"} text-[var(--fg)] transition-colors hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]`}
        >
          <MoreVertical className="size-[18px]" aria-hidden="true" />
          {conTexto ? "Más opciones" : null}
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64">
          {/*
            Lo PRIMERO y en color (Luis, 09/10: *«en los tres puntos tenemos
            que poner arriba de todo, colorido, analizar precio compra»*).
          */}
          {puedeAnalizar ? (
            <>
              <DropdownMenuItem
                onSelect={() => requestAnimationFrame(() => setAnalizando(true))}
                className="bg-accent-400 font-semibold text-steel-950 focus:bg-accent-300 data-[highlighted]:bg-accent-300"
              >
                <Scale />
                Analizar precio de compra
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          ) : null}
          {/*
            Lo primero, lo que pidió Luis: *«en la opción de editar
            artículo deben aparecer todos los campos editables: código,
            marca, descripción»*. Se puede en las líneas escritas a mano
            —sin `productoId`— igual que en las del catálogo: lo que se
            edita es la copia impresa, y esa la tienen las dos.
          */}
          {/*
            Un KIT, lo primero: ver lo que lleva, y cambiarlo ahí mismo.

            Luis, 25/09: *«solo si es un kit, en los tres puntos ver
            detalle de kit […] un nuevo modal ahí mismo, así es dinámico en
            la misma cotización, para no regresar a la otra ventana»*. Y es
            lo que Willy buscó en la reunión del 24/09 (8:09) y no
            encontró: tenía «Editar artículo», que cambia la copia impresa
            de la línea, no lo que el kit lleva dentro.
          */}
          {/*
            Y SIN «Editar artículo». Luis, 25/09: *«editar un kit no es
            como editar un producto»*. Ese diálogo es el de la ficha de
            producto —marca, familia, costo—, y en un kit no deja tocar lo
            único que importa: qué lleva dentro. «Editar kit» abre el
            editor de kits, en el mismo modal.
          */}
          {esKit ? (
            <>
              <DropdownMenuItem
                onSelect={() => requestAnimationFrame(() => abrirKit("ver"))}
              >
                <Package />
                Ver kit
              </DropdownMenuItem>
              {puedeEditarKit ? (
                <DropdownMenuItem
                  onSelect={() => requestAnimationFrame(() => abrirKit("editar"))}
                >
                  <Pencil />
                  Editar kit
                </DropdownMenuItem>
              ) : null}
            </>
          ) : (
            <DropdownMenuItem onSelect={() => setEditando(true)}>
              <Pencil />
              Editar artículo
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {/*
            Ver precios y ver stock, las dos que pidió Luis el 17/09:
            *«en las opciones hay que ponerlo ver stock y ver precios, y le
            salga modal de los precios pues: compra, precio mínimo, precio
            venta, etc.»*.

            Son DOS entradas y UN diálogo, no dos pantallas. Quien busca el
            stock y quien busca el costo entran por la palabra que tiene en
            la cabeza, pero una vez dentro lo que se mira es lo mismo: si
            este precio vale la pena y si hay para despachar. Partirlo en
            dos modales obligaría a abrir los dos para decidir una cosa.

            Y responde a lo que Willy pidió el 16/09 (7:30): *«puede verlos
            los precios como un ojito, y ver a cuánto lo compró, a cuánto
            le costó y a cuánto lo está vendiendo»*.
          */}
          {/* En un kit, los dos abren el modal del kit: su costo es la
              suma de sus piezas y su stock, cuántos se pueden armar. El
              de producto diría costo cero y stock cero. */}
          <DropdownMenuItem onSelect={() => requestAnimationFrame(verPreciosYStock)}>
            <DollarSign />
            Ver precios
          </DropdownMenuItem>

          <DropdownMenuItem onSelect={() => requestAnimationFrame(verPreciosYStock)}>
            <Boxes />
            Ver stock
            {/* El número, ya en el menú: muchas veces es lo único que se
                venía a mirar, y así no hace falta abrir nada. */}
            <span className="ml-auto tabular text-sm text-[var(--fg-muted)]">
              {linea.stock}
            </span>
          </DropdownMenuItem>

          {/*
            «Actualizar stock» también aquí (Luis, 06/10). Willy no va a contar
            los 790 productos de una vez: los cuadra según los va cotizando
            —*«nutriéndolo como va cargando»*—, y es justo aquí donde ve que
            el sistema dice «sin stock» y él tiene tres en el anaquel. Es el
            mismo diálogo que el del listado de productos: queda en el kardex
            con su motivo. Un kit no tiene stock propio: no sale.
          */}
          {puedeAjustarStock && linea.productoId && !esKit ? (
            <DropdownMenuItem onSelect={() => requestAnimationFrame(() => setCuadrando(true))}>
              <PackageCheck />
              Actualizar stock
            </DropdownMenuItem>
          ) : null}

          <DropdownMenuSeparator />

          {/*
            `onSelect` con el diálogo: Radix devuelve el foco al
            disparador al cerrarse el menú, y si el diálogo ya se montó se
            lo quita de las manos. Se deja cerrar antes con un
            `requestAnimationFrame`.
          */}
          {/* Las alternativas son equivalencias de rodamiento (mismo
              núcleo ISO, otra marca): un kit no tiene. */}
          {esKit ? null : (
            <DropdownMenuItem
              disabled={!linea.productoId}
              onSelect={() => requestAnimationFrame(abrirSustitutos)}
            >
              <ArrowLeftRight />
              Ver alternativas
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            disabled={!linea.productoId}
            onSelect={() => requestAnimationFrame(abrirHistorial)}
          >
            <History />
            Ventas anteriores
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* «Quitar de la cotización» y no «Eliminar»: no se borra nada,
              sale de este papel. La misma distinción que «dar de baja» en
              el catálogo (24:21). */}
          {/* En un pedido aprobado: que no lo quiere, sin borrarlo (114). */}
          {linea.confirmada !== null && linea.confirmada > 0 ? (
            <DropdownMenuItem
              destructivo
              onSelect={() => despachar({ tipo: "incluir", key: linea.key, incluida: false })}
            >
              <Ban />
              No lo quiso
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            destructivo
            onSelect={() => despachar({ tipo: "quitar", key: linea.key })}
          >
            <Trash2 />
            Quitar de la cotización
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  const avisoPiso = (
    <>
      <span className="font-medium text-[var(--danger)]">
        {dolar(revision.precioNeto)} queda bajo el mínimo de{" "}
        {dolar(revision.piso)}
      </span>{" "}
      — faltan {dolar(revision.faltantePorUnidad)} por unidad (
      {dolar(revision.faltanteEnLinea)} en la línea).{" "}
      {linea.descuentoPct > 0 && revision.descuentoMaximoPct !== null ? (
        <>Con este precio el descuento máximo es {revision.descuentoMaximoPct}%. </>
      ) : null}
      {revision.valorUnitarioMinimo !== null && linea.descuentoPct > 0 ? (
        <>
          Con {linea.descuentoPct}% de descuento no bajes de{" "}
          {dolar(revision.valorUnitarioMinimo)}.{" "}
        </>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => despachar({ tipo: "bajarAlPiso", key: linea.key })}
      >
        Dejar en el mínimo
      </Button>
    </>
  );

  const dialogos = (
    <>
      {/*
        En diálogo, no como fila desplegada dentro de la tabla.

        Una fila que se abre empuja hacia abajo todo lo que hay debajo: al
        cerrarla, el precio que se estaba tecleando ha cambiado de sitio y hay
        que volver a buscarlo. En una cotización de seis líneas eso pasa
        constantemente, y es justo mientras se negocia.

        El diálogo tampoco tiene que caber en el ancho de una celda, así que
        las alternativas se leen con su precio y su stock al lado — que es
        para lo que se abren.

        Van FUERA del `<tr>`: un diálogo montado dentro de una fila hereda el
        `display: table-row` del contexto y se pinta donde no debe.
      */}
      {/*
        Montado solo cuando se abre, y no con `open={editando}`.

        Sus tres cajas nacen de la línea con `useState`, y `useState` no se
        reinicializa cuando cambia una prop —la trampa que ya mordió en este
        proyecto—. Si el diálogo viviera siempre montado, editar una línea,
        cerrar y abrir otra enseñaría los datos de la primera. Desmontarlo es
        lo que garantiza que empiece por lo que hay AHORA en la línea.
      */}
      {viendo ? (
        <PreciosYStock linea={linea} onCerrar={() => setViendo(false)} />
      ) : null}

      {cuadrando && linea.productoId ? (
        <DialogoStock
          abierto
          cerrar={() => setCuadrando(false)}
          id={linea.productoId}
          codigo={linea.codigo}
          descripcion={linea.descripcion}
          stock={linea.stock}
          alGuardar={(nuevo) =>
            despachar({ tipo: "stock", productoId: linea.productoId!, valor: nuevo })
          }
        />
      ) : null}

      {/* Montado solo al abrirse, por lo mismo que los demás. */}
      {viendoKit ? (
        <DialogoKit
          linea={linea}
          modoInicial={viendoKit}
          puedeEditarKit={puedeEditarKit}
          onCerrar={() => setViendoKit(false)}
          onKitGuardado={(producto, anterior) =>
            despachar({ tipo: "refrescarKit", key: linea.key, producto, anterior })
          }
        />
      ) : null}

      {editando ? (
        <EditarArticulo
          linea={linea}
          onCerrar={() => setEditando(false)}
          onGuardar={(c) => {
            // Con ficha: un solo hecho, una sola acción, y la línea se pone al
            // día del costo y del piso además de lo impreso.
            if (c.ficha) {
              despachar({
                tipo: "fichaActualizada",
                key: linea.key,
                datos: {
                  codigo: c.codigo,
                  marca: c.marca.trim() ? c.marca.trim() : null,
                  descripcion: c.descripcion,
                  ...c.ficha,
                },
              });
              return;
            }
            // Solo en esta cotización: se toca lo que se imprime y nada más.
            despachar({ tipo: "codigo", key: linea.key, valor: c.codigo });
            despachar({ tipo: "marca", key: linea.key, valor: c.marca });
            despachar({ tipo: "descripcion", key: linea.key, valor: c.descripcion });
          }}
        />
      ) : null}

      <Dialog
        open={panel === "sustitutos"}
        onOpenChange={(v) => setPanel(v ? "sustitutos" : "ninguno")}
      >
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Alternativas de {linea.codigo}</DialogTitle>
            <DialogDescription>
              Productos que entran en el mismo sitio. «Añadir como {numeroAlternativa}»
              la pone debajo como otro ítem, que también suma al total;
              «Cambiar por esta» reemplaza a {linea.codigo}.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <PanelSustitutos
              cargando={cargando}
              sustitutos={sustitutos}
              numeroNuevo={numeroAlternativa}
              enLaCotizacion={enLaCotizacion}
              onAnadir={(p) => {
                despachar({ tipo: "agregarAlternativa", key: linea.key, producto: p });
                setPanel("ninguno");
              }}
              onCambiar={(p) => {
                despachar({ tipo: "sustituir", key: linea.key, producto: p });
                setPanel("ninguno");
              }}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <Dialog
        open={panel === "historial"}
        onOpenChange={(v) => setPanel(v ? "historial" : "ninguno")}
      >
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Ventas anteriores · {linea.codigo}</DialogTitle>
            {/*
              La frase dice lo que hay, no lo que se pretendía.

              Decía «lo que ya se le vendió a este cliente» siempre, y era
              mentira en el caso más común: si el cliente nunca compró ese
              código, la lista sale llena de OTROS clientes bajo un título que
              afirma que son suyos. Luis lo cazó el 09/09 mirando una venta a
              INDUSTRIAL TECHNOLOGY en una cotización que no era para ellos.

              El orden sí era el correcto desde la 011 —lo de este cliente
              primero, que es lo que pidió Willy en 50:25— y sigue igual. Lo
              que fallaba era el rótulo.
            */}
            <DialogDescription>
              {!clienteId
                ? "Elige un cliente y verás primero lo que se le vendió a él."
                : hayDelCliente
                  ? "Primero lo de este cliente, y debajo lo de los demás."
                  : "Este cliente no ha comprado este producto antes. Estas son las últimas ventas a otros."}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <PanelHistorial
              cargando={cargando}
              ventas={historial}
              pedidas={cuantasVentas}
              onVerMas={() => traerHistorial(25)}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      {analizando ? (
        <AnalizarCompra
          linea={linea}
          despachar={despachar}
          onCerrar={() => setAnalizando(false)}
          otros={<OtrosPedidos demanda={demanda} actual={cotizacionActual} codigo={linea.codigo} />}
        />
      ) : null}
    </>
  );

  if (vista === "tarjeta") {
    /*
      La misma línea, cuando la tabla no cabe.

      Revisión de diseño del 02/10: en el teléfono esta tabla se desplazaba
      de lado (390 px: 319 → 867), y lo que se viene a teclear —cantidad,
      precio, descuento— quedaba fuera de la vista. Es lo que ya resolvió el
      registro de compra con `TarjetaCompra`, y se hace igual: arriba lo que
      identifica al producto, en medio los campos con su nombre encima —aquí
      no hay cabecera que lo diga—, y abajo el importe y los botones, con su
      palabra y a lo ancho.

      Las flechas de la fila (16 px de alto) no sirven para un dedo: aquí son
      «Subir» y «Bajar», con borde.
    */
    return (
      <li
        className={`rounded-md border p-3 ${esAlternativa ? "ml-6 border-l-4 border-l-[var(--info)]" : ""} ${
          revision.ok
            ? "border-[var(--border)]"
            : "border-[var(--danger)] bg-[var(--danger-bg)]"
        }`}
      >
        {marcaAlternativa}
        {/* Junto al menú, solo el código y el stock; la descripción va
            DEBAJO y a todo lo ancho. Revisión por módulos del 02/10: al lado
            del botón le quedaban 150 px, y una faja de 200 caracteres salía
            en quince renglones de dos palabras. */}
        <div className="flex items-start gap-2">
          <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
            <span className="tabular text-sm text-[var(--fg-muted)]">
              {numero}.
            </span>
            <span className="whitespace-nowrap font-semibold">{linea.codigo}</span>
            {textoStock}
          </p>
          <div className="shrink-0">{menuOpciones(true)}</div>
        </div>
        {registrar}
        <p className="mt-1 text-sm">{linea.descripcion}</p>
        <NotaLinea linea={linea} despachar={despachar} />
        <MedidaLinea linea={linea} despachar={despachar} />
        <div className="mt-1">
          <OtrosPedidos demanda={demanda} actual={cotizacionActual} codigo={linea.codigo} />
        </div>
        <p className="text-sm">
          {linea.marca ?? (
            <span className="text-[var(--fg-subtle)]">sin marca</span>
          )}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3 @2xl:grid-cols-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Cantidad ({unidadLegible(linea.unidad)})</span>
            {campoCantidad}
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Valor unitario</span>
            {campoPrecio}
          </label>
          {mostrarDescuento ? (
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Descuento %</span>
              {campoDescuento}
            </label>
          ) : null}
          {/* Un `div` y no un `label`: dentro hay dos campos (plazo y días). */}
          <div
            className={`flex flex-col gap-1 ${mostrarDescuento ? "" : "col-span-2"}`}
          >
            <span className="text-sm font-medium">Entrega</span>
            {campoEntrega}
          </div>
        </div>

        {puedeAnalizar || linea.costoUnitario > 0 ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-[var(--surface-2)] px-3 py-2">
            <span className="text-sm font-medium">Costo</span>
            {celdaCosto}
          </div>
        ) : null}

        {excluida ? <div className="mt-3 rounded-md bg-[var(--danger-bg)] p-2">{avisoExcluida}</div> : null}

        {!revision.ok ? <p className="mt-3 text-sm">{avisoPiso}</p> : null}

        <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[var(--border-soft)] pt-2 text-sm">
          <span className="text-[var(--fg-muted)]">Importe</span>
          <span className="tabular text-base font-semibold">{dolar(importe)}</span>
        </div>

        {/* «Subir» en la primera y «Bajar» en la última no se pintan
            apagados: se quitan. Un botón gris que no responde se lee como
            roto (revisión por módulos del 02/10). */}
        <div className="mt-2 flex flex-wrap gap-2 [&>*]:flex-1 @2xl:justify-end @2xl:[&>*]:flex-none">
          {puedeSubir ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => despachar({ tipo: "mover", key: linea.key, direccion: -1 })}
              aria-label={`Subir ${linea.codigo}`}
            >
              <ChevronUp className="size-4" aria-hidden />
              Subir
            </Button>
          ) : null}
          {puedeBajar ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => despachar({ tipo: "mover", key: linea.key, direccion: 1 })}
              aria-label={`Bajar ${linea.codigo}`}
            >
              <ChevronDown className="size-4" aria-hidden />
              Bajar
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => despachar({ tipo: "quitar", key: linea.key })}
            aria-label={`Quitar ${linea.codigo} de la cotización`}
          >
            <Trash2 className="size-4" aria-hidden />
            Quitar
          </Button>
        </div>

        {dialogos}
      </li>
    );
  }

  return (
    <>
      <tr className={excluida ? "bg-[var(--danger-bg)] opacity-60" : revision.ok ? "" : "bg-[var(--danger-bg)]"}>
        {/*
          El número de línea y las flechas que lo cambian, juntos.

          Estaban al final, en «Acciones», donde ocupaban 70 px fijos de una
          columna que en la pantalla de Willy ahogaba a todas las demás. Y
          estaban lejos de lo único que modifican: este número.

          No se esconden —siguen siendo dos botones con su `aria-label`—; se
          mudan a donde significan algo.

          Y con borde y a 24 × 28 px: eran de 16 × 20, en gris y sin contorno,
          y siendo la única forma de reordenar una línea Willy no los
          distinguía ni les atinaba.
        */}
        <td className="align-top">
          <div className="flex items-center gap-1">
            <span className="tabular text-[var(--fg-muted)]">{numero}</span>
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => despachar({ tipo: "mover", key: linea.key, direccion: -1 })}
                disabled={!puedeSubir}
                className="flex h-6 w-7 items-center justify-center rounded-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] disabled:opacity-40"
                aria-label={`Subir ${linea.codigo}`}
                title="Subir"
              >
                <ChevronUp className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => despachar({ tipo: "mover", key: linea.key, direccion: 1 })}
                disabled={!puedeBajar}
                className="flex h-6 w-7 items-center justify-center rounded-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] disabled:opacity-40"
                aria-label={`Bajar ${linea.codigo}`}
                title="Bajar"
              >
                <ChevronDown className="size-4" />
              </button>
            </div>
          </div>
        </td>

        {/*
          El stock, como DATO y no como puerta.

          Era un enlace subrayado en ámbar de 12 px —«sin stock · ver
          alternativas»— y hacía dos trabajos a la vez: avisar y ser el único
          camino a las alternativas. Los dos mal. Willy no lo veía, y con
          stock suficiente el enlace no salía, así que no había forma de
          mirar una equivalencia por precio o por marca aunque se quisiera.

          Ahora esto solo informa. Las alternativas son un botón de la
          columna de acciones, y están siempre.
        */}
        {/* Un código no se parte: «6310-2Z/C3» en dos renglones deja de
            parecerse a lo que el cliente tiene escrito en su orden. */}
        <td className={`min-w-[6.5rem] ${esAlternativa ? "border-l-4 border-l-[var(--info)] !pl-4" : ""}`}>
          {marcaAlternativa}
          <div className="whitespace-nowrap font-medium">{linea.codigo}</div>
          {textoStock}
          {registrar ? <div>{registrar}</div> : null}
          {/* Si otros piden lo mismo (09/10): pequeño, con su «Ver». */}
          <div className="mt-1">
            <OtrosPedidos demanda={demanda} actual={cotizacionActual} codigo={linea.codigo} />
          </div>
        </td>

        {/*
          C2: la marca en columna propia. Y se LEE, no se teclea.

          Estuvo unas horas siendo una caja de texto, porque era el único sitio
          donde se podía arreglar el retén que sale «sin marca». Luis, 16/09,
          en cuanto «Editar artículo» pasó a traer la ficha entera: *«¿qué pasó
          con esto?, ¿por qué se puede cambiar eso?, no quedamos… y ocupa mucho
          también»*.

          Las dos cosas son ciertas. La caja se comía entre 112 y 199 px de una
          fila donde la descripción es lo que hay que leer, y desde que el
          diálogo edita el catálogo había dos maneras de cambiar la marca sin
          que nada dijera en qué se diferencian.

          Ahora hay una sola puerta —el menú— con las dos salidas dentro y su
          alcance escrito. Y el caso del retén no se pierde: en el diálogo se
          elige «solo en esta cotización», que es donde 45x60x8TC se vende como
          LYO, NQK, PHK o NAK sobre una única fila del maestro.
        */}
        <td className="text-sm">
          {linea.marca ?? (
            <span className="text-[var(--fg-subtle)]">sin marca</span>
          )}
        </td>

        {/* C3: la descripción no repite el código. */}
        <td className="text-sm">
          {linea.descripcion}
          <NotaLinea linea={linea} despachar={despachar} />
          <MedidaLinea linea={linea} despachar={despachar} />
        </td>

        {/*
          La cantidad, con un ancho que NO se puede aplastar.

          Willy, 16/09: *«le he ingresado 50 unidades y no se ve la cantidad
          completa, solo el 0»*. Y era literal: en su pantalla esta caja medía
          **42 px**.

          El motivo no estaba aquí sino al final de la fila. Los botones de
          «Alternativas» y «Ventas» enseñan su texto desde `xl` (1280 px) y no
          se encogen, así que en una pantalla de 1600 —la de Willy— la columna
          de acciones se queda con 414 px fijos y el resto de columnas se
          reparten lo que sobra. Las de texto se parten en más renglones; las
          que llevan un campo dentro, no: se quedan sin sitio donde escribir.

          `min-w` en el propio campo es lo que lo impide. Un ancho en el `<td>`
          no basta: en una tabla es una sugerencia, y el navegador la ignora
          cuando va justo. Si con esto la tabla no cabe, se desplaza —para eso
          está `scroll-x`—, que es mucho mejor que una caja donde no se lee lo
          que se acaba de teclear.
        */}
        <td className="w-24">
          {campoCantidad}
        </td>

        <td className="text-sm text-[var(--fg-muted)]">{unidadLegible(linea.unidad)}</td>

        {/*
          Cuándo se puede entregar (040).

          Esta columna se ve SIEMPRE, a diferencia de la del descuento, que
          aparece solo si se activa. No es una incoherencia: la casilla de la
          cabecera decide si la columna se IMPRIME, no si el dato existe. Y el
          dato hace falta aunque no se imprima, porque es de donde va a salir
          la bandeja «Por comprar»: lo que no es inmediato hay que pedirlo.
        */}
        <td className="w-40">
          {campoEntrega}
        </td>

        {/* C1: SOLO valor unitario. La columna "precio unitario" (valor x 1.18)
            desaparece del modelo, no solo del PDF: es la que le hizo perder
            ventas porque el cliente comparaba con IGV contra la competencia. */}
        <td className="min-w-[7rem] align-top">{celdaCosto}</td>

        <td className="w-28">
          {campoPrecio}
        </td>

        {mostrarDescuento ? (
          <td className="w-24">
            {campoDescuento}
          </td>
        ) : null}

        <td className="text-right tabular font-medium">{dolar(importe)}</td>

        {/*
          Todo lo de la línea, en un menú.

          Luis, 16/09, con el menú de otro sistema en la pantalla: *«yo creo
          que así está bien… ahí adentro también estaría alternativas, ventas,
          eliminar si se queda»*.

          -------------------------------------------------------------------
          Esto DESHACE una decisión del 08/09, y conviene saberlo
          -------------------------------------------------------------------
          «Alternativas» y «Ventas anteriores» existen desde la 011 y Willy no
          las encontró nunca: la primera era un enlace ámbar de 12 px que solo
          aparecía SIN stock; la segunda, un enlace azul partido en dos
          renglones. En 47:00, tecleando un precio, preguntó si el sistema no
          le mostraba *«a quién se ha vendido, a cuánto se ha vendido»* — y lo
          tenía delante. Por eso el 08/09 se sacaron a botones con su palabra.

          Volverlas a meter en un menú es repetir la forma del problema. Se
          hace igual, porque lo pidió, y porque hay tres diferencias que no
          son de estilo:

            · el menú lo abre un botón con borde, no un enlace gris — el
              disparador SE VE, que es lo que fallaba;
            · dentro se leen con su nombre entero a 14 px, no abreviadas
              («hist.») ni a 12;
            · y salen SIEMPRE, con stock o sin él. Lo de 011 no era solo que
              fuera pequeño: es que con stock no existía.

          A cambio, la columna baja de 414 px fijos a los 52 de un botón, que
          es de donde sale el sitio para que se lea la cantidad.
        */}
        {/*
          El tacho, fuera del menú y a la derecha de los tres puntos (Luis,
          24/11: *«para que no vaya hasta los tres puntos para quitar»*).
          Sigue también dentro del menú: quien ya lo busca ahí lo encuentra.
        */}
        <td>
          <div className="flex items-center justify-end gap-2">
            {menuOpciones(false)}
            <button
              type="button"
              onClick={() => despachar({ tipo: "quitar", key: linea.key })}
              title={`Quitar ${linea.codigo} de la cotización`}
              aria-label={`Quitar ${linea.codigo} de la cotización`}
              className="inline-flex h-9 items-center justify-center rounded-md border border-[var(--border)] px-2 text-[var(--danger)] transition-colors hover:bg-[var(--danger-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <Trash2 className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </td>
      </tr>

      {excluida ? (
        <tr className="bg-[var(--danger-bg)]">
          <td />
          <td colSpan={mostrarDescuento ? 10 : 9} className="pb-2">
            {avisoExcluida}
          </td>
        </tr>
      ) : null}

      {/* Aviso del piso: con el número que hace falta, no un "no puedes". */}
      {!revision.ok ? (
        <tr className="bg-[var(--danger-bg)]">
          <td />
          <td colSpan={mostrarDescuento ? 9 : 8} className="pb-2 text-sm">
            {avisoPiso}
          </td>
        </tr>
      ) : null}

      {dialogos}
    </>
  );
}

/*
  Solo quedan dos, y los dos afirman que la pieza ENTRA (061).

  «Mismo tipo» y «misma subfamilia» se fueron: la serie 60 junta al 6307 con
  el 6309 y no son intercambiables. Willy, 07/09: *«el número básico ya te
  define las tres medidas principales del rodamiento»*.
*/
const ETIQUETA_ORIGEN: Record<Sustituto["origen"], string> = {
  equivalencia: "equivalente registrado",
  mismo_basico: "misma medida",
};

function PanelSustitutos({
  cargando,
  sustitutos,
  numeroNuevo,
  enLaCotizacion,
  onAnadir,
  onCambiar,
}: {
  cargando: boolean;
  sustitutos: Sustituto[];
  /** «1.3»: el ítem que le tocaría a la que se añada. */
  numeroNuevo: string;
  enLaCotizacion: Map<string, string>;
  onAnadir: (p: Sustituto) => void;
  onCambiar: (p: Sustituto) => void;
}) {
  /*
    Dos botones por alternativa, y el principal es AÑADIR (169).

    Luis, 28/10: la alternativa *«se añade como ítem pero no con el número
    siguiente… sería ítem 1.1, no 2»*. El botón dice el número que le va a
    tocar, para que no haya que adivinar dónde cae.

    «Cambiar por esta» es lo que hacía «Usar esta» hasta hoy: reemplazar el
    producto de la línea. Se queda, con borde y en segundo lugar, porque
    sigue siendo lo correcto cuando el cliente no quiere el original.

    Si el producto ya está en la cotización se dice en qué ítem, como aviso:
    añadirlo otra vez puede ser lo que se quiere (otra cantidad, otra
    entrega), pero que sea a sabiendas.
  */
  const botones = (s: Sustituto, ancho: boolean) => {
    const ya = enLaCotizacion.get(s.id);
    return (
      <div className={`flex flex-col gap-1.5 ${ancho ? "mt-2" : "items-end"}`}>
        {ya ? (
          <span className="text-sm font-medium text-[var(--warn)]">Ya está en el ítem {ya}</span>
        ) : null}
        <div className={`flex gap-2 ${ancho ? "flex-col" : "flex-wrap justify-end"}`}>
          <Button
            type="button"
            variant="accent"
            size="sm"
            className={`gap-1.5 whitespace-nowrap ${ancho ? "w-full" : ""}`}
            onClick={() => onAnadir(s)}
          >
            <Plus className="size-4 shrink-0" aria-hidden />
            Añadir como {numeroNuevo}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={`gap-1.5 whitespace-nowrap ${ancho ? "w-full" : ""}`}
            onClick={() => onCambiar(s)}
          >
            <SquareArrowOutUpRight className="size-4 shrink-0" aria-hidden />
            Cambiar por esta
          </Button>
        </div>
      </div>
    );
  };

  if (cargando) {
    return <p className="text-sm text-[var(--fg-muted)]">Buscando alternativas…</p>;
  }
  if (sustitutos.length === 0) {
    return (
      <p className="text-sm text-[var(--fg-muted)]">
        No hay alternativas para este producto.
      </p>
    );
  }

  /*
    Una tabla con un botón por fila, y no una fila que ES un botón.

    Era lo segundo: cada alternativa era un `<button>` entero, sin nada que
    dijera que se podía pulsar. Es exactamente lo que Luis lleva repitiendo
    desde el principio y lo que CLAUDE.md prohíbe en la primera página —*«una
    persona que no sabe que tiene que darle click ahí»*, y las celdas
    pulsables no valen—. Yo mismo lo dejé así al mover esto a un diálogo el
    08/09, mirando los botones de la fila y no los de dentro.

    Ahora hay columnas con encabezado y botones por alternativa, que es lo
    que hay en el prototipo de Luis (desde el 28/10, «Añadir como 1.1» y
    «Cambiar por esta»; ver arriba).
  */
  return (
    <>
    {/*
      En el teléfono, una tarjeta por alternativa. Revisión por módulos del
      02/10: a 390 px la tabla se desplazaba de lado y el botón —lo único
      que se viene a pulsar— quedaba fuera de la vista.
    */}
    <ul className="flex flex-col gap-2 sm:hidden">
      {sustitutos.map((s) => (
        <li
          key={s.id}
          className={`rounded-md border p-3 ${
            s.mejor_oferta
              ? "border-[var(--ok)] bg-[var(--ok-bg)]"
              : "border-[var(--border)]"
          }`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className="whitespace-nowrap font-semibold">{s.codigo}</span>
            <span className="whitespace-nowrap tabular font-semibold">
              {dolar(s.precio_venta)}
            </span>
          </div>
          <p className="text-sm">{s.descripcion}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-[var(--fg-muted)]">{s.marca}</span>
            {(s.stock ?? 0) > 0 ? (
              <span className="tabular">stock {s.stock}</span>
            ) : (
              <span className="font-medium text-[var(--danger)]">Sin stock</span>
            )}
            {s.diferencia_pct !== 0 ? (
              <span
                className={`tabular ${
                  s.diferencia_pct < 0 ? "text-[var(--ok)]" : "text-[var(--fg-muted)]"
                }`}
              >
                {s.diferencia_pct > 0 ? "+" : ""}
                {s.diferencia_pct}% de precio
              </span>
            ) : null}
            {s.origen === "equivalencia" ? (
              <Badge tone="neutral" size="xs">
                {ETIQUETA_ORIGEN[s.origen]}
              </Badge>
            ) : null}
            {s.mejor_oferta ? (
              <Badge tone="success" size="xs">la que conviene</Badge>
            ) : null}
          </p>
          {botones(s, true)}
        </li>
      ))}
    </ul>
    <div className="scroll-x hidden sm:block">
      <table className="w-full text-sm">
        <thead className="cabecera-tabla">
          <tr>
            <th className="py-2 pr-3 font-medium">Código</th>
            <th className="px-3 py-2 font-medium">Descripción</th>
            <th className="px-3 py-2 text-right font-medium">Precio</th>
            <th className="px-3 py-2 text-right font-medium">Stock</th>
            <th className="py-2 pl-3 text-right font-medium">Acción</th>
          </tr>
        </thead>
        <tbody>
          {sustitutos.map((s) => (
            <tr
              key={s.id}
              className={`border-b border-[var(--border-soft)] last:border-0 ${
                s.mejor_oferta ? "bg-[var(--ok-bg)]" : ""
              }`}
            >
              {/* `whitespace-nowrap`: partir «6309-2Z/C3» en dos líneas por la
                  raya lo convierte en dos códigos que no existen, y en este
                  catálogo el código ES el producto. */}
              <td className="whitespace-nowrap py-2.5 pr-3 align-top">
                <span className="block font-medium">{s.codigo}</span>
                <span className="block text-sm text-[var(--fg-subtle)]">{s.marca}</span>
              </td>

              {/*
                La descripción, que es por lo que se elige. Entera, no
                recortada: en un diálogo cabe.

                Willy, 08:04, leyendo la lista del 6309: *«el primero es un
                rodamiento sin sellos; el siguiente también sin sellos, pero
                con juego radial C4; el tercero con sellos de metal y juego
                C3; el cuarto con sellos de goma y juego C3. En función a eso
                yo ya veo»*. La pantalla enseñaba código, marca y precio —
                todo menos lo que él mira.
              */}
              <td className="px-3 py-2.5 align-top">
                <span className="block">{s.descripcion}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {/*
                    El origen, solo cuando dice algo que el código no.

                    «Misma medida» se deduce del propio código —los cuatro
                    empiezan por 6309—, así que repetirlo es ruido. Que
                    alguien de la casa la haya DECLARADO sí informa: sabe algo
                    que el catálogo no.
                  */}
                  {s.origen === "equivalencia" ? (
                    <Badge tone="neutral" size="xs">
                      {ETIQUETA_ORIGEN[s.origen]}
                    </Badge>
                  ) : null}
                  {s.mejor_oferta ? (
                    <Badge tone="success" size="xs">la que conviene</Badge>
                  ) : null}
                </span>
              </td>

              <td className="whitespace-nowrap px-3 py-2.5 text-right align-top">
                <span className="block tabular font-medium">{dolar(s.precio_venta)}</span>
                {s.diferencia_pct !== 0 ? (
                  <span
                    className={`block text-sm tabular ${
                      s.diferencia_pct < 0 ? "text-[var(--ok)]" : "text-[var(--fg-muted)]"
                    }`}
                  >
                    {s.diferencia_pct > 0 ? "+" : ""}
                    {s.diferencia_pct}%
                  </span>
                ) : null}
              </td>

              {/* «Sin stock» con palabras y en rojo, no un 0 que se confunde
                  con cualquier otra cifra de la columna. */}
              <td className="whitespace-nowrap px-3 py-2.5 text-right align-top">
                {(s.stock ?? 0) > 0 ? (
                  <span className="tabular">{s.stock}</span>
                ) : (
                  <span className="font-medium text-[var(--danger)]">Sin stock</span>
                )}
              </td>

              <td className="py-2.5 pl-3 text-right align-top">{botones(s, false)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

function PanelHistorial({
  cargando,
  ventas,
  pedidas,
  onVerMas,
}: {
  cargando: boolean;
  ventas: VentaAnterior[];
  /** Cuántas se pidieron. Si llegaron menos, ya no hay más que ver. */
  pedidas: number;
  onVerMas: () => void;
}) {
  if (cargando) {
    return <p className="text-sm text-[var(--fg-muted)]">Cargando histórico…</p>;
  }
  if (ventas.length === 0) {
    return (
      <p className="text-sm text-[var(--fg-muted)]">
        Este producto todavía no se ha facturado.
      </p>
    );
  }

  return (
    // El título lo pone el diálogo, con el código y el cliente.
    <div>
      <div className="flex flex-col gap-0.5 text-sm">
        {ventas.map((v, i) => (
          /* En el teléfono la fila se parte en dos renglones —fecha,
             documento y precio arriba; el cliente entero debajo—. Con los
             anchos fijos del escritorio, a 390 px el cliente quedaba en
             cero (revisión por módulos del 02/10). */
          <div
            key={`${v.documento}-${i}`}
            className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-sm px-1.5 py-1.5 sm:flex-nowrap sm:py-1 ${
              v.mismo_cliente ? "bg-[var(--info-bg)]" : ""
            }`}
          >
            <span className="shrink-0 tabular text-sm text-[var(--fg-muted)] sm:w-24">
              {v.fecha}
            </span>
            <span className="shrink-0 whitespace-nowrap text-sm sm:w-28">{v.documento}</span>
            <span className="order-last basis-full text-sm sm:order-none sm:basis-auto sm:flex-1 sm:truncate">
              {v.cliente}
            </span>
            {v.mismo_cliente ? (
              <Badge tone="info" size="xs">
                este cliente
              </Badge>
            ) : null}
            {/* Cantidad y precio juntos: sueltos, el precio caía solo al
                renglón siguiente. */}
            <span className="ml-auto flex shrink-0 items-baseline gap-3 sm:ml-0">
              <span className="whitespace-nowrap text-right tabular text-sm sm:w-16">
                ×{v.cantidad}
              </span>
              <span className="whitespace-nowrap text-right tabular font-medium sm:w-20">
                {dolar(v.valor_unitario)}
              </span>
            </span>
          </div>
        ))}
      </div>

      {/*
        «Ver más», solo cuando de verdad puede haber más.

        Si se pidieron cinco y llegaron cuatro, no hay una sexta venta
        escondida: el botón prometería algo que no existe.
      */}
      {ventas.length >= pedidas && pedidas < 25 ? (
        /* Un botón con borde, no un enlace (revisión por módulos del 02/10). */
        <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onVerMas}>
          Ver más ventas
        </Button>
      ) : null}
    </div>
  );
}

/**
 * La nota de la línea (Luis, 09/10: *«en cada producto falta poner un botón o
 * enlace para que agreguen notas»*). Sale impresa debajo de la descripción.
 * Sin nota, un botón pequeño con borde; con nota, la nota y «Cambiar».
 */
function NotaLinea({ linea, despachar }: { linea: LineaConstructor; despachar: (a: Accion) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState(linea.nota);
  const abrir = () => {
    setTexto(linea.nota);
    setAbierto(true);
  };
  return (
    <>
      {linea.nota ? (
        <p className="mt-1 text-sm italic text-[var(--fg-muted)]">
          Nota: {linea.nota}{" "}
          <Button type="button" variant="link" onClick={abrir} className="text-sm not-italic">
            Cambiar
          </Button>
        </p>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={abrir} className="mt-1 h-auto gap-1 py-1">
          <StickyNote className="size-4" aria-hidden="true" />
          Añadir nota
        </Button>
      )}
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nota de {linea.codigo}</DialogTitle>
            <DialogDescription>Sale impresa debajo de la descripción, en la cotización que ve el cliente.</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-1">
            <Textarea
              value={texto}
              maxLength={300}
              rows={3}
              autoFocus
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Ej. Marca alternativa, entrega parcial, con certificado…"
            />
            <span className="self-end text-sm text-[var(--fg-muted)]">{texto.length} / 300</span>
          </DialogBody>
          <DialogFooter>
            {linea.nota ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  despachar({ tipo: "nota", key: linea.key, valor: "" });
                  setAbierto(false);
                }}
              >
                Quitar nota
              </Button>
            ) : null}
            <Button
              type="button"
              onClick={() => {
                despachar({ tipo: "nota", key: linea.key, valor: texto.trim() });
                setAbierto(false);
              }}
            >
              Guardar nota
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * «Por piezas» (208, 04/12): lo que se vende por largo, contado en piezas.
 *
 * Luis, por Willy: *«3 fierros de 4.5… pueda poner la cantidad y los metros o
 * cm, lo que sea»*. Solo sale en productos que se miden por largo (metro,
 * cm, mm). La cantidad sigue en metros —es lo que baja del almacén—; aquí se
 * pone cuántas piezas y de cuánto, y en el papel sale «3 piezas de 4.50 m».
 *
 * El precio se puede poner por pieza: el sistema lo pasa a metros, que es en
 * lo que se cobra y lo que va a SUNAT.
 */
function MedidaLinea({ linea, despachar }: { linea: LineaConstructor; despachar: (a: Accion) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [piezas, setPiezas] = useState("1");
  const [largo, setLargo] = useState("");
  const [unidad, setUnidad] = useState<UnidadLargo>("MTR");
  /** Lo tecleado en «Precio por pieza», o null si no se tocó (sigue al metro). */
  const [precioPieza, setPrecioPieza] = useState<string | null>(null);

  if (!sePuedeContarEnPiezas(linea.unidad)) return null;
  const medida = linea.medida ?? null;
  const piezasHoy = piezasDe(linea.cantidad, medida, linea.unidad);
  const abrev = UNIDADES_LARGO[linea.unidad as UnidadLargo]?.abreviatura ?? unidadLegible(linea.unidad);

  const abrir = () => {
    setPiezas(String(piezasHoy ?? 1));
    // Sin medida, una pieza del largo que ya se pidió: «1 de 3.40 m».
    setLargo(String(medida?.largo ?? linea.cantidad));
    setUnidad(medida?.unidad ?? (esUnidadLargo(linea.unidad) ? linea.unidad : "MTR"));
    setPrecioPieza(null);
    setAbierto(true);
  };

  const nPiezas = Math.floor(Number(piezas));
  const nLargo = Number(largo);
  const borrador = nLargo > 0 ? { largo: nLargo, unidad } : null;
  const total = borrador && nPiezas >= 1 ? cantidadDePiezas(nPiezas, borrador, linea.unidad) : 0;
  const precioPiezaCalculado = borrador ? precioDePieza(linea.valorUnitario, borrador, linea.unidad) : null;
  const precioPiezaVisto = precioPieza ?? (precioPiezaCalculado === null ? "" : String(precioPiezaCalculado));
  const valorDelMetro = borrador && precioPieza !== null && precioPieza !== ""
    ? valorUnitarioDePieza(Number(precioPieza), borrador, linea.unidad)
    : linea.valorUnitario;
  const valido = borrador !== null && nPiezas >= 1 && total > 0;

  const guardar = () => {
    if (!borrador || !valido) return;
    despachar({ tipo: "medida", key: linea.key, medida: borrador, piezas: nPiezas });
    if (precioPieza !== null && valorDelMetro !== null && valorDelMetro !== linea.valorUnitario) {
      despachar({ tipo: "precio", key: linea.key, valor: valorDelMetro });
    }
    setAbierto(false);
  };

  return (
    <>
      {medida ? (
        <p className="mt-1 text-sm">
          {piezasHoy !== null ? (
            <>
              <strong>{textoPiezas(piezasHoy, medida)}</strong>
              <span className="text-[var(--fg-muted)]">
                {" "}= {linea.cantidad} {abrev}
                {precioDePieza(linea.valorUnitario, medida, linea.unidad) !== null
                  ? ` · ${dolar(precioDePieza(linea.valorUnitario, medida, linea.unidad)!)} cada pieza`
                  : ""}
              </span>
            </>
          ) : (
            // Se tecleó una cantidad que no son piezas enteras: se dice, y el
            // papel sale solo en metros hasta que se corrija.
            <span className="font-medium text-[var(--warn)]">
              {linea.cantidad} {abrev} no son piezas enteras de {textoLargo(medida)}
            </span>
          )}{" "}
          <Button type="button" variant="link" onClick={abrir} className="text-sm">
            Cambiar
          </Button>
        </p>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={abrir} className="mt-1 ml-1 h-auto gap-1 py-1">
          <Ruler className="size-4" aria-hidden="true" />
          Por piezas
        </Button>
      )}
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{linea.codigo} por piezas</DialogTitle>
            <DialogDescription>
              Cuántas piezas y de qué largo. Del almacén bajan los {nombreDeLargo(linea.unidad, true)} del total, y en
              el papel sale «3 piezas de 4.50 m».
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Piezas</span>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={piezas}
                  autoFocus
                  onChange={(e) => setPiezas(e.target.value)}
                  className="text-right tabular"
                />
              </label>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium" id={`largo-${linea.key}`}>
                  Largo de cada pieza
                </span>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={largo}
                    onChange={(e) => setLargo(e.target.value)}
                    className="min-w-0 flex-1 text-right tabular"
                    aria-labelledby={`largo-${linea.key}`}
                  />
                  <SelectNativo
                    value={unidad}
                    onChange={(e) => setUnidad(e.target.value as UnidadLargo)}
                    className="w-24"
                    aria-label="Unidad del largo"
                  >
                    <option value="MTR">metros</option>
                    <option value="CMT">cm</option>
                    <option value="MMT">mm</option>
                  </SelectNativo>
                </div>
              </div>
            </div>

            <p className="rounded-md bg-[var(--surface-2)] p-3 text-base">
              {valido && borrador ? (
                <>
                  <strong>{textoPiezas(nPiezas, borrador)}</strong> = <strong className="tabular">{total} {abrev}</strong>
                  <span className="block text-sm text-[var(--fg-muted)]">Es lo que baja del almacén.</span>
                </>
              ) : (
                <span className="text-[var(--fg-muted)]">Pon las piezas y el largo de cada una.</span>
              )}
            </p>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Valor por pieza (sin IGV)</span>
              <Input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={precioPiezaVisto}
                onChange={(e) => setPrecioPieza(e.target.value)}
                disabled={!borrador}
                className="text-right tabular"
              />
              <span className="text-sm text-[var(--fg-muted)]">
                {valorDelMetro !== null ? `Se cobra ${dolar(valorDelMetro)} el ${nombreDeLargo(linea.unidad)}.` : "Revisa el valor."}
              </span>
            </label>
          </DialogBody>
          <DialogFooter>
            {medida ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  despachar({ tipo: "medida", key: linea.key, medida: null });
                  setAbierto(false);
                }}
              >
                Vender por {nombreDeLargo(linea.unidad, true)}
              </Button>
            ) : null}
            <Button type="button" onClick={guardar} disabled={!valido}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
