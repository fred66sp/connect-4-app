/**
 * Modelo del tablero y operaciones básicas (docs/motor.md).
 *
 * Invariantes:
 * - I1: exactamente `FILAS * COLUMNAS` celdas, cada una 0, 1 o 2.
 * - I2: gravedad: no hay ficha sobre un hueco en su misma columna.
 * - I3: el tablero es inmutable: toda operación devuelve uno nuevo.
 * - I4: el turno se deriva del número de fichas: par → jugador 1, impar → jugador 2.
 */
import {
  CELDAS,
  type Celda,
  COLUMNAS,
  FILAS,
  type Jugador,
  type MovimientoAplicado,
  type Tablero,
} from "./tipos.ts";

export function crearTablero(): Tablero {
  return { celdas: Array.from({ length: CELDAS }, (): Celda => 0) };
}

/** Guarda de tipo para valores externos (persistencia): 0, 1 o 2. */
export function tipoCeldaValida(valor: unknown): valor is Celda {
  return valor === 0 || valor === 1 || valor === 2;
}

export function indice(fila: number, columna: number): number {
  return fila * COLUMNAS + columna;
}

/** Celda en coordenadas, o `null` si quedan fuera del tablero. */
export function celdaEn(tablero: Tablero, fila: number, columna: number): Celda | null {
  if (!Number.isInteger(fila) || !Number.isInteger(columna)) return null;
  if (fila < 0 || fila >= FILAS || columna < 0 || columna >= COLUMNAS) return null;
  return tablero.celdas[indice(fila, columna)] ?? 0;
}

/** Número de fichas apiladas desde la base de la columna (respeta la gravedad). */
export function alturaColumna(tablero: Tablero, columna: number): number {
  let altura = 0;
  while (altura < FILAS && celdaEn(tablero, altura, columna) !== 0) altura += 1;
  return altura;
}

export function columnaDisponible(tablero: Tablero, columna: number): boolean {
  return (
    Number.isInteger(columna) && columna >= 0 && columna < COLUMNAS && alturaColumna(tablero, columna) < FILAS
  );
}

/** Columnas jugables en orden natural (0..6). */
export function columnasDisponibles(tablero: Tablero): readonly number[] {
  const columnas: number[] = [];
  for (let columna = 0; columna < COLUMNAS; columna += 1) {
    if (columnaDisponible(tablero, columna)) columnas.push(columna);
  }
  return columnas;
}

export function tableroLleno(tablero: Tablero): boolean {
  return columnasDisponibles(tablero).length === 0;
}

export function fichasDe(tablero: Tablero, jugador: Jugador): number {
  let total = 0;
  for (const celda of tablero.celdas) if (celda === jugador) total += 1;
  return total;
}

export function fichasTotales(tablero: Tablero): number {
  return fichasDe(tablero, 1) + fichasDe(tablero, 2);
}

/**
 * Turno derivado del número de fichas: alterna desde `empieza`, que es quien
 * abre la partida (la persona o la máquina). Un tablero vacío devuelve `empieza`.
 */
export function turnoDeTablero(tablero: Tablero, empieza: Jugador): Jugador {
  const par = fichasTotales(tablero) % 2 === 0;
  return par ? empieza : empieza === 1 ? 2 : 1;
}

/**
 * Suelta una ficha en la primera celda libre desde la base. Devuelve `null` si
 * la columna no existe o está llena; nunca muta el tablero recibido.
 */
export function soltar(tablero: Tablero, columna: number, jugador: Jugador): MovimientoAplicado | null {
  if (!columnaDisponible(tablero, columna)) return null;
  const fila = alturaColumna(tablero, columna);
  const celdas = [...tablero.celdas];
  celdas[indice(fila, columna)] = jugador;
  return { tablero: { celdas }, fila, columna, jugador };
}

/** Comprueba las invariantes I1, I2 y la coherencia de turnos (para pruebas y depuración). */
export function esTableroValido(tablero: Tablero): boolean {
  if (tablero.celdas.length !== CELDAS) return false;
  for (const celda of tablero.celdas) {
    if (!tipoCeldaValida(celda)) return false;
  }
  for (let columna = 0; columna < COLUMNAS; columna += 1) {
    let huecoVisto = false;
    for (let fila = 0; fila < FILAS; fila += 1) {
      const celda = celdaEn(tablero, fila, columna) ?? 0;
      if (celda === 0) huecoVisto = true;
      else if (huecoVisto) return false;
    }
  }
  return Math.abs(fichasDe(tablero, 1) - fichasDe(tablero, 2)) <= 1;
}
