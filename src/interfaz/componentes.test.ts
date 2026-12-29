// @vitest-environment jsdom
/** Pruebas de los componentes visuales de interfaz y su accesibilidad básica. */
import { readFileSync } from "node:fs";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Icono, { ICONOS_ILUSTRADOS, type NombreIcono } from "./Icono.vue";
import MedallaLogro, {
  type FormaMedalla,
  IMAGEN_MEDALLA,
  IMAGEN_MEDALLA_BLOQUEADA,
  IMAGEN_MEDALLA_BLOQUEADA_LISTA,
  IMAGEN_MEDALLA_LISTA,
} from "./MedallaLogro.vue";
import ProgresoActividad from "./ProgresoActividad.vue";
import ProgresoBarras from "./ProgresoBarras.vue";
import ProgresoDonut from "./ProgresoDonut.vue";
import ProgresoLinea from "./ProgresoLinea.vue";
import VitrinaLogros, { type LogroVitrina } from "./VitrinaLogros.vue";

describe("Icono", () => {
  it("sirve los 21 iconos ilustrados como imagen WebP decorativa de 24 sin duplicar por tema", () => {
    const entradas = Object.entries(ICONOS_ILUSTRADOS);
    expect(entradas).toHaveLength(21);
    for (const [nombre, ruta] of entradas) {
      const wrapper = mount(Icono, { props: { nombre: nombre as NombreIcono } });
      expect(wrapper.find("svg").exists()).toBe(false);
      const imagen = wrapper.get("img");
      expect(imagen.classes()).toContain("icono");
      expect(imagen.attributes("src")).toBe(ruta);
      expect(ruta).toMatch(/^\/art\/icono-[a-z-]+\.webp$/);
      expect(imagen.attributes("width")).toBe("24");
      expect(imagen.attributes("height")).toBe("24");
      expect(imagen.attributes("alt")).toBe("");
      expect(imagen.attributes("aria-hidden")).toBe("true");
    }
  });

  it("conserva en SVG los cuatro iconos de gestión sin recurso ilustrado", () => {
    const residuales: NombreIcono[] = ["deshacer", "pista", "reiniciar", "flecha"];
    for (const nombre of residuales) {
      const wrapper = mount(Icono, { props: { nombre } });
      expect(wrapper.find("img").exists()).toBe(false);
      const svg = wrapper.get("svg");
      expect(svg.attributes("width")).toBe("24");
      expect(svg.attributes("height")).toBe("24");
      expect(svg.attributes("viewBox")).toBe("0 0 24 24");
      expect(svg.attributes("aria-hidden")).toBe("true");
      expect(svg.attributes("focusable")).toBe("false");
      expect(svg.findAll("path").length).toBeGreaterThan(0);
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
    expect(estilos).not.toMatch(/\.bloqueada \.medalla-imagen\s*\{[^}]*filter:/);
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
    expect(wrapper.get("img.medalla-imagen").attributes("src")).toBe(
      "/art/medalla-a-pulso-bloqueada-lista.webp",
    );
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
    const bloqueadasLista = formas.map((forma) => IMAGEN_MEDALLA_BLOQUEADA_LISTA[forma]);
    const bloqueadasGrandes = formas.map((forma) => IMAGEN_MEDALLA_BLOQUEADA[forma]);
    expect(new Set(bloqueadasLista).size).toBe(formas.length);
    expect(new Set(bloqueadasGrandes).size).toBe(formas.length);
    for (const forma of formas) {
      expect(IMAGEN_MEDALLA_BLOQUEADA_LISTA[forma]).toMatch(/^\/art\/medalla-[a-z-]+-bloqueada-lista\.webp$/);
      expect(IMAGEN_MEDALLA_BLOQUEADA[forma]).toMatch(/^\/art\/medalla-[a-z-]+-bloqueada\.webp$/);
    }
  });
});

describe("VitrinaLogros", () => {
  const definiciones: readonly { id: LogroVitrina["id"]; nombre: string; forma: FormaMedalla }[] = [
    { id: "primera_victoria", nombre: "Primera victoria", forma: "estrella" },
    { id: "racha_tres", nombre: "En racha", forma: "engranajes" },
    { id: "victoria_facil", nombre: "Rival domado", forma: "torre" },
    { id: "victoria_dificil", nombre: "Cabeza fría", forma: "cristal" },
    { id: "victoria_experto", nombre: "Maestro de la máquina", forma: "copa" },
    { id: "victoria_sin_ayudas", nombre: "A pulso", forma: "rayo" },
    { id: "diez_partidas", nombre: "Veterano", forma: "corona" },
    { id: "serie_ganada", nombre: "Serie ganada", forma: "tres_estrellas" },
  ];

  function logros(desbloqueados: readonly LogroVitrina["id"][]): LogroVitrina[] {
    return definiciones.map((definicion) => ({
      id: definicion.id,
      nombre: definicion.nombre,
      descripcion: `Descripción de ${definicion.nombre}.`,
      desbloqueado: desbloqueados.includes(definicion.id),
      forma: definicion.forma,
      progresoTexto: desbloqueados.includes(definicion.id) ? "1 de 1" : "0 de 1",
    }));
  }

  it("muestra las ocho condecoraciones en orden, con estado, candado y contador real", () => {
    const wrapper = mount(VitrinaLogros, {
      props: { logros: logros(["primera_victoria", "racha_tres"]), desbloqueados: 2 },
    });
    expect(wrapper.get(".vitrina-titulo").text().toLowerCase()).toBe("condecoraciones");
    expect(wrapper.find(".vitrina-subtitulo").exists()).toBe(false);
    expect(wrapper.attributes("aria-label")).toBe("Condecoraciones");
    expect(wrapper.get(".vitrina-contador").text()).toContain("2 / 8");
    const items = wrapper.findAll(".vitrina-logro");
    expect(items).toHaveLength(8);
    expect(items.map((item) => item.get(".vitrina-tooltip-nombre").text())).toEqual(
      definiciones.map((definicion) => definicion.nombre),
    );
    expect(items.map((item) => item.get("img.vitrina-imagen").attributes("src"))).toEqual(
      definiciones.map((definicion) =>
        ["primera_victoria", "racha_tres"].includes(definicion.id)
          ? IMAGEN_MEDALLA_LISTA[definicion.forma]
          : IMAGEN_MEDALLA_BLOQUEADA_LISTA[definicion.forma],
      ),
    );
    expect(wrapper.findAll(".vitrina-logro.desbloqueada")).toHaveLength(2);
    expect(wrapper.findAll(".vitrina-logro.bloqueada")).toHaveLength(6);
    expect(wrapper.findAll(".candado")).toHaveLength(6);
    for (const item of items) {
      const img = item.get("img.vitrina-imagen");
      expect(img.attributes("alt")).toBe("");
      expect(img.attributes("aria-hidden")).toBe("true");
      expect(img.attributes("width")).toBe("192");
      expect(img.attributes("height")).toBe("230");
      const ficha = item.get("button.vitrina-ficha");
      expect(ficha.attributes("type")).toBe("button");
      const tooltip = item.get(".vitrina-tooltip");
      expect(tooltip.attributes("role")).toBe("tooltip");
      expect(ficha.attributes("aria-describedby")).toBe(tooltip.attributes("id"));
      expect(tooltip.text()).toContain(item.get(".vitrina-tooltip-nombre").text());
      expect(tooltip.text()).toContain("Descripción de");
      expect(tooltip.text()).toMatch(/Desbloqueado|Bloqueado/);
      expect(tooltip.text()).toMatch(/[01] de 1/);
    }
    expect(items[0]?.get(".vitrina-tooltip-estado").text()).toBe("Desbloqueado");
    expect(items[2]?.get(".vitrina-tooltip-estado").text()).toBe("Bloqueado");
    expect(items[0]?.find(".candado").exists()).toBe(false);
    expect(items[2]?.find(".candado").exists()).toBe(true);
  });

  it("no crea el pie sin slot y lo renderiza dentro de la vitrina cuando se le pasa", () => {
    const sinPie = mount(VitrinaLogros, {
      props: { logros: logros([]), desbloqueados: 0 },
    });
    expect(sinPie.find(".vitrina-pie").exists()).toBe(false);
    expect(sinPie.find(".vitrina-cuerpo").exists()).toBe(true);

    const conPie = mount(VitrinaLogros, {
      props: { logros: logros([]), desbloqueados: 0 },
      slots: { pie: '<p class="prueba-pie">Pie de prueba</p>' },
    });
    const cuerpo = conPie.get(".vitrina .vitrina-cuerpo");
    const pie = cuerpo.get(".vitrina-pie");
    expect(pie.get(".prueba-pie").text()).toBe("Pie de prueba");
    expect(conPie.get(".vitrina").element.contains(pie.element)).toBe(true);
    expect(cuerpo.element.lastElementChild).toBe(pie.element);
  });

  it("acepta título y subtítulo opcionales sin alterar el estado por defecto", () => {
    const wrapper = mount(VitrinaLogros, {
      props: {
        logros: logros(["primera_victoria"]),
        desbloqueados: 1,
        titulo: "La vitrina de honores.",
        subtitulo: "Cada victoria escribe una página de tu historia.",
      },
    });
    expect(wrapper.get(".vitrina-titulo").text()).toBe("La vitrina de honores.");
    expect(wrapper.get(".vitrina-subtitulo").text()).toBe("Cada victoria escribe una página de tu historia.");
    expect(wrapper.attributes("aria-label")).toBe("La vitrina de honores.");
    expect(wrapper.findAll(".vitrina-logro")).toHaveLength(8);
    expect(wrapper.get(".vitrina-contador").text()).toContain("1 / 8");
  });

  it("marca solo las medallas resaltadas y mantiene el marco sin tarjetas", () => {
    const wrapper = mount(VitrinaLogros, {
      props: {
        logros: logros(["primera_victoria", "victoria_sin_ayudas"]),
        desbloqueados: 2,
        resaltados: ["victoria_sin_ayudas"],
      },
    });
    const resaltados = wrapper.findAll(".vitrina-logro.resplandor");
    expect(resaltados).toHaveLength(1);
    expect(resaltados[0]?.get(".vitrina-tooltip-nombre").text()).toBe("A pulso");
    expect(wrapper.find("article").exists()).toBe(false);
    expect(wrapper.findAll(".vitrina-medallas > li")).toHaveLength(8);
  });

  it("declara las tres rejillas por container query, clamp fluido y movimiento reducido", () => {
    const componente = readFileSync("src/interfaz/VitrinaLogros.vue", "utf8");
    const app = readFileSync("src/interfaz/App.vue", "utf8");
    expect(componente).toContain("container-type: inline-size");
    expect(componente).toContain("@container vitrina (width < 350px)");
    expect(componente).toContain("@container vitrina (width >= 500px)");
    const angosta = componente.slice(
      componente.indexOf("@container vitrina (width < 350px)"),
      componente.indexOf("@container vitrina (width >= 500px)"),
    );
    const ancha = componente.slice(componente.indexOf("@container vitrina (width >= 500px)"));
    expect(componente).toMatch(
      /\.vitrina-medallas \{[\s\S]*?grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/,
    );
    expect(angosta).toContain("grid-template-columns: repeat(2, minmax(0, 1fr))");
    expect(ancha).toContain("grid-template-columns: repeat(8, minmax(0, 1fr))");
    expect(componente).toMatch(/--vitrina-medalla: clamp\(\d+px, [\d.]+cqi, \d+px\)/);
    expect(componente).toMatch(/--vitrina-sep-x: clamp\(\d+px, [\d.]+cqi, \d+px\)/);
    expect(componente).toMatch(/--vitrina-sep-y: clamp\(\d+px, [\d.]+cqi, \d+px\)/);
    const reducido = app.slice(app.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reducido).toContain(".vitrina :deep(.vitrina-halo)");
    expect(reducido).toContain(".vitrina :deep(.vitrina-tooltip)");
    expect(componente).toContain("@media (prefers-reduced-motion: reduce)");
    expect(componente).toContain(".vitrina-halo");
    expect(app).toContain(".inicio-honores :deep(.vitrina)");
    expect(app).toContain("width: 100%");
    expect(app).toContain(".inicio-honores :deep(.vitrina-contador)");
  });
});
