/**
 * Guarda de arquitectura: el motor, la IA y el dominio son capas puras. No
 * importan Vue, componentes, la interfaz, la persistencia ni tocan el
 * almacenamiento del navegador. La frontera con el navegador vive en
 * src/interfaz.
 */
import { describe, expect, it } from "vitest";

function sinPruebas(modulos: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(modulos).filter(([ruta]) => !ruta.endsWith(".test.ts")));
}

const capas = sinPruebas(
  import.meta.glob(["./motor/**/*.ts", "./ia/**/*.ts", "./dominio/**/*.ts"], {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>,
);

const interfaz = sinPruebas(
  import.meta.glob("./interfaz/*.ts", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>,
);

function rutasImportadas(fuente: string): string[] {
  return [...fuente.matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)].map(
    (coincidencia) => coincidencia[1] ?? "",
  );
}

describe("arquitectura", () => {
  it("hay capas que revisar", () => {
    expect(Object.keys(capas).length).toBeGreaterThan(8);
  });

  it("motor, IA y dominio no importan Vue, interfaz ni persistencia", () => {
    for (const [ruta, fuente] of Object.entries(capas)) {
      for (const importada of rutasImportadas(fuente)) {
        expect(importada, ruta).not.toBe("vue");
        expect(importada, ruta).not.toContain("interfaz");
        expect(importada, ruta).not.toContain("persistencia");
        expect(importada, ruta).not.toContain(".vue");
        expect(importada, ruta).not.toContain("comun/idioma");
      }
      expect(fuente, ruta).not.toContain("localStorage");
      expect(fuente, ruta).not.toContain("document.");
    }
  });

  it("solo el adaptador de la interfaz toca localStorage", () => {
    for (const [ruta, fuente] of Object.entries(interfaz)) {
      if (ruta.endsWith("almacen-local.ts")) continue;
      expect(fuente, ruta).not.toContain("localStorage");
    }
  });
});
