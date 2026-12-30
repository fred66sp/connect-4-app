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
    expect(oscuro).toContain("--c4-fondo: #1f1710");
    expect(oscuro).toContain("--c4-texto: #f0e2c6");
    expect(oscuro).toContain("--c4-acento: #7fc8bb");
    expect(oscuro).toContain("--c4-acento-3: #e3bf76");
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

  it("desactiva la selección de texto para dar comportamiento de aplicación", () => {
    const cuerpo = bloque("body {");
    expect(cuerpo).toContain("-webkit-user-select: none;");
    expect(cuerpo).toContain("user-select: none;");
    expect(cuerpo).toContain("-webkit-touch-callout: none;");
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

  it("los dos bloques claros conservan pergamino, latón y esmalte", () => {
    const esperados: Record<string, string> = {
      "--c4-pergamino-claro": "#fbf2dc",
      "--c4-pergamino-medio": "#ecdcb8",
      "--c4-pergamino-oscuro": "#d7bf92",
      "--c4-laton-claro": "#f6d995",
      "--c4-laton-medio": "#c9a45f",
      "--c4-laton-oscuro": "#7a5426",
      "--c4-esmalte-claro": "#3d857a",
      "--c4-esmalte-medio": "#235f59",
      "--c4-esmalte-oscuro": "#0d2b2a",
    };
    for (const selector of [':root:not([data-theme="dark"])', '[data-theme="light"]']) {
      const claro = declaraciones(bloque(selector));
      for (const [clave, valor] of Object.entries(esperados)) {
        expect(claro.get(clave), `${selector} ${clave}`).toBe(valor);
      }
    }
  });

  it("la transición de tema colapsa con movimiento reducido", () => {
    expect(declaraciones(bloque(":root {")).get("--c4-dur-tema")).toBe("250ms");
    const reducido = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reducido).toContain("--c4-dur-tema: 0.01ms");
    expect(css).toContain("::view-transition-old(root)");
    expect(css).toContain("::view-transition-new(root)");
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

  it("el duelo usa study-original en oscuro y el estudio iluminado en claro", () => {
    const oscuro = declaraciones(bloque(":root {"));
    const claro = declaraciones(bloque('[data-theme="light"]'));
    expect(oscuro.get("--c4-escena-juego")).toBe('url("/art/study-original.webp")');
    expect(claro.get("--c4-escena-juego")).toBe('url("/art/study-light-original.webp")');
  });

  it("las variantes AVIF y WebP de la escena del Duelo siguen al tema", () => {
    const soportes = css.slice(css.indexOf("@supports"));
    expect(soportes.match(/--c4-escena-juego/g) ?? []).toHaveLength(6);
    expect(soportes).toContain('url("/art/study-original.avif")');
    expect(soportes).toContain('url("/art/study-light-original.avif")');
    expect(soportes).toContain('url("/art/study-light-original.webp")');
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

  it("define la identidad cromática de los tratados con contraste AA", () => {
    const oscuro = declaraciones(bloque(":root {"));
    const claro = declaraciones(bloque('[data-theme="light"]'));
    const media = declaraciones(bloque(':root:not([data-theme="dark"])'));
    const esperadosOscuro: Record<string, string> = {
      "--c4-academia-centro": "#7fc8bb",
      "--c4-academia-doble-amenaza": "#d98b78",
      "--c4-academia-superpuestas": "#8bc5d6",
      "--c4-academia-paridad": "#d9ad78",
      "--c4-academia-defensa": "#a8cf7f",
      "--c4-academia-iniciativa": "#c5a8ea",
      "--c4-academia-finales": "#e3a47a",
      "--c4-academia-analisis": "#8fb8d8",
    };
    const esperadosClaro: Record<string, string> = {
      "--c4-academia-centro": "#134e45",
      "--c4-academia-doble-amenaza": "#7d2a25",
      "--c4-academia-superpuestas": "#164a5c",
      "--c4-academia-paridad": "#6b4226",
      "--c4-academia-defensa": "#3f6b1f",
      "--c4-academia-iniciativa": "#4f3a80",
      "--c4-academia-finales": "#8a4a26",
      "--c4-academia-analisis": "#1f4c6b",
    };
    const esperadosPapel: Record<string, string> = {
      "--c4-academia-centro-papel": "#0d3b34",
      "--c4-academia-doble-amenaza-papel": "#641d19",
      "--c4-academia-superpuestas-papel": "#0f3445",
      "--c4-academia-paridad-papel": "#4a2c15",
      "--c4-academia-defensa-papel": "#2f4f16",
      "--c4-academia-iniciativa-papel": "#3a2a61",
      "--c4-academia-finales-papel": "#6b371a",
      "--c4-academia-analisis-papel": "#163a53",
    };
    const luminancia = (hex: string): number => {
      const [r, g, b] = [1, 3, 5].map((inicio) => {
        const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
        return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
    };
    const contraste = (a: string, b: string): number => {
      const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
      return ((mayor ?? 0) + 0.05) / ((menor ?? 0) + 0.05);
    };
    for (const [clave, valor] of Object.entries(esperadosOscuro)) {
      expect(oscuro.get(clave), clave).toBe(valor);
      expect(contraste(valor, "#1f1710"), `${clave} oscuro`).toBeGreaterThanOrEqual(4.5);
    }
    for (const [clave, valor] of Object.entries(esperadosClaro)) {
      expect(claro.get(clave), clave).toBe(valor);
      expect(media.get(clave), clave).toBe(valor);
      expect(contraste(valor, "#f5ead1"), `${clave} claro`).toBeGreaterThanOrEqual(4.5);
    }
    for (const [clave, valor] of Object.entries(esperadosPapel)) {
      for (const mapa of [oscuro, claro, media]) expect(mapa.get(clave), clave).toBe(valor);
      expect(contraste(valor, "#cdb78f"), `${clave} pergamino oscuro`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(valor, "#fbf2dc"), `${clave} pergamino claro`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("centraliza el cuero teñido con degradado bajo la textura y contraste AA", () => {
    const oscuro = declaraciones(bloque(":root {"));
    const esperados: Record<string, string> = {
      "--c4-cuero-imagen": 'url("/art/leather.webp")',
      "--c4-cuero-tamano": "300px",
      "--c4-cuero-mezcla": "multiply",
      "--c4-cuero-personaje-claro": "#26635c",
      "--c4-cuero-personaje-fondo": "#1f5d56",
      "--c4-cuero-personaje-oscuro": "#15443f",
      "--c4-cuero-adversario-claro": "#7a2320",
      "--c4-cuero-adversario-fondo": "#6b1c1a",
      "--c4-cuero-adversario-oscuro": "#4a1210",
      "--c4-cuero-texto": "#f9edce",
      "--c4-cuero-texto-suave": "#f2ddb0",
    };
    for (const [clave, valor] of Object.entries(esperados)) {
      expect(oscuro.get(clave), clave).toBe(valor);
    }
    for (const clave of [
      "--c4-cuero-luz",
      "--c4-cuero-personaje-degradado",
      "--c4-cuero-adversario-degradado",
    ]) {
      expect(oscuro.get(clave), clave).toBeTruthy();
      expect(oscuro.get(clave), clave).not.toContain("transparent)");
    }
    for (const selector of [':root:not([data-theme="dark"])', '[data-theme="light"]']) {
      const claro = declaraciones(bloque(selector));
      for (const clave of [...Object.keys(esperados), "--c4-cuero-luz", "--c4-cuero-personaje-degradado"]) {
        expect(claro.has(clave), `${selector} ${clave}`).toBe(false);
      }
    }
    const luminancia = (hex: string): number => {
      const [r, g, b] = [1, 3, 5].map((inicio) => {
        const canal = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
        return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
    };
    const contraste = (a: string, b: string): number => {
      const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
      return ((mayor ?? 0) + 0.05) / ((menor ?? 0) + 0.05);
    };
    // Cota superior del píxel más claro simulando degradado + luz radial + textura multiply:
    // petróleo #2d665e y burdeos #7a2a26 para cualquier alineación del mosaico.
    for (const texto of ["#f9edce", "#f2ddb0"]) {
      for (const fondo of ["#2d665e", "#7a2a26"]) {
        expect(contraste(texto, fondo), `${texto} sobre ${fondo}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("usa el grano SVG del tema en el fondo ambiental", () => {
    const appVue = readFileSync("src/interfaz/App.vue", "utf8");
    const ambiente = appVue.match(/\.ambiente::after\s*\{([^}]+)\}/)?.[1] ?? "";
    expect(ambiente).toContain("background-image: var(--c4-grano)");
    expect(ambiente).toContain("opacity: 0.38");
    expect(ambiente).toContain("mix-blend-mode: overlay");
  });
});
