// @vitest-environment jsdom
/**
 * Pruebas del tablero SVG: geometría, marcas accesibles por jugador, estados
 * ganadores, animación de caída, botones de columna, teclado y fantasma.
 */
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { crearTablero, FILAS, soltar, type Tablero } from "../motor/index.ts";
import TableroConnect from "./TableroConnect.vue";

function tableroCon(jugadas: readonly (readonly [columna: number, jugador: 1 | 2])[]): Tablero {
  let tablero = crearTablero();
  for (const [columna, jugador] of jugadas) {
    const resultado = soltar(tablero, columna, jugador);
    if (resultado) tablero = resultado.tablero;
  }
  return tablero;
}

function montar(props: Record<string, unknown> = {}) {
  return mount(TableroConnect, {
    props: {
      tablero: crearTablero(),
      turno: 1,
      linea: null,
      ultima: null,
      deshabilitado: false,
      animar: false,
      ...props,
    },
  });
}

let montados: ReturnType<typeof montar>[] = [];

afterEach(() => {
  for (const wrapper of montados) wrapper.unmount();
  montados = [];
  document.body.innerHTML = "";
});

function montarFijado(props: Record<string, unknown> = {}) {
  const wrapper = mount(TableroConnect, {
    attachTo: document.body,
    props: {
      tablero: crearTablero(),
      turno: 1,
      linea: null,
      ultima: null,
      deshabilitado: false,
      animar: false,
      ...props,
    },
  });
  montados.push(wrapper as ReturnType<typeof montar>);
  return wrapper;
}

