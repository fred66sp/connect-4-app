/**
 * Lógica pura de la Academia: construye posiciones con el motor existente y
 * razona sobre ellas. No conoce Vue ni el DOM.
 */
import {
  alturaColumna,
  COLUMNAS,
  crearTablero,
  FILAS,
  type Jugador,
  lineaGanadora,
  otroJugador,
  type Posicion,
  soltar,
  type Tablero,
  turnoDeTablero,
} from "../motor/index.ts";

/** La persona que aprende juega siempre las fichas de cobre (jugador 1). */
export const JUGADOR_ACADEMIA: Jugador = 1;

/** Tablero resultante de una secuencia de columnas, alternando desde el jugador 1. */
export function tableroDeSecuencia(secuencia: readonly number[]): Tablero {
  let tablero = crearTablero();
  for (const columna of secuencia) {
    const jugada = soltar(tablero, columna, turnoDeTablero(tablero, JUGADOR_ACADEMIA));
    if (!jugada) throw new Error(`Secuencia ilegal: columna ${columna + 1}`);
    tablero = jugada.tablero;
  }
  return tablero;
}

export interface JugadaGanadora {
  readonly columna: number;
  readonly fila: number;
  readonly linea: readonly Posicion[];
}

/** Todas las jugadas inmediatas de `jugador` que ganan, con su casilla y línea. */
export function jugadasGanadoras(tablero: Tablero, jugador: Jugador): readonly JugadaGanadora[] {
  const ganadoras: JugadaGanadora[] = [];
  for (let columna = 0; columna < COLUMNAS; columna += 1) {
    const jugada = soltar(tablero, columna, jugador);
    if (!jugada) continue;
    const linea = lineaGanadora(jugada.tablero, jugada.fila, jugada.columna, jugador);
    if (linea) ganadoras.push({ columna, fila: jugada.fila, linea });
  }
  return ganadoras;
}

/** Todas las columnas en las que `jugador` ganaría de inmediato. */
export function columnasGanadoras(tablero: Tablero, jugador: Jugador): readonly number[] {
  return jugadasGanadoras(tablero, jugador).map((jugada) => jugada.columna);
}

/** Huecos que le quedan a una columna hasta llenarse. */
export function huecosDe(tablero: Tablero, columna: number): number {
  return FILAS - alturaColumna(tablero, columna);
}

/**
 * Quién pondría la última ficha de una columna si ambos jugadores la disputaran
 * alternadamente, partiendo del turno actual. Es la lectura de paridad que
 * enseña la Academia: orienta, no garantiza nada, porque el rival puede jugar
 * en otra parte.
 */
export function duenoDeLaUltimaFicha(tablero: Tablero, columna: number, empieza: Jugador): Jugador | null {
  const huecos = huecosDe(tablero, columna);
  if (huecos === 0) return null;
  let jugador = turnoDeTablero(tablero, empieza);
  for (let restantes = 1; restantes < huecos; restantes += 1) jugador = otroJugador(jugador);
  return jugador;
}
