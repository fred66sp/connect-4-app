// @vitest-environment jsdom
/** Pruebas de los componentes visuales de interfaz y su accesibilidad básica. */
import { readFileSync } from "node:fs";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Icono, { type NombreIcono } from "./Icono.vue";
import MedallaLogro, { type FormaMedalla, IMAGEN_MEDALLA, IMAGEN_MEDALLA_LISTA } from "./MedallaLogro.vue";
import ProgresoActividad from "./ProgresoActividad.vue";
import ProgresoBarras from "./ProgresoBarras.vue";
import ProgresoDonut from "./ProgresoDonut.vue";
import ProgresoLinea from "./ProgresoLinea.vue";

describe("Icono", () => {
  const nombres: NombreIcono[] = [
    "inicio",
    "jugar",
    "configuracion",
    "progreso",
    "claro",
    "oscuro",
    "sonido",
    "silencio",
    "deshacer",
    "pista",
    "cerrar",
    "reiniciar",
    "flecha",
    "clasica",
    "rapida",
    "mejor_de_tres",
    "entrenamiento",
  ];

  it("dibuja cada nombre como SVG decorativo de 24 con trazo uniforme", () => {
    for (const nombre of nombres) {
      const wrapper = mount(Icono, { props: { nombre } });
      const svg = wrapper.get("svg");
      expect(svg.attributes("width")).toBe("24");
      expect(svg.attributes("height")).toBe("24");
      expect(svg.attributes("viewBox")).toBe("0 0 24 24");
      expect(svg.attributes("stroke")).toBe("currentColor");
      expect(svg.attributes("stroke-width")).toBe("1.75");
      expect(svg.attributes("aria-hidden")).toBe("true");
      expect(svg.attributes("focusable")).toBe("false");
      expect(svg.findAll("path, circle").length).toBeGreaterThan(0);
    }
  });
});

describe("ProgresoDonut", () => {
  it("pinta arcos proporcionales, total, porcentaje y cifras en el aria-label", () => {
    const wrapper = mount(ProgresoDonut, {
      props: { victorias: 5, derrotas: 3, empates: 2, etiqueta: "Resultados" },
    });
    const svg = wrapper.get("svg");
    expect(svg.attributes("role")).toBe("img");
    expect(wrapper.findAll(".donut-arco")).toHaveLength(3);
    expect(wrapper.get(".donut-total").text()).toBe("10");
    expect(wrapper.get(".donut-porcentaje").text()).toBe("50%");
    const etiqueta = svg.attributes("aria-label") ?? "";
    expect(etiqueta).toContain("Resultados");
    expect(etiqueta).toContain("5");
    expect(etiqueta).toContain("3");
    expect(etiqueta).toContain("2");
    expect(etiqueta).toContain("50");
  });

  it("sin partidas muestra 0 y 0 % sin arcos", () => {
    const wrapper = mount(ProgresoDonut, {
      props: { victorias: 0, derrotas: 0, empates: 0, etiqueta: "Resultados" },
    });
    expect(wrapper.findAll(".donut-arco")).toHaveLength(0);
    expect(wrapper.get(".donut-total").text()).toBe("0");
    expect(wrapper.get(".donut-porcentaje").text()).toBe("0%");
    expect(wrapper.get("svg").attributes("aria-label")).toContain("0%");
  });
});

describe("ProgresoBarras", () => {
  it("no renderiza nada con la lista vacía", () => {
    const wrapper = mount(ProgresoBarras, { props: { items: [] } });
    expect(wrapper.find(".barras").exists()).toBe(false);
  });

  it("normaliza al máximo y respeta la meta cuando existe", () => {
    const wrapper = mount(ProgresoBarras, {
      props: {
        items: [
          { etiqueta: "Fácil", valor: 5 },
          { etiqueta: "Difícil", valor: 10 },
          { etiqueta: "Experto", valor: 2, meta: 10, detalle: "2 de 10" },
        ],
      },
    });
    const rellenos = wrapper.findAll(".barra-relleno");
    expect(rellenos).toHaveLength(3);
    expect(rellenos[0]?.attributes("style")).toContain("width: 50%");
    expect(rellenos[1]?.attributes("style")).toContain("width: 100%");
    expect(rellenos[2]?.attributes("style")).toContain("width: 20%");
    expect(wrapper.text()).toContain("Fácil");
    expect(wrapper.text()).toContain("2 / 10");
    expect(wrapper.text()).toContain("2 de 10");
  });
});

describe("ProgresoLinea", () => {
  it("no renderiza nada sin puntos", () => {
    const wrapper = mount(ProgresoLinea, { props: { puntos: [], etiqueta: "Evolución" } });
    expect(wrapper.find("svg").exists()).toBe(false);
  });

  it("dibuja polilínea y área con etiqueta y número de puntos", () => {
    const wrapper = mount(ProgresoLinea, { props: { puntos: [0, 0.5, 1], etiqueta: "Evolución" } });
    const svg = wrapper.get("svg");
    expect(svg.attributes("role")).toBe("img");
    expect(svg.attributes("aria-label")).toContain("Evolución");
    expect(svg.attributes("aria-label")).toContain("3");
    expect(wrapper.find("polyline.trazo").exists()).toBe(true);
    expect(wrapper.find("path.area").exists()).toBe(true);
    expect(wrapper.find("line.eje").exists()).toBe(true);
  });

  it("soporta un único punto", () => {
    const wrapper = mount(ProgresoLinea, { props: { puntos: [0.75], etiqueta: "Evolución" } });
    expect(wrapper.findAll("circle.punto")).toHaveLength(1);
    expect(wrapper.find("polyline").exists()).toBe(false);
    expect(wrapper.get("svg").attributes("aria-label")).toContain("1 puntos");
  });
});

