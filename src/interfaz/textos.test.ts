/**
 * Textos de la interfaz: un único diccionario castellano, ninguna entrada
 * vacía y la interpolación solo sustituye los campos conocidos.
 */
import { describe, expect, it } from "vitest";
import { LOGROS } from "../progresion/logros.ts";
import { interpolar, TEXTOS, t } from "./textos.ts";

const claves = Object.keys(TEXTOS).sort();

describe("diccionario", () => {
  it("declara las claves del castellano sin duplicados", () => {
    expect(claves.length).toBeGreaterThan(100);
    expect(new Set(claves).size).toBe(claves.length);
  });

  it("ningún texto está vacío", () => {
    for (const [clave, valor] of Object.entries(TEXTOS)) {
      expect(valor.length, clave).toBeGreaterThan(0);
    }
  });

  it("cada logro tiene nombre y descripción", () => {
    const diccionario = TEXTOS as Record<string, string>;
    for (const { id } of LOGROS) {
      expect(diccionario[`logro.${id}`]).toBeTruthy();
      expect(diccionario[`logro.${id}.desc`]).toBeTruthy();
    }
  });

  it("conserva el castellano y la identidad CONNECT IV", () => {
    expect(TEXTOS["marca.nombre"]).toBe("CONNECT IV");
    expect(TEXTOS["marca.lema"]).toBe("El arte de la estrategia");
    expect(TEXTOS["inicio.capitulo"]).toBe("Capítulo I · El gabinete de estrategia");
    expect(TEXTOS["inicio.titulo"]).toBe("El arte de anticiparse al adversario.");
    expect(TEXTOS["inicio.descripcion"]).toBe(
      "Elige tu personalidad, desafía a cinco adversarios, perfecciona tu estrategia en la Academia y conquista tus propias condecoraciones.",
    );
    expect(TEXTOS["inicio.indicadores"]).toBe("El gabinete en cifras");
    expect(TEXTOS["inicio.indicador.personalidades"]).toBe("Personalidades");
    expect(TEXTOS["inicio.indicador.adversarios"]).toBe("Adversarios");
    expect(TEXTOS["inicio.indicador.modos"]).toBe("Modos");
    expect(TEXTOS["inicio.indicador.tratados"]).toBe("Tratados");
    expect(TEXTOS["inicio.indicador.condecoraciones"]).toBe("Condecoraciones");
    expect(TEXTOS["inicio.protagonistasTitulo"]).toBe("Los protagonistas del duelo");
    expect(TEXTOS["inicio.personalidadAccion"]).toBe("Elegir personaje.");
    expect(TEXTOS["inicio.adversariosAccion"]).toBe("Elegir adversario.");
    expect(TEXTOS["inicio.academiaTitulo"]).toBe("El conocimiento es tu ventaja.");
    expect(TEXTOS["inicio.academiaAccion"]).toBe("Entrar en la Academia.");
    expect(TEXTOS["inicio.vitrinaTitulo"]).toBe("La vitrina de honores.");
    expect(TEXTOS["inicio.vitrinaSubtitulo"]).toBe("Cada victoria escribe una página de tu historia.");
    expect(t("inicio.vitrinaContador", { n: 0, total: 8 })).toBe("0 de 8 condecoraciones conseguidas.");
    expect(TEXTOS["inicio.vitrinaAccion"]).toBe("Consultar mi progreso.");
    expect(TEXTOS["nivel.experto"]).toBe("Experto");
    expect(TEXTOS["config.descripcion"]).toBe("Elige tu personaje, adversario, modalidad y ayudas de juego.");
    expect(TEXTOS["progreso.descripcion"]).toBe("Consulta tus estadísticas, victorias y condecoraciones.");
    expect(TEXTOS["academia.descripcion"]).toBe(
      "Ocho tratados con demostraciones y ejercicios interactivos.",
    );
    const clavesEscena = [
      "nav.principal",
      "inicio.capitulo",
      "inicio.protagonistasTitulo",
      "inicio.personalidadTitulo",
      "inicio.personalidadDesc",
      "inicio.adversariosTitulo",
      "inicio.adversariosDesc",
      "inicio.seleccionado",
      "inicio.academiaEtiqueta",
      "inicio.academiaTitulo",
      "inicio.academiaDesc",
      "inicio.academiaAccion",
      "inicio.vitrinaTitulo",
      "inicio.vitrinaSubtitulo",
      "inicio.vitrinaContador",
      "inicio.vitrinaAccion",
      "config.personaje",
      "config.personajeElegido",
      "config.rivalElegido",
      "retrato.personaje",
      "retrato.rival",
      "juego.duelo",
      "juego.desafiante",
      "juego.adversario",
      "juego.acciones",
      "juego.fichasHumano",
      "juego.fichasMaquina",
    ] as const;
    for (const clave of clavesEscena) {
      expect(TEXTOS[clave], clave).toBeTruthy();
    }
    expect(t("retrato.rival", { rival: "Experto" })).toBe("Retrato de Experto");
    expect(t("retrato.personaje", { personaje: "El Capitán" })).toBe("Retrato de El Capitán");
  });

  it("declara los cinco personajes humanos con nombre y descripción", () => {
    const diccionario = TEXTOS as Record<string, string>;
    const personajes = ["estratega", "ingeniera", "profesor", "aristocrata", "capitan"];
    for (const personaje of personajes) {
      expect(diccionario[`personaje.${personaje}`]).toBeTruthy();
      expect(diccionario[`personaje.${personaje}.desc`]).toBeTruthy();
    }
    expect(diccionario["config.personaje"]).toBe("Tu personaje");
  });
});

describe("interpolación", () => {
  it("sustituye los campos indicados", () => {
    expect(interpolar("Columna {n}: {fichas} fichas", { n: 3, fichas: 2 })).toBe("Columna 3: 2 fichas");
  });

  it("deja visible un campo desconocido en vez de romper", () => {
    expect(interpolar("Hola {nombre}", { otro: 1 })).toBe("Hola {nombre}");
  });

  it("sin valores devuelve el texto tal cual", () => {
    expect(interpolar("Texto plano")).toBe("Texto plano");
  });

  it("t devuelve el texto y permite interpolar", () => {
    expect(t("juego.tuTurno")).toBe("Tu turno");
    expect(t("juego.columna", { n: 2, fichas: 1 })).toBe("Columna 2: 1 fichas");
  });
});
