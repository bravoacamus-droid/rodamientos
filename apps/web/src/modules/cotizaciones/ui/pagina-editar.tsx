import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EstadoError } from "@rodatech/ui";
import { clienteServidor, perfilActual } from "@rodatech/db/servidor";
import { AvisoSinPermiso } from "@/componentes/sin-permiso";
import { Volver } from "@/componentes/volver";
import { misPermisos } from "@/lib/permisos";
import { avisoSinPermiso } from "@/lib/permisos-comun";

import { CandadoEdicion } from "@/componentes/candado-edicion";

import {
  comprasAbiertasDe,
  cotizacionPorId,
  reglaUtilidad,
  type CompraAbierta,
} from "../api/consultas";
import { proveedoresGuardados } from "../dominio/compra-linea";
import { estadoInicial, type EstadoConstructor } from "../dominio/constructor";
import { entregaDelDocumento } from "../dominio/disponibilidad";
import { Constructor } from "./constructor";
import { ajustarCantidad } from "@/lib/cantidad";
import { esUnidadLargo, medidaDeFila } from "@/lib/medida";
import { unidadLegible } from "../dominio/unidades";

/** La misma lista que `permisos_rol` tiene para `cotizaciones`. */

/**
 * Editar una cotización que el cliente todavía no ha aceptado.
 *
 * Willy, 07/09 (15:49): *«ya sería editar la cotización, esa es otra opción»*.
 * Y en la misma reunión se dijo en voz alta que faltaba: *«en este caso no le
 * puedo hacer porque falta editar la cotización»*.
 *
 * ---------------------------------------------------------------------------
 * Hasta que el documento comprometa a alguien
 * ---------------------------------------------------------------------------
 * Empezó siendo «solo borrador y enviada», con este argumento: una `aprobada`
 * es lo que el cliente ACEPTÓ, y cambiarle un precio después es reescribir un
 * acuerdo. El argumento sigue siendo bueno y era incompleto.
 *
 * Luis, 08/09: *«si la cotización fue aprobada puede seguir editando siempre y
 * cuando todavía no se haga las compras de los productos o se hizo la guía»*.
 * Entre el sí del cliente y la salida de la mercadería pueden pasar semanas
 * —hay que comprar, importar, esperar— y en ese hueco el cliente llama para
 * añadir dos rodamientos. La única salida era clonar: un número nuevo por
 * añadir una línea.
 *
 * Así que el corte no es el estado, es el compromiso (070): guía emitida o
 * algo facturado. La misma regla que rige la guía, el pedido y la recepción.
 *
 * De las compras se AVISA, no se bloquea: no hay vínculo entre una compra y
 * la cotización que la motivó. Lo explica `comprasAbiertasDe`.
 *
 * Se comprueba aquí, y lo vuelve a comprobar `actualizar_cotizacion` en la
 * base — que es donde no se puede saltar.
 */