describe("ProgresoActividad", () => {
  it("pinta 14 barras con título accesible, altura mínima y opacidad creciente", () => {
    const dias = Array.from({ length: 14 }, (_, indice) => ({
      dia: `2026-12-${String(indice + 1).padStart(2, "0")}`,
      partidas: indice === 13 ? 4 : indice === 0 ? 0 : indice % 3,
    }));
    const wrapper = mount(ProgresoActividad, { props: { dias, etiqueta: "Actividad" } });
    const svg = wrapper.get("svg");
    expect(svg.attributes("role")).toBe("img");
    expect(svg.attributes("aria-label")).toBe("Actividad");
    const barras = wrapper.findAll("rect.barra-actividad");
    expect(barras).toHaveLength(14);
    const primera = barras[0] as (typeof barras)[number];
    const ultima = barras[13] as (typeof barras)[number];
    expect(Number(primera.attributes("height"))).toBeGreaterThan(0);
    expect(primera.get("title").text()).toContain("2026-12-01");
    expect(primera.get("title").text()).toContain("0");
    expect(ultima.get("title").text()).toContain("2026-12-14");
    expect(ultima.get("title").text()).toContain("4");
    expect(primera.attributes("aria-label")).toContain("2026-12-01");
    expect(Number(ultima.attributes("height"))).toBeGreaterThan(Number(primera.attributes("height")));
    expect(Number(ultima.attributes("opacity"))).toBeGreaterThan(Number(primera.attributes("opacity")));
  });
});

describe("MedallaLogro", () => {
  const estilos = readFileSync("src/interfaz/MedallaLogro.vue", "utf8");

  it("muestra la ilustración a color y el estado desbloqueado en texto, sin candado ni filtro", () => {
    const wrapper = mount(MedallaLogro, {
      props: {
        nombre: "Primera victoria",
        descripcion: "Gana tu primera partida.",
        desbloqueado: true,
        forma: "estrella",
        progresoTexto: "1 de 1",
      },
    });
    expect(wrapper.classes()).toContain("desbloqueada");
    expect(wrapper.text()).toContain("Desbloqueado");
    expect(wrapper.text()).toContain("Primera victoria");
    expect(wrapper.text()).toContain("Gana tu primera partida.");
    expect(wrapper.text()).toContain("1 de 1");
    expect(wrapper.find(".candado").exists()).toBe(false);
    expect(wrapper.find("svg").exists()).toBe(false);
    const img = wrapper.get("img.medalla-imagen");
    expect(img.attributes("src")).toBe("/art/medalla-primera-victoria-lista.webp");
    expect(img.attributes("alt")).toBe("");
    expect(img.attributes("aria-hidden")).toBe("true");
    expect(img.attributes("width")).toBe("192");
    expect(img.attributes("height")).toBe("230");
    expect(img.attributes("style")).toBeUndefined();
    expect(estilos).toMatch(/\.bloqueada \.medalla-imagen\s*\{[^}]*filter:/);
    expect(estilos).not.toMatch(/\.desbloqueada \.medalla-imagen\s*\{[^}]*filter:/);
  });

  it("bloqueada muestra candado pequeño, imagen apagada y estado en texto", () => {
    const wrapper = mount(MedallaLogro, {
      props: {
        nombre: "En racha",
        descripcion: "Gana tres partidas seguidas.",
        desbloqueado: false,
        forma: "rayo",
        progresoTexto: "1 de 3",
      },
    });
    expect(wrapper.classes()).toContain("bloqueada");
    expect(wrapper.text()).toContain("Bloqueado");
    expect(wrapper.get("img.medalla-imagen").attributes("src")).toBe("/art/medalla-a-pulso-lista.webp");
    const candado = wrapper.get(".candado");
    expect(candado.attributes("aria-hidden")).toBe("true");
    expect(candado.attributes("viewBox")).toBe("0 0 24 24");
  });

  it("asigna una ilustración distinta y coherente a cada forma", () => {
    const formas: readonly FormaMedalla[] = [
      "estrella",
      "engranajes",
      "torre",
      "cristal",
      "copa",
      "rayo",
      "corona",
      "tres_estrellas",
    ];
    const srcs = formas.map((forma) => {
      const wrapper = mount(MedallaLogro, {
        props: {
          nombre: "Logro",
          descripcion: "Descripción",
          desbloqueado: true,
          forma,
          progresoTexto: "1 de 1",
        },
      });
      expect(wrapper.classes()).toContain(`forma-${forma}`);
      const img = wrapper.get(".medalla-imagen");
      expect(img.attributes("width")).toBe("192");
      expect(img.attributes("height")).toBe("230");
      const src = img.attributes("src");
      expect(src).toBe(IMAGEN_MEDALLA_LISTA[forma]);
      expect(IMAGEN_MEDALLA[forma]).toBe(src?.replace("-lista.webp", ".webp"));
      expect(src).toMatch(/^\/art\/medalla-[a-z-]+-lista\.webp$/);
      expect(IMAGEN_MEDALLA[forma]).toMatch(/^\/art\/medalla-[a-z-]+\.webp$/);
      return src;
    });
    expect(new Set(srcs).size).toBe(formas.length);
    const grandes = formas.map((forma) => IMAGEN_MEDALLA[forma]);
    expect(new Set(grandes).size).toBe(formas.length);
  });
});
