import "server-only";

import { clienteServidor } from "@rodatech/db/servidor";

import { fallo } from "@/lib/errores";

import {
  etiquetaMes,
  inicioDeMes,
  mesesAtras,
  ordenarAging,
  rellenarMeses,
} from "../dominio/periodo";
import { etiquetaPeriodo, type Rango } from "../dominio/rango";
import { rellenarPeriodos } from "../dominio/serie";
import type { VentaDelDia } from "../dominio/como-voy";
import type {
  ClienteFrecuente,
  Embudo,
  FamiliaValorizada,
  MesVentas,
  ProductoConCliente,
  ProductoVendido,
  PuntoCompras,
  PuntoVentas,
  ResumenReportes,
  TramoCartera,
} from "../dominio/tipos";

export type Resultado<T> =
  | { ok: true; datos: T }
  | { ok: false; error: string };

/**
 * Consultas de los informes.
 *
 * Todas van contra las vistas analíticas que ya existen en la base. Ninguna
 * agrega en JavaScript lo que Postgres ya agregó: con 2.000 SKU y años de
 * movimientos, traer las filas para sumarlas aquí sería mover megabytes para
 * calcular una columna.
 *
 * Lo único que se hace en JS es lo que Postgres NO puede: rellenar los meses
 * sin ventas —que por definición no están en el resultado— y ordenar los
 * tramos de aging por riesgo en vez de alfabéticamente.
 */

/** La serie mensual de ventas, con los meses vacíos incluidos. */
export async function ventasMensuales(
  hoy: string,
  meses = 12,
): Promise<Resultado<MesVentas[]>> {
  try {
    const supabase = await clienteServidor();
    const desde = mesesAtras(hoy, meses - 1);

    const { data, error } = await supabase
      .from("v_ventas_mensuales")
      .select("mes, documentos, venta_neta, igv, total, costo, margen, margen_pct")
      .gte("mes", desde)
      .order("mes");

    if (error) return fallo(error);

    const filas = (data ?? []).map((f) => ({
      mes: inicioDeMes(String(f.mes)),
      etiqueta: etiquetaMes(String(f.mes)),
      documentos: Number(f.documentos ?? 0),
      ventaNeta: Number(f.venta_neta ?? 0),
      igv: Number(f.igv ?? 0),
      total: Number(f.total ?? 0),
      costo: Number(f.costo ?? 0),
      margen: Number(f.margen ?? 0),
      margenPct: Number(f.margen_pct ?? 0),
    }));

    // Un mes sin ventas no aparece en la vista. Sin rellenarlo, el gráfico
    // uniría agosto con octubre como si septiembre no hubiera existido.
    return {
      ok: true,
      datos: rellenarMeses(filas, desde, hoy, (mes) => ({
        mes,
        etiqueta: etiquetaMes(mes),
        documentos: 0,
        ventaNeta: 0,
        igv: 0,
        total: 0,
        costo: 0,
        margen: 0,
        margenPct: 0,
      })),
    };
  } catch (e) {
    return fallo(e);
  }
}

/** Los productos que más venden, por importe. */
export async function topProductos(limite = 10): Promise<Resultado<ProductoVendido[]>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("v_top_productos")
      .select(
        "producto_id, codigo, descripcion, marca, subfamilia, unidades, venta, costo, margen, margen_pct, clientes, ultima_venta",
      )
      .order("venta", { ascending: false })
      .limit(limite);

    if (error) return fallo(error);

    return {
      ok: true,
      datos: (data ?? []).map((p) => ({
        id: String(p.producto_id),
        codigo: String(p.codigo),
        descripcion: String(p.descripcion ?? ""),
        marca: p.marca ?? null,
        subfamilia: p.subfamilia ?? null,
        unidades: Number(p.unidades ?? 0),
        venta: Number(p.venta ?? 0),
        costo: Number(p.costo ?? 0),
        margen: Number(p.margen ?? 0),
        // Lo calcula la vista (023), no esta función.
        //
        // Antes se calculaba aquí, sobre la venta, con un comentario que decía
        // que era «lo mismo que hace la ficha de producto». No lo era: la
        // ficha divide entre el costo desde la 005. La palabra «margen»
        // significaba dos cosas distintas en la misma aplicación según la
        // pantalla, y ahora significa una.
        margenPct: Number(p.margen_pct ?? 0),
        clientes: Number(p.clientes ?? 0),
        ultimaVenta: p.ultima_venta ?? null,
      })),
    };
  } catch (e) {
    return fallo(e);
  }
}

