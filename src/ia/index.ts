/** Superficie pública de la IA local: perfiles por nivel y búsqueda acotada. */

export type { OpcionesBusqueda, ResultadoBusqueda, SenalCancelacion } from "./busqueda.ts";
export { buscarMovimiento, elegirMovimiento } from "./busqueda.ts";
export { evaluar, PESO_CENTRO } from "./evaluacion.ts";
export type { NivelIa, PerfilNivel } from "./niveles.ts";
export { esNivelIa, NIVELES_IA, PERFILES, perfilDe } from "./niveles.ts";
