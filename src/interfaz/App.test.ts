// @vitest-environment jsdom
import { readFileSync } from "node:fs";
/**
 * Pruebas de integración de la App (jsdom): portada, preferencias,
 * configuración, partida contra la máquina, recuperación tras recarga,
 * progresión y diálogo de resultado con datos reales.
 */
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aplicarJugada, crearPartida, type Partida } from "../dominio/index.ts";
import { crearTablero, estadoDelTablero, soltar } from "../motor/index.ts";
import App, {
  CIELOS_CABECERA,
  DURACION_CELEBRACION_MS,
  DURACION_PREVIA_PASO_MS,
  DURACION_RESPLANDOR_MS,
  JUGADAS_PREVIA,
  RETRATO_PERSONAJE,
} from "./App.vue";

interface AppExpuesta {
  partida: Partida | null;
  vista: string;
  apariencia: string;
  aplicarApariencia(transicionar?: boolean): void;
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

async function elegirTarjeta(app: VueWrapper, selector: string, indice: number): Promise<void> {
  const tarjeta = app.findAll(selector)[indice];
  if (!tarjeta) throw new Error(`No existe la tarjeta ${indice} de ${selector}`);
  await tarjeta.trigger("click");
  if (!app.find(".ficha-dialogo").exists())
    throw new Error(`La tarjeta ${indice} de ${selector} no abre la ficha`);
  await app.get(".ficha-elegir").trigger("click");
}

function elegida(grupo: ReturnType<VueWrapper["get"]>): string {
  return grupo.get(".tarjeta.nivel.seleccionado strong").text();
}

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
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
  vi.restoreAllMocks();
});

describe("portada", () => {
  it("muestra la marca, el titular y los cuatro modos con la ayuda básica", () => {
    const app = montar();
    expect(app.get(".marca-imagen").attributes("src")).toBe("/art/cartela.webp");
    expect(app.get(".marca-imagen").attributes("alt")).toContain("CONNECT IV");
    expect(app.get(".marca-imagen").attributes("fetchpriority")).toBe("high");
    expect(app.get(".marca-imagen").attributes("decoding")).toBe("async");
    const pie = app.get(".pie-arte");
    expect(pie.attributes("width")).toBe("1600");
    expect(pie.attributes("height")).toBe("533");
    expect(pie.attributes("loading")).toBe("lazy");
    expect(pie.attributes("decoding")).toBe("async");
    expect(CIELOS_CABECERA).toContain(app.get(".marca-sky").attributes("src"));
    expect(app.get("#titulo-inicio").text()).toBe("El arte de anticiparse al adversario.");
    expect(app.get(".hero-texto .etiqueta").text()).toBe("Capítulo I · El gabinete de estrategia");
    expect(app.get(".hero-descripcion").text()).toBe(
      "Elige tu personalidad, desafía a cinco adversarios, perfecciona tu estrategia en la Academia y conquista tus propias condecoraciones.",
    );
    expect(app.find(".hero-indicadores").exists()).toBe(true);
    expect(app.findAll(".tarjeta.modo")).toHaveLength(4);
    expect(app.findAll(".rejilla-modos .tarjeta.modo .modo-nombre").map((modo) => modo.text())).toEqual([
      "Clásica",
      "Rápida",
      "Mejor de tres",
      "Entrenamiento",
    ]);
    const ayuda = app.get(".inicio-modos .inicio-previa .como-jugar");
    expect(ayuda.get(".como-jugar-titulo").text()).toBe("Cómo se juega");
    expect(ayuda.findAll("ol li").map((regla) => regla.text())).toEqual([
      "Elige una columna: la ficha cae hasta el primer hueco libre.",
      "Alinea cuatro fichas en horizontal, vertical o diagonal.",
      "Si el tablero se llena sin línea de cuatro, es empate.",
    ]);
    expect(app.get(".navegacion").element).toBeTruthy();
    const botonesNav = app.findAll(".nav-boton");
    expect(botonesNav).toHaveLength(5);
    expect(botonesNav.map((boton) => boton.text())).toEqual([
      "Inicio",
      "Jugar",
      "Academia",
      "Progreso",
      "Configuración",
    ]);
  });

  it("presenta las cinco cifras reales del dominio, incluidas las ocho condecoraciones", () => {
    const app = montar();
    const lista = app.get(".hero-indicadores");
    expect(lista.element.tagName).toBe("UL");
    expect(lista.attributes("aria-label")).toBe("El gabinete en cifras");
    const indicadores = lista.findAll(".hero-indicador");
    expect(indicadores.map((item) => item.get(".hero-indicador-cifra").text())).toEqual([
      "5",
      "5",
      "4",
      "8",
      "8",
    ]);
    expect(indicadores.map((item) => item.get(".hero-indicador-etiqueta").text())).toEqual([
      "Personalidades",
      "Adversarios",
      "Modos",
      "Tratados",
      "Condecoraciones",
    ]);
  });

  it("rota el cielo de la cabecera al pulsarla, en ciclo y sin perder el inicial", async () => {
    const app = montar();
    const cielos: readonly string[] = CIELOS_CABECERA;
    const inicial = app.get(".marca-sky").attributes("src") ?? "";
    const indice = cielos.indexOf(inicial);
    expect(indice).toBeGreaterThanOrEqual(0);
    await app.get(".marca").trigger("click");
    expect(app.get(".marca-sky").attributes("src")).toBe(cielos[(indice + 1) % cielos.length]);
    for (let paso = 0; paso < cielos.length; paso += 1) await app.get(".marca").trigger("click");
    expect(app.get(".marca-sky").attributes("src")).toBe(cielos[(indice + 1) % cielos.length]);
  });

  it("el inicio cuida la escena y presenta los diez protagonistas en orden", async () => {
    const app = montar();
    expect(app.get(".hero-duelo img").attributes("src")).toBe("/art/medallon-estratega-original.webp");
    expect(app.get(".hero").classes()).not.toContain("panel");
    expect(app.get(".hero-medallon").attributes("width")).toBe("448");
    expect(app.get(".hero-duelo figcaption").text()).toBe("El Estratega");

    const personajes = app.get(".protagonistas-panel.personalidades");
    expect(personajes.findAll(".protagonista")).toHaveLength(5);
    expect(personajes.findAll(".protagonista-retrato").map((img) => img.attributes("src"))).toEqual([
      "/art/personaje-0-original.webp",
      "/art/personaje-1-original.webp",
      "/art/personaje-2-original.webp",
      "/art/personaje-3-original.webp",
      "/art/personaje-4-original.webp",
    ]);
    expect(personajes.findAll(".protagonista-nombre").map((nombre) => nombre.text())).toEqual([
      "El Estratega",
      "La Ingeniera",
      "El Profesor",
      "La Aristócrata",
      "El Capitán",
    ]);
    expect(personajes.findAll(".protagonista.seleccionado")).toHaveLength(1);
    expect(personajes.get(".protagonista.seleccionado .protagonista-nombre").text()).toBe("El Estratega");
    const seleccionado = personajes.get(".protagonista.seleccionado");
    expect(seleccionado.get(".protagonista-distintivo").attributes("aria-hidden")).toBe("true");
    expect(seleccionado.get(".sr-only").text()).toBe("Seleccionado");
    expect(personajes.find(".protagonista-placa").exists()).toBe(false);
    expect(personajes.get(".protagonistas-pie .boton").text()).toContain("Elegir personaje.");
    expect(personajes.find(".protagonistas-cabecera .boton").exists()).toBe(false);

    const adversarios = app.get(".protagonistas-panel.adversarios");
    expect(adversarios.findAll(".protagonista")).toHaveLength(5);
    expect(adversarios.findAll(".protagonista-retrato").map((img) => img.attributes("src"))).toEqual([
      "/art/rival-0-original.webp",
      "/art/rival-1-original.webp",
      "/art/rival-2-original.webp",
      "/art/rival-3-original.webp",
      "/art/rival-4-original.webp",
    ]);
    expect(adversarios.findAll(".protagonista-nombre").map((nombre) => nombre.text())).toEqual([
      "El Aprendiz",
      "El Relojero",
      "La Mecánica",
      "El Inventor",
      "El Autómata",
    ]);
    expect(adversarios.findAll(".protagonista-nivel").map((nivel) => nivel.text())).toEqual([
      "Principiante",
      "Fácil",
      "Normal",
      "Difícil",
      "Experto",
    ]);
    expect(adversarios.findAll(".protagonista.seleccionado")).toHaveLength(1);
    expect(adversarios.get(".protagonista.seleccionado .protagonista-nombre").text()).toBe("La Mecánica");
    expect(adversarios.get(".protagonista.seleccionado .protagonista-nivel").text()).toBe("Normal");
    const adversarioSeleccionado = adversarios.get(".protagonista.seleccionado");
    expect(adversarioSeleccionado.get(".protagonista-distintivo").attributes("aria-hidden")).toBe("true");
    expect(adversarioSeleccionado.get(".sr-only").text()).toBe("Seleccionado");
    expect(adversarios.find(".protagonista-placa").exists()).toBe(false);
    expect(adversarios.get(".protagonistas-pie .boton").text()).toContain("Elegir adversario.");
    expect(adversarios.find(".protagonistas-cabecera .boton").exists()).toBe(false);
  });

  it("tiene una región de anuncios accesible", () => {
    const app = montar();
    const region = app.get('[aria-live="polite"]');
    expect(region.classes()).toContain("sr-only");
  });

  it("no ofrece cambio de idioma y persiste el resto de preferencias", async () => {
    const app = montar();
    expect(app.find(".boton-idioma").exists()).toBe(false);
    expect(app.get("#titulo-inicio").text()).toBe("El arte de anticiparse al adversario.");
    await app.get('.acciones-cabecera .boton-icono[aria-label="Sonido"]').trigger("click");
    const guardado = window.localStorage.getItem("connect4.preferencias");
    expect(guardado).toContain('"sonido":false');
    expect(guardado).not.toContain('"idioma"');
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    const leyendas = app.findAll(".configuracion legend").map((leyenda) => leyenda.text());
    expect(leyendas).not.toContain("Idioma");
  });
});

