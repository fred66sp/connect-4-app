/**
 * Tipos del motor de Connect 4. El tablero es un modelo de datos plano y
 * serializable: 6 filas × 7 columnas, fila 0 en la base, índice `fila * 7 + columna`.
 * Invariantes documentadas en docs/motor.md.
 */

export const FILAS = 6;
export const COLUMNAS = 7;
export const CELDAS = FILAS * COLUMNAS;
export const FICHAS_PARA_GANAR = 4;

/** Jugador 1: humano. Jugador 2: máquina. Nunca se usan como color. */
export type Jugador = 1 | 2;

/** Celda vacía (0) o ficha de un jugador. */
export type Celda = 0 | Jugador;

export interface Posicion {
  readonly fila: number;
  readonly columna: number;
}

export interface Tablero {
  readonly celdas: readonly Celda[];
}

/** Resultado de soltar una ficha: tablero nuevo, fila de aterrizaje y jugador. */
export interface MovimientoAplicado {
  readonly tablero: Tablero;
  readonly fila: number;
  readonly columna: number;
  readonly jugador: Jugador;
}

export type EstadoTablero =
  | { readonly tipo: "en_curso" }
  | { readonly tipo: "victoria"; readonly jugador: Jugador; readonly linea: readonly Posicion[] }
  | { readonly tipo: "empate" };

export function otroJugador(jugador: Jugador): Jugador {
  return jugador === 1 ? 2 : 1;
}
