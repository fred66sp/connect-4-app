# AGENTS.md

CONNECT IV — El arte de la estrategia es un juego de estrategia web: Conecta 4
contra la máquina, sin registro, sin servidor y con calidad de producto
publicable. La fuente del encargo de producto es [`docs/PRD.md`](docs/PRD.md):
la prosa no puede contradecirlo.

## Qué se busca → dónde vive

| Qué se busca | Dónde vive |
|---|---|
| Producto, requisitos, alcance y criterios de aceptación | [`docs/PRD.md`](docs/PRD.md) |
| Sistema visual, tokens y criterios de interfaz | [`docs/DESIGN.md`](docs/DESIGN.md) |
| Reglas, invariantes y API del motor | [`docs/motor.md`](docs/motor.md) |
| Niveles, garantías y búsqueda de la IA | [`docs/ia.md`](docs/ia.md) |
| Accesibilidad y verificación | [`docs/accesibilidad.md`](docs/accesibilidad.md), [`docs/verificacion.md`](docs/verificacion.md) |
| Inventario vigente del arte servido | [`docs/art-inventory.md`](docs/art-inventory.md) |
| Trabajo del repositorio: crear, mover, bloquear y cerrar tareas | [`.tasks-ai/AGENTS.md`](.tasks-ai/AGENTS.md) |
| Etiquetas: tipos, estructura, ámbito y catálogo | [`.tasks-ai/CONTRATO_ETIQUETAS.md`](.tasks-ai/CONTRATO_ETIQUETAS.md) |
| Decisiones durables del proyecto | ADR en la base de `.tasks-ai/`, exportados a `docs/decisions/` |
| Catálogo enlazable para agentes | [`llms.txt`](llms.txt) |

## Convenciones del proyecto

- Contenido documental en castellano; nombres de fichero en inglés.
- `src/` separa capas: motor, IA y dominio son puros y no conocen Vue, DOM,
  SVG, reloj ni persistencia; la interfaz los consume.
- El tablero es un modelo plano de 42 celdas con fila 0 en la base; las
  invariantes están en `docs/motor.md`.
- El motor y la IA deben poder probarse sin navegador.
- Conventional commits; sin atribuciones a IA.
- Dependencias mínimas: Vue, Vite, TypeScript y las herramientas de prueba.
- El sitio queda preparado para dos despliegues estáticos: Netlify en la raíz
  desde `main` (`netlify.toml`) y GitHub Pages en
  `https://fred66sp.github.io/connect-4-app/` mediante
  `.github/workflows/pages.yml` (push a `main` o `workflow_dispatch`; las PR a
  `main` solo compilan y prueban). Publicar en `main`, ejecutar workflows de
  publicación en remoto, hacer `push` o cambiar de rama o proveedor exige
  autorización expresa del PO. Las rutas dinámicas de arte usan `rutaPublica`
  (`BASE_URL`), el manifiesto usa rutas relativas `./` y `sw.js` deriva su base
  de `self.location` para funcionar igual en `/` y en `/connect-4-app/`.

## Arrancar el tablero

Para los servidores en segundo plano: `./serve.sh` (tablero, puerto 8891) y
`./serve-web.sh` (aplicación, puerto 5174); ambos aceptan `status` y `stop` y
dejan su registro en `.run/`.

@.tasks-ai/AGENTS.md

@.tasks-ai/CONTRATO_ETIQUETAS.md
