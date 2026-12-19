/**
 * Serie al mejor de tres (docs/PRD.md): hasta tres partidas; termina cuando un
 * participante alcanza dos victorias o se agotan las tres rondas. Un empate
 * cuenta como ronda jugada pero no suma victoria.
 */
import type { NivelIa } from "../ia/index.ts";

export type ResultadoPartida = "victoria" | "derrota" | "empate";
export type ResultadoSerie = "ganada" | "perdida" | "empate";

export interface Serie {
  readonly nivel: NivelIa;
  readonly victorias: number;
  readonly derrotas: number;
  readonly empates: number;
  readonly ronda: number;
}

export const RONDAS_MAXIMAS = 3;
export const VICTORIAS_PARA_GANAR = 2;

export function crearSerie(nivel: NivelIa): Serie {
  return { nivel, victorias: 0, derrotas: 0, empates: 0, ronda: 0 };
}

export function registrarResultado(serie: Serie, resultado: ResultadoPartida): Serie {
  return {
    ...serie,
    victorias: serie.victorias + (resultado === "victoria" ? 1 : 0),
    derrotas: serie.derrotas + (resultado === "derrota" ? 1 : 0),
    empates: serie.empates + (resultado === "empate" ? 1 : 0),
    ronda: serie.ronda + 1,
  };
}

export function serieTerminada(serie: Serie): boolean {
  return (
    serie.victorias >= VICTORIAS_PARA_GANAR ||
    serie.derrotas >= VICTORIAS_PARA_GANAR ||
    serie.ronda >= RONDAS_MAXIMAS
  );
}

/** Resultado final de la serie, o `null` si sigue abierta. */
export function resultadoSerie(serie: Serie): ResultadoSerie | null {
  if (!serieTerminada(serie)) return null;
  if (serie.victorias > serie.derrotas) return "ganada";
  if (serie.derrotas > serie.victorias) return "perdida";
  return "empate";
}
