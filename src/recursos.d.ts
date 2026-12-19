// Las pruebas leen ficheros del proyecto con node:fs; el proyecto no incluye @types/node.
declare module "node:fs" {
  export function readFileSync(ruta: URL | string, codificacion: "utf8"): string;
}
