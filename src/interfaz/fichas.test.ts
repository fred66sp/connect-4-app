import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NIVELES_IA } from "../ia/index.ts";
import { PERSONAJES_HUMANOS } from "../persistencia/index.ts";
import { contenidoFicha, fichasVecinas } from "./fichas.ts";

describe("fichas narrativas", () => {
  it("las cinco personalidades tienen contenido propio y sin dificultad", () => {
    const nombres = PERSONAJES_HUMANOS.map((id) => {
      const ficha = contenidoFicha({ tipo: "personaje", id });
      expect(ficha.tipo).toBe("personaje");
      expect(ficha.dificultad).toBeNull();
      expect(ficha.subtitulo.length).toBeGreaterThan(0);
      expect(ficha.historia.length).toBeGreaterThan(40);
      expect(ficha.cita.length).toBeGreaterThan(10);
      expect(ficha.imagen).toBe(`/art/ficha-personaje-${id}-original.webp`);
      expect(ficha.cuerpoEntero).toBe(true);
      return ficha.nombre;
    });
    expect(new Set(nombres).size).toBe(5);
  });

  it("los cinco rivales muestran su nombre, nivel e ilustración", () => {
    const fichas = NIVELES_IA.map((id) => contenidoFicha({ tipo: "rival", id }));
    expect(fichas.map((ficha) => ficha.nombre)).toEqual([
      "El Aprendiz",
      "El Relojero",
      "La Mecánica",
      "El Inventor",
      "El Autómata",
    ]);
    expect(fichas.map((ficha) => ficha.dificultad)).toEqual([
      "Principiante",
      "Fácil",
      "Normal",
      "Difícil",
      "Experto",
    ]);
    fichas.forEach((ficha, indice) => {
      expect(ficha.tipo).toBe("rival");
      expect(ficha.imagen).toBe(`/art/ficha-rival-${NIVELES_IA[indice]!}-original.webp`);
      expect(ficha.cuerpoEntero).toBe(true);
      expect(ficha.historia.length).toBeGreaterThan(40);
    });
  });

  it("las fichas vecinas recorren su grupo en circular sin mezclarlo", () => {
    expect(fichasVecinas({ tipo: "personaje", id: "estratega" })).toEqual({
      anterior: { tipo: "personaje", id: "capitan" },
      siguiente: { tipo: "personaje", id: "ingeniera" },
    });
    expect(fichasVecinas({ tipo: "rival", id: "principiante" })).toEqual({
      anterior: { tipo: "rival", id: "experto" },
      siguiente: { tipo: "rival", id: "facil" },
    });
    expect(fichasVecinas({ tipo: "rival", id: "experto" }).siguiente).toEqual({
      tipo: "rival",
      id: "principiante",
    });
  });
});

describe("botón de elegir en la ficha", () => {
  it("usa el acabado primario de esmalte y latón del juego", () => {
    const estilos = readFileSync("src/interfaz/FichaPersonaje.vue", "utf8");
    expect(estilos).toMatch(/\.ficha-elegir\s*\{[^}]*background:/);
    expect(estilos).toMatch(/\.ficha-elegir\s*\{[^}]*border:/);
    expect(estilos).toMatch(/\.ficha-elegir:hover\s*\{/);
    expect(estilos).toMatch(/\.ficha-elegir:focus-visible\s*\{/);
  });
});

describe("textura de cuero en la ficha modal", () => {
  it("se aplica solo al panel de ilustración con los tokens centralizados y sin tocar el texto", () => {
    const fuente = readFileSync("src/interfaz/FichaPersonaje.vue", "utf8");
    const ilustracion = /\.ficha-ilustracion\s*\{([^}]*)\}/.exec(fuente)?.[1] ?? "";
    const rival = /\.ficha-dialogo-rival\s+\.ficha-ilustracion\s*\{([^}]*)\}/.exec(fuente)?.[1] ?? "";
    const contenido = /\.ficha-contenido\s*\{([^}]*)\}/.exec(fuente)?.[1] ?? "";
    for (const token of [
      "var(--c4-cuero-imagen)",
      "var(--c4-cuero-luz)",
      "var(--c4-cuero-degradado)",
      "var(--c4-cuero-personaje-fondo)",
      "var(--c4-cuero-tamano)",
      "var(--c4-cuero-mezcla), normal, normal",
      "background-repeat: repeat, no-repeat, no-repeat",
    ]) {
      expect(ilustracion, token).toContain(token);
    }
    expect(ilustracion).not.toContain("linear-gradient(");
    expect(rival).toContain("var(--c4-cuero-adversario-degradado)");
    expect(rival).toContain("var(--c4-cuero-adversario-fondo)");
    expect(rival).not.toContain("linear-gradient(");
    expect(contenido).not.toContain("--c4-cuero");
    expect(fuente).toContain('class="ficha-contenido"');
  });
});
