# Contribuir a CONNECT IV

Este documento describe cómo se integra trabajo en el proyecto: ramas, commits,
puerta de verificación y criterios de revisión. Para qué es el producto y cómo
arrancarlo, consulta [`README.md`](README.md); para las convenciones que siguen
los agentes, [`AGENTS.md`](AGENTS.md).

La fuente del encargo de producto es [`docs/PRD.md`](docs/PRD.md): ninguna
contribución debe contradecirlo.

## Flujo de ramas

- `main` es la línea estable.
- Ceremonia proporcional: una tarea pequeña y reversible (documentación, texto,
  corrección localizada) puede commitearse directamente en `main`; un trabajo
  normal o complejo (funcionalidad, varios ficheros, contrato o datos) usa una
  rama corta desde `main`: `feature/<slug>`, `fix/<slug>`, `docs/<slug>` o
  `chore/<slug>`.
- La integración se decide aparte: no fusiones por iniciativa propia. Con rama,
  integra en `main` con `merge --no-ff` cuando la política lo justifique y
  comprueba la contención con comandos de solo lectura.
- Cada `push` y cada despliegue requieren su propia confirmación, aunque el
  commit ya esté hecho. Publicar exige autorización expresa del PO (ADR-005);
  un `push` a `main` dispara los despliegues preparados en Netlify
  (`netlify.toml`) y GitHub Pages (`.github/workflows/pages.yml`). Una ejecución
  manual de `pages.yml` (`workflow_dispatch`) también publica en la URL pública
  de Pages y requiere la misma autorización expresa.
- No reescribas historia ya publicada ni uses `amend`, borrado forzado o `push`
  forzado sin autorización específica para ese comando.

## Commits

- Usa [Conventional Commits](https://www.conventionalcommits.org/):
  `tipo(ámbito): descripción breve en imperativo, en inglés`.
- Tipos habituales: `feat`, `fix`, `docs`, `refactor`, `test`, `style`, `chore`.
- Antes de commitear: prepara solo las rutas del alcance, revisa
  `git diff --cached` y acuerda el mensaje exacto. Ningún commit se crea sin
  confirmación explícita.
- Acota la descripción al cambio real; no añadas atribuciones a herramientas o
  modelos de IA.
- Después, verifica SHA, mensaje y ficheros con `git show --stat`.

## Puerta antes de pedir revisión

Ejecuta desde la raíz del proyecto y no declares el cambio terminado sin su
resultado:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

`npm run dev` y `./serve-web.sh` arrancan el servidor de desarrollo;
`npm run preview` sirve el build.

## Qué se revisa en un cambio

- El diff resuelve el objetivo y no amplía el alcance.
- Las capas puras (`src/motor/`, `src/ia/`, `src/dominio/`) no importan Vue, la
  interfaz ni la persistencia (ADR-001). El código de navegador vive en
  `src/interfaz/`.
- La lógica no trivial deja una prueba pequeña; los cambios triviales no
  necesitan ninguna.
- Los cambios de interfaz respetan `docs/DESIGN.md`, la accesibilidad y
  `prefers-reduced-motion`.
- La documentación afectada se actualiza en el mismo cambio.
- No se añaden dependencias sin justificarlo: el proyecto usa Vue, Vite,
  TypeScript y las herramientas de prueba.
- No se incluyen secretos, datos personales ni artefactos locales.

## Fuentes canónicas

- El contenido va en castellano y los nombres de fichero en inglés.
- Cada tema tiene una fuente canónica: [`docs/PRD.md`](docs/PRD.md) para el
  producto, [`docs/DESIGN.md`](docs/DESIGN.md) para el sistema visual,
  [`docs/motor.md`](docs/motor.md) y [`docs/ia.md`](docs/ia.md) para el motor y
  la IA, [`docs/accesibilidad.md`](docs/accesibilidad.md) y
  [`docs/verificacion.md`](docs/verificacion.md) para accesibilidad y evidencia.
- Enlaza a la fuente en vez de copiarla.
- No escribas referencias que caducan: hashes, recuentos de pruebas, estado de
  Git, rutas de una máquina concreta o fechas de publicación.

## Registro del trabajo y decisiones

- Las tareas se registran en el tablero del proyecto; su uso está en
  [`.tasks-ai/AGENTS.md`](.tasks-ai/AGENTS.md) y el vocabulario de etiquetas en
  [`.tasks-ai/CONTRATO_ETIQUETAS.md`](.tasks-ai/CONTRATO_ETIQUETAS.md).
- Las decisiones durables se escriben como ADR y se exportan a
  [`docs/decisions/`](docs/decisions/).

## Datos y privacidad

No hay backend ni cuentas: preferencias, historial, logros y partida en curso
viven en el navegador, bajo claves `connect4.*`. No introduzcas servicios
externos ni transferencia de datos sin una decisión de producto explícita.
