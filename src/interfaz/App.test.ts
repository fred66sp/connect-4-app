// @vitest-environment jsdom
/**
 * Pruebas de integración de la App (jsdom): portada, idioma, configuración,
 * partida contra la máquina, recuperación tras recarga, progresión y diálogo
 * de resultado con datos reales.
 */
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aplicarJugada, crearPartida, type Partida } from "../dominio/index.ts";
import App from "./App.vue";

interface AppExpuesta {
  partida: Partida | null;
  vista: string;
  finalizarPartida(): void;
}

let wrapper: VueWrapper | null = null;

/** jsdom de esta versión no trae localStorage: se instala uno con semántica de Storage. */
function crearAlmacenPrueba(): Storage {
  const datos = new Map<string, string>();
  return {
    get length() {
      return datos.size;
    },
    clear: () => {
      datos.clear();
    },
    getItem: (clave) => datos.get(clave) ?? null,
    key: (indice) => [...datos.keys()][indice] ?? null,
    removeItem: (clave) => {
      datos.delete(clave);
    },
    setItem: (clave, valor) => {
      datos.set(clave, String(valor));
    },
  };
}

function montar(): VueWrapper {
  const montado = mount(App, { attachTo: document.body });
  wrapper = montado;
  return montado;
}

function expuesta(actual: VueWrapper): AppExpuesta {
  return actual.vm as unknown as AppExpuesta;
}

beforeEach(() => {
  Object.defineProperty(window, "localStorage", {
    value: crearAlmacenPrueba(),
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  vi.useRealTimers();
  vi.clearAllTimers();
});

describe("portada", () => {
  it("muestra la marca, el título y los cuatro modos", () => {
    const app = montar();
    expect(app.get(".marca-texto").text()).toContain("CONNECT 4");
    expect(app.get("#titulo-inicio").text().length).toBeGreaterThan(10);
    expect(app.findAll(".tarjeta.modo")).toHaveLength(4);
    expect(app.get(".navegacion").element).toBeTruthy();
  });

  it("tiene una región de anuncios accesible", () => {
    const app = montar();
    const region = app.get('[aria-live="polite"]');
    expect(region.classes()).toContain("sr-only");
  });

  it("cambia de idioma y lo persiste", async () => {
    const app = montar();
    const tituloEs = app.get("#titulo-inicio").text();
    await app.get(".boton-idioma").trigger("click");
    expect(app.get("#titulo-inicio").text()).not.toBe(tituloEs);
    expect(app.get(".boton-idioma").text()).toBe("ES");
    const guardado = window.localStorage.getItem("connect4.preferencias");
    expect(guardado).toContain('"idioma":"en"');
  });
});

describe("configuración", () => {
  it("muestra los cinco niveles con descripción y arranca con el elegido", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    const niveles = app.findAll(".tarjeta.nivel");
    expect(niveles).toHaveLength(5);
    for (const nivel of niveles) expect(nivel.text().length).toBeGreaterThan(10);
    await niveles[4]?.get("input").setValue(true);
    await app.get(".config-previa .boton.primario").trigger("click");
    expect(app.get(".nivel-chip").text()).toBe("Experto");
    expect(app.find(".tablero-connect").exists()).toBe(true);
  });
});

describe("partida contra la máquina", () => {
  it("la persona suelta una ficha y la máquina responde", async () => {
    vi.useFakeTimers();
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    expect(app.findAll(".ficha")).toHaveLength(0);
    const columnas = app.findAll(".columna");
    expect(columnas).toHaveLength(7);
    await columnas[3]?.trigger("click");
    expect(app.findAll(".ficha")).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(400);
    await vi.advanceTimersByTimeAsync(600);
    await vi.advanceTimersByTimeAsync(400);
    expect(app.findAll(".ficha")).toHaveLength(2);
  });

  it("recupera la partida interrumpida tras volver a montar", async () => {
    vi.useFakeTimers();
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    await app.findAll(".columna")[2]?.trigger("click");
    expect(window.localStorage.getItem("connect4.instantanea")).not.toBeNull();
    wrapper?.unmount();
    wrapper = null;
    vi.clearAllTimers();

    const otra = montar();
    const continuar = otra.get(".continuar");
    expect(continuar.text().length).toBeGreaterThan(5);
    await continuar.trigger("click");
    expect(otra.findAll(".ficha")).toHaveLength(1);
  });

  it("deshabilita las columnas mientras la máquina piensa", async () => {
    vi.useFakeTimers();
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    await app.findAll(".columna")[3]?.trigger("click");
    await vi.advanceTimersByTimeAsync(400);
    // Turno de la máquina: todas las columnas quedan deshabilitadas.
    const columnas = app.findAll(".columna");
    for (const columna of columnas) expect(columna.attributes("disabled")).toBeDefined();
    await vi.advanceTimersByTimeAsync(1200);
  });
});

describe("resultado y progresión", () => {
  it("al terminar una victoria abre el diálogo, registra la partida y desbloquea el logro", async () => {
    const app = montar();
    let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano", id: 50 });
    for (const columna of [0, 6, 1, 6, 2, 6, 3]) {
      const siguiente = aplicarJugada(partida, columna);
      if (!siguiente) throw new Error("fixture ilegal");
      partida = siguiente;
    }
    expect(partida.estado).toBe("victoria");
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();
    expect(app.find(".dialogo.resultado").exists()).toBe(true);
    expect(app.get("#titulo-resultado").text()).toBe("Victoria");
    expect(window.localStorage.getItem("connect4.historial")).toContain('"resultado":"victoria"');
    expect(window.localStorage.getItem("connect4.logros")).toContain("primera_victoria");
  });

  it("sin historial, progreso muestra el estado inicial con una acción", async () => {
    const app = montar();
    const botonProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await botonProgreso?.trigger("click");
    expect(app.find(".vacio").exists()).toBe(true);
    expect(app.get(".vacio .boton.primario").element).toBeTruthy();
  });

  it("con historial guardado, progreso deriva KPIs y medallas reales", async () => {
    const registro = (resultado: "victoria" | "derrota", nivel: string) => ({
      fecha: "2026-12-18T10:00:00.000Z",
      modo: "clasica",
      nivel,
      resultado,
      duracionMs: 60_000,
      movimientos: 14,
      ayudas: 0,
      serie: null,
    });
    window.localStorage.setItem(
      "connect4.historial",
      JSON.stringify({ version: 1, datos: [registro("victoria", "normal"), registro("derrota", "experto")] }),
    );
    const app = montar();
    const botonProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await botonProgreso?.trigger("click");
    const valores = app.findAll(".kpi dd").map((dd) => dd.text());
    expect(valores[0]).toBe("2");
    expect(valores[1]).toBe("1");
    expect(valores[2]).toBe("50");
    expect(app.findAll(".historial-fila")).toHaveLength(2);
    expect(app.findAll(".medalla").length).toBeGreaterThan(5);
  });
});
