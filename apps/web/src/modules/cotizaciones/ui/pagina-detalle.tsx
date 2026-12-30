import { cuentasParaCobrar } from "@/lib/emisor";
import { consultarTipoCambio } from "@/lib/tipo-cambio";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  ClipboardList,
  Coins,
  Copy,
  FileText,
  Package,
  PackagePlus,
  TrendingUp,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { EstadoBadge, buttonVariants, cn } from "@rodatech/ui";
import { HistorialDocumento } from "@/modules/bitacora/ui/historial-documento";

import {
  comprobantesDelPedido,
  cotizacionPorId,
  faltasParaAprobar,
  despachoDelPedido,
  ordenesDelPedido,
  tieneGuia,
  reglaUtilidad,
} from "../api/consultas";
import { despachadoPorLinea, loQueFaltaDelPedido } from "../api/falta";
import { armarCotizacionImpresa, enSoles, formaDePago } from "../dominio/impresion";
import { condicionDePago } from "@/lib/condicion-pago";
import { esSubitem, numerosDeItem } from "../dominio/numeracion";
import { ETIQUETA_ESTADO } from "../dominio/tipos";
import { AccionesCotizacion } from "./detalle/acciones";
import { DocumentoEnMoneda, MonedaDelPapel } from "./detalle/moneda-papel";
import { DescargarPdf } from "./detalle/descargar-pdf";
import { MonedaVenta } from "./detalle/moneda-venta";
import { LoQueFalta } from "./detalle/lo-que-falta";
import { OrdenesDeCompra } from "./detalle/ordenes-compra";
import { listarPedidos } from "@/modules/pedidos/api/consultas";
import { PedidosDeLaCotizacion } from "@/modules/pedidos/ui/de-la-cotizacion";
import { OrdenCliente } from "./detalle/orden-cliente";
import { demandaDeProductos } from "../api/demanda";
import { ResumenSituacionCompra, SituacionCompra, datosDeSituacion, resumenDeSituaciones } from "./detalle/situacion-compra";
import { proveedoresGuardados } from "../dominio/compra-linea";
import { misPermisos } from "@/lib/permisos";
import { avisoSinPermiso } from "@/lib/permisos-comun";
import { YaFacturado } from "./detalle/ya-facturado";
import { VistaPreviaDocumento } from "./detalle/vista-previa";
import { unidadLegible } from "../dominio/unidades";
import { medidaDeFila, textoMedida } from "@/lib/medida";
import { Volver } from "@/componentes/volver";
import { estadoUtilidad } from "../dominio/utilidad-minima";
import { BarraAcciones, CabeceraFicha, DatoResumen, PasosFlujo, TituloBloque } from "./ficha/piezas";

/**
 * Ficha de una cotización.
 *
 * Es a la vez la pantalla de trabajo y el papel: lo que se ve arriba es lo que
 * sale impreso, sin una «vista previa» aparte que se pueda desincronizar del
 * documento real. Al imprimir, las acciones y el panel interno desaparecen
 * (`print:hidden`) y queda solo la hoja.
 */
