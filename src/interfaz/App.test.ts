// @vitest-environment jsdom
/**
 * Pruebas de integración de la App (jsdom): portada, preferencias,
 * configuración, partida contra la máquina, recuperación tras recarga,
 * progresión y diálogo de resultado con datos reales.
 */
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aplicarJugada, crearPartida, type Partida } from "../dominio/index.ts";
import App, {
  CIELOS_CABECERA,
  DURACION_CELEBRACION_MS,
  DURACION_RESPLANDOR_MS,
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
    expect(app.get("#titulo-inicio").text().length).toBeGreaterThan(10);
    expect(app.findAll(".tarjeta.modo")).toHaveLength(4);
    expect(app.get(".navegacion").element).toBeTruthy();
    const botonesNav = app.findAll(".nav-boton");
    expect(botonesNav).toHaveLength(5);
    expect(botonesNav[2]?.text()).toContain("Academia");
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

  it("el inicio cuida la escena y presenta los cinco adversarios en orden", async () => {
    const app = montar();
    expect(app.get(".hero-duelo img").attributes("src")).toBe("/art/personaje-0-original.webp");
    expect(app.get(".hero-duelo figcaption").text()).toBe("El Estratega");
    const retratos = app.findAll(".rejilla-rivales .rival-mini img").map((img) => img.attributes("src"));
    expect(retratos).toEqual([
      "/art/rival-0-original.webp",
      "/art/rival-1-original.webp",
      "/art/rival-2-original.webp",
      "/art/rival-3-original.webp",
      "/art/rival-4-original.webp",
    ]);
    const nombres = app.findAll(".rejilla-rivales .rival-mini span").map((span) => span.text());
    expect(nombres).toEqual(["Principiante", "Fácil", "Normal", "Difícil", "Experto"]);
    expect(app.findAll(".rival-mini strong").map((nombre) => nombre.text())).toEqual([
      "El Aprendiz",
      "El Relojero",
      "La Ingeniera",
      "El Inventor",
      "El Autómata",
    ]);
    await app.findAll(".rejilla-rivales .rival-mini")[4]?.trigger("click");
    expect(app.find("#titulo-configuracion").exists()).toBe(true);
    expect(app.get(".config-previa .previa-rival .previa-retrato").attributes("src")).toBe(
      "/art/rival-4-original.webp",
    );
  });

  it("tiene una región de anuncios accesible", () => {
    const app = montar();
    const region = app.get('[aria-live="polite"]');
    expect(region.classes()).toContain("sr-only");
  });

  it("no ofrece cambio de idioma y persiste el resto de preferencias", async () => {
    const app = montar();
    expect(app.find(".boton-idioma").exists()).toBe(false);
    expect(app.get("#titulo-inicio").text()).toBe("Cuatro en línea contra la máquina.");
    await app.get('.acciones-cabecera .boton-icono[aria-label="Sonido"]').trigger("click");
    const guardado = window.localStorage.getItem("connect4.preferencias");
    expect(guardado).toContain('"sonido":false');
    expect(guardado).not.toContain('"idioma"');
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    const leyendas = app.findAll(".configuracion legend").map((leyenda) => leyenda.text());
    expect(leyendas).not.toContain("Idioma");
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
});

describe("configuración", () => {
  it("muestra los cinco niveles con descripción y arranca con el elegido", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.secundario").trigger("click");
    const niveles = app.findAll(".grupo-rival .tarjeta.nivel");
    expect(niveles).toHaveLength(5);
    for (const nivel of niveles) expect(nivel.text().length).toBeGreaterThan(10);
    await niveles[4]?.get("input").setValue(true);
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
    await app.findAll(".grupo-rival .tarjeta.nivel")[4]?.get("input").setValue(true);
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
      expect(tarjeta.get("input").attributes("type")).toBe("radio");
      expect(tarjeta.get("input").attributes("name")).toBe("personaje");
    }
    expect(grupo.get("input:checked").attributes("value")).toBe("estratega");

    for (const [indice, nombre] of NOMBRES.entries()) {
      await tarjetas[indice]?.get("input").setValue(true);
      expect(grupo.get("input:checked").attributes("value")).toBe(
        ["estratega", "ingeniera", "profesor", "aristocrata", "capitan"][indice],
      );
      expect(app.get(".previa-personaje .previa-retrato").attributes("src")).toBe(RETRATOS[indice]);
      expect(app.get(".previa-personaje .previa-retrato").attributes("alt")).toBe(`Retrato de ${nombre}`);
      expect(app.get(".previa-personaje .previa-nombre").text()).toBe(nombre);
      expect(app.get(".previa-personaje .previa-desc").text()).toBe(DESCRIPCIONES[indice]);
    }
  });

  it("persiste el personaje y lo refleja en Inicio, Configuración y El duelo", async () => {
    const app = montar();
    await abrirConfiguracion(app);
    await app.findAll(".grupo-personaje .tarjeta.nivel")[4]?.get("input").setValue(true);
    const guardado = JSON.parse(window.localStorage.getItem("connect4.preferencias") ?? "{}") as {
      datos?: { personaje?: string };
    };
    expect(guardado.datos?.personaje).toBe("capitan");

    await irA(app, "Inicio");
    expect(app.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(RETRATOS[4]);
    expect(app.get(".hero-duelo .hero-jugador figcaption").text()).toBe("El Capitán");

    await irA(app, "Configuración");
    expect(app.get(".grupo-personaje input:checked").attributes("value")).toBe("capitan");
    expect(app.get(".previa-personaje .previa-retrato").attributes("src")).toBe(RETRATOS[4]);

    await app.get(".config-previa .boton.primario").trigger("click");
    const humano = app.get(".panel-jugador.humano");
    expect(humano.get(".retrato").attributes("src")).toBe(RETRATOS[4]);
    expect(humano.get(".retrato").attributes("alt")).toBe("Retrato de El Capitán");
    expect(humano.get(".jugador-nombre").text()).toBe("El Capitán");
  });

  it("recupera el personaje tras remontar y al continuar una partida guardada", async () => {
    const app = montar();
    await abrirConfiguracion(app);
    await app.findAll(".grupo-personaje .tarjeta.nivel")[1]?.get("input").setValue(true);
    await app.get(".config-previa .boton.primario").trigger("click");
    expect(app.find(".panel-jugador.humano .jugador-nombre").text()).toBe("La Ingeniera");
    expect(window.localStorage.getItem("connect4.instantanea")).not.toBeNull();

    wrapper?.unmount();
    wrapper = null;
    const otra = montar();
    expect(otra.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(RETRATOS[1]);
    expect(otra.get(".hero-duelo .hero-jugador figcaption").text()).toBe("La Ingeniera");
    await abrirConfiguracion(otra);
    expect(otra.get(".grupo-personaje input:checked").attributes("value")).toBe("ingeniera");
    expect(otra.get(".previa-personaje .previa-retrato").attributes("src")).toBe(RETRATOS[1]);

    await irA(otra, "Inicio");
    await otra.get(".continuar").trigger("click");
    const humano = otra.get(".panel-jugador.humano");
    expect(humano.get(".retrato").attributes("src")).toBe(RETRATOS[1]);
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
    expect(app.get(".hero-duelo .hero-jugador img").attributes("src")).toBe(RETRATOS[0]);
    expect(app.get(".hero-duelo .hero-jugador figcaption").text()).toBe("El Estratega");
    await abrirConfiguracion(app);
    expect(app.get(".grupo-personaje input:checked").attributes("value")).toBe("estratega");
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

  it("la sugerencia se calcula en el gestor y muestra la columna", async () => {
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    const boton = app.findAll(".juego-acciones .boton").find((b) => b.text().includes("Sugerir"));
    await boton?.trigger("click");
    await new Promise((resolver) => setTimeout(resolver, 10));
    expect(app.get(".mensaje-ayuda").text()).toContain("Prueba la columna");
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

  it("la arena coloca retrato humano y estado, tablero y rival con acciones", async () => {
    vi.useFakeTimers();
    const app = montar();
    await app.get(".hero-acciones .boton.primario").trigger("click");
    const arena = app.get(".arena");
    const humano = arena.get(".panel-jugador.humano");
    expect(humano.get(".retrato").attributes("src")).toBe("/art/personaje-0-original.webp");
    expect(humano.get(".retrato").attributes("alt")).toBe("Retrato de El Estratega");
    expect(humano.get(".jugador-nombre").text()).toBe("El Estratega");
    expect(humano.get(".estado").text()).toBe("Tu turno");
    expect(humano.findAll(".jugador-datos > div")).toHaveLength(3);
    expect(arena.find(".mesa-juego .tablero-connect").exists()).toBe(true);
    const rival = arena.get(".panel-jugador.rival");
    expect(rival.get(".retrato").attributes("src")).toBe("/art/rival-2-original.webp");
    expect(rival.get(".retrato").attributes("alt")).toBe("Retrato de Normal");
    expect(rival.get(".jugador-nombre").text()).toBe("Normal");
    const acciones = rival.findAll(".juego-acciones .boton");
    expect(acciones.length).toBeGreaterThanOrEqual(2);
    const textos = acciones.map((boton) => boton.text()).join(" ");
    expect(textos).toContain("Sugerir columna");
    expect(textos).toContain("Nueva partida");
    await vi.advanceTimersByTimeAsync(100);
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
    await seguir.trigger("keydown", { key: "Escape" });
    expect(app.find(".dialogo.confirmacion").exists()).toBe(false);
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
        datos: [registroHistorial("victoria", 14, "normal"), registroHistorial("derrota", 14, "experto")],
      }),
    );
    const app = montar();
    const botonProgreso = app.findAll(".nav-boton").find((boton) => boton.text().includes("Progreso"));
    await botonProgreso?.trigger("click");
    const valores = app.findAll(".kpi dd").map((dd) => dd.text());
    expect(valores[0]).toBe("2");
    expect(valores[1]).toBe("1");
    expect(valores[2]).toBe("50 %");
    expect(app.findAll(".historial-fila")).toHaveLength(2);
    expect(app.findAll(".medalla").length).toBeGreaterThan(5);
  });

  function registroHistorial(
    resultado: "victoria" | "derrota" | "empate",
    movimientos: number,
    nivel = "normal",
    indice = 0,
  ) {
    return {
      fecha: `2026-12-${String((indice % 28) + 1).padStart(2, "0")}T10:00:00.000Z`,
      modo: "clasica",
      nivel,
      resultado,
      duracionMs: 60_000 + indice * 1000,
      movimientos,
      ayudas: 0,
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
