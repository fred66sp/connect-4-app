/**
 * Historial de partidas terminadas. Una entrada por partida con fecha, modo,
 * nivel, resultado, duración, movimientos, ayudas usadas y, si cerró una serie,
 * su resultado final. Todo lo que muestra la pantalla de progreso se deriva de
 * aquí: no se inventa ninguna partida.
 */
import type { ModoJuego, Partida, ResultadoSerie } from "../dominio/index.ts";
import { esModoJuego } from "../dominio/index.ts";
import { esNivelIa, type NivelIa } from "../ia/index.ts";
import type { Almacen } from "../persistencia/almacen.ts";
import { esPersonajeHumano, type PersonajeHumano } from "../persistencia/preferencias.ts";
import type { ResultadoRegistro } from "../persistencia/registro.ts";
import { CLAVES, cargarRegistro, guardarRegistro } from "../persistencia/registro.ts";
import { esEnteroNoNegativo, esFechaValida, esObjeto } from "../persistencia/validacion.ts";

export const PERSONAJE_PREDETERMINADO: PersonajeHumano = "estratega";

export const RESULTADOS = ["victoria", "derrota", "empate"] as const;
export type ResultadoRegistrado = (typeof RESULTADOS)[number];

export const RESULTADOS_SERIE = ["ganada", "perdida", "empate"] as const;

export interface RegistroPartida {
  /** Fecha ISO 8601 en UTC del cierre. */
  readonly fecha: string;
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  /** Personalidad con la que se jugó; los registros antiguos se normalizan al predeterminado. */
  readonly personaje: PersonajeHumano;
  readonly resultado: ResultadoRegistrado;
  readonly duracionMs: number;
  readonly movimientos: number;
  /** Sugerencias pedidas más deshaceres usados. */
  readonly ayudas: number;
  readonly serie: ResultadoSerie | null;
}

export interface DatosRegistro {
  readonly partida: Partida;
  readonly fecha: string;
  readonly duracionMs: number;
  readonly serie: ResultadoSerie | null;
  readonly personaje: PersonajeHumano;
}

function esResultado(valor: unknown): valor is ResultadoRegistrado {
  return typeof valor === "string" && RESULTADOS.some((resultado) => resultado === valor);
}

function esResultadoSerie(valor: unknown): valor is ResultadoSerie {
  return typeof valor === "string" && RESULTADOS_SERIE.some((resultado) => resultado === valor);
}

type RegistroPartidaLegado = Omit<RegistroPartida, "personaje">;

function esCamposRegistro(valor: Record<string, unknown>): boolean {
  return (
    esFechaValida(valor.fecha) &&
    esModoJuego(valor.modo) &&
    esNivelIa(valor.nivel) &&
    esResultado(valor.resultado) &&
    esEnteroNoNegativo(valor.duracionMs) &&
    esEnteroNoNegativo(valor.movimientos) &&
    esEnteroNoNegativo(valor.ayudas) &&
    (valor.serie === null || esResultadoSerie(valor.serie))
  );
}

export function esRegistroPartida(valor: unknown): valor is RegistroPartida {
  return esObjeto(valor) && esCamposRegistro(valor) && esPersonajeHumano(valor.personaje);
}

function esRegistroSinPersonaje(valor: unknown): valor is RegistroPartidaLegado {
  return esObjeto(valor) && esCamposRegistro(valor) && valor.personaje === undefined;
}

export function esHistorial(valor: unknown): valor is readonly RegistroPartida[] {
  return Array.isArray(valor) && valor.every(esRegistroPartida);
}

function esHistorialCargable(valor: unknown): valor is readonly (RegistroPartida | RegistroPartidaLegado)[] {
  return (
    Array.isArray(valor) &&
    valor.every((elemento) => esRegistroPartida(elemento) || esRegistroSinPersonaje(elemento))
  );
}

/** Deriva la entrada del historial de una partida terminada; `null` si sigue en juego. */
export function crearRegistro(datos: DatosRegistro): RegistroPartida | null {
  const { partida } = datos;
  if (partida.estado === "jugando") return null;
  return {
    fecha: datos.fecha,
    modo: partida.modo,
    nivel: partida.nivel,
    personaje: datos.personaje,
    resultado: partida.estado,
    duracionMs: Math.max(0, Math.round(datos.duracionMs)),
    movimientos: partida.movimientos.length,
    ayudas: partida.ayudas.sugerencias + partida.ayudas.deshaceres,
    serie: datos.serie,
  };
}

export function cargarHistorial(almacen: Almacen): ResultadoRegistro<readonly RegistroPartida[]> {
  const leido = cargarRegistro(almacen, CLAVES.historial, esHistorialCargable);
  if (!leido.ok) return leido;
  return {
    ok: true,
    valor: leido.valor.map((registro) =>
      esRegistroPartida(registro) ? registro : { ...registro, personaje: PERSONAJE_PREDETERMINADO },
    ),
  };
}

/**
 * Une dos historiales conservando el orden y sin duplicar entradas idénticas.
 * Sirve para no perder lo que otra pestaña guardó mientras esta jugaba.
 */
export function unirHistorial(
  guardado: readonly RegistroPartida[],
  actual: readonly RegistroPartida[],
): readonly RegistroPartida[] {
  const vistos = new Set(guardado.map((registro) => JSON.stringify(registro)));
  return [...guardado, ...actual.filter((registro) => !vistos.has(JSON.stringify(registro)))];
}

export function guardarHistorial(almacen: Almacen, historial: readonly RegistroPartida[]): boolean {
  return guardarRegistro(almacen, CLAVES.historial, historial);
}
