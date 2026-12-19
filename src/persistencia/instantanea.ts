/**
 * Instantánea de la partida en curso y de la serie (recuperación segura).
 *
 * Guarda el estado completo ya validado del dominio, no una animación ni una
 * búsqueda en curso: al recuperar, si el turno es de la máquina se lanza una
 * búsqueda nueva con identidad de partida nueva, de modo que ninguna respuesta
 * antigua pueda aplicarse. Esquema versionado por el envoltorio de `registro.ts`.
 */
import type { Idioma } from "../comun/idioma.ts";
import type { Comienzo, ModoJuego, Partida, Serie } from "../dominio/index.ts";
import {
  esComienzo,
  esEstadoPartida,
  esModoJuego,
  JUGADOR_HUMANO,
  JUGADOR_MAQUINA,
} from "../dominio/index.ts";
import { esNivelIa, type NivelIa } from "../ia/index.ts";
import {
  CELDAS,
  esTableroValido,
  FILAS,
  fichasTotales,
  type Tablero,
  tipoCeldaValida,
  turnoDeTablero,
} from "../motor/index.ts";
import type { Almacen } from "./almacen.ts";
import type { ResultadoRegistro } from "./registro.ts";
import { CLAVES, cargarRegistro, guardarRegistro } from "./registro.ts";
import { esEnteroNoNegativo, esFechaValida, esObjeto } from "./validacion.ts";

export interface ConfiguracionGuardada {
  readonly nivel: NivelIa;
  readonly modo: ModoJuego;
  readonly comienza: Comienzo;
  readonly ayudas: boolean;
}

export interface Instantanea {
  readonly partida: Partida;
  readonly serie: Serie | null;
  readonly configuracion: ConfiguracionGuardada;
  readonly idioma: Idioma;
  /** Fecha ISO del guardado; la aporta la vista. */
  readonly guardadaEn: string;
  /** Tiempo jugado acumulado de la partida, para no perderlo al recuperar. */
  readonly transcurridoMs: number;
}

function esTablero(valor: unknown): valor is Tablero {
  return (
    esObjeto(valor) &&
    Array.isArray(valor.celdas) &&
    valor.celdas.length === CELDAS &&
    valor.celdas.every((celda) => tipoCeldaValida(celda)) &&
    esTableroValido({ celdas: valor.celdas })
  );
}

interface MovimientoCrudo {
  readonly columna: number;
  readonly fila: number;
  readonly jugador: 1 | 2;
}

function esMovimientoCrudo(valor: unknown): valor is MovimientoCrudo {
  return (
    esObjeto(valor) &&
    esEnteroNoNegativo(valor.columna) &&
    valor.columna < 7 &&
    esEnteroNoNegativo(valor.fila) &&
    valor.fila < FILAS &&
    (valor.jugador === JUGADOR_HUMANO || valor.jugador === JUGADOR_MAQUINA)
  );
}

/** El historial debe reproducir el tablero y alternar jugadores. */
function historialCoherente(
  movimientos: readonly MovimientoCrudo[],
  tablero: Tablero,
  turno: 1 | 2,
): boolean {
  const celdas = new Array<number>(CELDAS).fill(0);
  const alturas = new Array<number>(7).fill(0);
  let esperado: 1 | 2 = movimientos[0]?.jugador ?? JUGADOR_HUMANO;
  for (const movimiento of movimientos) {
    if (movimiento.jugador !== esperado) return false;
    if (alturas[movimiento.columna] !== movimiento.fila) return false;
    celdas[movimiento.fila * 7 + movimiento.columna] = movimiento.jugador;
    alturas[movimiento.columna] = (alturas[movimiento.columna] ?? 0) + 1;
    esperado = esperado === JUGADOR_HUMANO ? JUGADOR_MAQUINA : JUGADOR_HUMANO;
  }
  return (
    celdas.every((celda, indice) => celda === tablero.celdas[indice]) && turno === turnoDeTablero(tablero)
  );
}

