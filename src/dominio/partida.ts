/**
 * Dominio de una partida de Connect 4 (docs/PRD.md): turnos, estados
 * terminales, modos, deshacer de entrenamiento y ayudas. Puro: no conoce Vue,
 * SVG, DOM, reloj ni persistencia.
 *
 * Invariantes:
 * - D1: el turno alterna tras cada jugada aplicada.
 * - D2: una partida terminal no acepta más jugadas.
 * - D3: el tablero se deriva del historial de movimientos (deshacer lo reconstruye).
 * - D4: el estado se expresa desde el punto de vista del humano.
 */
import { elegirMovimiento, type NivelIa } from "../ia/index.ts";
import {
  columnaAmenaza,
  columnaGanadora,
  crearTablero,
  estadoTrasJugada,
  type Jugador,
  otroJugador,
  type Posicion,
  soltar,
  type Tablero,
  turnoDeTablero,
} from "../motor/index.ts";

export const MODOS_JUEGO = ["clasica", "rapida", "mejor_de_tres", "entrenamiento"] as const;
export type ModoJuego = (typeof MODOS_JUEGO)[number];

export const ESTADOS_PARTIDA = ["jugando", "victoria", "derrota", "empate"] as const;
export type EstadoPartida = (typeof ESTADOS_PARTIDA)[number];

export const QUIEN_COMIENZA = ["humano", "maquina"] as const;
export type Comienzo = (typeof QUIEN_COMIENZA)[number];

export const JUGADOR_HUMANO = 1;
export const JUGADOR_MAQUINA = 2;

export interface Movimiento {
  readonly columna: number;
  readonly fila: number;
  readonly jugador: Jugador;
}

export interface AyudasPartida {
  /** Sugerencias pedidas por la persona. */
  readonly sugerencias: number;
  /** Deshaceres usados (solo entrenamiento). */
  readonly deshaceres: number;
}

export interface Partida {
  /** Identidad de la partida: descarta respuestas antiguas de la IA. */
  readonly id: number;
  readonly tablero: Tablero;
  readonly turno: Jugador;
  readonly estado: EstadoPartida;
  readonly ganador: Jugador | null;
  readonly linea: readonly Posicion[] | null;
  readonly movimientos: readonly Movimiento[];
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  readonly comienza: Comienzo;
  readonly ayudas: AyudasPartida;
}

export interface OpcionesPartida {
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  readonly comienza: Comienzo;
  /** Identidad nueva de partida; la interfaz la incrementa. */
  readonly id?: number;
}

export function esModoJuego(valor: unknown): valor is ModoJuego {
  return typeof valor === "string" && MODOS_JUEGO.some((modo) => modo === valor);
}

export function esEstadoPartida(valor: unknown): valor is EstadoPartida {
  return typeof valor === "string" && ESTADOS_PARTIDA.some((estado) => estado === valor);
}

export function esComienzo(valor: unknown): valor is Comienzo {
  return typeof valor === "string" && QUIEN_COMIENZA.some((comienzo) => comienzo === valor);
}

export function crearPartida(opciones: OpcionesPartida): Partida {
  return {
    id: opciones.id ?? 0,
    tablero: crearTablero(),
    turno: opciones.comienza === "humano" ? JUGADOR_HUMANO : JUGADOR_MAQUINA,
    estado: "jugando",
    ganador: null,
    linea: null,
    movimientos: [],
    modo: opciones.modo,
    nivel: opciones.nivel,
    comienza: opciones.comienza,
    ayudas: { sugerencias: 0, deshaceres: 0 },
  };
}

export function partidaTerminada(partida: Partida): boolean {
  return partida.estado !== "jugando";
}

export function esTurnoHumano(partida: Partida): boolean {
  return partida.turno === JUGADOR_HUMANO;
}

export function puedeJugarHumano(partida: Partida): boolean {
  return !partidaTerminada(partida) && esTurnoHumano(partida);
}

export function deshacerPermitido(partida: Partida): boolean {
  return partida.modo === "entrenamiento" && partida.movimientos.some((m) => m.jugador === JUGADOR_HUMANO);
}

