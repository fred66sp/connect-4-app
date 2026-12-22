/** Superficie pública de persistencia: puerto, registros, preferencias e instantánea. */

export type { Almacen } from "./almacen.ts";
export { crearAlmacenMemoria } from "./almacen.ts";
export type { ConfiguracionGuardada, Instantanea } from "./instantanea.ts";
export {
  borrarInstantanea,
  cargarInstantanea,
  esInstantanea,
  esPartida,
  esSerie,
  guardarInstantanea,
} from "./instantanea.ts";
export type { Apariencia, PersonajeHumano, Preferencias } from "./preferencias.ts";
export {
  cargarPreferencias,
  esPersonajeHumano,
  esPreferencias,
  guardarPreferencias,
  PERSONAJES_HUMANOS,
  PREFERENCIAS_POR_DEFECTO,
} from "./preferencias.ts";
export type { MotivoDescarte, ResultadoRegistro } from "./registro.ts";
export { CLAVES, VERSION_ESQUEMA } from "./registro.ts";
