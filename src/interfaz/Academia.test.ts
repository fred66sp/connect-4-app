// @vitest-environment jsdom
/**
 * Pruebas de la Academia: índice, apertura de lecciones, ejercicio con
 * acierto y error explicado, e invitación a practicar.
 */
import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import Academia from "./Academia.vue";

let wrapper: VueWrapper | null = null;

function montar(): VueWrapper {
  wrapper = mount(Academia);
  return wrapper;
}

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
});

describe("Academia de Estrategia", () => {
  it("presenta el índice con las cuatro lecciones y abre la primera", async () => {
    const app = montar();
    expect(app.get("h1").text()).toBe("Academia de Estrategia");
    expect(app.findAll(".lomo")).toHaveLength(4);
    await app.findAll(".lomo")[0]!.trigger("click");
    expect(app.get(".academia-titulo-leccion").text()).toBe("El dominio del centro");
    expect(app.get(".academia-principio").text()).toContain("El centro no gana por sí solo");
  });

  it("juega la columna correcta, comprueba y celebra el acierto", async () => {
    const app = montar();
    await app.findAll(".lomo")[0]!.trigger("click");
    await app.get(".academia-ejercicio button[aria-label^='Soltar ficha en la columna 5']").trigger("click");
    await app.findAll(".academia-acciones button")[0]!.trigger("click");
    const mensaje = app.get(".academia-mensaje");
    expect(mensaje.classes()).toContain("academia-mensaje-acierto");
    expect(mensaje.text()).toContain("Tu ficha entró en la fila de la base");
    expect(mensaje.text()).toContain("Lección completada.");
  });

  it("explica el error sin penalizar y deja reintentar", async () => {
    const app = montar();
    await app.findAll(".lomo")[0]!.trigger("click");
    await app.get(".academia-ejercicio button[aria-label^='Soltar ficha en la columna 1']").trigger("click");
    await app.findAll(".academia-acciones button")[0]!.trigger("click");
    const mensaje = app.get(".academia-mensaje");
    expect(mensaje.classes()).toContain("academia-mensaje-error");
    expect(mensaje.text()).toContain("caería dos filas más arriba");
    await app.get(".academia-ejercicio button[aria-label^='Soltar ficha en la columna 5']").trigger("click");
    expect(app.findAll(".academia-acciones button")[0]!.attributes("disabled")).toBeUndefined();
  });

  it("la invitación del índice pide volver a la preparación de una partida", async () => {
    const app = montar();
    await app.get(".academia-practica .boton").trigger("click");
    expect(app.emitted("practicar")).toHaveLength(1);
  });
});
