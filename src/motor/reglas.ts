/**
 * Reglas de Connect 4 (docs/motor.md): victoria en las cuatro orientaciones y
 * en ambos sentidos, empate con el tablero lleno y estado terminal.
 *
 * Invariantes:
 * - I5: una victoria es una línea continua de 4 o más fichas del mismo jugador.
 * - I6: tras una victoria o un empate no hay jugadas legales que cambien el estado.
 * - I7: las consultas no mutan el tablero.
 */
import { celdaEn, columnasDisponibles, soltar, tableroLleno } from "./tablero.ts";
import {
  type EstadoTablero,
  FICHAS_PARA_GANAR,
  type Jugador,
  otroJugador,
  type Posicion,
  type Tablero,
} from "./tipos.ts";

const DIRECCIONES: readonly (readonly [number, number])[] = [
  [0, 1], // horizontal
  [1, 0], // vertical
  [1, 1], // diagonal ascendente (sube a la derecha)
  [1, -1], // diagonal descendente (sube a la izquierda)
];

function ordenadas(linea: readonly Posicion[]): readonly Posicion[] {
  return [...linea].sort((a, b) => a.fila - b.fila || a.columna - b.columna);
}

/**
 * Línea ganadora que pasa por (fila, columna) para `jugador`, en cualquier
 * orientación y en ambos sentidos; devuelve todas las posiciones contiguas.
 */
export function lineaGanadora(
  tablero: Tablero,
  fila: number,
  columna: number,
  jugador: Jugador,
): readonly Posicion[] | null {
  if (celdaEn(tablero, fila, columna) !== jugador) return null;
  for (const [deltaFila, deltaColumna] of DIRECCIONES) {
    const linea: Posicion[] = [{ fila, columna }];
    for (const sentido of [1, -1] as const) {
      let f = fila + deltaFila * sentido;
      let c = columna + deltaColumna * sentido;
      while (celdaEn(tablero, f, c) === jugador) {
        linea.push({ fila: f, columna: c });
        f += deltaFila * sentido;
        c += deltaColumna * sentido;
      }
    }
    if (linea.length >= FICHAS_PARA_GANAR) return ordenadas(linea);
  }
  return null;
}

function posicionesDe(tablero: Tablero, jugador: Jugador): readonly Posicion[] {
  const posiciones: Posicion[] = [];
  for (let fila = 0; fila < 6; fila += 1) {
    for (let columna = 0; columna < 7; columna += 1) {
      if (celdaEn(tablero, fila, columna) === jugador) posiciones.push({ fila, columna });
    }
  }
  return posiciones;
}

/** Estado terminal de un tablero completo: victoria (primera encontrada) o empate. */
export function estadoDelTablero(tablero: Tablero): EstadoTablero {
  for (const jugador of [1, 2] as const) {
    for (const { fila, columna } of posicionesDe(tablero, jugador)) {
      const linea = lineaGanadora(tablero, fila, columna, jugador);
      if (linea) return { tipo: "victoria", jugador, linea };
    }
  }
  return tableroLleno(tablero) ? { tipo: "empate" } : { tipo: "en_curso" };
}

/** Estado tras una ficha concreta: solo hay que mirar su línea y el llenado. */
export function estadoTrasJugada(
  tablero: Tablero,
  fila: number,
  columna: number,
  jugador: Jugador,
): EstadoTablero {
  const linea = lineaGanadora(tablero, fila, columna, jugador);
  if (linea) return { tipo: "victoria", jugador, linea };
  return tableroLleno(tablero) ? { tipo: "empate" } : { tipo: "en_curso" };
}

/** Columnas en orden de preferencia posicional: centro primero. */
export const ORDEN_CENTRAL: readonly number[] = [3, 2, 4, 1, 5, 0, 6];

/** Primera columna (centro primero) en la que `jugador` gana de inmediato, o `null`. */
export function columnaGanadora(tablero: Tablero, jugador: Jugador): number | null {
  for (const columna of ORDEN_CENTRAL) {
    const jugada = soltar(tablero, columna, jugador);
    if (!jugada) continue;
    if (lineaGanadora(jugada.tablero, jugada.fila, jugada.columna, jugador)) return columna;
  }
  return null;
}

/** Primera columna (centro primero) en la que el rival ganaría si jugara, o `null`. */
export function columnaAmenaza(tablero: Tablero, jugador: Jugador): number | null {
  return columnaGanadora(tablero, otroJugador(jugador));
}

/** ¿Queda alguna jugada legal? */
export function hayJugadas(tablero: Tablero): boolean {
  return columnasDisponibles(tablero).length > 0;
}