describe("TableroConnect", () => {
  it("pinta el SVG 700×660 con título, descripción y 42 huecos", () => {
    const wrapper = montar();
    const svg = wrapper.get("svg");
    expect(svg.attributes("viewBox")).toBe("0 0 700 660");
    expect(svg.attributes("role")).toBe("img");
    expect(svg.get("title").text()).toBe("Tablero de Conecta 4");
    expect(svg.get("desc").text()).toContain("6 filas y 7 columnas");
    expect(svg.get("desc").text()).toContain("Tú");
    expect(wrapper.findAll(".hueco")).toHaveLength(FILAS * 7);
  });

  it("coloca las fichas según la geometría acordada y las distingue por marca", () => {
    const tablero = tableroCon([
      [0, 1],
      [1, 2],
    ]);
    const wrapper = montar({ tablero });
    const fichas = wrapper.findAll("g.ficha");
    expect(fichas).toHaveLength(2);
    const posiciones = wrapper.findAll("g.ficha-posicion").map((g) => g.attributes("transform"));
    expect(posiciones).toContain("translate(62, 584)");
    expect(posiciones).toContain("translate(158, 584)");
    expect(wrapper.find("g.jugador-1 .marca-anillo").exists()).toBe(true);
    expect(wrapper.find("g.jugador-2 .marca-rombo").exists()).toBe(true);
  });

  it("marca las fichas ganadoras con la clase ganadora y halo dorado", () => {
    const tablero = tableroCon([
      [0, 1],
      [0, 2],
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [3, 1],
    ]);
    const wrapper = montar({
      tablero,
      linea: [
        { fila: 0, columna: 0 },
        { fila: 0, columna: 1 },
        { fila: 0, columna: 2 },
        { fila: 0, columna: 3 },
      ],
    });
    const ganadoras = wrapper.findAll("g.ficha.ganadora");
    expect(ganadoras).toHaveLength(4);
    expect(ganadoras[0]?.find(".halo").exists()).toBe(true);
    expect(wrapper.findAll("g.ficha")).toHaveLength(7);
    expect(wrapper.findAll("g.ficha.victoria-humana")).toHaveLength(4);
    expect(wrapper.findAll("g.ficha.victoria-maquina")).toHaveLength(0);
    expect(wrapper.findAll("g.ficha.victoria-humana .destello-victoria")).toHaveLength(4);
    expect(ganadoras.map((ficha) => ficha.attributes("style"))).toEqual([
      expect.stringContaining("--orden-victoria: 0"),
      expect.stringContaining("--orden-victoria: 1"),
      expect.stringContaining("--orden-victoria: 2"),
      expect.stringContaining("--orden-victoria: 3"),
    ]);
  });

  it("marca la victoria de la máquina con tratamiento sobrio y sin destello", () => {
    const tablero = tableroCon([
      [6, 2],
      [0, 1],
      [6, 2],
      [1, 1],
      [6, 2],
      [2, 1],
      [6, 2],
    ]);
    const wrapper = montar({
      tablero,
      linea: [
        { fila: 0, columna: 6 },
        { fila: 1, columna: 6 },
        { fila: 2, columna: 6 },
        { fila: 3, columna: 6 },
      ],
    });
    const ganadoras = wrapper.findAll("g.ficha.ganadora.victoria-maquina");
    expect(ganadoras).toHaveLength(4);
    expect(wrapper.findAll("g.ficha.victoria-humana")).toHaveLength(0);
    expect(wrapper.findAll(".destello-victoria")).toHaveLength(0);
    expect(wrapper.findAll("g.ficha.victoria-maquina .halo")).toHaveLength(4);
  });

  it("anima solo la última ficha cuando animar está activo", () => {
    const tablero = tableroCon([[2, 1]]);
    const ultima = { columna: 2, fila: 0, jugador: 1 as const };
    const conAnimacion = montar({ tablero, ultima, animar: true });
    expect(conAnimacion.findAll("g.ficha.cayendo")).toHaveLength(1);
    expect(conAnimacion.get("g.ficha.cayendo").attributes("data-columna")).toBe("2");
    const sinAnimacion = montar({ tablero, ultima, animar: false });
    expect(sinAnimacion.findAll("g.ficha.cayendo")).toHaveLength(0);
  });

  it("resalta la columna y muestra ficha fantasma al pasar el ratón o enfocar", async () => {
    const wrapper = montar({ turno: 2 });
    const botones = wrapper.findAll("button.columna");
    expect(wrapper.find(".fantasma").exists()).toBe(false);
    await botones[1]?.trigger("mouseenter");
    expect(wrapper.find(".columna-activa").exists()).toBe(true);
    expect(wrapper.get(".columna-activa").attributes("x")).toBe("110");
    expect(wrapper.find(".fantasma").exists()).toBe(true);
    expect(wrapper.get("g.fantasma").attributes("transform")).toBe("translate(158, 28)");
    await botones[1]?.trigger("mouseleave");
    expect(wrapper.find(".fantasma").exists()).toBe(false);
    await botones[3]?.trigger("focus");
    expect(wrapper.get(".columna-activa").attributes("x")).toBe("302");
  });

  it("los botones tienen nombre accesible, emiten jugar y deshabilitan columnas llenas", async () => {
    const tablero = tableroCon([
      [0, 1],
      [0, 2],
      [0, 1],
      [0, 2],
      [0, 1],
      [0, 2],
    ]);
    const wrapper = montar({ tablero });
    const botones = wrapper.findAll("button.columna");
    expect(botones).toHaveLength(7);
    expect(botones[0]?.attributes("aria-label")).toBe("Columna 1, llena");
    expect(botones[0]?.attributes("disabled")).toBeDefined();
    expect(botones[1]?.attributes("aria-label")).toBe("Soltar ficha en la columna 2");
    await botones[1]?.trigger("click");
    expect(wrapper.emitted("jugar")).toEqual([[1]]);
    await botones[0]?.trigger("click");
    expect(wrapper.emitted("jugar")).toHaveLength(1);
  });

  it("deshabilita todas las columnas y no muestra fantasma si la partida está bloqueada", async () => {
    const wrapper = montar({ deshabilitado: true });
    const botones = wrapper.findAll("button.columna");
    expect(botones.every((boton) => boton.attributes("disabled") !== undefined)).toBe(true);
    await botones[0]?.trigger("mouseenter");
    expect(wrapper.find(".fantasma").exists()).toBe(false);
  });

  it("mueve el foco con las flechas entre botones habilitados", async () => {
    const tablero = tableroCon([
      [1, 1],
      [1, 2],
      [1, 1],
      [1, 2],
      [1, 1],
      [1, 2],
    ]);
    const wrapper = montarFijado({ tablero });
    const botones = wrapper.findAll("button.columna");
    const primero = botones[0]?.element as HTMLButtonElement;
    primero.focus();
    await botones[0]?.trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(botones[2]?.element);
    await botones[2]?.trigger("keydown", { key: "ArrowLeft" });
    expect(document.activeElement).toBe(botones[0]?.element);
    await botones[0]?.trigger("keydown", { key: "ArrowLeft" });
    expect(document.activeElement).toBe(botones[6]?.element);
  });

  it("pinta anotaciones pedagógicas solo cuando recibe una guía", () => {
    const sinGuia = montar();
    expect(sinGuia.find(".guia-columnas").exists()).toBe(false);
    expect(sinGuia.find(".guia-lineas").exists()).toBe(false);
    expect(sinGuia.find(".guia-anotaciones").exists()).toBe(false);

    const conGuia = montar({
      guia: {
        columnas: [
          { columna: 2, tipo: "central" },
          { columna: 3, tipo: "recomendada" },
          { columna: 4, tipo: "estudio" },
        ],
        celdas: [
          { fila: 0, columna: 3, tipo: "objetivo" },
          { fila: 1, columna: 3, tipo: "amenaza", orden: 1 },
          { fila: 0, columna: 3, tipo: "apoyo" },
        ],
        lineas: [
          {
            casillas: [
              { fila: 0, columna: 2 },
              { fila: 0, columna: 3 },
              { fila: 0, columna: 4 },
              { fila: 0, columna: 5 },
            ],
            tipo: "potencial",
          },
        ],
        numerarFilas: true,
      },
    });
    expect(conGuia.findAll(".guia-columna")).toHaveLength(3);
    expect(conGuia.find(".guia-columna-recomendada").exists()).toBe(true);
    expect(conGuia.findAll(".guia-celda")).toHaveLength(3);
    expect(conGuia.find(".guia-celda-objetivo").exists()).toBe(true);
    expect(conGuia.find(".guia-celda-amenaza").exists()).toBe(true);
    expect(conGuia.find(".guia-celda-apoyo").exists()).toBe(true);
    expect(conGuia.findAll(".guia-linea")).toHaveLength(1);
    expect(conGuia.findAll(".guia-fila")).toHaveLength(FILAS);
    expect(conGuia.get(".guia-anotaciones").attributes("aria-hidden")).toBe("true");
    expect(conGuia.get("svg").attributes("viewBox")).toBe("0 0 700 660");
  });

  it("pinta apiladas, direcciones, conectores verticales y filas alternas con la fila destacada", () => {
    const tablero = tableroCon([
      [1, 1],
      [2, 2],
    ]);
    const sinGuia = montar({ tablero });
    for (const selector of [
      ".guia-columnas",
      ".guia-lineas",
      ".guia-anotaciones",
      ".guia-celda-apilada",
      ".guia-linea-direccion",
      ".guia-linea-vertical",
      ".guia-fila-par",
      ".guia-fila-impar",
      ".guia-fila-destacada",
    ]) {
      expect(sinGuia.find(selector).exists()).toBe(false);
    }
    const convencional = {
      huecos: sinGuia.findAll(".hueco").map((hueco) => [hueco.attributes("cx"), hueco.attributes("cy")]),
      fichas: sinGuia.findAll("g.ficha-posicion").map((grupo) => grupo.attributes("transform")),
      viewBox: sinGuia.get("svg").attributes("viewBox"),
    };

    const conGuia = montar({
      tablero,
      guia: {
        columnas: [
          { columna: 2, tipo: "central" },
          { columna: 3, tipo: "recomendada" },
          { columna: 4, tipo: "estudio" },
        ],
        celdas: [
          { fila: 0, columna: 2, tipo: "apilada", orden: 1 },
          { fila: 4, columna: 3, tipo: "objetivo" },
          { fila: 1, columna: 3, tipo: "amenaza", orden: 2 },
          { fila: 5, columna: 4, tipo: "apoyo" },
        ],
        lineas: [
          {
            casillas: [
              { fila: 0, columna: 2 },
              { fila: 0, columna: 3 },
              { fila: 0, columna: 4 },
            ],
            tipo: "direccion",
          },
          {
            casillas: [
              { fila: 0, columna: 2 },
              { fila: 1, columna: 2 },
            ],
            tipo: "vertical",
          },
        ],
        numerarFilas: true,
      },
    });
    expect(conGuia.findAll(".guia-celda-apilada")).toHaveLength(1);
    expect(conGuia.findAll(".guia-celda-apilada .guia-celda-aro-interior")).toHaveLength(1);
    expect(conGuia.findAll(".guia-celda-apilada .guia-celda-galones")).toHaveLength(1);
    expect(conGuia.findAll(".guia-linea-direccion")).toHaveLength(1);
    expect(conGuia.findAll(".guia-linea-vertical")).toHaveLength(1);
    expect(conGuia.findAll(".guia-fila")).toHaveLength(FILAS);
    expect(conGuia.findAll(".guia-fila-par")).toHaveLength(3);
    expect(conGuia.findAll(".guia-fila-impar")).toHaveLength(3);
    expect(conGuia.findAll(".guia-fila-destacada").map((fila) => fila.text())).toEqual(["1", "2", "5"]);
    for (const grupo of [".guia-columnas", ".guia-lineas", ".guia-anotaciones"]) {
      expect(conGuia.get(grupo).attributes("aria-hidden")).toBe("true");
    }
    expect(
      conGuia.findAll(".hueco").map((hueco) => [hueco.attributes("cx"), hueco.attributes("cy")]),
    ).toEqual(convencional.huecos);
    expect(conGuia.findAll("g.ficha-posicion").map((grupo) => grupo.attributes("transform"))).toEqual(
      convencional.fichas,
    );
    expect(conGuia.get("svg").attributes("viewBox")).toBe(convencional.viewBox);
  });

  it("describe turno, fichas por columna y última jugada", () => {
    const tablero = tableroCon([[1, 2]]);
    const wrapper = montar({
      tablero,
      turno: 1,
      ultima: { columna: 1, fila: 0, jugador: 2 },
    });
    const desc = wrapper.get("desc").text();
    expect(desc).toContain("Columna 2: 1 fichas");
    expect(desc).toContain("La máquina ha jugado en la columna 2.");
    expect(wrapper.findAll("button.columna")[0]?.attributes("aria-label")).toBe(
      "Soltar ficha en la columna 1",
    );
  });
});