export default async function PaginaDetalleCotizacion({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  // «Aprobar» desde los tres puntos de la lista (15/10): abre el diálogo aquí.
  const abrirAprobar = (await searchParams)?.aprobar === "1";
  const resultado = await cotizacionPorId(id);

  if (!resultado.ok) {
    if (resultado.error.includes("no existe")) notFound();
    return (
      <div className="p-6">
        <p className="rounded-md border border-[var(--danger)] bg-[var(--danger-bg)] p-4 text-sm">
          {resultado.error}
        </p>
      </div>
    );
  }

  const { cabecera, lineas, emisor } = resultado.datos;
  // La condición de pago que se ofrece: la de las condiciones de ESTA
  // cotización; la del cliente solo si no dicen nada (30/12, CT02-001408).
  const pago = condicionDePago(cabecera.condiciones, cabecera.cliente);
  /** El número de ítem de cada línea en la ficha: 1, 1.1, 2… (169). */
  const numeroDeLinea = new Map(
    numerosDeItem(lineas.map((l) => ({ id: l.id, alternativaDe: l.alternativa_de }))).map(
      (n, i) => [lineas[i]?.id ?? "", n],
    ),
  );

  // Lo que ya salió facturado de este pedido. Después de `cotizacionPorId` y
  // no en paralelo porque solo hace falta si el documento existe: pedirlo
  // antes sería una consulta de más en cada 404.
  // Las dos juntas: ninguna depende de la otra, y la cotización se imprime
  // con las cuentas al pie (064).
  const [facturas, cuentas, despachada, despacho] = await Promise.all([
    comprobantesDelPedido(cabecera.id),
    cuentasParaCobrar(),
    // Para saber si el botón de editar todavía tiene sentido (070).
    tieneGuia(cabecera.id),
    // Y para no ofrecer una guía cuando ya salió todo (17/09).
    despachoDelPedido(cabecera.id),
  ]);

  /*
    El papel de un pedido confirmado lleva lo que el cliente se LLEVA (13/10).
    Luis: *«para imprimir su cotización sigue saliendo los 4»* — había
    confirmado 3. Las líneas en cero no salen y las demás van con su cantidad
    confirmada; los totales del papel salen de sus líneas, así que cuadran
    solos. Mientras no esté aprobada, el papel es la cotización tal cual.
  */
  const papelConfirmado = cabecera.estado === "aprobada" || cabecera.estado === "atendida";
  const cantidadEnPapel = (l: (typeof lineas)[number]) =>
    papelConfirmado ? Number(l.cantidad_aprobada ?? l.cantidad) : Number(l.cantidad);

  const impresa = armarCotizacionImpresa({
    emisor: {
      razonSocial: emisor.razon_social,
      nombreComercial: emisor.nombre_comercial,
      ruc: emisor.ruc,
      direccion: emisor.direccion,
      telefono: emisor.telefono,
      email: emisor.email_ventas ?? emisor.email,
      web: emisor.web,
      logoUrl: emisor.logo_url,
    },
    numero: cabecera.numero,
    fecha: cabecera.fecha,
    validezDias: cabecera.validez_dias,
    cliente: {
      razonSocial: cabecera.cliente.razon_social,
      documento: cabecera.cliente.numero_documento,
      tipoDocumento: cabecera.cliente.tipo_documento,
      direccion: cabecera.cliente.direccion,
      contacto: cabecera.contacto ?? cabecera.cliente.contacto,
    },
    vendedor: cabecera.vendedor,
    tiempoEntrega: cabecera.tiempo_entrega,
    // El dato viajaba en la cabecera desde siempre y no llegaba al papel.
    // La que eligió quien cotizó, no la de la ficha del cliente (30/12).
    formaPago: formaDePago(pago.condicion, pago.dias),
    condiciones: cabecera.condiciones,
    observaciones: cabecera.observaciones,
    ordenCompraCliente: cabecera.orden_compra_cliente,
    mostrarDescuento: cabecera.mostrar_descuento,
    mostrarDisponibilidad: cabecera.mostrar_disponibilidad,
    lineas: lineas.filter((l) => cantidadEnPapel(l) > 0).map((l) => ({
      // 169: para numerar 1, 1.1, 1.2…
      id: l.id,
      alternativaDe: l.alternativa_de,
      codigo: l.codigo,
      marca: l.marca,
      descripcion: l.descripcion,
      nota: l.nota,
      medida: medidaDeFila(l.medida_largo, l.medida_unidad),
      cantidad: cantidadEnPapel(l),
      unidad: l.unidad_codigo,
      valorUnitario: l.valor_unitario,
      descuentoPct: l.descuento_pct,
      // Lo que lleva el kit, para imprimirlo debajo de la descripción. Sin
      // precios: Willy, 16/09, *«no precios detallados por cada parte»*.
      contiene: (l.productos?.kit_componentes ?? [])
        .slice()
        .sort((a, b) => a.orden - b.orden)
        .map((c) => ({
          cantidad: c.cantidad,
          codigo: c.productos?.codigo ?? "",
          descripcion: c.productos?.descripcion ?? "",
        })),
      disponibilidad: l.disponibilidad,
      diasEntrega: l.dias_entrega,
    })),
  });

  /*
    El enlace que se le manda al cliente (072).

    La base se saca de la CABECERA de la petición y no de una variable de
    entorno: así sale bien en local, en una vista previa de Vercel y en el
    dominio de producción sin que nadie tenga que acordarse de configurar
    nada. Una variable mal puesta aquí no rompe la pantalla —se ve igual— pero
    manda al cliente un enlace muerto, y eso no se descubre hasta que llama.

    `x-forwarded-proto` porque detrás de un proxy la petición interna llega en
    http aunque el cliente esté en https; sin eso el enlace saldría en http y
    el navegador se quejaría.
  */
  const cabeceras = await headers();
  const host = cabeceras.get("host");
  const protocolo = cabeceras.get("x-forwarded-proto") ?? "http";
  const enlace = host
    ? `${protocolo}://${host}/ver/${cabecera.token_publico}`
    : null;

  /*
    La venta en soles (116). Aprobada, con el cambio congelado: lo que se
    factura y se cobra. Antes de aprobar, el papel sale en soles al del día.
  */
  const moneda = cabecera.moneda === "PEN" ? "PEN" : "USD";
  const tcFijo = Number(cabecera.tipo_cambio) > 0 ? Number(cabecera.tipo_cambio) : null;
  // El cambio es el del DÍA DE LA COTIZACIÓN (119): se fija al pasarla a soles.
  const fechaTc = cabecera.fecha ? cabecera.fecha.slice(0, 10) : "";
  const enSolesFijo =
    moneda === "PEN" && tcFijo ? enSoles(impresa, { valor: tcFijo, fecha: fechaTc }) : null;
  // En soles y sin aprobar: al cambio de hoy, para el mensaje y la tarjeta.
  const tcHoy = moneda === "PEN" && !tcFijo ? await consultarTipoCambio() : null;
  const enSolesHoy =
    tcHoy && tcHoy.ok ? enSoles(impresa, { valor: tcHoy.venta, fecha: tcHoy.fecha }) : null;
  const enSolesVer = enSolesFijo ?? enSolesHoy;

  const datosMensaje = {
    numero: impresa.numero,
    cliente: impresa.cliente.razonSocial,
    total: enSolesVer ? enSolesVer.total : impresa.total,
    moneda: enSolesVer ? ("PEN" as const) : ("USD" as const),
    validaHasta: impresa.validaHasta,
    emisor: emisor.nombre_comercial,
    enlace,
  };

  /*
    Los enlaces de WhatsApp y correo YA NO se arman aquí.

    Se montaban en el servidor con el contacto guardado, y eso obligaba a
    apuntar el teléfono, guardar y recargar antes de poder mandar nada. Con 97
    clientes sin un solo teléfono, ese era el camino normal y no la excepción.

    Ahora los arma el diálogo de enviar con lo que se teclea en él —las dos
    funciones son del dominio, sin red ni reloj, así que dan lo mismo en un
    lado que en otro— y de paso lo guarda en la ficha para la próxima. Willy
    13:21: *«correo y WhatsApp»*, y es el mismo texto por los dos sitios.
  */

  const dolar = (n: number) =>
    n.toLocaleString("es-PE", { style: "currency", currency: "USD" });

  /*
    La ficha EN SOLES cuando la venta es en soles (Luis, 15/10: *«tiene que
    cambiar ahí la información de los productos, deberían pasarse a soles, y
    por ahí también debería aparecer el cambio del día»*). Aprobada, al cambio
    congelado; sin aprobar, al venta de SUNAT de hoy. Con la misma cuenta que
    el papel y la factura: el unitario a céntimos y se vuelve a sumar.

    El MARGEN sigue en dólares: los costos están en dólares, y convertir los
    dos lados daría el mismo porcentaje con más redondeo.
  */
  const tcVer = moneda === "PEN" ? (tcFijo ?? (tcHoy && tcHoy.ok ? tcHoy.venta : null)) : null;
  const monedaVer = tcVer ? "PEN" : "USD";
  const dinero = (n: number) =>
    n.toLocaleString("es-PE", { style: "currency", currency: monedaVer });
  const unitVer = (u: number) => (tcVer ? Math.round(u * tcVer * 100) / 100 : u);

  /*
    Qué le falta a este pedido, una sola vez y para dos sitios.

    Luis, 09/09: *«cuando se apruebe, lo que falta debería salir en listos para
    entregar… pero las cosas que hay que comprar, mira cómo podemos hacer el
    diseño»*.

    La respuesta no es una pantalla más: el «Ver» de «Listos para entregar» ya
    trae aquí. Lo que faltaba era que **la propia tabla de productos dijera qué
    hay y qué falta**, línea a línea. Hasta hoy el aviso de arriba decía «faltan
    3 productos» y luego la tabla los listaba los seis iguales, sin distinguir
    cuáles se pueden despachar hoy.

    Se calcula aquí y se reparte a los dos —el aviso y la tabla— porque
    `bandejaPorComprar()` lee TODAS las líneas confirmadas del sistema y
    reparte el stock entre ellas. Es de las consultas más caras del ERP;
    pagarla dos veces por pintar la misma pantalla sería absurdo.

    Solo en pedidos aprobados: en un borrador todavía no se sabe qué va a
    confirmar el cliente, y avisar de que falta stock de algo que quizá no
    compre es ruido.
  */
  const [falta, despachado] =
    cabecera.estado === "aprobada"
      ? await Promise.all([
          loQueFaltaDelPedido(cabecera.id),
          despachadoPorLinea(cabecera.id),
        ])
      : [[], new Map<string, number>()];

  // Las órdenes de compra (111): solo de un pedido confirmado.
  const confirmado = cabecera.estado === "aprobada" || cabecera.estado === "atendida";
  const idsConProducto = lineas.map((l) => l.producto_id).filter((x): x is string => !!x);
  // Los permisos, siempre: «Anular» los necesita en cualquier estado, no solo
  // confirmada (21/10). `misPermisos` va en caché, así que no se pide dos veces.
  const permisos = await misPermisos();
  const [ordenes, perfil, demanda, pedidos] = confirmado
    ? await Promise.all([
        ordenesDelPedido(cabecera.id),
        misPermisos(),
        demandaDeProductos(idsConProducto),
        listarPedidos({ cotizacionId: cabecera.id }),
      ])
    : [[], null, new Map(), null];
  const lineasConfirmadas = lineas
    .filter((l) => l.producto_id !== null)
    .map((l) => ({
      productoId: l.producto_id as string,
      codigo: l.codigo,
      cantidad: Number(l.cantidad),
      confirmada: Number(l.cantidad_aprobada ?? 0),
      // Se compra en la unidad del PRODUCTO, no en la de la línea (16/11):
      // la CT02-1337 vendía «3 und» de una cadena que se compra en metros.
      unidad: l.productos?.unidad_codigo ?? l.unidad_codigo,
      proveedores: proveedoresGuardados(l.cotizacion_item_proveedores),
      // Lo que llegó después del análisis no se vuelve a comprar (04/11).
      stock: l.stock,
      atendida: Number(l.cantidad_atendida ?? 0),
      comprarIgual: l.comprar_igual,
    }));

  /*
    Lo que el cliente se LLEVA (13/10). Luis aprobó marcando un producto como
    «No lo quiso» y la ficha lo seguía enseñando con su cantidad, en almacén y
    sumado al total: *«no es dinámico, no podemos equivocarnos así»*. La base
    lo tenía bien (`cantidad_aprobada` = 0); la pantalla leía `cantidad`.
  */
  /*
    Almacén o compra, línea a línea, mientras no se apruebe (Luis, 04/11).
    Aprobada, lo dice la columna «Almacén» con el reparto de la bandeja.
  */
  const porDecidir = cabecera.estado === "borrador" || cabecera.estado === "enviada";
  const situacionDe = new Map(lineas.map((l) => [l.id, datosDeSituacion(l)]));
  const resumenSituacion = resumenDeSituaciones([...situacionDe.values()]);

  /*
    Lo que impide aprobar, visto desde la ficha (05/11): primero lo que no
    está en el catálogo, luego lo que hay que comprar sin análisis. Es la
    misma regla de `aprobar` y de la ventana, con todas las líneas.
  */
  const enCursoFicha = cabecera.estado === "borrador" || cabecera.estado === "enviada";
  const faltaParaAprobar = enCursoFicha ? (await faltasParaAprobar([cabecera.id])).get(cabecera.id) : undefined;
  const bloqueoAprobar = faltaParaAprobar
    ? {
        mensaje: faltaParaAprobar.startsWith("Antes de aprobar, registra")
          ? faltaParaAprobar
          : `${faltaParaAprobar} Si el cliente no lleva alguno, quítalo en «Editar».`,
        boton: faltaParaAprobar.startsWith("Antes de aprobar, registra")
          ? "Registrar los productos"
          : "Llenar el análisis de compra",
      }
    : null;

  const lleva = (l: (typeof lineas)[number]) =>
    confirmado ? Number(l.cantidad_aprobada ?? l.cantidad) : Number(l.cantidad);
  const importeDe = (l: (typeof lineas)[number], cantidad: number) =>
    Math.round(cantidad * l.valor_unitario * (1 - l.descuento_pct / 100) * 100) / 100;
  /** El importe que se ENSEÑA, en la moneda de la venta. */
  const importeVer = (l: (typeof lineas)[number], cantidad: number) =>
    Math.round(cantidad * unitVer(l.valor_unitario) * (1 - l.descuento_pct / 100) * 100) / 100;
  const cambioAlConfirmar = confirmado && lineas.some((l) => lleva(l) !== Number(l.cantidad));
  const subtotalConfirmado = Math.round(lineas.reduce((t, l) => t + importeDe(l, lleva(l)), 0) * 100) / 100;
  const subtotalConfirmadoVer = Math.round(lineas.reduce((t, l) => t + importeVer(l, lleva(l)), 0) * 100) / 100;
  const igvConfirmadoVer = Math.round(subtotalConfirmadoVer * 0.18 * 100) / 100;
  // Los totales de lo cotizado, en la moneda de la venta (`enSoles` ya los suma).
  const totalesVer = enSolesVer
    ? { subtotal: enSolesVer.subtotal, descuento: enSolesVer.descuento, igv: enSolesVer.igv, total: enSolesVer.total }
    : { subtotal: cabecera.subtotal, descuento: cabecera.descuento_total, igv: cabecera.igv, total: cabecera.total };
  // El margen, también sobre lo que se lleva.
  const ventaMargen = cambioAlConfirmar ? subtotalConfirmado : cabecera.subtotal;
  const costoMargen = cambioAlConfirmar
    ? Math.round(lineas.reduce((t, l) => t + Number(l.costo_unitario) * lleva(l), 0) * 100) / 100
    : cabecera.costo_total;
  // La utilidad mínima (189, Willy 04/11), sobre lo mismo que el margen.
  const utilidad = estadoUtilidad(ventaMargen, costoMargen, await reglaUtilidad());
  const margenPct = cambioAlConfirmar
    ? costoMargen > 0
      ? ((ventaMargen - costoMargen) / costoMargen) * 100
      : 0
    : cabecera.margen_pct;

  /** Por producto, para poder marcar cada fila de la tabla. */
  const faltaPorProducto = new Map(falta.map((f) => [f.producto_id, f]));

  /** Queda algo confirmado y sin facturar (lo usa el botón «Facturar»). */
  const facturable = lineas.some((l) => (l.cantidad_aprobada ?? 0) - l.cantidad_atendida > 0);

  /*
    El paso del flujo en la cabecera (27/11). Se deduce de lo que YA se sabe
    en esta pantalla —estado, guías, facturas y saldos—, sin consultas
    nuevas. El paso actual es el primero que no está hecho. Una cotización
    rechazada, anulada o vencida no va por ningún paso: no se dibuja.
  */
  // Sin las anuladas con nota (212): su saldo 0 no es un cobro.
  const facturasVivas = facturas.filter((f) => !f.anuladaCon);
  const cobrado = facturasVivas.length > 0 && facturasVivas.every((f) => f.saldo <= 0.005);
  const hechos: [string, boolean][] = [
    ["Cotización", confirmado],
    ["Pedido", confirmado],
    ["Guía", despacho.guias.length > 0 && !despacho.pendiente],
    ["Factura", facturasVivas.length > 0 && !facturable],
    ["Cobro", cobrado],
  ];
  const actual = hechos.findIndex(([, h]) => !h);
  const pasosFlujo =
    cabecera.estado === "rechazada" || cabecera.estado === "anulada" || cabecera.estado === "vencida"
      ? null
      : hechos.map(([nombre, h], i) => ({
          nombre,
          estado: h ? ("hecho" as const) : i === actual ? ("actual" as const) : ("falta" as const),
        }));

  /** Qué toca ahora, en una frase, encima de los botones. */
  const queSigue =
    cabecera.estado === "borrador"
      ? "Revísala y mándasela al cliente. Cuando te diga que sí, apruébala con lo que lleva."
      : cabecera.estado === "enviada"
        ? "Ya la tiene el cliente. Cuando confirme, apruébala con lo que lleva."
        : cabecera.estado === "aprobada"
          ? despacho.pendiente
            ? "Es un pedido: consigue lo que falta y haz la guía. Después se factura."
            : facturable
              ? "Ya salió con su guía: falta facturar."
              : "Despachado y facturado. Si el cliente vuelve a pedir, empieza otro pedido."
          : cabecera.estado === "atendida"
            ? "Atendida: entregada y facturada."
            : "Ya no está en curso. Puedes clonarla para cotizar de nuevo.";

  return (
    <MonedaDelPapel
      key={`${moneda}-${tcFijo ?? ""}`}
      inicial={{
        enSoles: moneda === "PEN",
        // Sin el de su fecha (SUNAT no lo dio), el de hoy: el papel de una
        // venta en soles no puede salir en dólares por falta de cambio.
        tipoCambio: tcFijo ?? (tcHoy?.ok ? tcHoy.venta : null),
        fecha: tcFijo ? fechaTc : tcHoy?.ok ? tcHoy.fecha : fechaTc,
        fijo: tcFijo !== null,
      }}
    >
      {/* ------------------------------------------------ Ficha de trabajo */}
      {/*
        Lo que se mira para TRABAJAR, y no se imprime.

        Hasta el 09/09 esta pantalla era la hoja A4 con unos botones encima.
        Tenía la ventaja de que lo que se ve es lo que sale, y el coste de que
        para leer la condición de pago o la validez había que buscarlas dentro
        de un documento maquetado para el cliente. Ahora los datos están en
        tarjetas y el papel se mira con «Vista previa» — que enseña el mismo
        componente, así que la ventaja no se pierde.
      */}
      <div className="@container flex flex-col gap-5 print:hidden">
        <Volver href="/cotizaciones">Volver a cotizaciones</Volver>

        {/*
          La cabecera de marca (27/11): número, estado, cliente y TOTAL.

          El total era lo último de la pantalla —al pie de la tabla, en
          `text-lg`— y es lo primero que se pregunta de una cotización. Ahora
          es la cifra grande de la derecha, como «Vendido este mes» en el
          tablero. Y debajo, por qué paso del flujo va.
        */}
        <CabeceraFicha
          icono={FileText}
          tipo="Cotización"
          numero={cabecera.numero}
          estado={
            <EstadoBadge
              estado={cabecera.estado}
              etiqueta={ETIQUETA_ESTADO[cabecera.estado]}
              size="md"
              className="px-3 py-1.5 text-base"
            />
          }
          /*
            El CLIENTE en grande, no el número del documento.

            Es lo que identifica la cotización para quien la abre: Willy no
            recuerda «la COT1-000006», recuerda «la de ACEROS CHILCA». El
            número queda arriba, junto al estado, para cuando hace falta
            exactamente ese dato.
          */
          titulo={cabecera.cliente.razon_social}
          detalle={
            <p>
              {cabecera.cliente.numero_documento
                ? `${cabecera.cliente.tipo_documento} ${cabecera.cliente.numero_documento} · `
                : ""}
              {fechaCorta(cabecera.fecha)}
              {cabecera.vendedor ? ` · la hizo ${cabecera.vendedor}` : ""}
            </p>
          }
          enlaces={
            <>
              {/* Al cliente, para corregir sus datos antes de mandarla (FS-08). */}
              <Link
                href={`/clientes/${cabecera.cliente_id}`}
                className={cn(buttonVariants({ variant: "outline" }), "px-4")}
              >
                <Building2 className="size-5" aria-hidden="true" />
                Ficha del cliente
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              {/* De dónde sale la copia (Luis, 05/11: *«debería decirme de qué
                  cotización viene clonada… para ir a la cotización
                  original»*). */}
              {cabecera.origen ? (
                <Link
                  href={`/cotizaciones/${cabecera.origen.id}`}
                  className={cn(buttonVariants({ variant: "outline" }), "px-4")}
                >
                  <Copy className="size-5" aria-hidden="true" />
                  Clonada de {cabecera.origen.numero}
                </Link>
              ) : null}
            </>
          }
          cifra={{
            etiqueta: cambioAlConfirmar ? "Total confirmado" : "Total con IGV",
            valor: dinero(cambioAlConfirmar ? subtotalConfirmadoVer + igvConfirmadoVer : totalesVer.total),
            detalle: cambioAlConfirmar
              ? `Se había cotizado ${dinero(totalesVer.total)}`
              : tcVer
                ? `En dólares: ${dolar(cabecera.total)}`
                : `${lineas.length === 1 ? "1 ítem" : `${lineas.length} ítems`} · válida hasta el ${fechaCorta(impresa.validaHasta)}`,
          }}
          pasos={
            pasosFlujo ? <PasosFlujo pasos={pasosFlujo} /> : null
          }
        />

        <BarraAcciones titulo="Qué puedes hacer" texto={queSigue}>
          <AccionesCotizacion
            id={cabecera.id}
            numero={cabecera.numero}
            puedeAnular={permisos.tiene("cotizaciones", "eliminar")}
            sinPermisoAnular={avisoSinPermiso("cotizaciones", "eliminar", permisos.nombreRol)}
            estado={cabecera.estado}
            abrirAprobar={abrirAprobar}
            bloqueoAprobar={bloqueoAprobar}
            datosMensaje={datosMensaje}
            cliente={{
              id: cabecera.cliente_id,
              nombre: impresa.cliente.razonSocial,
              telefono: cabecera.cliente.telefono ?? "",
              whatsapp: cabecera.cliente.whatsapp ?? "",
              email: cabecera.cliente.email ?? "",
            }}
            facturable={facturable}
            editable={!despachada && lineas.every((l) => l.cantidad_atendida <= 0)}
            despachable={despacho.pendiente}
            guias={despacho.guias}
            enSoles={moneda === "PEN"}
            lineas={lineas.map((l) => ({
              id: l.id,
              codigo: l.codigo,
              descripcion: l.descripcion,
              cantidad: l.cantidad,
              cantidadConfirmada: l.cantidad_aprobada ?? null,
              unidad: l.unidad_codigo,
              valorUnitario: l.valor_unitario,
              descuentoPct: l.descuento_pct,
            }))}
            vistaPrevia={
              <>
                <VistaPreviaDocumento
                  numero={cabecera.numero}
                  /*
                    Sin el interruptor «solo del papel» (Luis, 05/11: *«no se
                    vaya a equivocar, sería mejor utilizar la de cotización»*).
                    Había dos: este, que solo cambiaba lo impreso, y «Moneda de
                    la venta», que cambia la venta entera. Con los dos se podía
                    mandar un papel en soles y facturar en dólares. Ahora el
                    papel sale en la moneda de la venta, y se cambia en un sitio.
                  */
                  encima={
                    <p key="moneda-del-papel" className="text-sm text-[var(--fg-muted)]">
                      {moneda === "PEN"
                        ? "En soles, como la venta."
                        : "En dólares, como la venta. Para venderla en soles, cámbialo en «Moneda de la venta»."}
                    </p>
                  }
                  junto={<DescargarPdf key="descargar-pdf" c={impresa} cuentas={cuentas} />}
                >
                  <DocumentoEnMoneda c={impresa} cuentas={cuentas} />
                </VistaPreviaDocumento>
                {/* Al lado de la vista previa (14/10): un clic y baja el
                    archivo, sin pasar por la ventana de imprimir. */}
                <DescargarPdf c={impresa} cuentas={cuentas} />
              </>
            }
          />
        </BarraAcciones>

        {/* ---------------------------------------------------- Resumen */}
        {/*
          Las cuatro cosas que se preguntan de una cotización sin abrirla.

          Salían todas dentro del papel, en cuerpo pequeño. El margen además
          vivía en una franja aparte con borde discontinuo porque «no se
          imprime» — ahora nada de esta mitad se imprime, así que esa
          advertencia sobra y el dato puede estar donde toca.
        */}
        {/* Por container queries (27/11): con el menú abierto a 1024 px la
            ficha mide 760, y por `lg:` salían tres columnas de 240 px donde
            «A crédito» no cabía a 24 px de letra. */}
        <div className="grid gap-3 @xl:grid-cols-2 @5xl:grid-cols-3 @7xl:grid-cols-5">
          <Resumen
            icono={Coins}
            tono="sale"
            etiqueta="Moneda de la venta"
            valor={moneda === "PEN" ? "Soles" : "Dólares"}
            detalle={
              enSolesFijo && tcFijo
                ? `S/ ${enSolesFijo.total.toFixed(2)} · cambio ${tcFijo.toFixed(3)} del ${fechaCorta(fechaTc)}, el día de la cotización`
                : moneda === "PEN"
                  ? enSolesHoy && tcHoy?.ok
                    ? `≈ S/ ${enSolesHoy.total.toFixed(2)} al cambio de hoy (${tcHoy.venta.toFixed(3)}); SUNAT no dio el de su fecha`
                    : "sin tipo de cambio: se pide al aprobar"
                  : "factura y cobro en dólares"
            }
            accion={
              cabecera.estado === "borrador" || cabecera.estado === "enviada" ? (
                <MonedaVenta id={cabecera.id} moneda={moneda} />
              ) : null
            }
          />
          <Resumen
            icono={Wallet}
            tono="sale"
            etiqueta="Condición de pago"
            valor={pago.condicion === "credito" ? "A crédito" : "Al contado"}
            detalle={
              pago.condicion === "credito"
                ? pago.dias > 0
                  ? `${pago.dias} días`
                  : "sin plazo acordado"
                : "sin plazo"
            }
          />
          <Resumen
            // Sin «O/C» ni una raya sola: dicho con palabras (revisión por
            // módulos del 02/10).
            icono={ClipboardList}
            // Ámbar solo cuando ya es pedido y falta: ahí sí es algo por
            // pedirle al cliente. En un borrador todavía no toca.
            tono={!cabecera.orden_compra_cliente && confirmado ? "aviso" : undefined}
            etiqueta="Orden de compra del cliente"
            valor={cabecera.orden_compra_cliente ?? "Sin orden"}
            detalle={
              cabecera.orden_compra_cliente
                ? "la que mandó el cliente"
                : "todavía no la han mandado"
            }
            accion={
              cabecera.estado === "anulada" ? null : (
                <OrdenCliente cotizacionId={cabecera.id} actual={cabecera.orden_compra_cliente} />
              )
            }
          />
          <Resumen
            icono={CalendarClock}
            etiqueta="Validez"
            valor={`${cabecera.validez_dias} días`}
            detalle={`hasta el ${fechaCorta(impresa.validaHasta)}`}
          />
          {/*
            El margen, solo si hay costo con el que calcularlo.

            Sin costo cargado la cuenta da 100 % —la venta entera como
            ganancia— y eso ya rompió el tablero una vez. Aquí se pone una
            raya, que es la verdad: no se sabe.
          */}
          <Resumen
            icono={TrendingUp}
            etiqueta="Margen al costo"
            valor={
              // Dos decimales, como lo guarda la base y como lo calcula Willy
              // a mano (07/10: «debería salir 78.85»). Con uno salía «78.8»,
              // que además parece mal redondeado: 78,85 en coma flotante es
              // 78,8499… y `toFixed(1)` lo baja.
              costoMargen > 0 ? `${margenPct.toFixed(2)}%` : "—"
            }
            detalle={
              costoMargen > 0
                ? (ventaMargen >= costoMargen
                    ? `${dolar(ventaMargen - costoMargen)} de utilidad${cambioAlConfirmar ? " en lo confirmado" : ""}`
                    : // «-USD 0.47 de utilidad» se lee al revés (02/10).
                      `pierde ${dolar(costoMargen - ventaMargen)}`) +
                  (utilidad
                    ? utilidad.llega
                      ? ` · llega al mínimo (${dolar(utilidad.minima)})`
                      : ` · faltan ${dolar(utilidad.falta)} para el mínimo (${dolar(utilidad.minima)})`
                    : "")
                : "sin costo cargado"
            }
            // El color lo pone la utilidad mínima (189), como en el editor.
            tono={utilidad ? (utilidad.llega ? "ok" : "malo") : undefined}
          />
        </div>

        {/*
          Qué falta comprar de este pedido.

          Solo cuando ya es un pedido: en un borrador todavía no se sabe qué va
          a confirmar el cliente, y avisar de que falta stock de algo que quizá
          no compre es ruido. Va antes de los productos porque, recién
          confirmado, conseguir la mercadería es lo siguiente que hay que hacer.
        */}
        {/*
          Líneas que no están en el catálogo (05/11). Pasa con lo que vino de
          SIMPLE y con sus clones: la CT02-1320 se aprobó así y nació un pedido
          que no se podía comprar ni facturar. Mientras se pueda editar, se
          dice aquí, antes de que nadie pulse «Aprobar».
        */}
        {(cabecera.estado === "borrador" || cabecera.estado === "enviada") &&
        lineas.some((l) => !l.producto_id) ? (
          <section
            role="alert"
            className="card elev-2 flex flex-col gap-2 border-l-[6px] border-l-[var(--danger)] bg-danger-bg p-4 text-base"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--danger)]">
              <TriangleAlert className="size-5 shrink-0" aria-hidden="true" />
              {lineas.filter((l) => !l.producto_id).length === 1
                ? "Un producto no está registrado en el catálogo"
                : `${lineas.filter((l) => !l.producto_id).length} productos no están registrados en el catálogo`}
            </h2>
            <p>
              {lineas
                .filter((l) => !l.producto_id)
                .map((l) => l.codigo)
                .join(", ")}
              . Sin registrarlos no se puede aprobar: no habría con qué hacer el análisis de compra, la orden, la
              guía ni la factura.
            </p>
            <Link
              href={`/cotizaciones/${cabecera.id}/editar`}
              className={cn(buttonVariants({ variant: "primary" }), "self-start")}
            >
              <PackagePlus className="size-4" aria-hidden="true" />
              Registrar los productos
            </Link>
          </section>
        ) : null}

        {/* Sus pedidos (130): cada confirmación del cliente, con su etapa. */}
        {pedidos?.ok ? <PedidosDeLaCotizacion pedidos={pedidos.datos} /> : null}

        <LoQueFalta
          falta={falta}
          analizados={lineasConfirmadas
            .filter((l) => l.proveedores.some((p) => p.cantidad > 0 && p.precio !== null))
            .map((l) => l.productoId)}
          puedeGenerar={!!perfil?.tiene("compras", "crear")}
          sinPermiso={avisoSinPermiso("compras", "crear", perfil?.nombreRol)}
        />

        {confirmado ? (
          <OrdenesDeCompra
            cotizacionId={cabecera.id}
            lineas={lineasConfirmadas}
            existentes={ordenes}
            puedeGenerar={!!perfil?.tiene("compras", "crear")}
            sinPermiso={avisoSinPermiso("compras", "crear", perfil?.nombreRol)}
            demanda={[...demanda.values()]}
          />
        ) : null}

        {/*
          Y lo que ya salió facturado.

          El enlace pedido↔comprobante solo iba en un sentido: la factura sabía
          de qué pedido nacía y el pedido no sabía nada de sus facturas.
        */}
        <YaFacturado comprobantes={facturas} />

        {/* --------------------------------------------------- Productos */}
        {/* `@container`: tabla o tarjetas según el ancho de la tarjeta y no
            de la pantalla. Con `md`, a 820 con el menú abierto salía la
            tabla en 500 px y el importe quedaba fuera (revisión por módulos
            del 02/10). */}
        <section className="card elev-1 @container overflow-hidden">
          <div className="border-b border-[var(--border-soft)] px-4 py-4">
            <TituloBloque
              icono={Package}
              titulo="Productos"
              ayuda={`${lineas.length === 1 ? "1 ítem" : `${lineas.length} ítems`} en la cotización.`}
            />
            {porDecidir ? <ResumenSituacionCompra r={resumenSituacion} /> : null}
            {/* El cambio, a la vista: sin él no se sabe de dónde salen los soles. */}
            {moneda === "PEN" ? (
              <p className="mt-2 rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm">
                {tcVer ? (
                  <>
                    <strong>Precios en soles</strong> al tipo de cambio{" "}
                    <strong className="tabular">{tcVer.toFixed(3)}</strong>
                    {tcFijo
                      ? ` (venta SUNAT del ${fechaCorta(fechaTc)}, el día de la cotización). Se mantiene aunque se apruebe otro día.`
                      : ` (venta SUNAT de hoy${tcHoy && tcHoy.ok ? `, ${fechaCorta(tcHoy.fecha)}` : ""}): no se pudo traer el de su fecha. Se fija al aprobar.`}
                  </>
                ) : (
                  <>Venta en soles, pero no se pudo traer el tipo de cambio de SUNAT: los precios siguen en dólares.</>
                )}
              </p>
            ) : null}
          </div>

          {/*
            La tabla, solo de `md` para arriba.

            Luis, 11/09, mirando el responsive: *«mejorar de ver cómo arreglar
            las tablas de información de los productos, ponerlos como card
            podría ser, para verlo bien»*. Y tenía razón: seis columnas en 414
            px salían con scroll horizontal dentro de la ficha, así que para
            leer el importe había que arrastrar la tabla y perder de vista el
            código.

            Esto NO es el documento que se imprime —ese es el `<Documento>` de
            abajo, intacto, y sigue siendo una tabla porque es el papel—. Aquí
            se puede partir en tarjetas sin romper nada. Era la decisión que
            quedó abierta en §AH.9 del diario.
          */}
          <div className="scroll-x hidden @2xl:block">
            <table className="w-full text-sm">
              <thead className="cabecera-tabla">
                <tr>
                  {/* El ítem, como en el papel: 1, 1.1, 2… (169). */}
                  <th className="py-2.5 pl-4 pr-1 font-medium">#</th>
                  <th className="px-3 py-2.5 font-medium">Código</th>
                  <th className="px-3 py-2.5 font-medium">Descripción</th>
                  <th className="px-3 py-2.5 text-right font-medium">Cantidad</th>
                  {/*
                    Solo en un pedido aprobado: en un borrador no hay nada
                    comprometido todavía, así que no hay nada que cubrir.
                  */}
                  {cabecera.estado === "aprobada" ? (
                    <th className="px-3 py-2.5 font-medium">Almacén</th>
                  ) : porDecidir ? (
                    <th className="px-3 py-2.5 font-medium">Almacén o compra</th>
                  ) : null}
                  <th className="px-3 py-2.5 text-right font-medium">Valor unitario</th>
                  <th className="px-4 py-2.5 text-right font-medium">Importe</th>
                </tr>
              </thead>
              <tbody>
                {lineas.map((l) => (
                  <tr
                    key={l.id}
                    className={`border-b border-[var(--border-soft)] ${lleva(l) === 0 ? "bg-[var(--danger-bg)]" : ""}`}
                  >
                    <td className="whitespace-nowrap py-2.5 pl-4 pr-1 align-top tabular text-[var(--fg-muted)]">
                      {numeroDeLinea.get(l.id)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className="block font-medium">{l.codigo}</span>
                      {esSubitem(numeroDeLinea.get(l.id) ?? "") ? (
                        <span className="block text-sm text-[var(--fg-muted)]">
                          Alternativa de {numeroDeLinea.get(l.id)?.split(".")[0]}
                        </span>
                      ) : null}
                      {l.marca ? (
                        <span className="block text-sm text-[var(--fg-subtle)]">
                          {l.marca}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5">
                      {l.descripcion}
                      <DesgloseMedida linea={l} />
                      {l.nota ? <span className="mt-0.5 block text-sm italic text-[var(--fg-muted)]">Nota: {l.nota}</span> : null}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right tabular">
                      <CantidadConfirmada
                        cotizada={Number(l.cantidad)}
                        lleva={lleva(l)}
                        unidad={unidadLegible(l.unidad_codigo)}
                      />
                    </td>

                    {/*
                      Línea a línea: qué se puede sacar hoy y qué hay que
                      comprar.

                      El aviso de arriba dice «faltan 3 productos» y la tabla
                      los listaba los seis iguales, así que había que cruzar
                      los códigos a ojo para saber cuál era cuál. Esto es lo
                      que Luis pedía ver del pedido: *«lo que hay, lo que falta
                      comprar, todo eso»*.
                    */}
                    {cabecera.estado === "aprobada" ? (
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {lleva(l) === 0 ? (
                          <span className="text-sm font-semibold text-[var(--danger)]">No lo lleva</span>
                        ) : (
                          <EstadoDeLinea
                            falta={faltaPorProducto.get(l.producto_id ?? "")}
                            despachado={despachado.get(l.id) ?? 0}
                          />
                        )}
                      </td>
                    ) : porDecidir ? (
                      <td className="px-3 py-2.5 align-top">
                        {situacionDe.get(l.id) ? <SituacionCompra d={situacionDe.get(l.id)!} /> : null}
                      </td>
                    ) : null}
                    <td className="whitespace-nowrap px-3 py-2.5 text-right tabular">
                      {dinero(unitVer(l.valor_unitario))}
                      {/* Sin esto, cantidad × valor no daba el importe de al
                          lado y no se veía por qué (revisión por módulos del
                          02/10). */}
                      {l.descuento_pct > 0 ? (
                        <span className="block text-sm text-[var(--fg-muted)]">
                          − {l.descuento_pct}% de descuento
                        </span>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular font-medium">
                      {lleva(l) === 0 ? (
                        <span className="text-[var(--fg-subtle)] line-through">
                          {dinero(importeVer(l, Number(l.cantidad)))}
                        </span>
                      ) : (
                        dinero(importeVer(l, lleva(l)))
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* --------------------------------------------------------- Móvil */}
          <ul className="flex flex-col divide-y divide-[var(--border-soft)] @2xl:hidden">
            {lineas.map((l) => (
              <li
                key={l.id}
                className={`flex flex-col gap-2 px-4 py-3 ${lleva(l) === 0 ? "bg-[var(--danger-bg)]" : ""}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm">
                    <span className="tabular text-[var(--fg-muted)]">{numeroDeLinea.get(l.id)}. </span>
                    <span className="font-mono font-semibold">{l.codigo}</span>
                    {esSubitem(numeroDeLinea.get(l.id) ?? "") ? (
                      <span className="text-[var(--fg-muted)]">
                        {" "}· alternativa de {numeroDeLinea.get(l.id)?.split(".")[0]}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={`shrink-0 tabular text-sm font-medium ${lleva(l) === 0 ? "text-[var(--fg-subtle)] line-through" : ""}`}
                  >
                    {dinero(importeVer(l, lleva(l) === 0 ? Number(l.cantidad) : lleva(l)))}
                  </span>
                </div>

                <p className="text-sm">
                  {l.marca ? (
                    <span className="text-[var(--fg-subtle)]">{l.marca} · </span>
                  ) : null}
                  {l.descripcion}
                </p>
                <DesgloseMedida linea={l} />
                {l.nota ? <p className="text-sm italic text-[var(--fg-muted)]">Nota: {l.nota}</p> : null}

                {/* La cuenta, dicha entera: «4 NIU × $ 25.40». En la tabla son
                    dos columnas separadas y aquí no hay cabecera que las
                    explique, así que se escribe la multiplicación. */}
                <p className="text-sm text-[var(--fg-muted)]">
                  <CantidadConfirmada
                    cotizada={Number(l.cantidad)}
                    lleva={lleva(l)}
                    unidad={unidadLegible(l.unidad_codigo)}
                  />{" "}
                  ×{" "}
                  <span className="tabular">{dinero(unitVer(l.valor_unitario))}</span>
                  {/* Con el descuento, o la cuenta no da el importe de arriba. */}
                  {l.descuento_pct > 0 ? (
                    <span className="tabular"> − {l.descuento_pct}%</span>
                  ) : null}
                </p>

                {cabecera.estado === "aprobada" ? (
                  lleva(l) === 0 ? (
                    <span className="text-sm font-semibold text-[var(--danger)]">No lo lleva</span>
                  ) : (
                    <EstadoDeLinea
                      falta={faltaPorProducto.get(l.producto_id ?? "")}
                      despachado={despachado.get(l.id) ?? 0}
                    />
                  )
                ) : porDecidir && situacionDe.get(l.id) ? (
                  <SituacionCompra d={situacionDe.get(l.id)!} />
                ) : null}
              </li>
            ))}
          </ul>

          {/* Los totales al pie y a la derecha, como en el papel: es donde el
              ojo los busca después de leer la última línea. */}
          <div className="flex justify-end border-t border-[var(--border-soft)] bg-[var(--surface-2)] px-4 py-4">
            {cambioAlConfirmar ? (
              /* Lo que se lleva, que es lo que se va a facturar. Lo cotizado
                 queda debajo, en pequeño: es lo que se le mandó. */
              <dl className="w-full max-w-sm text-base">
                <div className="flex items-baseline justify-between py-1">
                  <dt className="text-[var(--fg-muted)]">Subtotal confirmado (sin IGV)</dt>
                  <dd className="tabular">{dinero(subtotalConfirmadoVer)}</dd>
                </div>
                <div className="flex items-baseline justify-between py-1">
                  <dt className="text-[var(--fg-muted)]">IGV (18%)</dt>
                  <dd className="tabular">{dinero(igvConfirmadoVer)}</dd>
                </div>
                <div className="mt-1 flex items-baseline justify-between border-t border-[var(--border)] pt-2">
                  <dt className="text-lg font-bold">Total confirmado</dt>
                  <dd className="tabular text-2xl font-extrabold text-[var(--titulo)]">{dinero(subtotalConfirmadoVer + igvConfirmadoVer)}</dd>
                </div>
                <div className="flex items-baseline justify-between pt-1 text-[var(--fg-muted)]">
                  <dt>Se había cotizado</dt>
                  <dd className="tabular">{dinero(totalesVer.total)}</dd>
                </div>
              </dl>
            ) : (
            <dl className="w-full max-w-sm text-base">
              <div className="flex items-baseline justify-between py-1">
                <dt className="text-[var(--fg-muted)]">Subtotal (sin IGV)</dt>
                <dd className="tabular">{dinero(totalesVer.subtotal)}</dd>
              </div>
              {totalesVer.descuento > 0 ? (
                <div className="flex items-baseline justify-between py-1">
                  <dt className="text-[var(--fg-muted)]">Descuento</dt>
                  <dd className="tabular text-[var(--ok)]">
                    − {dinero(totalesVer.descuento)}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between py-1">
                <dt className="text-[var(--fg-muted)]">IGV (18%)</dt>
                <dd className="tabular">{dinero(totalesVer.igv)}</dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between border-t border-[var(--border)] pt-2">
                <dt className="text-lg font-bold">Total</dt>
                <dd className="tabular text-2xl font-extrabold text-[var(--titulo)]">{dinero(totalesVer.total)}</dd>
              </div>
              {tcVer ? (
                <div className="flex items-baseline justify-between pt-1 text-[var(--fg-muted)]">
                  <dt>En dólares</dt>
                  <dd className="tabular">{dolar(cabecera.total)}</dd>
                </div>
              ) : null}
            </dl>
            )}
          </div>
        </section>

        {/* Quién la hizo, la mandó, la aprobó o la anuló (TR-03). */}
        <HistorialDocumento entidad="cotizaciones" id={cabecera.id} />
      </div>

      {/* ------------------------------------------------------- El papel */}
      {/*
        Montado siempre, visible solo al imprimir.

        Es el mismo componente que enseña la vista previa, así que no hay una
        versión «de pantalla» y otra «de papel» que puedan separarse con el
        tiempo. Al pulsar Imprimir sale esto y nada más.
      */}
      <div className="hidden print:block">
        {/* En la moneda que se eligió en la vista previa (13/10): lo que se
            ve ahí es lo que sale por la impresora. */}
        <DocumentoEnMoneda c={impresa} cuentas={cuentas} />
      </div>
    </MonedaDelPapel>
  );
}

/**
 * En qué estado está una línea respecto al almacén.
 *
 * Tres respuestas y no dos, y la del medio es la que más importa: **«ya
 * pedido»** no es lo mismo que «falta comprar». Sin distinguirlas, quien mira
 * el pedido vuelve a pedir lo que ya viene en camino — que es comprar dos
 * veces, pagar dos fletes y quedarse con stock parado.
 *
 * Sale de la bandeja «Por comprar», que reparte el stock entre todos los
 * pedidos que esperan cada producto. No se resta aquí: dos pantallas con
 * cifras distintas sobre lo mismo es peor que una pantalla de menos.
 */
function EstadoDeLinea({
  falta,
  despachado,
}: {
  falta?: { falta: number; enCamino: boolean };
  /** Cuánto de esta línea ya salió con una guía emitida. */
  despachado: number;
}) {
  /*
    Lo despachado se dice antes que nada.

    Un primer intento ponía «En almacén» a toda línea que no faltara, y era
    engañoso justo en el pedido más avanzado: la mercadería de COT1-000006
    había salido con la guía T001-00000001 y la ficha decía que estaba en el
    estante. Mandar a alguien a buscar algo que se entregó la semana pasada es
    peor que no decir nada.
  */
  if (despachado > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-[var(--fg-muted)]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        Despachado
      </span>
    );
  }

  if (!falta) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-[var(--ok)]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        En almacén
      </span>
    );
  }

  if (falta.enCamino) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-[var(--fg-muted)]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        Faltan {falta.falta} · ya pedido
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[var(--warn)]">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      Faltan {falta.falta} · comprar
    </span>
  );
}

/**
 * Una de las tarjetas de arriba.
 *
 * Desde el 27/11 con su icono en chip y el filo de color del tablero, y sin
 * `truncate`: «Sin orden» o «A crédito» cortados a 24 px de letra eran un
 * dato que no se leía. El tono sigue diciendo lo mismo que antes —el margen
 * en verde si llega al mínimo, en rojo si no—, ahora también en el filo.
 */
function Resumen({
  icono,
  etiqueta,
  valor,
  detalle,
  tono,
  accion,
}: {
  icono: LucideIcon;
  etiqueta: string;
  valor: string;
  detalle: string;
  /** `sale` = informativo (azul); el resto, como antes. */
  tono?: "ok" | "aviso" | "malo" | "sale";
  /** Un botón debajo, para cambiar el dato sin salir de la ficha. */
  accion?: React.ReactNode;
}) {
  const t = tono === "ok" ? "entra" : tono === "aviso" ? "revisar" : tono === "malo" ? "urgente" : tono === "sale" ? "sale" : "marca";
  return (
    <DatoResumen
      icono={icono}
      tono={t}
      colorValor={tono === "ok" || tono === "malo" || tono === "aviso"}
      etiqueta={etiqueta}
      valor={valor}
      detalle={detalle}
      accion={accion}
    />
  );
}

/** Fecha corta en formato peruano, sin depender de la zona del servidor. */
function fechaCorta(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return d && m && a ? `${d}/${m}/${a}` : iso;
}

/**
 * La cantidad de una línea de pedido: lo que se lleva y, si no es todo, lo
 * cotizado al lado. «No lo quiso» en rojo cuando es cero.
 */
/**
 * «3 piezas de 4.50 m» debajo de la descripción (208), sobre lo cotizado. En
 * la ficha va aparte; en el papel va pegado a la descripción.
 */
function DesgloseMedida({
  linea,
}: {
  linea: { cantidad: number; unidad_codigo: string; medida_largo: number | null; medida_unidad: string | null };
}) {
  const texto = textoMedida(
    Number(linea.cantidad),
    medidaDeFila(linea.medida_largo, linea.medida_unidad),
    linea.unidad_codigo,
  );
  return texto ? <span className="mt-0.5 block text-sm font-medium">{texto}</span> : null;
}

function CantidadConfirmada({ cotizada, lleva, unidad }: { cotizada: number; lleva: number; unidad: string }) {
  if (lleva === cotizada) {
    return (
      <>
        <span className="tabular">{cotizada}</span> <span className="text-[var(--fg-subtle)]">{unidad}</span>
      </>
    );
  }
  if (lleva === 0) {
    return (
      <span className="inline-flex flex-col items-end">
        <span className="text-[var(--fg-subtle)] line-through">
          {cotizada} {unidad}
        </span>
        <span className="text-sm font-semibold text-[var(--danger)]">No lo quiso</span>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-end">
      <span className="font-semibold tabular">
        {lleva} <span className="font-normal text-[var(--fg-subtle)]">{unidad}</span>
      </span>
      <span className="text-sm text-[var(--warn)]">de {cotizada} cotizadas</span>
    </span>
  );
}