export default async function PaginaEditarCotizacion({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [resultado, perfil, permisos] = await Promise.all([
    cotizacionPorId(id),
    perfilActual(),
    misPermisos(),
  ]);

  if (!perfil || !perfil.activo) redirect("/login");
  if (!permisos.tiene("cotizaciones", "editar")) {
    return (
      <div className="flex flex-col gap-4">
        <Volver href={`/cotizaciones/${id}`}>Volver a la cotización</Volver>
        <AvisoSinPermiso mensaje={avisoSinPermiso("cotizaciones", "editar", permisos.nombreRol)} />
      </div>
    );
  }

  if (!resultado.ok) {
    if (resultado.error.includes("no existe")) notFound();
    return (
      <EstadoError
        titulo="No se pudo cargar la cotización"
        descripcion="La consulta no llegó a completarse."
        detalle={resultado.error}
      />
    );
  }

  const { cabecera, lineas } = resultado.datos;

  // La unidad de cada línea, la de la ficha del producto HOY (16/11).
  const unidadDeHoy = (l: (typeof lineas)[number]) => l.productos?.unidad_codigo ?? l.unidad_codigo;
  const cambiaron = lineas
    .filter((l) => unidadDeHoy(l) !== l.unidad_codigo)
    .map((l) => `${l.codigo}: decía ${Number(l.cantidad)} ${unidadLegible(l.unidad_codigo)}, ahora se vende en ${unidadLegible(unidadDeHoy(l))}.`);

  /*
    El stock de cada producto, como al cotizar (02/11). Iba `stock: 0` a mano
    y al editar todo decía «sin stock», aunque hubiera: el análisis de compra
    no podía preguntar si se usa el almacén (Moisés: *«¿va a utilizar el
    stock o vas a hacer el análisis de costo?»*).
  */
  const productos = [...new Set(lineas.map((l) => l.producto_id).filter((x): x is string => !!x))];
  const stockDe = new Map<string, number>();
  const costoAlmacenDe = new Map<string, number>();
  if (productos.length > 0) {
    const supabase = await clienteServidor();
    const { data } = await supabase.from("stock").select("producto_id, cantidad, reservado").in("producto_id", productos);
    for (const s of data ?? []) {
      stockDe.set(String(s.producto_id), Number(s.cantidad ?? 0) - Number(s.reservado ?? 0));
    }
    // 210: a cuánto está lo del almacén, que pesa en el costo de lo analizado.
    const { data: costos } = await supabase
      .from("productos")
      .select("id, costo_promedio, ultimo_costo")
      .in("id", productos);
    for (const p of costos ?? []) {
      costoAlmacenDe.set(String(p.id), Number(p.costo_promedio || p.ultimo_costo || 0));
    }
  }

  /*
    Cerrada: se vuelve a la ficha en vez de enseñar un formulario que va a
    rebotar al guardar.

    `aprobada` entra desde la 070. Luis, 08/09: *«si la cotización fue
    aprobada puede seguir editando siempre y cuando todavía no se haga la
    guía»*. El corte de verdad —guía emitida o algo facturado— lo pone la
    función en la base, que es donde no se puede saltar: esto es solo el
    atajo para no pintar un formulario condenado.
  */
  if (
    cabecera.estado !== "borrador" &&
    cabecera.estado !== "enviada" &&
    cabecera.estado !== "aprobada"
  ) {
    redirect(`/cotizaciones/${cabecera.id}`);
  }

  /*
    De la cotización guardada al estado del constructor.

    Las claves se numeran aquí, en el mismo orden que tienen las líneas: el
    reducer las usa para React y para localizar la línea que se toca, y tienen
    que ser estables dentro de una edición. Los `id` reales de la base no
    sirven —al guardar se borran y se reinsertan (069)— así que usar el
    contador del propio constructor es más honesto que fingir permanencia.
  */
  const keyDeId = new Map(lineas.map((l, i) => [l.id, `k${i + 1}`]));
  const estado: EstadoConstructor = {
    ...estadoInicial(cabecera.cliente_id),
    validezDias: cabecera.validez_dias,
    tiempoEntrega: cabecera.tiempo_entrega ?? "",
    // A mano: lo que hay guardado manda sobre lo que deduciría de las líneas.
    // Si se recalculara al abrir, editar una coma reescribiría un plazo que
    // alguien puso a propósito.
    // Solo es «a mano» si alguien escribió algo propio. Si es un texto que el
    // sistema habría propuesto, se sigue recalculando con las líneas: era
    // `true` siempre, y así la COT1-000004 quedó con «Stock inmediato» arriba
    // y una línea a 15 días debajo (06/10).
    // Desde el 09/10 la entrega del documento ya no se elige a mano (Luis:
    // *«se maneja dentro de cada producto»*): sale siempre de las líneas.
    entregaAMano: false,
    ordenCompraCliente: cabecera.orden_compra_cliente ?? "",
    contacto: cabecera.contacto ?? "",
    contactoId: cabecera.contacto_id ?? null,
    condiciones: cabecera.condiciones ?? "",
    observaciones: cabecera.observaciones ?? "",
    mostrarDescuento: cabecera.mostrar_descuento,
    mostrarDisponibilidad: cabecera.mostrar_disponibilidad,
    lineas: lineas.map((l, i) => ({
      key: `k${i + 1}`,
      productoId: l.producto_id,
      // La consulta ya lo traía para imprimir el contenido del kit (085);
      // aquí hace falta para ofrecer verlo y editarlo desde la línea.
      esKit: Boolean(l.productos?.es_kit),
      codigo: l.codigo,
      marca: l.marca,
      descripcion: l.descripcion,
      // La unidad del PRODUCTO de hoy (16/11): si se cambió en Productos
      // después de cotizar, al editar la línea la sigue, y se avisa arriba.
      unidad: unidadDeHoy(l),
      cantidad: ajustarCantidad(Number(l.cantidad), unidadDeHoy(l)) || 1,
      valorUnitario: l.valor_unitario,
      descuentoPct: l.descuento_pct,
      costoUnitario: l.costo_unitario,
      // El costo guardado en la línea es el que había al cotizar: viene del
      // kardex o de la ficha, y a estas alturas ya no se sabe cuál. Se dice
      // que no, que es lo prudente: el modal de precios lo llamará «lo
      // anotado» en vez de afirmar que salió de una recepción.
      costoDelKardex: false,
      // El piso y el precio de lista del MAESTRO no viajan en la cotización.
      // Se quedan en cero, que el dominio lee como «sin P.M. cargado»: no
      // bloquea, y el aviso vuelve en cuanto se toca la línea y se rebusca el
      // producto. Inventarlos aquí sería peor — diría que hay un piso que
      // nadie ha comprobado.
      precioMinimo: 0,
      precioMercado: 0,
      precioLista: l.valor_unitario,
      stock: l.producto_id ? (stockDe.get(l.producto_id) ?? 0) : 0,
      costoAlmacen: l.producto_id ? (costoAlmacenDe.get(l.producto_id) ?? 0) : 0,
      disponibilidad: l.disponibilidad,
      diasEntrega: l.dias_entrega,
      proveedores: proveedoresGuardados(l.cotizacion_item_proveedores),
      comprarIgual: l.comprar_igual,
      nota: l.nota ?? "",
      // 208: si se vende por piezas. Solo si el producto sigue midiéndose por
      // largo (si cambió de unidad en la ficha, la medida ya no vale).
      medida: esUnidadLargo(unidadDeHoy(l)) ? medidaDeFila(l.medida_largo, l.medida_unidad) : null,
      // 114: en un pedido aprobado, lo que el cliente confirmó de cada línea.
      confirmada: cabecera.estado === "aprobada" ? Number(l.cantidad_aprobada ?? l.cantidad) : null,
      // 169: el id de la base se traduce a la key de esta edición.
      alternativaDe: l.alternativa_de ? (keyDeId.get(l.alternativa_de) ?? null) : null,
    })),
    proximaKey: lineas.length + 1,
  };

  // Al abrir ya sale la entrega que corresponde a las líneas: el estado
  // inicial no pasa por el reducer, y sin esto se vería la guardada (la que
  // estaba mal) hasta tocar cualquier cosa.
  if (!estado.entregaAMano) estado.tiempoEntrega = entregaDelDocumento(estado.lineas);

  /*
    Solo se pregunta por las compras si el pedido ya está aprobado.

    En un borrador nadie ha salido a comprar nada por él, así que la consulta
    no diría más que ruido y costaría una lectura en cada edición.
  */
  const compras =
    cabecera.estado === "aprobada"
      ? await comprasAbiertasDe(lineas.map((l) => l.producto_id ?? ""))
      : [];

  return (
    // El candado (106, Willy 06/10): dos editando la misma cotización se
    // pisaban, y al guardar se reinsertan las líneas (069), así que el
    // último borraba la cotización entera del primero.
    <CandadoEdicion
      entidad="cotizacion"
      registroId={cabecera.id}
      que="esta cotización"
      volverHref={`/cotizaciones/${cabecera.id}`}
      esGerencia={perfil.rol === "gerencia"}
    >
      {compras.length > 0 ? <AvisoDeCompras compras={compras} /> : null}
      {cambiaron.length > 0 ? (
        <div role="note" className="mb-4 rounded-md border border-[var(--warn)] bg-[var(--warn-bg)] p-3.5 text-sm">
          <p className="font-medium text-[var(--warn)]">
            {cambiaron.length === 1
              ? "Un producto cambió de unidad en su ficha"
              : `${cambiaron.length} productos cambiaron de unidad en su ficha`}
          </p>
          <ul className="mt-1 flex flex-col gap-0.5">
            {cambiaron.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-1 text-[var(--fg-muted)]">
            La línea ya usa la unidad nueva. Revisa la cantidad y el precio antes de guardar; si no guardas, queda como
            estaba.
          </p>
        </div>
      ) : null}
      <Constructor
      sugeridos={[]}
      // El mismo permiso que `guardarKit`.
      puedeEditarKit={permisos.tiene("productos", "editar")}
      // Los mismos que `ajustarStock` y `registrar_ajuste_inventario` (06/10).
      puedeAjustarStock={!!perfil?.activo && ["gerencia", "admin"].includes(perfil.rol)}
      reglaUtilidad={await reglaUtilidad()}
      hoy={new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format(
        new Date(),
      )}
      clienteInicial={{
        id: cabecera.cliente_id,
        codigo: "",
        razon_social: cabecera.cliente.razon_social,
        nombre_comercial: null,
        numero_documento: cabecera.cliente.numero_documento,
        tipo_documento: cabecera.cliente.tipo_documento,
        telefono: cabecera.cliente.telefono,
        condicion_pago: cabecera.cliente.condicion_pago,
        dias_credito: cabecera.cliente.dias_credito,
        bloqueado: false,
        motivo_bloqueo: null,
        activo: true,
        contacto: cabecera.cliente.contacto,
        // Los tres van a cero porque son adorno del BUSCADOR de clientes —
        // «cuántas veces le has cotizado», para distinguir dos nombres
        // parecidos— y aquí el cliente ya está elegido. Inventar un número
        // sería peor que un cero honesto.
        contactos: 0,
        cotizaciones: 0,
        ultima_cotizacion: null,
      }}
        editando={{
          id: cabecera.id,
          numero: cabecera.numero,
          estado,
          moneda: cabecera.moneda === "PEN" ? "PEN" : "USD",
          tipoCambio: cabecera.tipo_cambio === null ? null : Number(cabecera.tipo_cambio),
        }}
      />
    </CandadoEdicion>
  );
}

/**
 * «Ojo: de esto ya hay una compra en marcha.»
 *
 * No bloquea, y esa es la decisión. No existe vínculo entre una compra y la
 * cotización que la motivó —`compra_items` guarda el producto, y una compra
 * junta lo que esperan varios clientes—, así que «hay una compra con este
 * código» no prueba que se comprara para este pedido.
 *
 * Lo que sí es verdad es lo que dice el aviso: hay una compra abierta que
 * lleva estos códigos. Con el número y el proveedor delante, quien está
 * mirando sabe si le afecta; el sistema no puede saberlo por él.
 *
 * En ámbar y no en rojo: no es un error, es algo que hay que mirar antes de
 * bajar una cantidad.
 */
function AvisoDeCompras({ compras }: { compras: CompraAbierta[] }) {
  return (
    <div className="mb-4 rounded-md border border-[var(--warn)] bg-[var(--warn-bg)] p-3.5 text-sm">
      <p className="font-medium text-[var(--warn)]">
        {compras.length === 1
          ? "Hay una compra en marcha con productos de este pedido"
          : `Hay ${compras.length} compras en marcha con productos de este pedido`}
      </p>
      <p className="mt-1 text-[var(--fg-muted)]">
        Si bajas cantidades o quitas líneas, revisa antes que la compra siga
        cuadrando — puede ser de este pedido o de otro cliente.
      </p>
      <ul className="mt-2 flex flex-col gap-1">
        {compras.map((c) => (
          <li key={c.id}>
            <Link
              href={`/compras/${c.id}`}
              className="font-mono text-sm font-semibold text-brand-700 underline"
            >
              {c.numero}
            </Link>{" "}
            <span className="text-[var(--fg-muted)]">
              · {c.proveedor}
              {c.codigos.length > 0 ? ` · ${c.codigos.join(", ")}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
