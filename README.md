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

Requiere Node 22 o superior (probado con Node 26).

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
partida en curso viven en `localStorage` de este navegador, bajo claves
`connect4.*`. Borrar los datos del sitio equivale a empezar de cero.

## Despliegue

`netlify.toml` deja preparado el sitio estático. No se despliega ni se publica
nada sin autorización expresa del PO (ADR-005).
