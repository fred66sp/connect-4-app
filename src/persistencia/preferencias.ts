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

export interface Preferencias {
  readonly apariencia: Apariencia;
  readonly sonido: boolean;
  readonly nivel: NivelIa;
  readonly modo: ModoJuego;
  readonly comienza: Comienzo;
  readonly ayudas: boolean;
}

export const PREFERENCIAS_POR_DEFECTO: Preferencias = {
  apariencia: "",
  sonido: true,
  nivel: "normal",
  modo: "clasica",
  comienza: "humano",
  ayudas: true,
};

function esApariencia(valor: unknown): valor is Apariencia {
  return valor === "light" || valor === "dark" || valor === "";
}

export function esPreferencias(valor: unknown): valor is Preferencias {
  return (
    esObjeto(valor) &&
    esApariencia(valor.apariencia) &&
    typeof valor.sonido === "boolean" &&
    esCadenaDeLista(valor.nivel, NIVELES_IA) &&
    esModoJuego(valor.modo) &&
    esComienzo(valor.comienza) &&
    typeof valor.ayudas === "boolean"
  );
}

export function cargarPreferencias(almacen: Almacen): ResultadoRegistro<Preferencias> {
  return cargarRegistro(almacen, CLAVES.preferencias, esPreferencias);
}

export function guardarPreferencias(almacen: Almacen, preferencias: Preferencias): void {
  guardarRegistro(almacen, CLAVES.preferencias, preferencias);
}
