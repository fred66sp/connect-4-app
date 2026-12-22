/**
 * Preferencias persistidas: apariencia, sonido y configuración habitual de
 * partida. Módulo puro con el almacén inyectado; la vista aplica los valores
 * al abrir y guarda cada cambio.
 */
import { type Comienzo, esComienzo, esModoJuego, type ModoJuego } from "../dominio/index.ts";
import { NIVELES_IA, type NivelIa } from "../ia/index.ts";
import type { Almacen } from "./almacen.ts";
import type { ResultadoRegistro } from "./registro.ts";
import { CLAVES, cargarRegistro, guardarRegistro } from "./registro.ts";
import { esCadenaDeLista, esObjeto } from "./validacion.ts";

export type Apariencia = "light" | "dark" | "";

export const PERSONAJES_HUMANOS = ["estratega", "ingeniera", "profesor", "aristocrata", "capitan"] as const;

export type PersonajeHumano = (typeof PERSONAJES_HUMANOS)[number];

export function esPersonajeHumano(valor: unknown): valor is PersonajeHumano {
  return esCadenaDeLista(valor, PERSONAJES_HUMANOS);
}

export interface Preferencias {
  readonly apariencia: Apariencia;
  readonly sonido: boolean;
  readonly nivel: NivelIa;
  readonly modo: ModoJuego;
  readonly comienza: Comienzo;
  readonly ayudas: boolean;
  readonly personaje: PersonajeHumano;
}

export const PREFERENCIAS_POR_DEFECTO: Preferencias = {
  apariencia: "",
  sonido: true,
  nivel: "normal",
  modo: "clasica",
  comienza: "humano",
  ayudas: true,
  personaje: "estratega",
};

function esApariencia(valor: unknown): valor is Apariencia {
  return valor === "light" || valor === "dark" || valor === "";
}

interface PreferenciasCrudas {
  readonly apariencia: Apariencia;
  readonly sonido: boolean;
  readonly nivel: NivelIa;
  readonly modo: ModoJuego;
  readonly comienza: Comienzo;
  readonly ayudas: boolean;
  readonly personaje?: PersonajeHumano;
}

/** Acepta registros antiguos sin `personaje`; si aparece, debe ser válido. */
function esPreferenciasCrudas(valor: unknown): valor is PreferenciasCrudas {
  return (
    esObjeto(valor) &&
    esApariencia(valor.apariencia) &&
    typeof valor.sonido === "boolean" &&
    esCadenaDeLista(valor.nivel, NIVELES_IA) &&
    esModoJuego(valor.modo) &&
    esComienzo(valor.comienza) &&
    typeof valor.ayudas === "boolean" &&
    (valor.personaje === undefined || esPersonajeHumano(valor.personaje))
  );
}

export function esPreferencias(valor: unknown): valor is Preferencias {
  return esPreferenciasCrudas(valor) && valor.personaje !== undefined;
}

export function cargarPreferencias(almacen: Almacen): ResultadoRegistro<Preferencias> {
  const resultado = cargarRegistro(almacen, CLAVES.preferencias, esPreferenciasCrudas);
  if (!resultado.ok) return resultado;
  const crudas = resultado.valor;
  return {
    ok: true,
    valor: {
      apariencia: crudas.apariencia,
      sonido: crudas.sonido,
      nivel: crudas.nivel,
      modo: crudas.modo,
      comienza: crudas.comienza,
      ayudas: crudas.ayudas,
      personaje: crudas.personaje ?? PREFERENCIAS_POR_DEFECTO.personaje,
    },
  };
}

export function guardarPreferencias(almacen: Almacen, preferencias: Preferencias): void {
  guardarRegistro(almacen, CLAVES.preferencias, preferencias);
}