/** El aging de la cartera: cuánto se debe y desde cuándo. */
export async function agingCartera(): Promise<Resultado<TramoCartera[]>> {
  try {
    const supabase = await clienteServidor();

    // Se agrupa en Postgres (`v_aging_cartera`, migración 053).
    //
    // Aquí había una excepción razonada a la regla del archivo: «la cartera
    // viva de esta empresa son decenas de documentos, no miles». El
    // razonamiento era bueno y el fallo estaba en otro sitio — PostgREST
    // corta a las 1.000 filas sin decirlo, así que el día que se pasara, el
    // aging daría de menos y nadie lo notaría. Una vista más cuesta menos
    // que ese día. Ver PENDIENTES §0.4.
    const { data, error } = await supabase
      .from("v_aging_cartera")
      .select("tramo, documentos, saldo");

    if (error) return fallo(error);

    return {
      ok: true,
      datos: ordenarAging(
        (data ?? []).map((f) => ({
          tramo: String(f.tramo ?? "Sin clasificar"),
          documentos: Number(f.documentos ?? 0),
          saldo: Number(f.saldo ?? 0),
        })),
      ),
    };
  } catch (e) {
    return fallo(e);
  }
}

/** Cuánto vale el almacén, por familia. */
export async function valorizacionPorFamilia(): Promise<
  Resultado<FamiliaValorizada[]>
> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("v_valorizacion_inventario")
      .select("familia, skus, unidades, valor_costo, valor_venta, margen_potencial");

    if (error) return fallo(error);

    // La vista agrega por SUBfamilia; el informe enseña familias, que son tres
    // y caben en un gráfico. Bajar a subfamilia son diecisiete porciones y no
    // se lee ninguna.
    const porFamilia = new Map<string, FamiliaValorizada>();
    for (const f of data ?? []) {
      const familia = String(f.familia ?? "Sin familia");
      const actual =
        porFamilia.get(familia) ??
        {
          familia,
          skus: 0,
          unidades: 0,
          valorCosto: 0,
          valorVenta: 0,
          margenPotencial: 0,
        };
      actual.skus += Number(f.skus ?? 0);
      actual.unidades += Number(f.unidades ?? 0);
      actual.valorCosto += Number(f.valor_costo ?? 0);
      actual.valorVenta += Number(f.valor_venta ?? 0);
      actual.margenPotencial += Number(f.margen_potencial ?? 0);
      porFamilia.set(familia, actual);
    }

    const dos = (n: number) => Math.round(n * 100) / 100;

    return {
      ok: true,
      datos: [...porFamilia.values()]
        .map((f) => ({
          ...f,
          valorCosto: dos(f.valorCosto),
          valorVenta: dos(f.valorVenta),
          margenPotencial: dos(f.margenPotencial),
        }))
        .sort((a, b) => b.valorCosto - a.valorCosto),
    };
  } catch (e) {
    return fallo(e);
  }
}

/** El embudo: qué se cotizó, qué se despachó, qué se facturó y qué se cobró. */
export async function embudoComercial(): Promise<Resultado<Embudo>> {
  try {
    const supabase = await clienteServidor();

    // Se cuenta en Postgres (`v_embudo_comercial`, migración 053).
    //
    // Antes se leía `v_trazabilidad_venta` ENTERA y se recorría aquí con
    // tres `Set` para no contar dos veces el mismo documento. No llevaba
    // `.limit()`, pero PostgREST corta a las 1.000 filas y no lo dice: esa
    // vista crece con cada cotización y cada venta, así que el embudo iba a
    // empezar a mentir sin avisar. Ver PENDIENTES §0.4.
    const { data, error } = await supabase
      .from("v_embudo_comercial")
      .select("cotizado, cotizaciones, despachado, guias, facturado, comprobantes, cobrado, por_cobrar")
      .maybeSingle();

    if (error) return fallo(error);

    const n = (v: unknown): number => {
      const x = Number(v ?? 0);
      return Number.isFinite(x) ? x : 0;
    };

    // El «contar documentos únicos» —una cotización con dos guías aparece
    // dos veces— lo hace ahora la vista con `distinct`. Vivía aquí con tres
    // `Set`, y era correcto: lo que no era correcto es que se armaba sobre
    // las 1.000 primeras filas.
    return {
      ok: true,
      datos: {
        cotizado: n(data?.cotizado),
        cotizaciones: n(data?.cotizaciones),
        despachado: n(data?.despachado),
        guias: n(data?.guias),
        facturado: n(data?.facturado),
        comprobantes: n(data?.comprobantes),
        cobrado: n(data?.cobrado),
        porCobrar: n(data?.por_cobrar),
      },
    };
  } catch (e) {
    return fallo(e);
  }
}

