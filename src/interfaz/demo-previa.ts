/**
 * Partida de ejemplo de la portada: columnas alternas desde el jugador humano
 * y construcción determinista del tablero en cada paso.
 */
import type { Movimiento } from "../dominio/index.ts";
import { crearTablero, type Jugador, soltar, type Tablero } from "../motor/index.ts";

export const JUGADAS_PREVIA = [3, 3, 2, 4, 1, 5, 3, 4, 4, 2] as const;
export const DURACION_PREVIA_PASO_MS = 1100;
export const DURACION_PREVIA_PAUSA_MS = 2200;

export interface EstadoPrevia {
  readonly tablero: Tablero;
  readonly ultima: Movimiento | null;
  readonly aplicados: number;
}

/** Estado del tablero tras aplicar las primeras `paso` jugadas legales. */
export function estadoPrevia(paso: number): EstadoPrevia {
  let tablero = crearTablero();
  let ultima: Movimiento | null = null;
  let aplicados = 0;
  for (let indice = 0; indice < Math.min(paso, JUGADAS_PREVIA.length); indice += 1) {
    const jugador: Jugador = indice % 2 === 0 ? 1 : 2;
    const resultado = soltar(tablero, JUGADAS_PREVIA[indice]!, jugador);
    if (!resultado) break;
    tablero = resultado.tablero;
    ultima = { columna: resultado.columna, fila: resultado.fila, jugador };
    aplicados = indice + 1;
  }
  return { tablero, ultima, aplicados };
}