describe("protagonistas del duelo", () => {
  async function irA(app: VueWrapper, texto: string): Promise<void> {
    const boton = app.findAll(".nav-boton").find((opcion) => opcion.text().includes(texto));
    await boton?.trigger("click");
  }

  it("Elegir personaje y Elegir adversario abren la Configuración existente", async () => {
    const app = montar();
    await app.get(".protagonistas-panel.personalidades .protagonistas-pie .boton").trigger("click");
    expect(app.find("#titulo-configuracion").exists()).toBe(true);
    expect(app.get("#titulo-configuracion").text()).toBe("Prepara la partida");

    await irA(app, "Inicio");
    await app.get(".protagonistas-panel.adversarios .protagonistas-pie .boton").trigger("click");
    expect(app.find("#titulo-configuracion").exists()).toBe(true);
    expect(app.get("#titulo-configuracion").text()).toBe("Prepara la partida");
    expect(
      app.findAll(".protagonistas-panel .protagonista input, .protagonistas-panel .protagonista button"),
    ).toHaveLength(0);
  });

  it("refleja y conserva la personalidad y el adversario vigentes tras cambiarlos", async () => {
    const app = montar();
    await app.get(".protagonistas-panel.personalidades .protagonistas-pie .boton").trigger("click");
    await elegirTarjeta(app, ".grupo-personaje .tarjeta.nivel", 4);
    await elegirTarjeta(app, ".grupo-rival .tarjeta.nivel", 4);
    const guardado = JSON.parse(window.localStorage.getItem("connect4.preferencias") ?? "{}") as {
      datos?: { personaje?: string; nivel?: string };
    };
    expect(guardado.datos?.personaje).toBe("capitan");
    expect(guardado.datos?.nivel).toBe("experto");

    await irA(app, "Inicio");
    expect(app.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(
      "/art/medallon-capitan-original.webp",
    );
    expect(app.get(".hero-duelo .hero-jugador figcaption").text()).toBe("El Capitán");
    const personalidades = app.get(".protagonistas-panel.personalidades");
    expect(personalidades.get(".protagonista.seleccionado .protagonista-nombre").text()).toBe("El Capitán");
    expect(personalidades.get(".protagonista.seleccionado .sr-only").text()).toBe("Seleccionado");
    expect(
      personalidades.get(".protagonista.seleccionado .protagonista-distintivo").attributes("aria-hidden"),
    ).toBe("true");

    const heroFichas = app.findAll(".hero-duelo .hero-jugador img");
    expect(heroFichas[1]?.attributes("src")).toBe("/art/medallon-experto-original.webp");
    expect(app.findAll(".hero-duelo .hero-jugador figcaption")[1]?.text()).toBe("El Autómata");
    const adversarios = app.get(".protagonistas-panel.adversarios");
    expect(adversarios.get(".protagonista.seleccionado .protagonista-nombre").text()).toBe("El Autómata");
    expect(adversarios.get(".protagonista.seleccionado .protagonista-nivel").text()).toBe("Experto");
    expect(adversarios.get(".protagonista.seleccionado .sr-only").text()).toBe("Seleccionado");
    expect(
      adversarios.get(".protagonista.seleccionado .protagonista-distintivo").attributes("aria-hidden"),
    ).toBe("true");

    wrapper?.unmount();
    wrapper = null;
    const otra = montar();
    expect(
      otra.get(".protagonistas-panel.personalidades .protagonista.seleccionado .protagonista-nombre").text(),
    ).toBe("El Capitán");
    expect(
      otra.get(".protagonistas-panel.adversarios .protagonista.seleccionado .protagonista-nombre").text(),
    ).toBe("El Autómata");
  });
});

describe("Academia en la portada", () => {
  it("muestra el bloque editorial con ocho tratados y acceso directo a cada lección", async () => {
    const app = montar();
    const bloque = app.get(".inicio-academia");
    expect(bloque.get(".inicio-academia-etiqueta").text()).toBe("Academia de Estrategia");
    expect(bloque.get("h2").text()).toBe("El conocimiento es tu ventaja.");
    expect(bloque.get(".inicio-academia-desc").text()).toBe(
      "Descubre los principios fundamentales de la estrategia mediante ocho tratados, demostraciones interactivas y ejercicios prácticos.",
    );
    const tratados = bloque.findAll(".inicio-tratado");
    expect(tratados).toHaveLength(8);
    expect(bloque.findAll(".inicio-tratado img").map((img) => img.attributes("src"))).toEqual([
      "/art/academia-libro-centro-original.webp",
      "/art/academia-libro-doble-amenaza-original.webp",
      "/art/academia-libro-amenazas-superpuestas-original.webp",
      "/art/academia-libro-paridad-original.webp",
      "/art/academia-libro-defensa-original.webp",
      "/art/academia-libro-iniciativa-original.webp",
      "/art/academia-libro-finales-original.webp",
      "/art/academia-libro-analisis-original.webp",
    ]);
    for (const imagen of bloque.findAll(".inicio-tratado img")) {
      expect(imagen.attributes("width")).toBe("600");
      expect(imagen.attributes("height")).toBe("800");
      expect(imagen.attributes("alt")).toBe("");
    }
    expect(bloque.findAll(".inicio-tratado-portada-provisional")).toHaveLength(0);
    expect(tratados.map((tratado) => tratado.get(".inicio-tratado-numero").text())).toEqual([
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
    ]);
    expect(tratados.map((tratado) => tratado.get(".inicio-tratado-titulo").text())).toEqual([
      "El dominio del centro",
      "La doble amenaza",
      "Las amenazas superpuestas",
      "La paridad y el control del final",
      "El arte de bloquear",
      "La iniciativa y la casilla de apoyo",
      "El final y el tablero lleno",
      "Análisis de una partida",
    ]);

    const accion = bloque.get(".boton.primario");
    expect(accion.text()).toContain("Entrar en la Academia.");
    await accion.trigger("click");
    expect(app.find("#titulo-academia").exists()).toBe(true);
    expect(app.get("#titulo-academia").text()).toBe("Academia de Estrategia");
  });

  it("cada tratado de la portada abre directamente su lección", async () => {
    const app = montar();
    const tratados = app.findAll(".inicio-academia .inicio-tratado");
    const botonV = tratados[4]!.get(".inicio-tratado-boton");
    expect(botonV.attributes("aria-label")).toBe("Abrir la lección V: El arte de bloquear");
    await botonV.trigger("click");
    expect(app.get("#titulo-leccion").text()).toBe("El arte de bloquear");
    expect(app.find(".academia-tratado-defensa").exists()).toBe(true);
    await app.get(".academia-indice-acceso").trigger("click");
    expect(app.find("#titulo-academia").exists()).toBe(true);
    expect(app.findAll(".academia-volumen")).toHaveLength(8);
    expect(app.findAll("img.libro-imagen")).toHaveLength(8);
    expect(app.findAll(".libro-imagen-provisional")).toHaveLength(0);
  });
});

describe("previa animada del tablero en la portada", () => {
  function crearTableroInicial() {
    return crearTablero();
  }
  it("vive dentro de «Elige cómo jugar», no en el hero, y sus jugadas son legales", () => {
    const app = montar();
    expect(app.find(".hero .tablero-previa").exists()).toBe(false);
    expect(app.find(".inicio-modos .inicio-previa .tablero-previa").exists()).toBe(true);
    let tablero = crearTableroInicial();
    JUGADAS_PREVIA.forEach((columna, indice) => {
      const jugada = soltar(tablero, columna, indice % 2 === 0 ? 1 : 2);
      expect(jugada, `jugada ${indice + 1}`).not.toBeNull();
      tablero = jugada!.tablero;
      expect(estadoDelTablero(tablero).tipo, `jugada ${indice + 1}`).toBe("en_curso");
    });
  });

  it("avanza con el tiempo en su propio componente y se detiene al salir de Inicio", async () => {
    vi.useFakeTimers();
    const original = Object.getOwnPropertyDescriptor(globalThis, "IntersectionObserver");
    const observador = { notificar: (_entradas: { isIntersecting: boolean }[]): void => {} };
    Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: class {
        constructor(callback: (entradas: { isIntersecting: boolean }[]) => void) {
          observador.notificar = callback;
        }
        observe(): void {}
        disconnect(): void {}
      },
    });
    try {
      const app = montar();
      const previa = () => app.findComponent({ name: "TableroPrevia" });
      const paso = () => (previa().vm as unknown as { paso: number }).paso;
      expect(paso()).toBe(0);
      expect(vi.getTimerCount()).toBe(0);
      observador.notificar([{ isIntersecting: true }]);
      expect(vi.getTimerCount()).toBe(1);
      await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS + 30);
      expect(paso()).toBe(1);
      await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS + 30);
      expect(paso()).toBe(2);
      await app.get(".hero-acciones .boton.secundario").trigger("click");
      expect(previa().exists()).toBe(false);
      await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS * 4);
      expect(previa().exists()).toBe(false);
    } finally {
      if (original) Object.defineProperty(globalThis, "IntersectionObserver", original);
      else Reflect.deleteProperty(globalThis, "IntersectionObserver");
    }
  });

  it("con movimiento reducido se queda en la posición inicial", async () => {
    Object.defineProperty(window, "matchMedia", {
      value: () => ({ matches: true }),
      configurable: true,
    });
    try {
      vi.useFakeTimers();
      const app = montar();
      await vi.advanceTimersByTimeAsync(DURACION_PREVIA_PASO_MS * 4);
      const previa = app.findComponent({ name: "TableroPrevia" });
      expect((previa.vm as unknown as { paso: number }).paso).toBe(0);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      Reflect.deleteProperty(window, "matchMedia");
    }
  });
});

