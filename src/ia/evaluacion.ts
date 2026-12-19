/**
 * Evaluación heurística del tablero para la búsqueda (docs/ia.md). Cuenta las
 * ventanas de cuatro y premia el control del centro; positiva a favor del
 * jugador que se evalúa. No detecta victorias: eso lo resuelve el motor.
 */
import { COLUMNAS, celdaEn, FILAS, type Jugador, otroJugador, type Tablero } from "../motor/index.ts";

/** Valor de una ventana según cuántas fichas propias contiene y ninguna rival. */
const VALOR_VENTANA: readonly number[] = [0, 1, 14, 130, 100_000];

const VENTANAS: readonly (readonly number[])[] = (() => {
  const ventanas: number[][] = [];
  const direcciones: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let fila = 0; fila < FILAS; fila += 1) {
    for (let columna = 0; columna < COLUMNAS; columna += 1) {
      for (const [deltaFila, deltaColumna] of direcciones) {
        const finFila = fila + deltaFila * 3;
        const finColumna = columna + deltaColumna * 3;
        if (finFila < 0 || finFila >= FILAS || finColumna < 0 || finColumna >= COLUMNAS) continue;
        ventanas.push(
          [0, 1, 2, 3].map((paso) => (fila + deltaFila * paso) * COLUMNAS + (columna + deltaColumna * paso)),
        );
      }
    }
  }
  return ventanas;
})();

export const PESO_CENTRO = 6;

/** Puntuación estática del tablero desde el punto de vista de `jugador`. */
export function evaluar(tablero: Tablero, jugador: Jugador): number {
  const rival = otroJugador(jugador);
  let puntuacion = 0;
  for (const ventana of VENTANAS) {
    let propias = 0;
    let rivales = 0;
    for (const indice of ventana) {
      const celda = tablero.celdas[indice] ?? 0;
      if (celda === jugador) propias += 1;
      else if (celda === rival) rivales += 1;
    }
    if (propias > 0 && rivales > 0) continue;
    if (propias > 0) puntuacion += VALOR_VENTANA[propias] ?? 0;
    else if (rivales > 0) puntuacion -= (VALOR_VENTANA[rivales] ?? 0) * 1.15;
  }
  for (let fila = 0; fila < FILAS; fila += 1) {
    const celda = celdaEn(tablero, fila, 3);
    if (celda === jugador) puntuacion += PESO_CENTRO;
    else if (celda === rival) puntuacion -= PESO_CENTRO;
  }
  return puntuacion;
}
