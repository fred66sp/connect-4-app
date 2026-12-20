/**
 * Adaptador del navegador para el puerto de almacenamiento. Vive en la
 * interfaz para que ningún módulo puro toque el mecanismo concreto. Si el
 * almacenamiento no está disponible, se usa memoria y la partida sigue.
 */
import type { Almacen } from "../persistencia/index.ts";

export function crearAlmacenLocal(): Almacen | null {
  try {
    if (typeof window === "undefined") return null;
    const fisico = window.localStorage;
    const prueba = "connect4.prueba";
    fisico.setItem(prueba, "1");
    fisico.removeItem(prueba);
    return {
      obtener: (clave) => fisico.getItem(clave),
      poner: (clave, valor) => {
        try {
          fisico.setItem(clave, valor);
          return true;
        } catch {
          // Almacenamiento lleno: se informa al llamante y la partida sigue en memoria.
          return false;
        }
      },
      quitar: (clave) => {
        fisico.removeItem(clave);
      },
      claves: () =>
        Array.from({ length: fisico.length }, (_, indice) => fisico.key(indice)).filter(
          (clave): clave is string => clave !== null,
        ),
    };
  } catch {
    return null;
  }
}
