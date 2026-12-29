// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { atraparFoco } from "./foco.ts";

function montarDialogo(): { dialogo: HTMLElement; primero: HTMLButtonElement; ultimo: HTMLButtonElement } {
  const dialogo = document.createElement("section");
  dialogo.tabIndex = -1;
  const primero = document.createElement("button");
  primero.textContent = "Uno";
  const ultimo = document.createElement("button");
  ultimo.textContent = "Dos";
  dialogo.append(primero, ultimo);
  document.body.append(dialogo);
  return { dialogo, primero, ultimo };
}

function tab(shiftKey = false): KeyboardEvent {
  return new KeyboardEvent("keydown", { key: "Tab", shiftKey, cancelable: true, bubbles: true });
}

describe("atraparFoco", () => {
  it("al pulsar Tab en el último control devuelve el foco al primero", () => {
    const { dialogo, primero, ultimo } = montarDialogo();
    ultimo.focus();
    const evento = tab();
    atraparFoco(dialogo, evento);
    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(primero);
  });

  it("al pulsar Mayús+Tab en el primero lleva el foco al último", () => {
    const { dialogo, primero, ultimo } = montarDialogo();
    primero.focus();
    const evento = tab(true);
    atraparFoco(dialogo, evento);
    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(ultimo);
  });

  it("si el foco está fuera del diálogo lo devuelve dentro", () => {
    const { dialogo, primero } = montarDialogo();
    const fuera = document.createElement("button");
    document.body.append(fuera);
    fuera.focus();
    const evento = tab();
    atraparFoco(dialogo, evento);
    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(primero);
  });

  it("sin controles enfocables enfoca el propio diálogo", () => {
    const dialogo = document.createElement("section");
    dialogo.tabIndex = -1;
    document.body.append(dialogo);
    const evento = tab();
    atraparFoco(dialogo, evento);
    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(dialogo);
  });

  it("ignora otras teclas", () => {
    const { dialogo, ultimo } = montarDialogo();
    ultimo.focus();
    const evento = new KeyboardEvent("keydown", { key: "Escape", cancelable: true, bubbles: true });
    atraparFoco(dialogo, evento);
    expect(evento.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(ultimo);
  });
});
