import type { GuiaDetalle } from "./tipos";

/**
 * Lo que le falta a una guía GUARDADA para poder emitirse (14/10).
 *
 * La usan la ventana de «Emitir y despachar» —para decirlo antes de pulsar—
 * y la Server Action —para no fiarse de la pantalla—. Las mismas reglas que
 * `bloqueosEmision` aplica mientras se prepara.
 *
 * La orden de compra del cliente ya NO está aquí (30/11). El 13/10 Willy la
 * quiso en la guía y se hizo obligatoria; el 30/11, por llamada con Luis:
 * *«en la guía la orden del cliente es opcional… pero cuando va a hacer la
 * factura, sí o sí tiene que ingresar la orden del cliente»*. Si se pone en
 * la guía, llega sola a la factura. Desde el 22/12 tampoco la exige la
 * factura (Luis: «tiene que ser opcional»; migración 211).
 */
export function faltaParaEmitir(
  g: Pick<
    GuiaDetalle,
    | "modalidad_traslado"
    | "a_pie"
    | "transportista_documento"
    | "transportista_placa"
    | "conductor_documento"
    | "peso_bruto_kg"
    | "lineas"
  >,
): string[] {
  const falta: string[] = [];
  if (g.modalidad_traslado === "01") {
    if (!/^\d{11}$/.test(g.transportista_documento?.trim() ?? "")) falta.push("el RUC de la agencia");
  } else if (g.a_pie) {
    if (!g.conductor_documento?.trim()) falta.push("el DNI de quien la lleva");
  } else if (!g.transportista_placa?.trim()) {
    falta.push("el vehículo (la placa)");
  }
  if (!(g.peso_bruto_kg > 0)) falta.push("el peso bruto");
  if (g.lineas.length === 0) falta.push("al menos un producto");
  return falta;
}
