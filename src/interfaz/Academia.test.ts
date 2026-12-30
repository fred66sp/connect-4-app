// @vitest-environment jsdom
/**
 * Pruebas de la Academia: índice de libros, cabecera compacta de lección,
 * fases con estado propio, ejercicio con acierto y error explicado, guía
 * visual opcional e invitación a practicar.
 */
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Academia from "./Academia.vue";

let wrapper: VueWrapper | null = null;

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

function montar(): VueWrapper {
  wrapper = mount(Academia);
  return wrapper;
}

async function abrirPrimera(app: VueWrapper): Promise<void> {
  await app.findAll(".libro")[0]?.trigger("click");
}

async function irAPractica(app: VueWrapper): Promise<void> {
  await app.get("#tab-practica").trigger("click");
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
  vi.restoreAllMocks();
});

describe("Academia de Estrategia", () => {
  it("presenta la cabecera común y ocho libros con portada, título y acción", async () => {
    const app = montar();
    expect(app.findAll(".cabecera-seccion")).toHaveLength(1);
    expect(app.get("h1#titulo-academia").text()).toBe("Academia de Estrategia");
    expect(app.get(".cabecera-seccion-descripcion").text()).toBe(
      "Ocho tratados con demostraciones y ejercicios interactivos.",
    );
    expect(app.get("img.cabecera-seccion-icono").attributes("src")).toBe("/art/icono-academia.webp");
    expect(app.find(".academia-indice-cabecera").exists()).toBe(false);
    expect(app.find(".academia-indice-desc").exists()).toBe(false);
    expect(app.text()).not.toContain("Índice de lecciones");
    expect(app.text()).not.toContain("Capítulo");
    const indice = app.get("section.academia-indice[aria-label='Índice de lecciones']");
    expect(indice.findAll(".libro")).toHaveLength(8);
    const libros = app.findAll(".libro");
    expect(libros).toHaveLength(8);
    expect(app.findAll("img.libro-imagen").map((img) => img.attributes("src"))).toEqual([
      "/art/academia-libro-centro-original.webp",
      "/art/academia-libro-doble-amenaza-original.webp",
      "/art/academia-libro-amenazas-superpuestas-original.webp",
      "/art/academia-libro-paridad-original.webp",
      "/art/academia-libro-defensa-original.webp",
      "/art/academia-libro-iniciativa-original.webp",
      "/art/academia-libro-finales-original.webp",
      "/art/academia-libro-analisis-original.webp",
    ]);
    expect(app.findAll(".libro-imagen-provisional")).toHaveLength(0);
    expect(libros[0]?.attributes("aria-label")).toBe("Abrir la lección I: El dominio del centro");
    expect(app.findAll(".libro-titulo").map((titulo) => titulo.text())).toEqual([
      "El dominio del centro",
      "La doble amenaza",
      "Las amenazas superpuestas",
      "La paridad y el control del final",
      "El arte de bloquear",
      "La iniciativa y la casilla de apoyo",
      "El final y el tablero lleno",
      "Análisis de una partida",
    ]);
    expect(app.findAll(".libro-accion").every((accion) => accion.text().includes("Abrir lección"))).toBe(
      true,
    );
    await libros[0]?.trigger("click");
    expect(app.get(".academia-titulo-leccion").text()).toBe("El dominio del centro");
    expect(app.find(".cabecera-seccion").exists()).toBe(false);
    expect(app.get(".academia-principio").text()).toContain("El centro no gana por sí solo");
    expect(app.get(".academia-indice-acceso").text()).toContain("Índice de lecciones");
  });

  it("ilustra la inicial de cada tratado con su capitular y conserva el texto completo accesible", async () => {
    const letras = ["u", "u", "e", "n", "a", "t", "e", "u"];
    const app = montar();
    for (let indice = 0; indice < letras.length; indice += 1) {
      await app.findAll(".libro")[indice]!.trigger("click");
      const parrafo = app.get(".academia-prosa .parrafo-capitular");
      const imagen = parrafo.get("img.capitular");
      expect(imagen.attributes("src")).toBe(`/art/capitular-${letras[indice]}-original.webp`);
      expect(imagen.attributes("alt")).toBe("");
      expect(imagen.attributes("aria-hidden")).toBe("true");
      expect(imagen.attributes("width")).toBe("256");
      expect(parrafo.get(".sr-only").text().length).toBeGreaterThan(40);
      await app.get(".academia-indice-acceso").trigger("click");
    }
  });

  it("lleva la página arriba y enfoca el título al abrir o cambiar de lección", async () => {
    const app = mount(Academia, { attachTo: document.body });
    wrapper = app;
    await app.findAll(".libro")[2]?.trigger("click");
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    const titulo = app.get("#titulo-leccion");
    expect(titulo.attributes("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(titulo.element);
    await app.get(".academia-navegacion .boton:last-child").trigger("click");
    expect(app.get("#titulo-leccion").text()).toBe("La paridad y el control del final");
    expect(document.activeElement).toBe(app.get("#titulo-leccion").element);
  });

  it("abre directamente la lección indicada por la propiedad leccionInicial", () => {
    const app = mount(Academia, { props: { leccionInicial: "analisis" } });
    wrapper = app;
    expect(app.get(".academia-titulo-leccion").text()).toBe("Análisis de una partida");
    expect(app.find(".academia-tratado-analisis").exists()).toBe(true);
    expect(app.find(".cabecera-seccion").exists()).toBe(false);
  });

  it("la invitación del índice pide volver a la preparación de una partida", async () => {
    const app = montar();
    await app.get(".academia-practica .boton").trigger("click");
    expect(app.emitted("practicar")).toHaveLength(1);
  });

  it("conserva el estado de Demostración y Práctica al cambiar de fase", async () => {
    const app = montar();
    await abrirPrimera(app);
    await irAPractica(app);
    await app.get(".tablero-connect button[aria-label^='Soltar ficha en la columna 5']").trigger("click");
    expect(app.get(".academia-mensaje").text()).toContain("Columna 5 preparada");
    await app.get("#tab-demostracion").trigger("click");
    await app.get(".academia-demo-pie .boton.primario").trigger("click");
    expect(app.get(".academia-demo-texto").text()).toContain("Tu ficha ocupa el centro");
    await irAPractica(app);
    expect(app.get(".academia-mensaje").text()).toContain("Columna 5 preparada");
    expect(app.findAll(".academia-acciones button")[0]?.attributes("disabled")).toBeUndefined();
    await app.get("#tab-demostracion").trigger("click");
    expect(app.get(".academia-demo-texto").text()).toContain("Tu ficha ocupa el centro");
  });

  it("al terminar la demostración ofrece Practicar lo aprendido y abre el ejercicio", async () => {
    const app = montar();
    await abrirPrimera(app);
    for (let paso = 0; paso < 7; paso += 1) {
      await app.get(".academia-demo-pie .boton.primario").trigger("click");
    }
    expect(app.find(".academia-demo-cierre").exists()).toBe(true);
    expect(app.get(".academia-demo-pie .boton.primario").text()).toBe("Practicar lo aprendido");
    await app.get(".academia-demo-pie .boton.primario").trigger("click");
    expect(app.get("#tab-practica").attributes("aria-selected")).toBe("true");
    expect(app.find("#panel-practica").exists()).toBe(true);
    expect(app.find(".academia-mensaje").text()).toContain("Elige una columna");
  });

  it("juega la columna correcta, comprueba y celebra el acierto", async () => {
    const app = montar();
    await abrirPrimera(app);
    await irAPractica(app);
    const boton = app.get(".tablero-connect button[aria-label^='Soltar ficha en la columna 5']");
    expect(app.findAll(".guia-columna")).toHaveLength(0);
    await boton.trigger("click");
    await app.findAll(".academia-acciones button")[0]?.trigger("click");
    const mensaje = app.get(".academia-mensaje");
    expect(mensaje.classes()).toContain("academia-mensaje-acierto");
    expect(mensaje.text()).toContain("Tu ficha entró en la fila de la base");
    expect(mensaje.text()).toContain("Lección completada.");
  });

  it("al pedir pista muestra la columna recomendada y la casilla objetivo", async () => {
    const app = montar();
    await abrirPrimera(app);
    await irAPractica(app);
    await app.findAll(".academia-acciones button")[1]?.trigger("click");
    expect(app.findAll(".guia-columna-recomendada")).toHaveLength(1);
    expect(app.findAll(".guia-celda-objetivo")).toHaveLength(1);
    expect(app.find(".guia-linea").exists()).toBe(true);
  });

  it("explica el error sin penalizar y deja reintentar", async () => {
    const app = montar();
    await abrirPrimera(app);
    await irAPractica(app);
    await app.get(".tablero-connect button[aria-label^='Soltar ficha en la columna 1']").trigger("click");
    await app.findAll(".academia-acciones button")[0]?.trigger("click");
    const mensaje = app.get(".academia-mensaje");
    expect(mensaje.classes()).toContain("academia-mensaje-error");
    expect(mensaje.text()).toContain("caería dos filas más arriba");
    await app.get(".tablero-connect button[aria-label^='Soltar ficha en la columna 5']").trigger("click");
    expect(app.findAll(".academia-acciones button")[0]?.attributes("disabled")).toBeUndefined();
  });

  it("numera las filas en la lección de paridad y mueve el foco entre pestañas", async () => {
    const app = montar();
    await app.findAll(".libro")[3]?.trigger("click");
    await irAPractica(app);
    expect(app.findAll(".guia-fila")).toHaveLength(6);
    await app.get("#tab-practica").trigger("keydown", { key: "ArrowLeft" });
    expect(app.get("#tab-demostracion").attributes("aria-selected")).toBe("true");
    expect(app.findAll(".guia-fila")).toHaveLength(6);
  });

  it("muestra portada en miniatura, numeración romana, tratado y conceptos de cada lección", async () => {
    const app = montar();
    const casos = [
      {
        indice: 0,
        id: "centro",
        numero: "I",
        portada: "/art/academia-libro-centro-original.webp",
        conceptos: ["Columna central", "Líneas abiertas", "Flancos"],
      },
      {
        indice: 1,
        id: "doble-amenaza",
        numero: "II",
        portada: "/art/academia-libro-doble-amenaza-original.webp",
        conceptos: ["Doble amenaza", "Extremos abiertos", "Cierre del rival"],
      },
      {
        indice: 2,
        id: "amenazas-superpuestas",
        numero: "III",
        portada: "/art/academia-libro-amenazas-superpuestas-original.webp",
        conceptos: ["Casilla objetivo", "Casilla de apoyo", "Bloqueo como apoyo"],
      },
      {
        indice: 3,
        id: "paridad",
        numero: "IV",
        portada: "/art/academia-libro-paridad-original.webp",
        conceptos: ["Filas desde la base", "Paridad de huecos", "Orden de turnos"],
      },
    ];
    for (const caso of casos) {
      await app.findAll(".libro")[caso.indice]?.trigger("click");
      const portada = app.get(".academia-leccion-portada img");
      expect(portada.attributes("src")).toBe(caso.portada);
      expect(portada.attributes("width")).toBe("600");
      expect(portada.attributes("height")).toBe("800");
      expect(portada.attributes("alt")).toBe("");
      expect(app.get(".academia-leccion-numero").text()).toBe(`Lección ${caso.numero}`);
      expect(app.find(`.academia-tratado-${caso.id}`).exists()).toBe(true);
      expect(app.findAll(".academia-concepto").map((concepto) => concepto.text())).toEqual(caso.conceptos);
      await app.get(".academia-indice-acceso").trigger("click");
    }
  });

  it("navega la demostración con anterior, siguiente, reiniciar y segmentos", async () => {
    const app = montar();
    await abrirPrimera(app);
    expect(app.get(".academia-paso").text()).toBe("7 pasos");
    expect(app.get(".academia-demo-anterior").attributes("disabled")).toBeDefined();
    expect(app.get(".academia-demo-reiniciar").attributes("disabled")).toBeDefined();
    const segmentos = app.findAll(".academia-demo-segmento");
    expect(segmentos).toHaveLength(7);
    expect(segmentos[3]?.attributes("aria-label")).toBe("Ver el paso 4 de 7");
    expect(app.findAll(".academia-demo-segmento[aria-current='step']")).toHaveLength(0);

    await app.get(".academia-demo-siguiente").trigger("click");
    expect(app.get(".academia-paso").text()).toBe("Paso 1 de 7");
    expect(app.get(".academia-demo-texto").text()).toContain("Tu ficha ocupa el centro");
    expect(app.findAll(".ficha-posicion")).toHaveLength(1);
    expect(app.get(".academia-demo-anterior").attributes("disabled")).toBeUndefined();
    expect(app.findAll(".academia-demo-segmento[aria-current='step']")[0]?.text()).toBe("1");

    await app.get(".academia-demo-anterior").trigger("click");
    expect(app.get(".academia-paso").text()).toBe("7 pasos");
    expect(app.findAll(".ficha-posicion")).toHaveLength(0);
    expect(app.get(".academia-demo-anterior").attributes("disabled")).toBeDefined();

    await segmentos[3]?.trigger("click");
    expect(app.get(".academia-paso").text()).toBe("Paso 4 de 7");
    expect(app.get(".academia-demo-texto").text()).toContain("El rival insiste en el flanco");
    expect(app.findAll(".ficha-posicion")).toHaveLength(4);
    const segmentosPaso4 = app.findAll(".academia-demo-segmento");
    expect(segmentosPaso4[3]?.classes()).toContain("completo");
    expect(segmentosPaso4[3]?.classes()).toContain("actual");
    expect(segmentosPaso4[3]?.attributes("aria-current")).toBe("step");
    expect(segmentosPaso4[4]?.classes()).not.toContain("completo");
    expect(segmentosPaso4[4]?.attributes("aria-current")).toBeUndefined();

    await segmentosPaso4[1]?.trigger("click");
    expect(app.get(".academia-paso").text()).toBe("Paso 2 de 7");
    expect(app.findAll(".ficha-posicion")).toHaveLength(2);

    await app.get(".academia-demo-reiniciar").trigger("click");
    expect(app.get(".academia-paso").text()).toBe("7 pasos");
    expect(app.findAll(".ficha-posicion")).toHaveLength(0);
    expect(app.get(".academia-demo-reiniciar").attributes("disabled")).toBeDefined();
  });

  it("completa la demostración, mantiene los controles y pasa a la práctica con el mismo botón", async () => {
    const app = montar();
    await abrirPrimera(app);
    for (let paso = 0; paso < 7; paso += 1) {
      await app.get(".academia-demo-siguiente").trigger("click");
    }
    expect(app.get(".academia-paso").text()).toBe("Paso 7 de 7");
    expect(app.findAll(".academia-demo-segmento.completo")).toHaveLength(7);
    expect(app.get(".academia-demo-siguiente").text()).toBe("Practicar lo aprendido");
    expect(app.find(".academia-demo-anterior").exists()).toBe(true);
    expect(app.find(".academia-demo-reiniciar").exists()).toBe(true);
    await app.get(".academia-demo-siguiente").trigger("click");
    expect(app.get("#tab-practica").attributes("aria-selected")).toBe("true");
    expect(app.find("#panel-practica").exists()).toBe(true);
  });

  it("la lección del centro muestra las cuatro direcciones tras la jugada humana", async () => {
    const app = montar();
    await abrirPrimera(app);
    expect(app.findAll(".guia-linea-direccion")).toHaveLength(0);
    await app.get(".academia-demo-siguiente").trigger("click");
    expect(app.findAll(".guia-columna-central")).toHaveLength(3);
    expect(app.findAll(".guia-linea-direccion")).toHaveLength(4);
    await app.get(".academia-demo-siguiente").trigger("click");
    expect(app.findAll(".guia-linea-direccion")).toHaveLength(0);
  });

  it("la lección de amenazas superpuestas marca la casilla apilada y la vertical sin adelantar la pista", async () => {
    const app = montar();
    await app.findAll(".libro")[2]?.trigger("click");
    await irAPractica(app);
    expect(app.findAll(".guia-celda")).toHaveLength(0);
    expect(app.findAll(".guia-linea")).toHaveLength(0);
    expect(app.findAll(".guia-columna")).toHaveLength(0);
    await app.findAll(".academia-acciones button")[1]?.trigger("click");
    expect(app.findAll(".guia-celda-apilada")).toHaveLength(1);
    expect(app.findAll(".guia-linea-vertical")).toHaveLength(1);
    expect(app.get(".guia-celda-apilada").attributes("data-columna")).toBe("3");
    expect(app.get(".guia-celda-apilada").attributes("data-fila")).toBe("1");
  });

  it("la lección de paridad marca el objetivo en la fila real de caída y conserva tres pares y tres impares", async () => {
    const app = montar();
    await app.findAll(".libro")[3]?.trigger("click");
    await irAPractica(app);
    expect(app.findAll(".guia-celda")).toHaveLength(0);
    expect(app.findAll(".guia-columna")).toHaveLength(0);
    await app.findAll(".academia-acciones button")[1]?.trigger("click");
    const objetivo = app.get(".guia-celda-objetivo");
    expect(objetivo.attributes("data-columna")).toBe("0");
    expect(objetivo.attributes("data-fila")).toBe("3");
    expect(app.findAll(".guia-fila-par")).toHaveLength(3);
    expect(app.findAll(".guia-fila-impar")).toHaveLength(3);
  });

  it("la demostración de paridad marca el objetivo también en los turnos del rival", async () => {
    const app = montar();
    await app.findAll(".libro")[3]?.trigger("click");
    expect(app.get(".guia-celda-objetivo").attributes("data-fila")).toBe("2");
    await app.get(".academia-demo-siguiente").trigger("click");
    expect(app.get(".academia-demo-texto").text()).toContain("ocupas la fila 3");
    expect(app.get(".guia-celda-objetivo").attributes("data-fila")).toBe("3");
  });

  it("la pista se calcula sobre la posición previa si había una columna preparada sin comprobar", async () => {
    const app = montar();
    await app.findAll(".libro")[3]?.trigger("click");
    await irAPractica(app);
    await app.get(".tablero-connect button[aria-label^='Soltar ficha en la columna 1']").trigger("click");
    await app.findAll(".academia-acciones button")[1]?.trigger("click");
    const objetivoParidad = app.get(".guia-celda-objetivo");
    expect(objetivoParidad.attributes("data-columna")).toBe("0");
    expect(objetivoParidad.attributes("data-fila")).toBe("3");

    await app.get(".academia-indice-acceso").trigger("click");
    await app.findAll(".libro")[2]?.trigger("click");
    await irAPractica(app);
    await app.get(".tablero-connect button[aria-label^='Soltar ficha en la columna 4']").trigger("click");
    await app.findAll(".academia-acciones button")[1]?.trigger("click");
    expect(app.findAll(".guia-celda-apilada")).toHaveLength(1);
    expect(app.get(".guia-celda-apilada").attributes("data-fila")).toBe("1");
    expect(app.findAll(".guia-linea-vertical")).toHaveLength(1);
  });
});
