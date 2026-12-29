/**
 * Catálogo de logros: criterios objetivos evaluados solo desde el historial
 * real. Cada logro se desbloquea una vez y persiste; sin puntos ni experiencia.
 */
import type { Almacen } from "../persistencia/almacen.ts";
import { PERSONAJES_HUMANOS, type PersonajeHumano } from "../persistencia/preferencias.ts";
import type { ResultadoRegistro } from "../persistencia/registro.ts";
import { CLAVES, cargarRegistro, guardarRegistro } from "../persistencia/registro.ts";
import { esObjeto } from "../persistencia/validacion.ts";
import { rachas as rachasDe } from "./estadisticas.ts";
import type { RegistroPartida } from "./historial.ts";

interface DefinicionLogro {
  readonly id: string;
  /** Meta numérica que muestra la medalla. */
  readonly meta: number;
}

export const LOGROS = [
  { id: "primera_victoria", meta: 1 },
  { id: "racha_tres", meta: 3 },
  { id: "victoria_facil", meta: 1 },
  { id: "victoria_dificil", meta: 1 },
  { id: "victoria_experto", meta: 1 },
  { id: "victoria_sin_ayudas", meta: 1 },
  { id: "diez_partidas", meta: 10 },
  { id: "serie_ganada", meta: 1 },
] as const satisfies readonly DefinicionLogro[];

export type Logro = (typeof LOGROS)[number]["id"];

export const IDS_LOGROS: readonly Logro[] = LOGROS.map((logro) => logro.id);

export type LogrosPorPersonaje = Readonly<Record<PersonajeHumano, readonly Logro[]>>;

export const LOGROS_POR_PERSONAJE_VACIO: LogrosPorPersonaje = {
  estratega: [],
  ingeniera: [],
  profesor: [],
  aristocrata: [],
  capitan: [],
};

/** Historial de un personaje conservando el orden original. */
export function historialDePersonaje(
  historial: readonly RegistroPartida[],
  personaje: PersonajeHumano,
): readonly RegistroPartida[] {
  return historial.filter((registro) => registro.personaje === personaje);
}

function victorias(historial: readonly RegistroPartida[]): readonly RegistroPartida[] {
  return historial.filter((registro) => registro.resultado === "victoria");
}

/** Valor actual hacia la meta del logro (para la medalla bloqueada). */
export function valorLogro(logro: Logro, historial: readonly RegistroPartida[]): number {
  switch (logro) {
    case "primera_victoria":
      return Math.min(1, victorias(historial).length);
    case "victoria_facil":
      return Math.min(1, victorias(historial).filter((registro) => registro.nivel === "facil").length);
    case "victoria_dificil":
      return Math.min(1, victorias(historial).filter((registro) => registro.nivel === "dificil").length);
    case "victoria_experto":
      return Math.min(1, victorias(historial).filter((registro) => registro.nivel === "experto").length);
    case "racha_tres":
      return Math.min(3, rachasDe(historial).mejor);
    case "victoria_sin_ayudas":
      return Math.min(1, victorias(historial).filter((registro) => registro.ayudas === 0).length);
    case "diez_partidas":
      return Math.min(10, historial.length);
    case "serie_ganada":
      return Math.min(1, historial.filter((registro) => registro.serie === "ganada").length);
    default: {
      const inalcanzable: never = logro;
      return inalcanzable;
    }
  }
}

export function cumpleLogro(logro: Logro, historial: readonly RegistroPartida[]): boolean {
  switch (logro) {
    case "primera_victoria":
      return victorias(historial).length >= 1;
    case "racha_tres":
      return rachasDe(historial).mejor >= 3;
    case "victoria_facil":
      return victorias(historial).some((registro) => registro.nivel === "facil");
    case "victoria_dificil":
      return victorias(historial).some((registro) => registro.nivel === "dificil");
    case "victoria_experto":
      return victorias(historial).some((registro) => registro.nivel === "experto");
    case "victoria_sin_ayudas":
      return victorias(historial).some((registro) => registro.ayudas === 0);
    case "diez_partidas":
      return historial.length >= 10;
    case "serie_ganada":
      return historial.some((registro) => registro.serie === "ganada");
    default: {
      const inalcanzable: never = logro;
      return inalcanzable;
    }
  }
}

/** Todos los logros cuya condición se cumple con el historial actual. */
export function logrosCumplidos(historial: readonly RegistroPartida[]): readonly Logro[] {
  return IDS_LOGROS.filter((logro) => cumpleLogro(logro, historial));
}

/** Logros que se desbloquean ahora y no estaban ya persistidos. */
export function nuevosLogros(
  historial: readonly RegistroPartida[],
  desbloqueados: readonly Logro[],
): readonly Logro[] {
  const ya = new Set(desbloqueados);
  return logrosCumplidos(historial).filter((logro) => !ya.has(logro));
}

export function esLogros(valor: unknown): valor is readonly Logro[] {
  return (
    Array.isArray(valor) &&
    valor.every((elemento) => IDS_LOGROS.some((logro) => logro === elemento)) &&
    new Set(valor).size === valor.length
  );
}

export function esLogrosPorPersonaje(valor: unknown): valor is LogrosPorPersonaje {
  return (
    esObjeto(valor) &&
    Object.keys(valor).length === PERSONAJES_HUMANOS.length &&
    PERSONAJES_HUMANOS.every((personaje) => esLogros(valor[personaje]))
  );
}

function esLogrosCargables(valor: unknown): valor is LogrosPorPersonaje | readonly Logro[] {
  return esLogrosPorPersonaje(valor) || esLogros(valor);
}

export function cargarLogros(almacen: Almacen): ResultadoRegistro<LogrosPorPersonaje> {
  const leido = cargarRegistro(almacen, CLAVES.logros, esLogrosCargables);
  if (!leido.ok) return leido;
  const valor = leido.valor;
  if (esLogrosPorPersonaje(valor)) return { ok: true, valor };
  return { ok: true, valor: { ...LOGROS_POR_PERSONAJE_VACIO, estratega: valor } };
}

export function guardarLogros(almacen: Almacen, logros: LogrosPorPersonaje): boolean {
  if (!esLogrosPorPersonaje(logros)) return false;
  return guardarRegistro(almacen, CLAVES.logros, logros);
}
