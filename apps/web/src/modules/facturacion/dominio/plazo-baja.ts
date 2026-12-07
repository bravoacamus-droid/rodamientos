/**
 * Hasta cuándo se puede ANULAR una factura que SUNAT ya aceptó (07/12).
 *
 * Luis, 07/12: *«no tenemos la opción de anular facturas… dinámicamente
 * tiene que salirme los plazos»*. El caso: F002-00000600 (MINERA SIERRA
 * CENTRAL), el cliente pasó otra orden de compra y hay que emitirla de nuevo.
 *
 * SUNAT: la comunicación de baja va hasta 7 días calendario contados desde
 * el día siguiente de recibir el CDR, y desde el 01/01/2027 desde el día
 * siguiente de su generación. Aquí el CDR llega el mismo día de emitir, así
 * que se cuenta desde la FECHA DE EMISIÓN: vale para las dos reglas y, si
 * alguna vez el CDR llegara después, se queda del lado seguro.
 *
 * Pasado el plazo ya no se anula: se emite una nota de crédito.
 *
 * Puro: sin reloj. `hoy` llega de fuera, en hora de Lima.
 */

import { diasEntre } from "@/modules/sunat/dominio/bandeja";

export const DIAS_PARA_LA_BAJA = 7;

export interface PlazoBaja {
  /** Días que quedan, contando hoy como 0 si es el último. Negativo: vencido. */
  quedan: number;
  /** El último día para comunicar la baja (AAAA-MM-DD). */
  ultimoDia: string;
  vencido: boolean;
  /** La frase para la pantalla. */
  texto: string;
  tono: "ok" | "aviso" | "urgente" | "vencido";
}

function sumarDias(fecha: string, dias: number): string {
  const d = new Date(Date.UTC(+fecha.slice(0, 4), +fecha.slice(5, 7) - 1, +fecha.slice(8, 10) + dias));
  return d.toISOString().slice(0, 10);
}

const ddmm = (f: string) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;

export function plazoDeBaja(fechaEmision: string, hoy: string): PlazoBaja {
  const ultimoDia = sumarDias(fechaEmision, DIAS_PARA_LA_BAJA);
  const quedan = diasEntre(hoy, ultimoDia);
  if (quedan < 0) {
    return {
      quedan,
      ultimoDia,
      vencido: true,
      tono: "vencido",
      texto: `Pasaron los ${DIAS_PARA_LA_BAJA} días para darla de baja (venció el ${ddmm(ultimoDia)}). Ya solo se anula con nota de crédito.`,
    };
  }
  if (quedan === 0) {
    return { quedan, ultimoDia, vencido: false, tono: "urgente", texto: "Hoy es el último día para anularla y darla de baja en SUNAT." };
  }
  return {
    quedan,
    ultimoDia,
    vencido: false,
    tono: quedan === 1 ? "aviso" : "ok",
    texto: `Quedan ${quedan} ${quedan === 1 ? "día" : "días"} para anularla, hasta el ${ddmm(ultimoDia)}.`,
  };
}