/** Los indicadores de la cabecera. */
export async function resumen(hoy: string): Promise<Resultado<ResumenReportes>> {
  try {
    const supabase = await clienteServidor();
    const mesActual = inicioDeMes(hoy);
    const mesAnterior = mesesAtras(hoy, 1);

    const [ventas, cartera, inventario, reposicion] = await Promise.all([
      supabase
        .from("v_ventas_mensuales")
        .select("mes, venta_neta, costo, margen_pct")
        .gte("mes", mesAnterior),
      // Por tramos y no documento a documento: la suma es la misma y no
      // depende de cuántos documentos abiertos haya (053).
      supabase.from("v_aging_cartera").select("saldo, vencido"),
      // `v_valorizacion_inventario` sí se puede leer entera: ya agrupa por
      // subfamilia en Postgres y devuelve unas decenas de filas, no una por
      // producto. Lo único que sobraba era el `select("*")`.
      supabase.from("v_valorizacion_inventario").select("valor_costo"),
      supabase
        .from("v_reposicion")
        .select("id", { count: "exact", head: true })
        .in("estado_stock", ["critico", "bajo"]),
    ]);

    const primerError =
      ventas.error ?? cartera.error ?? inventario.error ?? reposicion.error;
    if (primerError) return fallo(primerError);

    const porMes = new Map(
      (ventas.data ?? []).map((v) => [inicioDeMes(String(v.mes)), v]),
    );
    const actual = porMes.get(mesActual);
    const anterior = porMes.get(mesAnterior);

    const dos = (n: number) => Math.round(n * 100) / 100;

    return {
      ok: true,
      datos: {
        ventaMes: Number(actual?.venta_neta ?? 0),
        ventaMesAnterior: Number(anterior?.venta_neta ?? 0),
        margenPct: Number(actual?.margen_pct ?? 0),
        costoMes: Number(actual?.costo ?? 0),
        porCobrar: dos(
          (cartera.data ?? []).reduce((a, c) => a + Number(c.saldo ?? 0), 0),
        ),
        vencido: dos(
          (cartera.data ?? []).reduce((a, c) => a + Number(c.vencido ?? 0), 0),
        ),
        inventarioCosto: dos(
          (inventario.data ?? []).reduce((a, i) => a + Number(i.valor_costo ?? 0), 0),
        ),
        skusBajoMinimo: reposicion.count ?? 0,
      },
    };
  } catch (e) {
    return fallo(e);
  }
}

// ===========================================================================
// Informes por rango de fechas (migración 027)
// ===========================================================================
//
// Willy, 26/08 (2:00 y 28:47): filtros por día, mes, año y entre fechas, sobre
// las ventas Y sobre el costo, más los productos asociados a cliente.
//
// Todas llaman a un RPC que agrupa EN LA BASE. Traer las líneas para agrupar
// aquí obligaría a mover el histórico entero por cada cambio de granularidad.

