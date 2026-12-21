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
  RESULTADOS,
  RESULTADOS_SERIE,
  unirHistorial,
} from "./historial.ts";
export type { Logro } from "./logros.ts";
export {
  cargarLogros,
  cumpleLogro,
  esLogros,
  guardarLogros,
  IDS_LOGROS,
  LOGROS,
  logrosCumplidos,
  nuevosLogros,
  valorLogro,
} from "./logros.ts";
