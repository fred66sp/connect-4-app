/** Idiomas soportados por la interfaz y los textos. */

export const IDIOMAS = ["es", "en"] as const;

export type Idioma = (typeof IDIOMAS)[number];

export function esIdioma(valor: unknown): valor is Idioma {
  return typeof valor === "string" && IDIOMAS.some((idioma) => idioma === valor);
}