/** Ventas agrupadas por día, semana, mes o año. */
export async function serieVentas(
  rango: Rango,
): Promise<Resultado<PuntoVentas[]>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase.rpc("serie_ventas", {
      p_desde: rango.desde,
      p_hasta: rango.hasta,
      p_grano: rango.grano,
    });
    if (error) return fallo(error);

    const filas = (data ?? []).map((f) => ({
      periodo: String(f.periodo),
      documentos: Number(f.documentos ?? 0),
      venta: Number(f.venta ?? 0),
      costo: Number(f.costo ?? 0),
      margen: Number(f.margen ?? 0),
      margenPct: Number(f.margen_pct ?? 0),
      unidades: Number(f.unidades ?? 0),
    }));

    // Los periodos sin venta, a cero: ver `dominio/serie.ts`.
    return {
      ok: true,
      datos: rellenarPeriodos(filas, rango.hasta, rango.grano, (periodo) => ({
        periodo,
        documentos: 0,
        venta: 0,
        costo: 0,
        margen: 0,
        margenPct: 0,
        unidades: 0,
      })).map((f) => ({
        ...f,
        etiqueta: etiquetaPeriodo(f.periodo, rango.grano),
      })),
    };
  } catch (e) {
    return fallo(e);
  }
}

/**
 * El costo histórico, de las ÓRDENES DE COMPRA.
 *
 * Mide lo que se pidió y cuándo, no lo que entró al almacén ni lo que costó lo
 * vendido. Willy lo pidió así de explícito («que se va a jalar directamente
 * las órdenes de compra»), y son tres preguntas distintas: mezclarlas es lo
 * que hace que un informe no cuadre con otro.
 */
export async function serieCompras(
  rango: Rango,
): Promise<Resultado<PuntoCompras[]>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase.rpc("serie_compras", {
      p_desde: rango.desde,
      p_hasta: rango.hasta,
      p_grano: rango.grano,
    });
    if (error) return fallo(error);

    const filas = (data ?? []).map((f) => ({
      periodo: String(f.periodo),
      ordenes: Number(f.ordenes ?? 0),
      proveedores: Number(f.proveedores ?? 0),
      subtotal: Number(f.subtotal ?? 0),
      gastos: Number(f.gastos ?? 0),
      costoTotal: Number(f.costo_total ?? 0),
    }));

    // Los periodos sin compras, a cero, como en las ventas: un mes sin
    // órdenes también es información.
    return {
      ok: true,
      datos: rellenarPeriodos(filas, rango.hasta, rango.grano, (periodo) => ({
        periodo,
        ordenes: 0,
        proveedores: 0,
        subtotal: 0,
        gastos: 0,
        costoTotal: 0,
      })).map((f) => ({ ...f, etiqueta: etiquetaPeriodo(f.periodo, rango.grano) })),
    };
  } catch (e) {
    return fallo(e);
  }
}

/** Lo más vendido del rango, con el cliente que más se lleva de cada código. */
export async function topProductosRango(
  rango: Pick<Rango, "desde" | "hasta">,
  limite = 15,
): Promise<Resultado<ProductoConCliente[]>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase.rpc("top_productos_rango", {
      p_desde: rango.desde,
      p_hasta: rango.hasta,
      p_limit: limite,
    });
    if (error) return fallo(error);

    return {
      ok: true,
      datos: (data ?? []).map((p) => ({
        id: String(p.producto_id),
        codigo: String(p.codigo),
        descripcion: String(p.descripcion ?? ""),
        marca: p.marca ?? null,
        unidades: Number(p.unidades ?? 0),
        venta: Number(p.venta ?? 0),
        costo: Number(p.costo ?? 0),
        margen: Number(p.margen ?? 0),
        margenPct: Number(p.margen_pct ?? 0),
        clientes: Number(p.clientes ?? 0),
        documentos: Number(p.documentos ?? 0),
        clientePrincipal: p.cliente_principal ?? null,
        clientePrincipalId: (p.cliente_principal_id as string | null) ?? null,
        clientePrincipalPct: Number(p.cliente_principal_pct ?? 0),
        ultimaVenta: p.ultima_venta ?? null,
      })),
    };
  } catch (e) {
    return fallo(e);
  }
}

/** Los que más compran, con cada cuánto lo hacen. */
export async function topClientesRango(
  rango: Pick<Rango, "desde" | "hasta">,
  limite = 15,
): Promise<Resultado<ClienteFrecuente[]>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase.rpc("top_clientes_rango", {
      p_desde: rango.desde,
      p_hasta: rango.hasta,
      p_limit: limite,
    });
    if (error) return fallo(error);

    return {
      ok: true,
      datos: (data ?? []).map((c) => ({
        id: String(c.cliente_id),
        cliente: String(c.cliente ?? "—"),
        documento: (c.documento as string | null) ?? null,
        documentos: Number(c.documentos ?? 0),
        venta: Number(c.venta ?? 0),
        costo: Number(c.costo ?? 0),
        margen: Number(c.margen ?? 0),
        margenPct: Number(c.margen_pct ?? 0),
        primeraCompra: String(c.primera_compra),
        ultimaCompra: String(c.ultima_compra),
        diasEntreCompras:
          c.dias_entre_compras === null ? null : Number(c.dias_entre_compras),
        diasSinComprar: Number(c.dias_sin_comprar ?? 0),
      })),
    };
  } catch (e) {
    return fallo(e);
  }
}