describe("vitrina de honores en la portada", () => {
  it("con un jugador nuevo muestra 0 de 8 condecoraciones y las ocho pendientes con candado", () => {
    const app = montar();
    const vitrina = app.get(".inicio-honores .vitrina");
    expect(vitrina.get(".vitrina-titulo").text()).toBe("La vitrina de honores.");
    expect(vitrina.get(".vitrina-subtitulo").text()).toBe(
      "Cada victoria de El Estratega escribe una página de tu historia.",
    );
    expect(vitrina.findAll(".vitrina-logro")).toHaveLength(8);
    expect(vitrina.findAll(".vitrina-logro.desbloqueada")).toHaveLength(0);
    expect(vitrina.findAll(".vitrina-logro.bloqueada")).toHaveLength(8);
    expect(vitrina.findAll(".candado")).toHaveLength(8);
    const pie = vitrina.get(".vitrina-pie .inicio-honores-pie");
    expect(pie.get(".inicio-honores-contador").text()).toBe(
      "El Estratega: 0 de 8 condecoraciones conseguidas.",
    );
    expect(pie.get(".boton").text()).toContain("Consultar mi progreso.");
    expect(app.find(".inicio-honores > .inicio-honores-pie").exists()).toBe(false);
  });

  it("conserva las ocho fichas con tooltip accesible dentro de la portada", () => {
    const app = montar();
    const vitrina = app.get(".inicio-honores .vitrina");
    const fichas = vitrina.findAll(".vitrina-ficha");
    const tooltips = vitrina.findAll('.vitrina-tooltip[role="tooltip"]');
    expect(fichas).toHaveLength(8);
    expect(tooltips).toHaveLength(8);
    fichas.forEach((ficha, indice) => {
      expect(ficha.attributes("aria-label")).toBeTruthy();
      expect(ficha.attributes("aria-describedby")).toBe(tooltips[indice]?.attributes("id"));
      expect(tooltips[indice]?.text()).toMatch(/Desbloqueado|Bloqueado/);
      expect(tooltips[indice]?.text()).toMatch(/[01] de 1|de 3|de 10/);
    });
  });

  it("con logros guardados refleja 2 de 8 y dos condecoraciones desbloqueadas", () => {
    window.localStorage.setItem(
      "connect4.logros",
      JSON.stringify({ version: 1, datos: ["primera_victoria", "victoria_sin_ayudas"] }),
    );
    const app = montar();
    const vitrina = app.get(".inicio-honores .vitrina");
    expect(vitrina.findAll(".vitrina-logro.desbloqueada")).toHaveLength(2);
    expect(vitrina.findAll(".vitrina-logro.bloqueada")).toHaveLength(6);
    expect(vitrina.findAll(".candado")).toHaveLength(6);
    expect(vitrina.get(".vitrina-pie .inicio-honores-contador").text()).toBe(
      "El Estratega: 2 de 8 condecoraciones conseguidas.",
    );
  });

  it("se actualiza tras ganar una partida real y volver a Inicio", async () => {
    const app = montar();
    let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano", id: 70 });
    for (const columna of [0, 6, 1, 6, 2, 6, 3]) {
      const siguiente = aplicarJugada(partida, columna);
      if (!siguiente) throw new Error("fixture ilegal");
      partida = siguiente;
    }
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();
    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();
    const inicio = app.findAll(".nav-boton").find((boton) => boton.text().includes("Inicio"));
    await inicio?.trigger("click");
    await app.vm.$nextTick();
    expect(app.find("#titulo-inicio").exists()).toBe(true);
    const vitrina = app.get(".inicio-honores .vitrina");
    expect(vitrina.findAll(".vitrina-logro.desbloqueada")).toHaveLength(2);
    expect(vitrina.findAll(".vitrina-logro.bloqueada")).toHaveLength(6);
    expect(vitrina.get(".vitrina-pie .inicio-honores-contador").text()).toBe(
      "El Estratega: 2 de 8 condecoraciones conseguidas.",
    );
  });

  it("Consultar mi progreso abre la vista Progreso", async () => {
    const app = montar();
    const boton = app
      .findAll(".inicio-honores .vitrina .vitrina-pie .inicio-honores-pie .boton")
      .find((opcion) => opcion.text().includes("Consultar mi progreso."));
    expect(boton).toBeTruthy();
    await boton?.trigger("click");
    expect(app.find("#titulo-progreso").exists()).toBe(true);
    expect(app.get("#titulo-progreso").text()).toBe("Tu progreso");
  });
});

describe("apariencia", () => {
  it("anima solo el cambio de tema, no el arranque, y lo desactiva con movimiento reducido", async () => {
    const transiciones = vi.fn((callback: () => void) => {
      callback();
      return {
        finished: Promise.resolve(),
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        skipTransition: () => undefined,
      };
    });
    Object.defineProperty(document, "startViewTransition", {
      value: transiciones,
      configurable: true,
    });
    try {
      const app = montar();
      const instancia = expuesta(app);
      expect(transiciones).not.toHaveBeenCalled();

      document.documentElement.dataset.theme = "light";
      instancia.apariencia = "dark";
      await app.vm.$nextTick();
      expect(transiciones).toHaveBeenCalledTimes(1);
      expect(document.documentElement.dataset.theme).toBe("dark");

      instancia.aplicarApariencia(true);
      expect(transiciones).toHaveBeenCalledTimes(1);

      Object.defineProperty(window, "matchMedia", {
        value: () => ({ matches: true }),
        configurable: true,
      });
      instancia.apariencia = "light";
      await app.vm.$nextTick();
      expect(transiciones).toHaveBeenCalledTimes(1);
      expect(document.documentElement.dataset.theme).toBe("light");
    } finally {
      Reflect.deleteProperty(document, "startViewTransition");
      Reflect.deleteProperty(window, "matchMedia");
    }
  });

  it("refleja en los iconos de cabecera los estados reales de sonido y apariencia", async () => {
    Object.defineProperty(window, "matchMedia", {
      value: () => ({ matches: false }),
      configurable: true,
    });
    try {
      const app = montar();
      const botonSonido = app.get('.acciones-cabecera .boton-icono[aria-label="Sonido"]');
      const botonTema = app.get('.acciones-cabecera .boton-icono[aria-label="Cambiar apariencia"]');
      const srcIcono = (): string => botonTema.get("img").attributes("src") ?? "";

      expect(botonSonido.get("img").attributes("src")).toBe("/art/icono-sonido.webp");
      expect(srcIcono()).toBe("/art/icono-tema-auto.webp");

      await botonTema.trigger("click");
      expect(srcIcono()).toBe("/art/icono-tema-oscuro.webp");
      await botonTema.trigger("click");
      expect(srcIcono()).toBe("/art/icono-tema-claro.webp");
      await botonTema.trigger("click");
      expect(srcIcono()).toBe("/art/icono-tema-auto.webp");

      await botonSonido.trigger("click");
      expect(botonSonido.get("img").attributes("src")).toBe("/art/icono-silencio.webp");
      await botonSonido.trigger("click");
      expect(botonSonido.get("img").attributes("src")).toBe("/art/icono-sonido.webp");
    } finally {
      Reflect.deleteProperty(window, "matchMedia");
    }
  });
});

describe("configuración", () => {
  it("muestra los cinco niveles con descripción y arranca con el elegido", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    const niveles = app.findAll(".grupo-rival .tarjeta.nivel");
    expect(niveles).toHaveLength(5);
    for (const nivel of niveles) expect(nivel.text().length).toBeGreaterThan(10);
    await elegirTarjeta(app, ".grupo-rival .tarjeta.nivel", 4);
    await app.get(".config-previa .boton.primario").trigger("click");
    expect(app.get(".nivel-chip").text()).toBe("Experto");
    expect(app.find(".tablero-connect").exists()).toBe(true);
  });

  it("la preparación ilustrada enlaza los cinco retratos y sigue la selección", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    const retratos = app
      .findAll(".grupo-rival .tarjeta.nivel .nivel-retrato")
      .map((img) => img.attributes("src"));
    expect(retratos).toEqual([
      "/art/rival-0-original.webp",
      "/art/rival-1-original.webp",
      "/art/rival-2-original.webp",
      "/art/rival-3-original.webp",
      "/art/rival-4-original.webp",
    ]);
    const previa = app.get(".config-previa .previa-rival .previa-retrato");
    expect(previa.attributes("src")).toBe("/art/rival-2-original.webp");
    expect(previa.attributes("alt")).toBe("Retrato de Normal");
    expect(app.get(".config-previa .previa-rival-nombre").text()).toBe("Normal");
    await elegirTarjeta(app, ".grupo-rival .tarjeta.nivel", 4);
    expect(app.get(".config-previa .previa-rival .previa-retrato").attributes("src")).toBe(
      "/art/rival-4-original.webp",
    );
    expect(app.get(".config-previa .previa-rival .previa-retrato").attributes("alt")).toBe(
      "Retrato de Experto",
    );
    expect(app.get(".config-previa .previa-rival-nombre").text()).toBe("Experto");
  });
});

