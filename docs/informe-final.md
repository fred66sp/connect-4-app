# Informe final de implementación

> Actualización 2026-12-22: la evidencia vigente está en `docs/verificacion.md`.
> Este informe conserva su estructura original; las cifras de la puerta se
> actualizan a la última ejecución (179 pruebas en 14 ficheros, 0 errores de
> lint y build de 67 módulos) y la vista del duelo incorpora la vitrina de
> condecoraciones.

## 1. Resumen

**CONNECT 4 Studio** está construido en `/home/desarrollo/PROJECTS/connect-4-app`
como proyecto independiente: repositorio Git propio, tablero Tasks-AI propio
(prefijo `c4`), memoria ACM propia y base de datos separadas de LEXIGRID.
LEXIGRID se usó solo como referencia de lectura y no se modificó.

El producto es una aplicación Vue 3 (Options API) + TypeScript + Vite con
tablero SVG nativo, IA local de cinco niveles, cuatro modos, configuración,
ayudas, progresión con estadísticas y logros, persistencia versionada, PWA
offline, textos en castellano, sonido sintético y pruebas automatizadas.

## 2. Entregables

| Entregable | Estado |
|---|---|
| Aplicación completa en `connect-4-app` | Entregada |
| Tablero SVG interactivo | Entregado: fichas 3D, columna activa, previsualización, caída y victoria animadas, reduced-motion, botones de columna accesibles |
| Motor de reglas | Entregado y probado (`src/motor/`, 18 pruebas) |
| IA rival con cinco dificultades | Entregada y probada (`src/ia/`, 14 pruebas) |
| Diseño visual propio | Entregado (`tema.css`, `docs/DESIGN.md`) |
| Configuración | Entregada: nivel, modo, quién empieza, ayudas, apariencia, idioma, sonido, previa |
| Progresión y estadísticas | Entregadas: KPIs, donut, evolución, dificultad, actividad, historial |
| Logros | 8 logros con ilustraciones WebP y presentación de desbloqueo, criterio objetivo y persistencia |
| Persistencia | Versionada con claves `connect4.*`, descarte de datos corruptos y reanudación segura |
| PWA | Manifiesto, service worker cache-first y favicon propios |
| Pruebas | 14 ficheros, 179 pruebas en verde |
| Tasks-AI operativo | Inicializado, épica `c4-1` con 9 subtareas, ADR-001 a ADR-005 |
| ACM operativo | Memoria inicializada en el proyecto; sesión abierta |
| Git inicializado | Repositorio `main` propio con historial limpio |
| Documentación | README, AGENTS, PRD, DESIGN, motor, IA, accesibilidad, verificación, informe |
| Informe de verificación | `docs/verificacion.md` |
| Informe final | Este documento |
| Build para Netlify | `netlify.toml` preparado; sin despliegue |

## 3. Arquitectura

```
src/
  motor/        Reglas puras e inmutables (tablero plano de 42 celdas)
  ia/           Negamax + alfa-beta, evaluación, 5 perfiles con presupuestos
  dominio/      Partida, turnos, terminal, modos, serie, deshacer, ayudas
  persistencia/ Almacén versionado, preferencias, instantánea validada
  progresion/   Historial, estadísticas derivadas, logros
  interfaz/     App Vue, tablero SVG, gráficos, textos en castellano, sonido, gestor IA
```

Las capas `motor`, `ia` y `dominio` no conocen Vue, DOM, SVG, reloj ni
persistencia; `src/arquitectura.test.ts` lo comprueba leyendo el código.
La IA se ejecuta en un Web Worker con identidad de petición: una respuesta
antigua se descarta y una petición nueva cancela la anterior.

## 4. Verificación

Resumen (detalle en `docs/verificacion.md`):

- `npm test`: **179 pruebas en verde** en 14 ficheros.
- `npm run typecheck`: sin errores.
- `npm run lint`: 0 errores, 18 avisos y 1 información de estilo preexistentes.
- `npm run build`: correcto, 67 módulos; el worker se emite como chunk propio.

