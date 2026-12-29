/** Superficie pública de progresión: historial, estadísticas y logros. */

export type {
  DiaActividad,
  Estadisticas,
  FiltroHistorial,
  GrupoModo,
  GrupoNivel,
  Media,
  PaginaHistorial,
} from "./estadisticas.ts";
export {
  actividad,
  calcularEstadisticas,
  duracionMedia,
  paginarHistorial,
  porcentaje,
  porModo,
  porNivel,
  rachas,
} from "./estadisticas.ts";
export type { DatosRegistro, RegistroPartida, ResultadoRegistrado } from "./historial.ts";
export {
  cargarHistorial,
  crearRegistro,
  esHistorial,
  guardarHistorial,
  PERSONAJE_PREDETERMINADO,
  RESULTADOS,
  RESULTADOS_SERIE,
  unirHistorial,
} from "./historial.ts";
export type { Logro, LogrosPorPersonaje } from "./logros.ts";
export {
  cargarLogros,
  cumpleLogro,
  esLogros,
  esLogrosPorPersonaje,
  guardarLogros,
  historialDePersonaje,
  IDS_LOGROS,
  LOGROS,
  LOGROS_POR_PERSONAJE_VACIO,
  logrosCumplidos,
  nuevosLogros,
  valorLogro,
} from "./logros.ts";