describe("personaje humano", () => {
  const NOMBRES = ["El Estratega", "La Ingeniera", "El Profesor", "La Aristócrata", "El Capitán"];
  const DESCRIPCIONES = [
    "Visión, cálculo y paciencia.",
    "Precisión, táctica y método.",
    "Conocimiento, análisis y orden.",
    "Elegancia, estrategia y control.",
    "Determinación, riesgo y liderazgo.",
  ];
  const RETRATOS = [0, 1, 2, 3, 4].map((indice) => `/art/personaje-${indice}-original.webp`);

  it("asocia cada identificador persistido con su retrato", () => {
    expect(RETRATO_PERSONAJE).toEqual({
      estratega: "/art/personaje-0-original.webp",
      ingeniera: "/art/personaje-1-original.webp",
      profesor: "/art/personaje-2-original.webp",
      aristocrata: "/art/personaje-3-original.webp",
      capitan: "/art/personaje-4-original.webp",
    });
  });

  async function abrirConfiguracion(app: VueWrapper): Promise<void> {
    await app.get(".hero-acciones .boton.secundario").trigger("click");
  }

  async function irA(app: VueWrapper, texto: string): Promise<void> {
    const boton = app.findAll(".nav-boton").find((opcion) => opcion.text().includes(texto));
    await boton?.trigger("click");
  }

  it("coloca Tu personaje antes de Rival con cinco retratos en orden y selección visible", async () => {
    const app = montar();
    await abrirConfiguracion(app);
    const leyendas = app.findAll(".config-formulario legend").map((leyenda) => leyenda.text());
    expect(leyendas.slice(0, 2)).toEqual(["Tu personaje", "Rival"]);

    const grupo = app.get(".grupo-personaje");
    const tarjetas = grupo.findAll(".tarjeta.nivel");
    expect(grupo.find(".niveles").exists()).toBe(true);
    expect(tarjetas).toHaveLength(5);
    expect(tarjetas.map((tarjeta) => tarjeta.get("strong").text())).toEqual(NOMBRES);
    expect(tarjetas.map((tarjeta) => tarjeta.get(".nivel-descripcion").text())).toEqual(DESCRIPCIONES);
    expect(grupo.findAll(".nivel-retrato").map((img) => img.attributes("src"))).toEqual(RETRATOS);
    for (const tarjeta of tarjetas) {
      expect(tarjeta.attributes("type")).toBe("button");
      expect(tarjeta.attributes("aria-haspopup")).toBe("dialog");
    }
    expect(elegida(grupo)).toBe("El Estratega");

    for (const [indice, nombre] of NOMBRES.entries()) {
      await elegirTarjeta(app, ".grupo-personaje .tarjeta.nivel", indice);
      expect(elegida(grupo)).toBe(nombre);
      expect(app.get(".previa-personaje .previa-retrato").attributes("src")).toBe(RETRATOS[indice]);
      expect(app.get(".previa-personaje .previa-retrato").attributes("alt")).toBe(`Retrato de ${nombre}`);
      expect(app.get(".previa-personaje .previa-nombre").text()).toBe(nombre);
      expect(app.get(".previa-personaje .previa-desc").text()).toBe(DESCRIPCIONES[indice]);
    }
  });

  it("persiste el personaje y lo refleja en Inicio, Configuración y El duelo", async () => {
    const app = montar();
    await abrirConfiguracion(app);
    await elegirTarjeta(app, ".grupo-personaje .tarjeta.nivel", 4);
    const guardado = JSON.parse(window.localStorage.getItem("connect4.preferencias") ?? "{}") as {
      datos?: { personaje?: string };
    };
    expect(guardado.datos?.personaje).toBe("capitan");

    await irA(app, "Inicio");
    expect(app.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(
      "/art/medallon-capitan-original.webp",
    );
    expect(app.get(".hero-duelo .hero-jugador figcaption").text()).toBe("El Capitán");

    await irA(app, "Configuración");
    expect(elegida(app.get(".grupo-personaje"))).toBe("El Capitán");
    expect(app.get(".previa-personaje .previa-retrato").attributes("src")).toBe(RETRATOS[4]);

    await app.get(".config-previa .boton.primario").trigger("click");
    const humano = app.get(".panel-jugador.humano");
    expect(humano.get(".retrato").attributes("src")).toBe("/art/medallon-capitan-original.webp");
    expect(humano.get(".retrato").classes()).toContain("retrato-medallon");
    expect(humano.get(".retrato").attributes("alt")).toBe("Retrato de El Capitán");
    expect(humano.get(".jugador-nombre").text()).toBe("El Capitán");
  });

  it("recupera el personaje tras remontar y al continuar una partida guardada", async () => {
    const app = montar();
    await abrirConfiguracion(app);
    await elegirTarjeta(app, ".grupo-personaje .tarjeta.nivel", 1);
    await app.get(".config-previa .boton.primario").trigger("click");
    expect(app.find(".panel-jugador.humano .jugador-nombre").text()).toBe("La Ingeniera");
    expect(window.localStorage.getItem("connect4.instantanea")).not.toBeNull();

    wrapper?.unmount();
    wrapper = null;
    const otra = montar();
    expect(otra.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(
      "/art/medallon-ingeniera-original.webp",
    );
    expect(otra.get(".hero-duelo .hero-jugador figcaption").text()).toBe("La Ingeniera");
    await abrirConfiguracion(otra);
    expect(elegida(otra.get(".grupo-personaje"))).toBe("La Ingeniera");
    expect(otra.get(".previa-personaje .previa-retrato").attributes("src")).toBe(RETRATOS[1]);

    await irA(otra, "Inicio");
    await otra.get(".continuar").trigger("click");
    const humano = otra.get(".panel-jugador.humano");
    expect(humano.get(".retrato").attributes("src")).toBe("/art/medallon-ingeniera-original.webp");
    expect(humano.get(".retrato").attributes("alt")).toBe("Retrato de La Ingeniera");
    expect(humano.get(".jugador-nombre").text()).toBe("La Ingeniera");
  });

  it("acepta preferencias antiguas sin personaje y usa El Estratega", async () => {
    window.localStorage.setItem(
      "connect4.preferencias",
      JSON.stringify({
        version: 1,
        datos: {
          apariencia: "dark",
          sonido: true,
          nivel: "normal",
          modo: "clasica",
          comienza: "humano",
          ayudas: true,
        },
      }),
    );
    const app = montar();
    expect(app.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(
      "/art/medallon-estratega-original.webp",
    );
    expect(app.get(".hero-duelo .hero-jugador figcaption").text()).toBe("El Estratega");
    await abrirConfiguracion(app);
    expect(elegida(app.get(".grupo-personaje"))).toBe("El Estratega");
  });

  it("abrir una tarjeta de personaje o rival muestra su ficha sin cambiar la selección", async () => {
    const app = montar();
    await abrirConfiguracion(app);
    const personajes = app.get(".grupo-personaje");
    const rivales = app.get(".grupo-rival");
    expect(elegida(personajes)).toBe("El Estratega");
    expect(elegida(rivales)).toBe("La Mecánica");

    await personajes.findAll(".tarjeta.nivel")[1]?.trigger("click");
    expect(elegida(app.get(".grupo-personaje"))).toBe("El Estratega");
    expect(app.get(".ficha-nombre").text()).toBe("La Ingeniera");
    expect(app.find(".ficha-elegir").exists()).toBe(true);
    await app.get(".ficha-elegir").trigger("click");
    expect(elegida(app.get(".grupo-personaje"))).toBe("La Ingeniera");

    await rivales.findAll(".tarjeta.nivel")[4]?.trigger("click");
    expect(elegida(app.get(".grupo-rival"))).toBe("La Mecánica");
    expect(app.get(".ficha-nombre").text()).toBe("El Autómata");
    expect(app.get(".ficha-dificultad").text()).toBe("Dificultad: Experto");
    await app.get(".ficha-elegir").trigger("click");
    expect(elegida(app.get(".grupo-rival"))).toBe("El Autómata");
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

  it("al volver a la partida, la máquina retoma su turno", async () => {
    vi.useFakeTimers();
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    await app.findAll(".columna")[3]?.trigger("click");
    await vi.advanceTimersByTimeAsync(400);
    const inicio = app.findAll(".nav-boton").find((boton) => boton.text().includes("Inicio"));
    await inicio?.trigger("click");
    await vi.advanceTimersByTimeAsync(1200);
    const jugar = app.findAll(".nav-boton").find((boton) => boton.text().includes("Jugar"));
    await jugar?.trigger("click");
    await vi.advanceTimersByTimeAsync(1200);
    expect(app.findAll(".ficha")).toHaveLength(2);
  });

  it("la sugerencia se calcula en el gestor y se anuncia en la bandeja de estado", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    const bandeja = app.get(".mesa-mensajes");
    expect(bandeja.attributes("role")).toBe("status");
    expect(bandeja.text()).toBe("");
    const boton = app.findAll(".juego-acciones .boton").find((b) => b.text().includes("Sugerir"));
    await boton?.trigger("click");
    await new Promise((resolver) => setTimeout(resolver, 10));
    expect(app.get(".mesa-mensajes .mensaje-ayuda").text()).toContain("Prueba la columna");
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

  it("la arena coloca retrato humano, tablero con el turno encima y rival con acciones", async () => {
    vi.useFakeTimers();
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    const arena = app.get(".arena");
    const humano = arena.get(".panel-jugador.humano");
    expect(humano.get(".retrato").attributes("src")).toBe("/art/medallon-estratega-original.webp");
    expect(humano.get(".retrato").classes()).toContain("retrato-medallon");
    expect(humano.get(".retrato").attributes("width")).toBe("448");
    expect(humano.get(".retrato").attributes("alt")).toBe("Retrato de El Estratega");
    expect(humano.get(".jugador-nombre").text()).toBe("El Estratega");
    expect(humano.find(".estado").exists()).toBe(false);
    expect(humano.findAll(".jugador-datos > div")).toHaveLength(3);
    expect(arena.find(".mesa-juego .tablero-connect").exists()).toBe(true);

    const mesa = app.get(".mesa-juego");
    const estados = mesa.findAll(":scope > .estado");
    expect(estados).toHaveLength(1);
    const estado = estados[0];
    if (!estado) throw new Error("falta el indicador de turno");
    const hijos = Array.from(mesa.element.children);
    expect(hijos.indexOf(estado.element)).toBeLessThan(hijos.indexOf(mesa.get(".mesa-marco").element));
    expect(estado.text()).toBe("Tu turno");
    expect(estado.classes()).not.toContain("pensando");

    await app.findAll(".columna")[3]?.trigger("click");
    await vi.advanceTimersByTimeAsync(400);
    expect(mesa.get(".estado").text()).toBe("La máquina piensa…");
    expect(mesa.get(".estado").classes()).toContain("pensando");
    await vi.advanceTimersByTimeAsync(1200);
    expect(mesa.get(".estado").text()).toBe("Tu turno");
    expect(mesa.get(".estado").classes()).not.toContain("pensando");
    expect(app.findAll(".ficha")).toHaveLength(2);

    const rival = arena.get(".panel-jugador.rival");
    expect(rival.get(".retrato").attributes("src")).toBe("/art/medallon-normal-original.webp");
    expect(rival.get(".retrato").classes()).toContain("retrato-medallon");
    expect(rival.get(".retrato").attributes("alt")).toBe("Retrato de Normal");
    expect(rival.get(".jugador-nombre").text()).toBe("Normal");
    const acciones = rival.findAll(".juego-acciones .boton");
    expect(acciones.length).toBeGreaterThanOrEqual(2);
    const textos = acciones.map((boton) => boton.text()).join(" ");
    expect(textos).toContain("Sugerir columna");
    expect(textos).toContain("Nueva partida");
  });

  it("los avisos del tablero viven en su propia fila de la arena, con tipo y formato de placa", async () => {
    const app = montar();
    let tablero = crearTablero();
    for (const columna of [0, 1, 2]) {
      const jugada = soltar(tablero, columna, 1);
      if (!jugada) throw new Error("fixture ilegal");
      tablero = jugada.tablero;
    }
    for (const columna of [4, 5, 6]) {
      const jugada = soltar(tablero, columna, 2);
      if (!jugada) throw new Error("fixture ilegal");
      tablero = jugada.tablero;
    }
    expuesta(app).partida = {
      id: 60,
      tablero,
      turno: 1,
      estado: "jugando",
      ganador: null,
      linea: null,
      movimientos: [],
      modo: "clasica",
      nivel: "normal",
      comienza: "humano",
      ayudas: { sugerencias: 0, deshaceres: 0 },
    };
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();

    const arena = app.get(".arena");
    expect(arena.get(".mesa-juego").find(".mesa-mensajes").exists()).toBe(false);
    const mensajes = arena.findAll(":scope > .mesa-mensajes");
    expect(mensajes).toHaveLength(1);
    expect(mensajes[0]?.attributes("role")).toBe("status");
    const avisos = mensajes[0]?.findAll(".aviso") ?? [];
    expect(avisos.map((aviso) => aviso.classes())).toEqual(
      expect.arrayContaining([
        expect.arrayContaining(["aviso-victoria"]),
        expect.arrayContaining(["aviso-amenaza"]),
      ]),
    );
    expect(avisos.map((aviso) => aviso.text())).toEqual([
      "Tienes una victoria inmediata en la columna 4.",
      "La máquina ganaría en la columna 4: bloquéala.",
    ]);

    const fuente = readFileSync("src/interfaz/App.vue", "utf8");
    expect(fuente).toContain(
      'grid-template-areas:\n    "humano tablero rival"\n    ". mensajes ."\n    ". vitrina .";',
    );
    const bandeja = fuente.match(/^\.mesa-mensajes \{([^}]*)\}/m)?.[1] ?? "";
    expect(bandeja).toContain("grid-area: mensajes;");
    expect(bandeja).toContain("width: min(86%, 560px);");
    expect(bandeja).toContain("margin: clamp(12px, 1.5vw, 16px) auto 0;");
  });

  it("el diálogo de confirmación conserva la identidad CONNECT IV", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    const nueva = app
      .findAll(".juego-acciones .boton")
      .find((boton) => boton.text().includes("Nueva partida"));
    await nueva?.trigger("click");
    expect(app.find(".dialogo.confirmacion").exists()).toBe(true);
    expect(app.get(".dialogo.confirmacion .dialogo-marca").text()).toContain("CONNECT IV");
    const seguir = app.get(".dialogo.confirmacion .boton.secundario");
    expect(document.activeElement).toBe(seguir.element);
    expect(app.get(".arena").attributes("inert")).toBeDefined();
    expect(app.get(".pie").attributes("inert")).toBeDefined();
    const confirmar = app.get(".dialogo.confirmacion .boton.destructivo");
    await seguir.trigger("keydown", { key: "Tab" });
    expect(document.activeElement).toBe(confirmar.element);
    await confirmar.trigger("keydown", { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(seguir.element);
    await seguir.trigger("keydown", { key: "Escape" });
    expect(app.find(".dialogo.confirmacion").exists()).toBe(false);
    expect(app.get(".pie").attributes("inert")).toBeUndefined();
    expect(document.activeElement).toBe(nueva?.element);
  });
});

describe("resultado y progresión", () => {
  function partidaVictoriaHumana(): Partida {
    let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano", id: 50 });
    for (const columna of [0, 6, 1, 6, 2, 6, 3]) {
      const siguiente = aplicarJugada(partida, columna);
      if (!siguiente) throw new Error("fixture ilegal");
      partida = siguiente;
    }
    return partida;
  }

  function partidaDerrota(): Partida {
    let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "maquina", id: 51 });
    for (const columna of [6, 0, 6, 1, 6, 2, 6]) {
      const siguiente = aplicarJugada(partida, columna);
      if (!siguiente) throw new Error("fixture ilegal");
      partida = siguiente;
    }
    return partida;
  }

  it("la victoria humana celebra, presenta los desbloqueos y después abre el resultado", async () => {
    vi.useFakeTimers();
    const app = montar();
    const partida = partidaVictoriaHumana();
    expect(partida.estado).toBe("victoria");
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();
    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();

    expect(app.find(".dialogo.resultado").exists()).toBe(false);
    expect(app.find(".dialogo.desbloqueo").exists()).toBe(false);
    expect(app.find(".celebracion-victoria").exists()).toBe(true);
    expect(app.get(".cartel-victoria").text()).toBe("Victoria");
    const particulas = app.findAll(".celebracion-victoria .particula");
    expect(particulas.length).toBeGreaterThanOrEqual(12);
    expect(particulas.length).toBeLessThanOrEqual(16);
    expect(particulas.every((particula) => particula.attributes("aria-hidden") === "true")).toBe(true);
    expect(app.find(".mesa-juego .tablero-connect").exists()).toBe(true);
    expect(app.findAll("g.ficha.ganadora.victoria-humana")).toHaveLength(4);
    expect(window.localStorage.getItem("connect4.historial")).toContain('"resultado":"victoria"');
    expect(window.localStorage.getItem("connect4.logros")).toContain("primera_victoria");

    await vi.advanceTimersByTimeAsync(DURACION_CELEBRACION_MS - 1);
    await app.vm.$nextTick();
    expect(app.find(".celebracion-victoria").exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(1);
    await app.vm.$nextTick();
    expect(app.find(".celebracion-victoria").exists()).toBe(false);
    expect(app.find(".dialogo.resultado").exists()).toBe(false);

    const primero = app.get(".dialogo.desbloqueo");
    expect(primero.attributes("role")).toBe("dialog");
    expect(primero.attributes("aria-modal")).toBe("true");
    expect(primero.text()).toContain("Primera victoria");
    expect(primero.text()).toContain("Gana tu primera partida.");
    const imagenPrimero = primero.get("img.desbloqueo-medalla");
    expect(imagenPrimero.attributes("src")).toBe("/art/medalla-primera-victoria.webp");
    expect(imagenPrimero.attributes("alt")).toBe("");
    expect(imagenPrimero.attributes("width")).toBe("400");
    expect(imagenPrimero.attributes("height")).toBe("480");
    expect(document.activeElement).toBe(primero.element);

    await primero.get(".boton.primario").trigger("click");
    await app.vm.$nextTick();
    const segundo = app.get(".dialogo.desbloqueo");
    expect(segundo.text()).toContain("A pulso");
    expect(segundo.text()).toContain("Gana sin usar ayudas.");
    expect(segundo.get("img.desbloqueo-medalla").attributes("src")).toBe("/art/medalla-a-pulso.webp");
    expect(document.activeElement).toBe(segundo.element);

    await segundo.trigger("keydown", { key: "Escape" });
    await app.vm.$nextTick();
    expect(app.find(".dialogo.desbloqueo").exists()).toBe(false);
    expect(app.find(".dialogo.resultado").exists()).toBe(true);
    expect(app.get(".dialogo.resultado .dialogo-marca").text()).toContain("CONNECT IV");
    expect(app.get("#titulo-resultado").text()).toBe("Victoria");
    expect(window.localStorage.getItem("connect4.logros")).toContain("victoria_sin_ayudas");
  });

  it("la victoria de la máquina no celebra y abre el resultado con fichas tratadas con sobriedad", async () => {
    const app = montar();
    const partida = partidaDerrota();
    expect(partida.estado).toBe("derrota");
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();
    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();
    expect(app.find(".celebracion-victoria").exists()).toBe(false);
    expect(app.find(".cartel-victoria").exists()).toBe(false);
    expect(app.find(".particula").exists()).toBe(false);
    expect(app.find(".dialogo.desbloqueo").exists()).toBe(false);
    expect(app.find(".dialogo.resultado").exists()).toBe(true);
    expect(app.get("#titulo-resultado").text()).toBe("Derrota");
    expect(app.findAll("g.ficha.ganadora.victoria-maquina")).toHaveLength(4);
    expect(app.findAll("g.ficha.victoria-humana")).toHaveLength(0);
    expect(app.findAll(".destello-victoria")).toHaveLength(0);
    expect(app.findAll("g.ficha.victoria-maquina .halo")).toHaveLength(4);
  });

  it("presenta un desbloqueo tras una derrota antes de abrir el resultado", async () => {
    const registro = {
      fecha: "2026-12-18T10:00:00.000Z",
      modo: "clasica",
      nivel: "normal",
      resultado: "derrota",
      duracionMs: 60_000,
      movimientos: 14,
      ayudas: 0,
      serie: null,
    };
    window.localStorage.setItem(
      "connect4.historial",
      JSON.stringify({ version: 1, datos: Array.from({ length: 9 }, () => registro) }),
    );
    const app = montar();
    const partida = partidaDerrota();
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();
    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();
    expect(app.find(".celebracion-victoria").exists()).toBe(false);
    const dialogo = app.get(".dialogo.desbloqueo");
    expect(dialogo.text()).toContain("Veterano");
    expect(dialogo.text()).toContain("Completa diez partidas.");
    expect(document.activeElement).toBe(dialogo.element);
    await dialogo.get(".boton.primario").trigger("click");
    await app.vm.$nextTick();
    expect(app.find(".dialogo.desbloqueo").exists()).toBe(false);
    expect(app.find(".dialogo.resultado").exists()).toBe(true);
  });

  it("la vitrina del duelo sigue el estado real y resplandece solo cuando queda visible", async () => {
    vi.useFakeTimers();
    const app = montar();
    const partida = partidaVictoriaHumana();
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();

    const vitrina = () => app.get(".vitrina");
    expect(app.find(".arena .vitrina").exists()).toBe(true);
    expect(vitrina().findAll(".vitrina-logro")).toHaveLength(8);
    expect(vitrina().findAll(".vitrina-logro.desbloqueada")).toHaveLength(0);
    expect(vitrina().get(".vitrina-contador").text()).toContain("0 / 8");

    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();

    expect(vitrina().findAll(".vitrina-logro.desbloqueada")).toHaveLength(2);
    expect(vitrina().get(".vitrina-contador").text()).toContain("2 / 8");
    expect(app.findAll(".vitrina-logro.resplandor")).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(DURACION_CELEBRACION_MS);
    await app.vm.$nextTick();
    expect(app.find(".dialogo.desbloqueo").exists()).toBe(true);
    expect(app.findAll(".vitrina-logro.resplandor")).toHaveLength(0);

    await app.get(".dialogo.desbloqueo .boton.primario").trigger("click");
    await app.vm.$nextTick();
    await app.get(".dialogo.desbloqueo").trigger("keydown", { key: "Escape" });
    await app.vm.$nextTick();
    expect(app.find(".dialogo.resultado").exists()).toBe(true);
    expect(app.findAll(".vitrina-logro.resplandor")).toHaveLength(0);

    await app.get(".dialogo.resultado .boton.fantasma").trigger("click");
    await app.vm.$nextTick();
    const resaltados = app.findAll(".vitrina-logro.resplandor");
    expect(resaltados).toHaveLength(2);
    expect(resaltados.map((item) => item.get(".vitrina-tooltip-nombre").text())).toEqual([
      "Primera victoria",
      "A pulso",
    ]);

    await vi.advanceTimersByTimeAsync(DURACION_RESPLANDOR_MS);
    await app.vm.$nextTick();
    expect(app.findAll(".vitrina-logro.resplandor")).toHaveLength(0);
  });

  it("no muestra la presentación de desbloqueo al cargar logros ya persistidos", async () => {
    window.localStorage.setItem(
      "connect4.logros",
      JSON.stringify({ version: 1, datos: ["primera_victoria", "victoria_sin_ayudas"] }),
    );
    const app = montar();
    await app.vm.$nextTick();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    expect(app.find(".dialogo.desbloqueo").exists()).toBe(false);
    expect(app.find(".velo").exists()).toBe(false);
    expect(app.text()).not.toContain("Nueva condecoración");
  });

  it("con el sonido desactivado no construye AudioContext al celebrar ni al desbloquear", async () => {
    vi.useFakeTimers();
    const global = globalThis as { AudioContext?: unknown };
    const original = global.AudioContext;
    const crearContexto = vi.fn();
    global.AudioContext = crearContexto;
    try {
      const app = montar();
      await app.get('.acciones-cabecera .boton-icono[aria-label="Sonido"]').trigger("click");
      expuesta(app).partida = partidaVictoriaHumana();
      expuesta(app).vista = "juego";
      await app.vm.$nextTick();
      expuesta(app).finalizarPartida();
      await app.vm.$nextTick();
      await vi.advanceTimersByTimeAsync(DURACION_CELEBRACION_MS);
      await app.vm.$nextTick();
      expect(app.find(".dialogo.desbloqueo").exists()).toBe(true);
      expect(crearContexto).not.toHaveBeenCalled();
    } finally {
      if (original === undefined) delete global.AudioContext;
      else global.AudioContext = original;
    }
  });

  it("sin historial, progreso muestra el estado inicial con una acción", async () => {
    const app = montar();
    const botonProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await botonProgreso?.trigger("click");
    expect(app.find(".vacio").exists()).toBe(true);
    expect(app.get(".vacio .boton.primario").element).toBeTruthy();
  });

  it("con historial guardado, progreso deriva KPIs y medallas reales", async () => {
    window.localStorage.setItem(
      "connect4.historial",
      JSON.stringify({
        version: 1,
        datos: [
          registroHistorial("victoria", 14, "normal", 0, 2),
          registroHistorial("derrota", 14, "experto"),
        ],
      }),
    );
    const app = montar();
    const botonProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await botonProgreso?.trigger("click");
    const valores = app.findAll(".kpi dd").map((dd) => dd.text());
    expect(valores[0]).toBe("2");
    expect(valores[1]).toBe("1");
    expect(valores[2]).toBe("50 %");
    expect(valores[3]).toBe("1");
    expect(valores[4]).toBe("0");
    expect(valores[5]).toBe("1:00");
    expect(valores[6]).toBe("1");
    expect(app.findAll(".historial-fila")).toHaveLength(2);
    expect(app.findAll(".medalla").length).toBeGreaterThan(5);
  });

  it("sin duraciones registradas, progreso no muestra duración media", async () => {
    const app = await abrirProgresoCon([{ ...registroHistorial("victoria", 10), duracionMs: 0 }]);
    const etiquetas = app.findAll(".kpi dt").map((dt) => dt.text());
    expect(etiquetas).toContain("Racha actual");
    expect(etiquetas).toContain("Con ayudas");
    expect(etiquetas).not.toContain("Duración media");
  });

  function registroHistorial(
    resultado: "victoria" | "derrota" | "empate",
    movimientos: number,
    nivel = "normal",
    indice = 0,
    ayudas = 0,
  ) {
    return {
      fecha: `2026-12-${String((indice % 28) + 1).padStart(2, "0")}T10:00:00.000Z`,
      modo: "clasica",
      nivel,
      resultado,
      duracionMs: 60_000 + indice * 1000,
      movimientos,
      ayudas,
      serie: null,
    };
  }

  async function abrirProgresoCon(datos: unknown[]): Promise<VueWrapper> {
    window.localStorage.setItem("connect4.historial", JSON.stringify({ version: 1, datos }));
    const app = montar();
    const botonProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await botonProgreso?.trigger("click");
    return app;
  }

  it("el historial muestra columnas y movimientos y no pagina con ocho partidas o menos", async () => {
    const datos = Array.from({ length: 8 }, (_, indice) =>
      registroHistorial("victoria", indice + 1, "normal", indice),
    );
    const app = await abrirProgresoCon(datos);
    expect(app.findAll(".historial-fila")).toHaveLength(8);
    expect(app.find(".historial-paginacion").exists()).toBe(false);
    expect(app.get(".historial-cabecera").text()).toContain("Duración");
    expect(app.get(".historial-cabecera").text()).toContain("Movimientos");
    const filas = app.findAll(".historial-fila");
    expect(filas[0]?.get(".historial-duracion").text()).toBe("1:07");
    expect(filas[0]?.get(".historial-movimientos").text()).toBe("8");
    expect(filas[0]?.find(".resultado-chip").exists()).toBe(true);
    expect(filas[0]?.find(".historial-nivel").exists()).toBe(true);
    expect(filas[0]?.find(".historial-modo").exists()).toBe(true);
    expect(filas[0]?.find(".historial-fecha").exists()).toBe(true);
  });

  it("el historial pagina todo el recorrido con extremos deshabilitados e indicador accesible", async () => {
    const datos = Array.from({ length: 10 }, (_, indice) =>
      registroHistorial("victoria", indice + 1, "normal", indice),
    );
    const app = await abrirProgresoCon(datos);
    const movimientos = () =>
      app.findAll(".historial-fila").map((fila) => Number(fila.get(".historial-movimientos").text()));
    const boton = (nombre: string) =>
      app.findAll(".historial-paginacion button").find((b) => b.text() === nombre);

    expect(movimientos()).toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
    expect(app.get(".historial-pagina").text()).toBe("Página 1 de 2");
    expect(boton("Anterior")?.attributes("disabled")).toBeDefined();
    expect(boton("Siguiente")?.attributes("disabled")).toBeUndefined();

    await boton("Siguiente")?.trigger("click");
    expect(movimientos()).toEqual([2, 1]);
    expect(app.get(".historial-pagina").text()).toBe("Página 2 de 2");
    expect(app.get(".sr-only").text()).toBe("Página 2 de 2");
    expect(boton("Anterior")?.attributes("disabled")).toBeUndefined();
    expect(boton("Siguiente")?.attributes("disabled")).toBeDefined();

    await boton("Anterior")?.trigger("click");
    expect(movimientos()).toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
    expect(app.get(".historial-pagina").text()).toBe("Página 1 de 2");
    expect(app.get(".sr-only").text()).toBe("Página 1 de 2");
  });

  it("el filtro por resultado reduce el historial, reinicia la página y Todas lo recupera", async () => {
    const datos = [
      ...Array.from({ length: 9 }, (_, indice) =>
        registroHistorial("victoria", indice + 1, "normal", indice),
      ),
      ...Array.from({ length: 3 }, (_, indice) =>
        registroHistorial("derrota", 20 + indice, "normal", indice + 9),
      ),
    ];
    const app = await abrirProgresoCon(datos);
    const filtro = (nombre: string) =>
      app.findAll(".historial-filtro button").find((b) => b.text() === nombre);
    const siguiente = () => app.findAll(".historial-paginacion button").find((b) => b.text() === "Siguiente");
    const movimientos = () =>
      app.findAll(".historial-fila").map((fila) => Number(fila.get(".historial-movimientos").text()));

    expect(app.get(".historial-pagina").text()).toBe("Página 1 de 2");
    await siguiente()?.trigger("click");
    expect(app.get(".historial-pagina").text()).toBe("Página 2 de 2");

    await filtro("Victorias")?.trigger("click");
    expect(filtro("Victorias")?.attributes("aria-pressed")).toBe("true");
    expect(app.get(".historial-pagina").text()).toBe("Página 1 de 2");
    expect(app.findAll(".historial-fila")).toHaveLength(8);
    expect(app.findAll(".resultado-chip").every((chip) => chip.text() === "Victorias")).toBe(true);

    await filtro("Derrotas")?.trigger("click");
    expect(app.find(".historial-paginacion").exists()).toBe(false);
    expect(movimientos()).toEqual([22, 21, 20]);

    await filtro("Todas")?.trigger("click");
    expect(app.get(".historial-pagina").text()).toBe("Página 1 de 2");
    expect(app.findAll(".historial-fila")).toHaveLength(8);
    expect(movimientos()).toEqual([22, 21, 20, 9, 8, 7, 6, 5]);
  });

  it("el filtro sin coincidencias muestra el estado vacío del historial", async () => {
    const datos = [
      registroHistorial("victoria", 1, "normal", 0),
      registroHistorial("victoria", 2, "normal", 1),
    ];
    const app = await abrirProgresoCon(datos);
    const derrotas = app.findAll(".historial-filtro button").find((b) => b.text() === "Derrotas");
    await derrotas?.trigger("click");
    expect(app.get(".historial-vacio").text()).toBe("No hay partidas con este resultado.");
    expect(app.findAll(".historial-fila")).toHaveLength(0);
  });
});

describe("fichas narrativas", () => {
  it("abre la ficha desde la portada, navega, elige y devuelve el foco", async () => {
    const app = montar();
    const botones = app.findAll(".protagonistas-panel.personalidades .protagonista-marco");
    expect(botones).toHaveLength(5);
    const ingeniera = botones[1]!;
    expect(ingeniera.attributes("aria-haspopup")).toBe("dialog");
    expect(ingeniera.attributes("aria-label")).toBe("Abrir ficha de La Ingeniera");
    (ingeniera.element as HTMLElement).focus();
    await ingeniera.trigger("click");

    const dialogo = app.get(".ficha-dialogo");
    expect(dialogo.attributes("role")).toBe("dialog");
    expect(dialogo.attributes("aria-modal")).toBe("true");
    expect(app.get(".ficha-nombre").text()).toBe("La Ingeniera");
    expect(app.get(".ficha-subtitulo").text()).toBe("La precisión convertida en arte.");
    expect(app.get(".ficha-historia").text()).toContain("talleres de Manchester");
    expect(app.get(".ficha-cita").text()).toContain("Incluso la estrategia");
    expect(app.find(".ficha-dificultad").exists()).toBe(false);
    expect(app.get("main").attributes("inert")).toBeDefined();
    expect(app.get(".cabecera").attributes("inert")).toBeDefined();
    expect(document.activeElement).toBe(dialogo.element);

    await app.get(".ficha-nav-siguiente").trigger("click");
    expect(app.get(".ficha-nombre").text()).toBe("El Profesor");
    await app.get(".ficha-dialogo").trigger("keydown", { key: "ArrowLeft" });
    expect(app.get(".ficha-nombre").text()).toBe("La Ingeniera");
    await app.get(".ficha-dialogo").trigger("keydown", { key: "Escape" });
    expect(app.find(".ficha-dialogo").exists()).toBe(false);
    expect(app.get("main").attributes("inert")).toBeUndefined();
    expect(document.activeElement).toBe(ingeniera.element);

    await ingeniera.trigger("click");
    await app.get(".ficha-elegir").trigger("click");
    expect(app.find(".ficha-dialogo").exists()).toBe(false);
    expect(
      app.get(".protagonistas-panel.personalidades .protagonista.seleccionado .protagonista-nombre").text(),
    ).toBe("La Ingeniera");
  });

  it("usa los nuevos iconos victorianos en cierre, navegación y elegir de la ficha", async () => {
    const app = montar();
    await app.findAll(".protagonistas-panel.personalidades .protagonista-marco")[0]!.trigger("click");
    expect(app.get(".ficha-cerrar img").attributes("src")).toBe("/art/icono-cerrar.webp");
    expect(app.get(".ficha-nav-anterior img").attributes("src")).toBe("/art/icono-anterior.webp");
    expect(app.get(".ficha-nav-siguiente img").attributes("src")).toBe("/art/icono-siguiente.webp");
    expect(app.get(".ficha-elegir img").attributes("src")).toBe("/art/icono-confirmar.webp");
  });

  it("la ficha de El Estratega usa la ilustración de cuerpo entero entregada", async () => {
    const app = montar();
    await app.findAll(".protagonistas-panel.personalidades .protagonista-marco")[0]!.trigger("click");
    const imagen = app.get(".ficha-imagen");
    expect(imagen.attributes("src")).toBe("/art/ficha-personaje-estratega-original.webp");
    expect(imagen.classes()).toContain("ficha-imagen-cuerpo");
    expect(imagen.attributes("width")).toBe("1024");
    expect(imagen.attributes("height")).toBe("1536");
    await app.get(".ficha-nav-siguiente").trigger("click");
    const siguiente = app.get(".ficha-imagen");
    expect(siguiente.attributes("src")).toBe("/art/ficha-personaje-ingeniera-original.webp");
    expect(siguiente.classes()).toContain("ficha-imagen-cuerpo");
    expect(siguiente.attributes("width")).toBe("1024");
    expect(siguiente.attributes("height")).toBe("1536");
  });

  it("presenta la ficha del rival con su dificultad y elegir cambia el adversario", async () => {
    const app = montar();
    const rivales = app.findAll(".protagonistas-panel.adversarios .protagonista-marco");
    await rivales[2]!.trigger("click");
    expect(app.get(".ficha-nombre").text()).toBe("La Mecánica");
    expect(app.get(".ficha-dificultad").text()).toBe("Dificultad: Normal");
    expect(app.get(".ficha-imagen").attributes("src")).toBe("/art/ficha-rival-normal-original.webp");
    expect(app.get(".ficha-imagen").classes()).toContain("ficha-imagen-cuerpo");
    expect(app.get(".ficha-imagen").attributes("width")).toBe("1024");
    await app.get(".ficha-elegir").trigger("click");
    expect(
      app.get(".protagonistas-panel.adversarios .protagonista.seleccionado .protagonista-nombre").text(),
    ).toBe("La Mecánica");
    expect(
      app.get(".protagonistas-panel.adversarios .protagonista.seleccionado .protagonista-nivel").text(),
    ).toBe("Normal");
  });

  it("abre la ficha desde la previa de Configuración y desde el duelo sin acción de elegir", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    await app.get(".previa-personaje .previa-ficha").trigger("click");
    expect(app.get(".ficha-nombre").text()).toBe("El Estratega");
    expect(app.find(".ficha-elegir").exists()).toBe(true);
    await app.get(".ficha-cerrar").trigger("click");
    expect(app.find(".ficha-dialogo").exists()).toBe(false);

    await app.get(".config-previa .boton.primario").trigger("click");
    const retrato = app.get(".panel-jugador.humano .retrato-ficha");
    expect(retrato.attributes("aria-haspopup")).toBe("dialog");
    await retrato.trigger("click");
    expect(app.get(".ficha-nombre").text()).toBe("El Estratega");
    expect(app.find(".ficha-elegir").exists()).toBe(false);
    await app.get(".ficha-dialogo").trigger("keydown", { key: "Escape" });
    expect(app.find(".ficha-dialogo").exists()).toBe(false);
  });
});

describe("condecoraciones por personaje", () => {
  it("el selector de Progreso reevalúa las condecoraciones sobre el historial del personaje elegido", async () => {
    const datos = [
      {
        fecha: "2026-12-01T10:00:00.000Z",
        modo: "clasica",
        nivel: "experto",
        personaje: "capitan",
        resultado: "victoria",
        duracionMs: 60000,
        movimientos: 9,
        ayudas: 0,
        serie: null,
      },
      {
        fecha: "2026-12-02T10:00:00.000Z",
        modo: "clasica",
        nivel: "normal",
        personaje: "capitan",
        resultado: "derrota",
        duracionMs: 60000,
        movimientos: 12,
        ayudas: 0,
        serie: null,
      },
    ];
    window.localStorage.setItem("connect4.historial", JSON.stringify({ version: 1, datos }));
    window.localStorage.setItem(
      "connect4.logros",
      JSON.stringify({
        version: 1,
        datos: {
          estratega: [],
          ingeniera: [],
          profesor: [],
          aristocrata: [],
          capitan: ["primera_victoria", "victoria_experto"],
        },
      }),
    );
    const app = montar();
    const navProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await navProgreso?.trigger("click");
    expect(app.findAll(".logros-personajes button")).toHaveLength(5);
    expect(app.get(".logros .panel-descripcion").text()).toBe("El Estratega: 0 de 8 desbloqueadas.");
    expect(app.findAll(".logros .medalla.desbloqueada")).toHaveLength(0);
    const capitan = app.findAll(".logros-personajes button").find((boton) => boton.text() === "El Capitán");
    expect(capitan?.attributes("aria-pressed")).toBe("false");
    await capitan?.trigger("click");
    expect(app.get(".logros .panel-descripcion").text()).toBe("El Capitán: 2 de 8 desbloqueadas.");
    expect(app.findAll(".logros .medalla.desbloqueada")).toHaveLength(2);
    expect(capitan?.attributes("aria-pressed")).toBe("true");
  });

  it("una partida con La Ingeniera anota su personaje y desbloquea solo sus condecoraciones", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    await elegirTarjeta(app, ".grupo-personaje .tarjeta.nivel", 1);
    await app.get(".config-previa .boton.primario").trigger("click");
    let partida = crearPartida({ modo: "clasica", nivel: "normal", comienza: "humano", id: 90 });
    for (const columna of [0, 6, 1, 6, 2, 6, 3]) {
      const siguiente = aplicarJugada(partida, columna);
      if (!siguiente) throw new Error("fixture ilegal");
      partida = siguiente;
    }
    expuesta(app).partida = partida;
    expuesta(app).vista = "juego";
    await app.vm.$nextTick();
    expuesta(app).finalizarPartida();
    await app.vm.$nextTick();
    const historial = JSON.parse(window.localStorage.getItem("connect4.historial") ?? "{}");
    expect(historial.datos[0].personaje).toBe("ingeniera");
    const logros = JSON.parse(window.localStorage.getItem("connect4.logros") ?? "{}");
    expect(logros.datos.ingeniera).toEqual(
      expect.arrayContaining(["primera_victoria", "victoria_sin_ayudas"]),
    );
    expect(logros.datos.estratega).toEqual([]);
    expect(logros.datos.capitan).toEqual([]);
  });

  it("conserva el historial antiguo sin personaje bajo El Estratega", async () => {
    const datos = [
      {
        fecha: "2026-12-01T10:00:00.000Z",
        modo: "clasica",
        nivel: "normal",
        resultado: "victoria",
        duracionMs: 60000,
        movimientos: 9,
        ayudas: 0,
        serie: null,
      },
    ];
    window.localStorage.setItem("connect4.historial", JSON.stringify({ version: 1, datos }));
    window.localStorage.setItem(
      "connect4.logros",
      JSON.stringify({ version: 1, datos: ["primera_victoria"] }),
    );
    const app = montar();
    const vitrina = app.get(".inicio-honores .vitrina");
    expect(vitrina.findAll(".vitrina-logro.desbloqueada")).toHaveLength(1);
    expect(vitrina.get(".vitrina-pie .inicio-honores-contador").text()).toBe(
      "El Estratega: 1 de 8 condecoraciones conseguidas.",
    );
  });
});

describe("cabeceras de sección", () => {
  async function irA(app: VueWrapper, texto: string): Promise<void> {
    const boton = app.findAll(".nav-boton").find((opcion) => opcion.text().includes(texto));
    await boton?.trigger("click");
  }

  it("Configuración usa la cabecera común con su título, descripción e icono", async () => {
    const app = montar();
    await irA(app, "Configuración");
    const cabecera = app.get(".cabecera-seccion");
    expect(app.findAll(".cabecera-seccion")).toHaveLength(1);
    expect(cabecera.get("h1#titulo-configuracion").text()).toBe("Prepara la partida");
    expect(cabecera.get(".cabecera-seccion-descripcion").text()).toBe(
      "Elige tu personaje, adversario, modalidad y ayudas de juego.",
    );
    expect(cabecera.get("img.cabecera-seccion-icono").attributes("src")).toBe(
      "/art/icono-configuracion.webp",
    );
    expect(cabecera.text()).not.toContain("Capítulo");
    expect(app.find(".config-rejilla").exists()).toBe(true);
  });

  it("Academia usa la cabecera común y muestra las ocho portadas", async () => {
    const app = montar();
    await irA(app, "Academia");
    const cabecera = app.get(".cabecera-seccion");
    expect(app.findAll(".cabecera-seccion")).toHaveLength(1);
    expect(cabecera.get("h1#titulo-academia").text()).toBe("Academia de Estrategia");
    expect(cabecera.get(".cabecera-seccion-descripcion").text()).toBe(
      "Ocho tratados con demostraciones y ejercicios interactivos.",
    );
    expect(cabecera.get("img.cabecera-seccion-icono").attributes("src")).toBe("/art/icono-academia.webp");
    expect(app.findAll(".academia-catalogo .libro")).toHaveLength(8);
  });

  it("Progreso usa la cabecera común con su título, descripción e icono", async () => {
    const app = montar();
    await irA(app, "Progreso");
    const cabecera = app.get(".cabecera-seccion");
    expect(app.findAll(".cabecera-seccion")).toHaveLength(1);
    expect(cabecera.get("h1#titulo-progreso").text()).toBe("Tu progreso");
    expect(cabecera.get(".cabecera-seccion-descripcion").text()).toBe(
      "Consulta tus estadísticas, victorias y condecoraciones.",
    );
    expect(cabecera.get("img.cabecera-seccion-icono").attributes("src")).toBe("/art/icono-progreso.webp");
    expect(cabecera.text()).not.toContain("Capítulo");
  });
});

describe("cabecera y diálogos", () => {
  it("eleva la vista del duelo con diálogo por encima de la cabecera", () => {
    const fuente = readFileSync("src/interfaz/App.vue", "utf8");
    const cabecera = fuente.match(/^\.cabecera \{([^}]*)\}/m)?.[1] ?? "";
    expect(cabecera).toMatch(/z-index: 20;/);
    const vista = fuente.match(/\.vista:has\(\.velo\) \{([^}]*)\}/)?.[1] ?? "";
    expect(vista).toContain("z-index: 70;");
  });

  it("replica la geometría de cabecera y menú de Jade VI con las acciones dentro del contenedor", () => {
    const fuente = readFileSync("src/interfaz/App.vue", "utf8");
    const cartela = fuente.match(/^\.marca-cartela \{([^}]*)\}/m)?.[1] ?? "";
    expect(cartela).toContain("width: min(430px, 70vw, 36vh);");
    expect(cartela).toContain("aspect-ratio: 442 / 236;");
    expect(cartela).toContain("padding-block: clamp(0.5rem, 1vw, 0.85rem);");
    const imagen = fuente.match(/^\.marca-imagen \{([^}]*)\}/m)?.[1] ?? "";
    expect(imagen).toContain("aspect-ratio: 442 / 236;");
    expect(imagen).toContain("transform: scale(1.06);");
    const barra = fuente.match(/^\.cabecera-barra-interior \{([^}]*)\}/m)?.[1] ?? "";
    expect(barra).toContain("min-height: 54px;");
    expect(barra).toContain("padding-block: 5px;");
    const boton = fuente.match(/^\.nav-boton \{([^}]*)\}/m)?.[1] ?? "";
    expect(boton).toContain("min-height: 44px;");
    expect(boton).toContain("font-size: 0.95rem;");
    const iconoNav = fuente.match(/^\.nav-boton \.icono \{([^}]*)\}/m)?.[1] ?? "";
    expect(iconoNav).toContain("width: 24px;");
    expect(iconoNav).toContain("height: 24px;");
    const acciones = fuente.match(/^\.acciones-cabecera \{([^}]*)\}/m)?.[1] ?? "";
    expect(acciones).toContain("position: absolute;");
    expect(acciones).toContain("right: 0;");
    const barraMenu = fuente.match(/^\.cabecera-barra \{([^}]*)\}/m)?.[1] ?? "";
    expect(barraMenu).toContain("background-color: #1b4a46;");
    expect(barraMenu).toContain("background-image: var(--c4-cuero-imagen);");
    expect(barraMenu).toContain("background-repeat: repeat;");
    expect(barraMenu).toContain("background-size: var(--c4-cuero-tamano);");
    expect(barraMenu).toContain("background-blend-mode: var(--c4-cuero-mezcla);");
    expect(barraMenu).not.toContain("linear-gradient(");
    expect(barraMenu).not.toContain("--c4-cuero-luz");
    expect(barra).toContain("width: min(100% - 2rem, 1180px);");
  });
});

