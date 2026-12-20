/**
 * Puerto de almacenamiento. Los módulos puros reciben esta interfaz; solo el
 * adaptador del navegador usa `localStorage`. La versión en memoria sirve a las
 * pruebas y a un almacén no disponible sin cambiar el contrato.
 */

export interface Almacen {
  obtener(clave: string): string | null;
  /** Guarda el valor; devuelve `false` si el almacenamiento no pudo (por ejemplo, lleno). */
  poner(clave: string, valor: string): boolean;
  quitar(clave: string): void;
  claves(): readonly string[];
}

/** Almacén en memoria con la misma semántica de cadenas que el del navegador. */
export function crearAlmacenMemoria(): Almacen {
  const datos = new Map<string, string>();
  return {
    obtener: (clave) => datos.get(clave) ?? null,
    poner: (clave, valor) => {
      datos.set(clave, valor);
      return true;
    },
    quitar: (clave) => {
      datos.delete(clave);
    },
    claves: () => [...datos.keys()],
  };
}