Nota de la iteración final (2026-12-19): se integraron y verificaron en
Chromium headless las medallas WebP con estados, la celebración de victoria, la
presentación de desbloqueo, las microinteracciones, el sonido `recompensa` y la
caché PWA `connect-iv-v13`; el detalle y las capturas no versionadas en
`.run/v4-final/` están en `docs/verificacion.md`. No incluye aceptación del PO
ni despliegue.

**No verificado**: emulación táctil real, lector de pantalla, PWA instalada y
offline en navegador real, Web Worker real y rendimiento del nivel Experto en
hardware lento. La aceptación visual final corresponde al PO.

## 5. Decisiones registradas

| ADR | Decisión |
|---|---|
| ADR-001 | Capas puras para motor, IA y dominio |
| ADR-002 | IA local con presupuestos explícitos y Web Worker |
| ADR-003 | Reutilización selectiva de LEXIGRID sin paquetes compartidos |
| ADR-004 | Persistencia local versionada, PWA offline e identidad propia |
| ADR-005 | Publicación estática preparada sin despliegue automático |

## 6. Criterios de aceptación

Los del encargo, con su estado:

| # | Criterio | Estado |
|---|---|---|
| 1 | Partidas completas contra la IA | Cubierto por pruebas de dominio e integración; recorrido visual comprobado en Chromium |
| 2 | Reglas correctas | Cubierto por 18 pruebas del motor |
| 3 | Máquina en todos los niveles | Cubierto por pruebas de IA; los cinco perfiles difieren |
| 4 | Calidad visual comparable a LEXIGRID Studio | Implementada según `docs/DESIGN.md`; juicio visual del PO pendiente |
| 5 | Fichas y animaciones fluidas | Animación implementada y observada en Chromium; fluidez en hardware real pendiente |
| 6 | Sin bloqueos de interfaz | IA en Web Worker; pendiente de medir en navegador |
| 7 | Configuración funcional | Cubierta por pruebas de App |
| 8 | Recuperación de partidas | Cubierta por pruebas de persistencia y App |
| 9 | Estadísticas y logros reales | Cubierto por pruebas de progresión |
| 10 | Responsive y accesible | Diseño adaptable comprobado en 390 y 320 px; auditoría accesible pendiente (`docs/accesibilidad.md`) |
| 11 | PWA offline tras instalar | Manifiesto y worker entregados; instalación y offline pendientes de navegador |
| 12 | Tasks-AI inicializado y usado | Épica y subtareas con criterios; ADR exportados |
| 13 | ACM integrado | Memoria propia inicializada |
| 14 | Git inicializado | Repositorio `main` con commits coherentes |
| 15 | Pruebas, lint, typecheck y build en verde | Sí: 179 pruebas, 0 errores de tipos, 0 errores de lint, build correcto |
| 16 | Documentación actualizada | Sí |
| 17 | Sin defectos críticos conocidos | Ninguno conocido; límites declarados abajo |
| 18 | Preparado para revisión y publicación | Sí, sin publicar |

No se declara la aceptación del PO: el producto queda preparado para su
revisión.

## 7. Límites y riesgos conocidos

- El nivel **Experto no es invencible**: la búsqueda está acotada por
  presupuesto y no se ha demostrado perfección.
- La selección de columna se hace con botones (ratón, tacto y teclado); el
  tablero SVG no tiene zonas clicables propias para no duplicar controles
  interactivos sobre elementos estáticos.
- Los diálogos (resultado, confirmación y desbloqueo) mueven el foco al abrir y
  cierran con Escape, pero no atrapan el foco por completo; el de desbloqueo
  sigue el mismo patrón que el de resultado, con el fondo `inert`.
- El temporizador de la celebración de victoria no se limpia si se cambia de
  vista durante la celebración; no reabre el diálogo al volver.
- La duración de una partida se conserva al recuperarla; si el navegador se
  cierra a mitad de una búsqueda de la IA, al reabrir se lanza una búsqueda
  nueva con identidad nueva y no se duplica ningún movimiento.
- El modo offline solo se puede comprobar sirviendo el build en un navegador.

## 8. Cómo revisarlo

```bash
cd /home/desarrollo/PROJECTS/connect-4-app
npm install
npm run dev
```

Recorrido sugerido: portada → configuración (nivel Experto, mejor de tres,
empieza la máquina) → partida → progreso → logros. Después, `npm test` y
`npm run build`.
