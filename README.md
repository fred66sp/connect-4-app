# CONNECT IV — El arte de la estrategia

Conecta 4 contra la máquina en un gabinete de estrategia. Aplicación web local,
sin cuentas, sin servidor y sin servicios externos: Vue 3 + TypeScript + Vite,
tablero SVG nativo de nogal y latón, IA local de cinco niveles, temas claro
(pergamino) y oscuro (gabinete de aceite), arte local, textos en castellano,
PWA offline y todo el progreso guardado en el navegador.

## Arranque

```bash
npm install
npm run dev       # servidor de desarrollo
npm test          # pruebas
npm run typecheck # tipos
npm run lint      # Biome
npm run build     # build de producción en dist/
npm run preview   # sirve el build
```

En segundo plano, con registro y pid en `.run/`:

```bash
./serve-web.sh    # servidor de desarrollo en http://localhost:5174
./serve.sh        # tablero Tasks-AI en http://127.0.0.1:8891
# ambos aceptan status y stop
```

Usa Node.js 26, la versión con la que se verificó el proyecto.

Para compilar el piloto portable de Windows 11 y ejecutar su ronda de
aceptación, consulta [la guía de escritorio](docs/desktop.md).

## Qué hay dentro

| Carpeta | Contenido |
|---|---|
| `src/motor/` | Reglas puras: tablero 7×6, gravedad, victoria en cuatro orientaciones, empate, estado terminal |
| `src/ia/` | Rival de cinco niveles: negamax con poda alfa-beta, evaluación heurística, presupuestos de tiempo y nodos, cancelación |
| `src/dominio/` | Ciclo de partida, modos, serie al mejor de tres, deshacer de entrenamiento y ayudas |
| `src/persistencia/` | Almacén versionado, preferencias e instantánea de partida con reanudación segura |
| `src/progresion/` | Historial real, estadísticas derivadas y logros objetivos |
| `src/interfaz/` | App Vue (Options API), tablero SVG, gráficos, textos en castellano, sonido sintético y tokens visuales |
| `public/art/` | Arte local de identidad: cabecera (`sky`, `cartela`), ornamentos, cinco retratos de personaje y retratos de los cinco niveles |
| `docs/` | PRD, diseño, motor, IA, accesibilidad, verificación e informe final |

## Documentación

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — ramas, commits, puerta de verificación y revisión.
- [`docs/PRD.md`](docs/PRD.md) — requisitos de producto.
- [`docs/DESIGN.md`](docs/DESIGN.md) — identidad CONNECT IV, temas, sistema visual y criterios de interfaz.
- [`docs/motor.md`](docs/motor.md) y [`docs/ia.md`](docs/ia.md) — motor de reglas y rival.
- [`docs/accesibilidad.md`](docs/accesibilidad.md) y [`docs/verificacion.md`](docs/verificacion.md).
- [`docs/decisions/`](docs/decisions/) — ADR exportados del registro del proyecto.

## Privacidad

No hay backend ni cuentas. Las preferencias, el historial, los logros y la
partida en curso viven en `localStorage`, bajo claves `connect4.*`. La web usa
el perfil del navegador; el piloto de Windows usa un perfil WebView2 propio.
Borrar los datos del perfil correspondiente equivale a empezar de cero.

## Despliegue

CONNECT IV queda preparado para publicarse como sitio estático en dos destinos
independientes que construyen por separado (si un build falla en uno, el otro
sigue sirviendo su última entrega buena):

- **Netlify**: `netlify.toml` construye con `npm run build` (base `/`) y publica
  `dist`, con redirección SPA y cabeceras de caché.
- **GitHub Pages** (`https://fred66sp.github.io/connect-4-app/`): el workflow
  [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construye con
  Node 22, `npm ci`, `npm run typecheck`, `npm test` y `npx vite build --base=/connect-4-app/`,
  sube `dist` como artefacto de Pages y lo publica con `actions/deploy-pages`.
  Se dispara con un `push` a `main` o manualmente (`workflow_dispatch`) cuando
  el workflow ya está en `main`; los `pull_request` a `main` solo compilan y
  ejecutan pruebas sin desplegar. Para que publique, en *Settings → Pages* del
  repositorio la fuente (*Source*) debe ser **GitHub Actions** (o el sitio Pages
  creado con `build_type: "workflow"` por API), y el entorno `github-pages` debe
  permitir desplegar desde la rama desde la que se ejecuta.

La aplicación funciona en ambas raíces (`/` y `/connect-4-app/`) porque las rutas
de arte construidas en runtime pasan por `rutaPublica` (`import.meta.env.BASE_URL`),
el `manifest.webmanifest` usa rutas relativas (`./`), `main.ts` registra el
service worker bajo `BASE_URL` y `sw.js` calcula su base desde `self.location`
precargando, sirviendo offline y podando solo dentro de su subruta. Como la
navegación entre vistas es estado interno sin rutas de URL, Pages solo necesita
servir el `index.html` del directorio `/connect-4-app/` (no requiere redirección
SPA).

Publicar en `main` (dispara ambos destinos), ejecutar `workflow_dispatch` (que
publica en la URL pública de Pages), hacer `push` o cambiar de rama o proveedor
exige autorización expresa del PO (ADR-005). La verificación local de ambos
builds, service worker y modo offline se registra en
[`docs/verificacion.md`](docs/verificacion.md).
