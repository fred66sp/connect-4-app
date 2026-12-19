/**
 * Sistema de diseño: el modo claro forzado y el de la media query no divergen,
 * el movimiento reducido colapsa las duraciones y no hay recursos externos.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/interfaz/tema.css", "utf8");

function bloque(desde: string): string {
  const inicio = css.indexOf(desde);
  if (inicio < 0) return "";
  const abre = css.indexOf("{", inicio);
  const cierra = css.indexOf("}", abre);
  return css.slice(abre + 1, cierra);
}

function declaraciones(texto: string): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const coincidencia of texto.matchAll(/(--c4-[\w-]+)\s*:\s*([^;]+);/g)) {
    const clave = coincidencia[1];
    const valor = coincidencia[2];
    if (clave && valor) mapa.set(clave, valor.trim());
  }
  return mapa;
}

describe("tema", () => {
  it("el bloque claro de la media query coincide con el forzado por atributo", () => {
    const porMedia = declaraciones(bloque(':root:not([data-theme="dark"])'));
    const porAtributo = declaraciones(bloque('[data-theme="light"]'));
    expect(porMedia.size).toBeGreaterThan(15);
    expect([...porMedia.keys()].sort()).toEqual([...porAtributo.keys()].sort());
    for (const [clave, valor] of porMedia) expect(porAtributo.get(clave), clave).toBe(valor);
  });

  it("define la paleta oscura de marca y la mesa de juego propia", () => {
    for (const token of ["--c4-fondo", "--c4-superficie", "--c4-acento", "--c4-acento-2", "--c4-acento-3"]) {
      expect(css).toContain(`${token}:`);
    }
    expect(bloque(":root {")).toContain("--c4-fondo: #070d18");
    expect(bloque(":root {")).toContain("--c4-tablero:");
  });

  it("con movimiento reducido las duraciones colapsan", () => {
    const reducido = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    for (const token of ["--c4-dur-ficha", "--c4-dur-panel", "--c4-dur-celebracion"]) {
      expect(reducido).toContain(`${token}: 0.01ms`);
    }
  });

  it("declara las tipografías locales con intercambio", () => {
    const caras = css.match(/@font-face/g) ?? [];
    expect(caras).toHaveLength(5);
    expect(css.match(/font-display: swap/g) ?? []).toHaveLength(5);
    expect(css).toContain('url("/fonts/fira-sans-400.woff2")');
  });

  it("no carga recursos externos", () => {
    expect(css).not.toMatch(/url\(["']?https?:/);
    expect(css).not.toContain("@import");
  });
});
