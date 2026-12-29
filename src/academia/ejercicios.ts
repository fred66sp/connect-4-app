/**
 * Lógica pura de la Academia: construye posiciones con el motor existente y
 * razona sobre ellas. No conoce Vue ni el DOM.
 */
import {
  alturaColumna,
  COLUMNAS,
  celdaEn,
  crearTablero,
  estadoDelTablero,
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

export interface AmenazaApilada {
  readonly columna: number;
  readonly fila: number;
  readonly filaApilada: number;
}

/** Jugadas ganadoras cuya victoria sobrevive a un bloqueo rival en la misma columna. */
export function amenazasApiladas(tablero: Tablero, jugador: Jugador): readonly AmenazaApilada[] {
  const amenazas: AmenazaApilada[] = [];
  for (const ganadora of jugadasGanadoras(tablero, jugador)) {
    const bloqueo = soltar(tablero, ganadora.columna, otroJugador(jugador));
    if (!bloqueo) continue;
    if (estadoDelTablero(bloqueo.tablero).tipo !== "en_curso") continue;
    const apilada = soltar(bloqueo.tablero, ganadora.columna, jugador);
    if (!apilada || apilada.fila !== ganadora.fila + 1) continue;
    if (!lineaGanadora(apilada.tablero, apilada.fila, apilada.columna, jugador)) continue;
    amenazas.push({ columna: ganadora.columna, fila: ganadora.fila, filaApilada: apilada.fila });
  }
  return amenazas;
}

/** Las cuatro líneas contiguas que cruzan una casilla, detenidas por el rival. */
export function direccionesDeConexion(
  tablero: Tablero,
  fila: number,
  columna: number,
  jugador: Jugador,
): readonly (readonly Posicion[])[] {
  if (celdaEn(tablero, fila, columna) === null) return [];
  const rival = otroJugador(jugador);
  const direcciones: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  const lineas: Posicion[][] = [];
  for (const [deltaFila, deltaColumna] of direcciones) {
    const antes: Posicion[] = [];
    const despues: Posicion[] = [];
    for (const [sentido, destino] of [
      [-1, antes],
      [1, despues],
    ] as const) {
      let f = fila + deltaFila * sentido;
      let c = columna + deltaColumna * sentido;
      while (true) {
        const celda = celdaEn(tablero, f, c);
        if (celda === null || celda === rival) break;
        destino.push({ fila: f, columna: c });
        f += deltaFila * sentido;
        c += deltaColumna * sentido;
      }
    }
    const linea = [...antes.reverse(), { fila, columna }, ...despues];
    if (linea.length >= 2) lineas.push(linea);
  }
  return lineas;
}