/**
 * Las ventas por día de los últimos trece meses, para «¿Cómo voy este mes?».
 *
 * Facturas y boletas vigentes, sin IGV y en dólares —lo mismo que suma
 * `v_ventas_mensuales`—, pero SIN las series de prueba (093): una factura de
 * F001 no es una venta, y el día que se probó la emisión sumaba aquí.
 */
export async function ventasPorDia(hoy: string, desde?: string): Promise<Resultado<VentaDelDia[]>> {
  // Trece meses, o más si el rango elegido arriba empieza antes.
  const inicio = desde && desde < mesesAtras(hoy, 12) ? inicioDeMes(desde) : mesesAtras(hoy, 12);
  try {
    const supabase = await clienteServidor();
    const [docs, series] = await Promise.all([
      supabase
        // Neto de notas de crédito (215): la F002-624 anulada con nota y la
        // F002-627 que la reemplaza no cuentan dos veces.
        .from("v_ventas_netas")
        .select("fecha_emision, serie, op_gravada:venta")
        .gte("fecha_emision", inicio)
        .lte("fecha_emision", hoy)
        .limit(5000),
      supabase.from("series_documento").select("serie").eq("es_prueba", true),
    ]);
    if (docs.error) return fallo(docs.error);
    if (series.error) return fallo(series.error);

    const prueba = new Set((series.data ?? []).map((s) => s.serie));
    const porDia = new Map<string, number>();
    for (const d of docs.data ?? []) {
      if (prueba.has(d.serie ?? "")) continue;
      const f = String(d.fecha_emision);
      porDia.set(f, (porDia.get(f) ?? 0) + Number(d.op_gravada ?? 0));
    }
    return {
      ok: true,
      datos: [...porDia].map(([fecha, monto]) => ({ fecha, monto })).sort((a, b) => a.fecha.localeCompare(b.fecha)),
    };
  } catch (e) {
    return fallo(e);
  }
}

/**
 * Las cotizaciones enviadas que el cliente todavía puede aprobar: la venta que
 * está más cerca. Es la recomendación de «¿Cómo voy?» con una cifra detrás.
 */
export async function cotizacionesPorCerrar(
  hoy: string,
): Promise<Resultado<{ cantidad: number; monto: number; vencenPronto: number }>> {
  try {
    const supabase = await clienteServidor();
    const { data, error } = await supabase
      .from("cotizaciones")
      .select("subtotal, fecha_vencimiento")
      .eq("estado", "enviada")
      .gte("fecha_vencimiento", hoy)
      .limit(1000);
    if (error) return fallo(error);
    const filas = data ?? [];
    const enTres = new Date(`${hoy}T12:00:00Z`);
    enTres.setUTCDate(enTres.getUTCDate() + 3);
    const limite = enTres.toISOString().slice(0, 10);
    return {
      ok: true,
      datos: {
        cantidad: filas.length,
        monto: Math.round(filas.reduce((a, f) => a + Number(f.subtotal ?? 0), 0) * 100) / 100,
        vencenPronto: filas.filter((f) => String(f.fecha_vencimiento) <= limite).length,
      },
    };
  } catch (e) {
    return fallo(e);
  }
}

/** La meta del mes de Datos de la empresa (140), sin IGV, o null si no se puso. */
export async function metaDelMes(): Promise<number | null> {
  try {
    const supabase = await clienteServidor();
    const { data } = await supabase.from("empresa").select("meta_venta_mensual").eq("id", 1).maybeSingle();
    const n = Number(data?.meta_venta_mensual);
    return n > 0 ? n : null;
  } catch {
    // Sin meta se usa el promedio: no es motivo para tumbar el informe.
    return null;
  }
}
