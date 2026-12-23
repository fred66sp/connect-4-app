// @vitest-environment jsdom
/**
 * Pruebas de la Academia: índice de libros, cabecera compacta de lección,
 * fases con estado propio, ejercicio con acierto y error explicado, guía
 * visual opcional e invitación a practicar.
 */
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import Academia from "./Academia.vue";

let wrapper: VueWrapper | null = null;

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
});

describe("Academia de Estrategia", () => {
  it("presenta la introducción completa y cuatro libros con portada, título y acción", async () => {
    const app = montar();
    expect(app.get("h1").text()).toBe("Academia de Estrategia");
    expect(app.find(".academia-introduccion").exists()).toBe(true);
    const libros = app.findAll(".libro");
    expect(libros).toHaveLength(4);
    expect(app.findAll(".libro-imagen").map((img) => img.attributes("src"))).toEqual([
      "/art/academia-libro-centro-original.webp",
      "/art/academia-libro-doble-amenaza-original.webp",
      "/art/academia-libro-amenazas-superpuestas-original.webp",
      "/art/academia-libro-paridad-original.webp",
    ]);
    expect(libros[0]?.attributes("aria-label")).toBe("Abrir la lección I: El dominio del centro");
    expect(app.findAll(".libro-titulo").map((titulo) => titulo.text())).toEqual([
      "El dominio del centro",
      "La doble amenaza",
      "Las amenazas superpuestas",
      "La paridad y el control del final",
    ]);
    expect(app.findAll(".libro-accion").every((accion) => accion.text().includes("Abrir lección"))).toBe(
      true,
    );
    await libros[0]?.trigger("click");
    expect(app.get(".academia-titulo-leccion").text()).toBe("El dominio del centro");
    expect(app.find(".academia-introduccion").exists()).toBe(false);
    expect(app.get(".academia-principio").text()).toContain("El centro no gana por sí solo");
    expect(app.get(".academia-indice-acceso").text()).toContain("Índice de lecciones");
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
});
