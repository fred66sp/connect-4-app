// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DURACION_PREVIA_PASO_MS } from "./demo-previa.ts";
import TableroPrevia from "./TableroPrevia.vue";

type Entrada = { isIntersecting: boolean };
interface ObservadorFalso {
  callback: (entradas: Entrada[]) => void;
  disconnect: () => void;
  observe: () => void;
}

let wrapper: ReturnType<typeof mount> | null = null;
const observadores: ObservadorFalso[] = [];

beforeEach(() => {
  observadores.length = 0;
  class IntersectionObserverFalso {
    callback: (entradas: Entrada[]) => void;
    constructor(callback: (entradas: Entrada[]) => void) {
      this.callback = callback;
      observadores.push(this as unknown as ObservadorFalso);
    }
    observe(): void {}
    disconnect(): void {}
  }
  vi.stubGlobal("IntersectionObserver", IntersectionObserverFalso);
});

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  vi.useRealTimers();
  vi.clearAllTimers();
  vi.unstubAllGlobals();
});

function pasoDe(actual: ReturnType<typeof mount>): number {
  return (actual.vm as unknown as { paso: number }).paso;
}

describe("TableroPrevia", () => {
  it("solo avanza cuando la previa está visible en pantalla", async () => {
    vi.useFakeTimers();
    const app = mount(TableroPrevia, { attachTo: document.body });
    wrapper = app;
    expect(observadores).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS + 20);
    expect(pasoDe(app)).toBe(1);

    observadores[0]?.callback([{ isIntersecting: false }]);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS * 4);
    expect(pasoDe(app)).toBe(1);

    observadores[0]?.callback([{ isIntersecting: true }]);
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS + 20);
    expect(pasoDe(app)).toBe(2);
  });

  it("mantiene el tablero SVG vacío y estático y superpone las fichas en CSS", async () => {
    vi.useFakeTimers();
    const app = mount(TableroPrevia, { attachTo: document.body });
    wrapper = app;
    const tablero = app.findComponent({ name: "TableroConnect" });
    const inicial = tablero.props("tablero");
    expect(app.findAll(".previa-ficha")).toHaveLength(0);
    expect(tablero.findAll(".ficha")).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS + 20);
    expect(app.findAll(".previa-ficha")).toHaveLength(1);
    expect(app.findAll(".previa-ficha.jugador-1")).toHaveLength(1);
    expect(app.findAll(".previa-ficha.cayendo")).toHaveLength(1);
    expect(app.find(".previa-ficha .cuerpo").attributes("fill")).toContain("url(#previa-ficha-grad-");
    expect(app.findAll(".previa-ficha .marca-anillo")).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS + 20);
    expect(app.findAll(".previa-ficha")).toHaveLength(2);
    expect(app.findAll(".previa-ficha .marca-rombo")).toHaveLength(1);
    expect(app.findComponent({ name: "TableroConnect" }).props("tablero")).toBe(inicial);
    expect(tablero.findAll(".ficha")).toHaveLength(0);
  });

  it("al desmontar no deja temporizadores activos", async () => {
    vi.useFakeTimers();
    const app = mount(TableroPrevia);
    wrapper = app;
    expect(vi.getTimerCount()).toBe(1);
    app.unmount();
    wrapper = null;
    expect(vi.getTimerCount()).toBe(0);
  });
});