function estadoHumano(estado: ReturnType<typeof estadoTrasJugada>): {
  estado: EstadoPartida;
  ganador: Jugador | null;
  linea: readonly Posicion[] | null;
} {
  if (estado.tipo === "victoria") {
    return {
      estado: estado.jugador === JUGADOR_HUMANO ? "victoria" : "derrota",
      ganador: estado.jugador,
      linea: estado.linea,
    };
  }
  if (estado.tipo === "empate") return { estado: "empate", ganador: null, linea: null };
  return { estado: "jugando", ganador: null, linea: null };
}

/**
 * Aplica la jugada del jugador del turno. Devuelve `null` si la partida
 * terminó o la columna no admite ficha; nunca muta la partida recibida.
 */
export function aplicarJugada(partida: Partida, columna: number): Partida | null {
  if (partidaTerminada(partida)) return null;
  const jugada = soltar(partida.tablero, columna, partida.turno);
  if (!jugada) return null;
  const estado = estadoTrasJugada(jugada.tablero, jugada.fila, columna, partida.turno);
  const terminal = estadoHumano(estado);
  return {
    ...partida,
    tablero: jugada.tablero,
    turno: otroJugador(partida.turno),
    movimientos: [...partida.movimientos, { columna, fila: jugada.fila, jugador: partida.turno }],
    ...terminal,
  };
}

/** Jugada de la persona: exige su turno y la partida en juego. */
export function aplicarJugadaHumana(partida: Partida, columna: number): Partida | null {
  return puedeJugarHumano(partida) ? aplicarJugada(partida, columna) : null;
}

/** Jugada de la máquina: exige su turno y la partida en juego. */
export function aplicarJugadaMaquina(partida: Partida, columna: number): Partida | null {
  if (partidaTerminada(partida) || esTurnoHumano(partida)) return null;
  return aplicarJugada(partida, columna);
}

function reconstruir(partida: Partida, movimientos: readonly Movimiento[]): Partida {
  let tablero = crearTablero();
  for (const movimiento of movimientos) {
    const jugada = soltar(tablero, movimiento.columna, movimiento.jugador);
    if (jugada) tablero = jugada.tablero;
  }
  return {
    ...partida,
    tablero,
    movimientos,
    turno: turnoDeTablero(tablero, partida.comienza === "humano" ? JUGADOR_HUMANO : JUGADOR_MAQUINA),
    estado: "jugando",
    ganador: null,
    linea: null,
    ayudas: { ...partida.ayudas, deshaceres: partida.ayudas.deshaceres + 1 },
  };
}

/**
 * Deshacer de entrenamiento: retira la última jugada humana y lo posterior
 * (la respuesta de la máquina si ya llegó), reconstruye el tablero desde el
 * historial y devuelve el turno a la persona.
 */
export function deshacerRonda(partida: Partida): Partida | null {
  if (!deshacerPermitido(partida)) return null;
  let ultimaHumana = -1;
  for (let i = partida.movimientos.length - 1; i >= 0; i -= 1) {
    if (partida.movimientos[i]?.jugador === JUGADOR_HUMANO) {
      ultimaHumana = i;
      break;
    }
  }
  if (ultimaHumana < 0) return null;
  return reconstruir(partida, partida.movimientos.slice(0, ultimaHumana));
}

/** Anota una sugerencia pedida; no cambia el tablero ni el turno. */
export function registrarSugerencia(partida: Partida): Partida {
  return { ...partida, ayudas: { ...partida.ayudas, sugerencias: partida.ayudas.sugerencias + 1 } };
}

/** Columna sugerida por el mismo motor que juega de rival, de forma determinista. */
export function sugerirColumna(partida: Partida): number | null {
  if (partidaTerminada(partida)) return null;
  return elegirMovimiento(partida.tablero, JUGADOR_HUMANO, partida.nivel, { azar: () => 1 });
}

/** Columna con victoria inmediata de la persona, o `null`. */
export function victoriaInmediata(partida: Partida): number | null {
  return partidaTerminada(partida) ? null : columnaGanadora(partida.tablero, JUGADOR_HUMANO);
}

/** Columna en la que la máquina ganaría de inmediato si jugara, o `null`. */
export function amenazaInmediata(partida: Partida): number | null {
  return partidaTerminada(partida) ? null : columnaAmenaza(partida.tablero, JUGADOR_HUMANO);
}

/** ¿Ha usado la persona alguna ayuda en esta partida? */
export function usoAyudas(partida: Partida): boolean {
  return partida.ayudas.sugerencias > 0 || partida.ayudas.deshaceres > 0;
}
