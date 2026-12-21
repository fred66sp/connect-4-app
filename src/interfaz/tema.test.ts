/**
 * Sistema de diseño: el modo claro forzado y el de la media query no divergen,
 * la identidad pergamino/gabinete, el movimiento reducido, la tipografía
 * serif del sistema y la fuente local del marcador.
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

  it("define pergamino con verde petróleo en claro y gabinete de aceite en oscuro", () => {
    const oscuro = bloque(":root {");
    expect(oscuro).toContain("--c4-fondo: #17110d");
    expect(oscuro).toContain("--c4-texto: #f5ead1");
    expect(oscuro).toContain("--c4-acento: #8fd4c8");
    expect(oscuro).toContain("--c4-acento-3: #f4cf85");
    expect(oscuro).toContain("--c4-tablero:");

    const claro = bloque('[data-theme="light"]');
    expect(claro).toContain("--c4-fondo: #f5ead1");
    expect(claro).toContain("--c4-texto: #3f2a1c");
    expect(claro).toContain("--c4-acento: #1e5b54");
    expect(claro).toContain("--c4-acento-3: #8a5a00");

    // Fichas: humano en cobre rojo y máquina en oro.
    expect(oscuro).toContain("--c4-ficha-humana-media: #b94c39");
    expect(oscuro).toContain("--c4-ficha-maquina-media: #e1b54f");
  });

  it("añade textura y profundidad locales", () => {
    expect(css).toContain('--c4-grano: url("data:image/svg+xml');
    expect(css).toContain("--c4-reflejo:");
    expect(css).toContain("--c4-sombra:");
    expect(css).toContain("--c4-sombra-suave:");
    expect(css).toContain("repeating-linear-gradient(");
  });

  it("con movimiento reducido las duraciones colapsan", () => {
    const reducido = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    for (const token of ["--c4-dur-ficha", "--c4-dur-panel", "--c4-dur-celebracion"]) {
      expect(reducido).toContain(`${token}: 0.01ms`);
    }
  });

  it("configuración y progreso usan study-sunset en oscuro y parlor-variant en claro", () => {
    const oscuro = declaraciones(bloque(":root {"));
    const claro = declaraciones(bloque('[data-theme="light"]'));
    expect(oscuro.get("--c4-escena-clara")).toBe('url("/art/study-sunset-original.webp")');
    expect(claro.get("--c4-escena-clara")).toBe('url("/art/parlor-variant-original.webp")');
    expect(css).not.toMatch(/--c4-escena-clara:[^;]*study-original/);
  });

  it("la pantalla de inicio usa study-dark en oscuro y parlor-original en claro", () => {
    const oscuro = declaraciones(bloque(":root {"));
    const claro = declaraciones(bloque('[data-theme="light"]'));
    expect(oscuro.get("--c4-escena-inicio")).toBe('url("/art/study-dark-original.webp")');
    expect(claro.get("--c4-escena-inicio")).toBe('url("/art/parlor-original.webp")');
  });

  it("usa tipografía serif local y conserva el marcador mono con intercambio", () => {
    expect(css).toMatch(/--c4-fuente:\s*"Alegreya"[^;]*serif;/);
    expect(css).toContain('url("/fonts/cinzel-latin.woff2")');
    expect(css).toContain('url("/fonts/alegreya-latin.woff2")');
    const caras = css.match(/@font-face/g) ?? [];
    expect(caras).toHaveLength(3);
    expect(css.match(/font-display: swap/g) ?? []).toHaveLength(3);
    expect(css).toContain('url("/fonts/inconsolata-var.woff2")');
  });

  it("no carga recursos externos", () => {
    expect(css).not.toMatch(/url\(["']?https?:/);
    expect(css).not.toContain("@import");
  });
});