function esLinea(valor: unknown): boolean {
  return (
    Array.isArray(valor) &&
    valor.length >= 4 &&
    valor.every(
      (posicion) =>
        esObjeto(posicion) &&
        esEnteroNoNegativo(posicion.fila) &&
        posicion.fila < FILAS &&
        esEnteroNoNegativo(posicion.columna) &&
        posicion.columna < 7,
    )
  );
}

export function esPartida(valor: unknown): valor is Partida {
  if (!esObjeto(valor)) return false;
  if (!esEnteroNoNegativo(valor.id)) return false;
  if (!esTablero(valor.tablero)) return false;
  if (valor.turno !== JUGADOR_HUMANO && valor.turno !== JUGADOR_MAQUINA) return false;
  if (!esEstadoPartida(valor.estado)) return false;
  if (valor.ganador !== null && valor.ganador !== JUGADOR_HUMANO && valor.ganador !== JUGADOR_MAQUINA) {
    return false;
  }
  if (valor.linea !== null && !esLinea(valor.linea)) return false;
  if (!Array.isArray(valor.movimientos) || !valor.movimientos.every(esMovimientoCrudo)) return false;
  if (!esModoJuego(valor.modo)) return false;
  if (!esNivelIa(valor.nivel)) return false;
  if (!esComienzo(valor.comienza)) return false;
  if (
    !esObjeto(valor.ayudas) ||
    !esEnteroNoNegativo(valor.ayudas.sugerencias) ||
    !esEnteroNoNegativo(valor.ayudas.deshaceres)
  ) {
    return false;
  }
  const tablero = valor.tablero;
  const movimientos = valor.movimientos;
  if (movimientos.length !== fichasTotales(tablero)) return false;
  if (!historialCoherente(movimientos, tablero, valor.turno)) return false;
  switch (valor.estado) {
    case "jugando":
      return valor.ganador === null && valor.linea === null;
    case "empate":
      return valor.ganador === null && valor.linea === null;
    case "victoria":
      return valor.ganador === JUGADOR_HUMANO && valor.linea !== null;
    case "derrota":
      return valor.ganador === JUGADOR_MAQUINA && valor.linea !== null;
  }
}

export function esSerie(valor: unknown): valor is Serie {
  return (
    esObjeto(valor) &&
    esNivelIa(valor.nivel) &&
    esEnteroNoNegativo(valor.victorias) &&
    esEnteroNoNegativo(valor.derrotas) &&
    esEnteroNoNegativo(valor.empates) &&
    esEnteroNoNegativo(valor.ronda) &&
    valor.victorias <= 2 &&
    valor.derrotas <= 2 &&
    valor.ronda <= 3 &&
    valor.victorias + valor.derrotas + valor.empates === valor.ronda
  );
}

function esConfiguracion(valor: unknown): valor is ConfiguracionGuardada {
  return (
    esObjeto(valor) &&
    esNivelIa(valor.nivel) &&
    esModoJuego(valor.modo) &&
    esComienzo(valor.comienza) &&
    typeof valor.ayudas === "boolean"
  );
}

export function esInstantanea(valor: unknown): valor is Instantanea {
  if (!esObjeto(valor)) return false;
  if (!esPartida(valor.partida)) return false;
  if (!esObjeto(valor.configuracion) || !esConfiguracion(valor.configuracion)) return false;
  if (valor.idioma !== "es" && valor.idioma !== "en") return false;
  if (!esFechaValida(valor.guardadaEn)) return false;
  if (!esEnteroNoNegativo(valor.transcurridoMs)) return false;
  if (valor.partida.modo === "mejor_de_tres") {
    return valor.serie !== null && esSerie(valor.serie) && valor.serie.nivel === valor.partida.nivel;
  }
  return valor.serie === null;
}

export function cargarInstantanea(almacen: Almacen): ResultadoRegistro<Instantanea> {
  return cargarRegistro(almacen, CLAVES.instantanea, esInstantanea);
}

export function guardarInstantanea(almacen: Almacen, instantanea: Instantanea): void {
  guardarRegistro(almacen, CLAVES.instantanea, instantanea);
}

export function borrarInstantanea(almacen: Almacen): void {
  almacen.quitar(CLAVES.instantanea);
}