describe("comportamiento de aplicación", () => {
  it("bloquea el menú contextual del navegador en toda la aplicación", () => {
    const app = montar();
    const evento = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    app.get(".hero").element.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
  });
});

describe("escena del Duelo", () => {
  it("ancla la capa de fondo a un viewport estable durante la partida", () => {
    const fuente = readFileSync("src/interfaz/App.vue", "utf8");
    const escena = fuente.match(/^\.escena-juego \{([^}]*)\}/m)?.[1] ?? "";
    expect(escena).toContain("min-height: 100svh;");
    const capa = fuente.match(/^\.escena-juego::before \{([^}]*)\}/m)?.[1] ?? "";
    expect(capa).toContain("inset: 0 0 auto 0;");
    expect(capa).toContain("height: 100%;");
    expect(capa).toContain("max-height: 100svh;");
    expect(capa).toContain("background-image: var(--c4-escena-juego);");
  });
});

describe("textura de cuero de portada", () => {
  it("se aplica a los paneles de personalidades y adversarios con texto legible y sin deformar", () => {
    const fuente = readFileSync("src/interfaz/App.vue", "utf8");
    const comun =
      (fuente.split("/* Cuero teñido de prueba limitada")[1] ?? "").split(".protagonistas-pie {")[0] ?? "";
    expect(comun).toContain(".aplicacion .protagonistas-panel.personalidades,");
    expect(comun).toContain(".aplicacion .protagonistas-panel.adversarios {");
    expect(comun).toContain("var(--c4-cuero-tamano)");
    expect(comun).toContain("var(--c4-cuero-luz)");
    expect(comun).toContain("var(--c4-cuero-degradado)");
    expect(comun).toContain("background-repeat: repeat, no-repeat, no-repeat");
    expect(comun).toContain("var(--c4-cuero-mezcla), normal, normal");
    expect(comun).not.toContain("background-color: transparent");
    expect(comun).toContain("background-color: var(--c4-cuero-personaje-fondo);");
    expect(comun).toContain("background-color: var(--c4-cuero-adversario-fondo);");
    expect(comun).toContain("var(--c4-cuero-personaje-degradado)");
    expect(comun).toContain("var(--c4-cuero-adversario-degradado)");
    expect(comun).not.toContain("linear-gradient(");
    for (const selector of [
      ".protagonistas-texto h3",
      ".protagonistas-texto p",
      ".protagonista-nombre",
      ".protagonista-nivel",
    ]) {
      expect(comun, selector).toContain(selector);
    }
    expect(comun).toContain("color: var(--c4-cuero-texto);");
    expect(comun).toContain("color: var(--c4-cuero-texto-suave);");
  });
});
