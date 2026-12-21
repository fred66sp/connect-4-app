/**
 * Estadísticas derivadas solo del historial real. Definiciones:
 *
 * - Porcentaje de victorias: victorias / partidas × 100 (redondeado); sin
 *   partidas no hay dato (`null`), nunca un cero engañoso.
 * - Racha actual: victorias consecutivas al final del historial (cronológico).
 *   Una derrota o un empate la cortan. La mejor es la cadena más larga.
 * - Duración media: media entera de las partidas con duración > 0, con n.
 * - Por nivel y modo: solo combinaciones con partidas.
 * - Actividad: partidas por día de los últimos `dias` días UTC hasta `hoy`.
 */
import { MODOS_JUEGO, type ModoJuego } from "../dominio/index.ts";
import { NIVELES_IA, type NivelIa } from "../ia/index.ts";
import type { RegistroPartida } from "./historial.ts";

export interface Media {
  readonly mediaMs: number;
  readonly n: number;
}

export interface GrupoNivel {
  readonly nivel: NivelIa;
  readonly partidas: number;
  readonly victorias: number;
  readonly derrotas: number;
  readonly empates: number;
  readonly porcentaje: number;
}

export interface GrupoModo {
  readonly modo: ModoJuego;
  readonly partidas: number;
  readonly victorias: number;
}

export interface DiaActividad {
  readonly dia: string;
  readonly partidas: number;
}

export interface Estadisticas {
  readonly partidas: number;
  readonly victorias: number;
  readonly derrotas: number;
  readonly empates: number;
  readonly porcentajeVictorias: number | null;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly duracionMedia: Media | null;
  readonly partidasConAyudas: number;
  readonly porNivel: readonly GrupoNivel[];
  readonly porModo: readonly GrupoModo[];
  readonly actividad: readonly DiaActividad[];
}

export type FiltroHistorial = "todas" | "victorias" | "derrotas";

export interface PaginaHistorial {
  readonly registros: readonly RegistroPartida[];
  readonly pagina: number;
  readonly totalPaginas: number;
}

/** Filtra y pagina el historial (guardado del más antiguo al más reciente), empezando por el más reciente. */
export function paginarHistorial(
  registros: readonly RegistroPartida[],
  filtro: FiltroHistorial,
  pagina: number,
  tamano = 8,
): PaginaHistorial {
  const filtrados = [...registros]
    .reverse()
    .filter((registro) =>
      filtro === "victorias"
        ? registro.resultado === "victoria"
        : filtro === "derrotas"
          ? registro.resultado === "derrota"
          : true,
    );
  const porPagina = Number.isNaN(tamano) ? 8 : Math.max(1, Math.floor(tamano));
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const solicitada = Number.isFinite(pagina) ? Math.floor(pagina) : 1;
  const actual = Math.min(Math.max(1, solicitada), totalPaginas);
  const inicio = Number.isFinite(porPagina) ? (actual - 1) * porPagina : 0;
  return {
    registros: filtrados.slice(inicio, inicio + porPagina),
    pagina: actual,
    totalPaginas,
  };
}

export function porcentaje(victorias: number, partidas: number): number | null {
  return partidas === 0 ? null : Math.round((victorias / partidas) * 100);
}

function contar(registros: readonly RegistroPartida[], resultado: RegistroPartida["resultado"]): number {
  return registros.filter((registro) => registro.resultado === resultado).length;
}

export function rachas(registros: readonly RegistroPartida[]): { actual: number; mejor: number } {
  let actual = 0;
  let mejor = 0;
  let cadena = 0;
  for (const registro of registros) {
    if (registro.resultado === "victoria") {
      cadena += 1;
      mejor = Math.max(mejor, cadena);
    } else {
      cadena = 0;
    }
  }
  for (let i = registros.length - 1; i >= 0; i -= 1) {
    if (registros[i]?.resultado !== "victoria") break;
    actual += 1;
  }
  return { actual, mejor };
}

export function duracionMedia(registros: readonly RegistroPartida[]): Media | null {
  const duraciones = registros.filter((registro) => registro.duracionMs > 0).map((r) => r.duracionMs);
  if (duraciones.length === 0) return null;
  return {
    mediaMs: Math.round(duraciones.reduce((suma, d) => suma + d, 0) / duraciones.length),
    n: duraciones.length,
  };
}

export function porNivel(registros: readonly RegistroPartida[]): readonly GrupoNivel[] {
  return NIVELES_IA.map((nivel) => {
    const delNivel = registros.filter((registro) => registro.nivel === nivel);
    const victorias = contar(delNivel, "victoria");
    return {
      nivel,
      partidas: delNivel.length,
      victorias,
      derrotas: contar(delNivel, "derrota"),
      empates: contar(delNivel, "empate"),
      porcentaje: porcentaje(victorias, delNivel.length) ?? 0,
    };
  }).filter((grupo) => grupo.partidas > 0);
}

export function porModo(registros: readonly RegistroPartida[]): readonly GrupoModo[] {
  return MODOS_JUEGO.map((modo) => {
    const delModo = registros.filter((registro) => registro.modo === modo);
    return { modo, partidas: delModo.length, victorias: contar(delModo, "victoria") };
  }).filter((grupo) => grupo.partidas > 0);
}

function diaAnterior(dia: string): string {
  const fecha = new Date(`${dia}T00:00:00.000Z`);
  fecha.setUTCDate(fecha.getUTCDate() - 1);
  return fecha.toISOString().slice(0, 10);
}

/** Actividad de los últimos `dias` días UTC, del más antiguo a `hoy`. */
export function actividad(
  registros: readonly RegistroPartida[],
  hoy: string,
  dias = 14,
): readonly DiaActividad[] {
  // shortcut: días agrupados en UTC, cuando importe la franja del jugador pasar a día local.
  const cuenta = new Map<string, number>();
  for (const registro of registros) {
    const dia = registro.fecha.slice(0, 10);
    cuenta.set(dia, (cuenta.get(dia) ?? 0) + 1);
  }
  const resultado: DiaActividad[] = [];
  let dia = hoy;
  for (let i = 0; i < dias; i += 1) {
    resultado.unshift({ dia, partidas: cuenta.get(dia) ?? 0 });
    dia = diaAnterior(dia);
  }
  return resultado;
}

export function calcularEstadisticas(registros: readonly RegistroPartida[], hoy: string): Estadisticas {
  const victorias = contar(registros, "victoria");
  const { actual, mejor } = rachas(registros);
  return {
    partidas: registros.length,
    victorias,
    derrotas: contar(registros, "derrota"),
    empates: contar(registros, "empate"),
    porcentajeVictorias: porcentaje(victorias, registros.length),
    rachaActual: actual,
    mejorRacha: mejor,
    duracionMedia: duracionMedia(registros),
    partidasConAyudas: registros.filter((registro) => registro.ayudas > 0).length,
    porNivel: porNivel(registros),
    porModo: porModo(registros),
    actividad: actividad(registros, hoy),
  };
}
