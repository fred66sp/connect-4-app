# Verificación

Evidencia de lo comprobado en este proyecto. Fecha de la ronda: 2026-12-19.
Entorno: Linux, Node v26.13.1, npm 11.20.0.

## 1. Comandos de la puerta

Ejecutados desde la raíz del proyecto:

| Comando | Resultado observado |
|---|---|
| `npm test` (`vitest run`) | 14 ficheros, **141 pruebas en verde** |
| `npm run typecheck` (`vue-tsc --noEmit`) | sin errores |
| `npm run lint` (`biome check .`) | **0 errores**, 12 avisos de estilo |
| `npm run build` (`vue-tsc --noEmit && vite build`) | correcto; `dist/` con índice, CSS, JS y el chunk del worker |
| `npm run preview` | no ejecutado en esta ronda (lo usa el PO para revisar) |

Artefactos del build: `dist/index.html`, `dist/assets/index-*.js`,
`dist/assets/index-*.css`, `dist/assets/ia.worker-*.js`, `dist/sw.js`,
`dist/manifest.webmanifest`, `dist/favicon.svg` y `dist/fonts/`.

Los 12 avisos de Biome son de estilo, no de corrección: sugerencias de cadena
opcional y de orden de especificidad CSS.

## 2. Cobertura por área

| Área | Fichero | Pruebas | Qué acredita |
|---|---|---|---|
| Motor | `src/motor/motor.test.ts` | 18 | Gravedad, inmutabilidad, columnas llenas e ilegales, turnos, victoria horizontal/vertical/diagonal ascendente y descendente en ambos sentidos, línea de cinco, empate, estado terminal, consultas tácticas |
| IA | `src/ia/ia.test.ts` | 14 | Legalidad en partidas completas, no mutación, victoria inmediata, bloqueo, errores deliberados, presupuesto de nodos, cancelación, determinismo, diferencias reales entre niveles, posición compleja |
| Dominio | `src/dominio/dominio.test.ts` | 15 | Turnos, rechazo fuera de turno y tras el final, victoria/derrota, deshacer de entrenamiento y coherencia del historial, ayudas, serie al mejor de tres |
| Persistencia | `src/persistencia/persistencia.test.ts` | 13 | Envoltorio versionado, descarte de corrupto/incompatible/forma inválida, preferencias, tolerancia de registros antiguos con idioma, instantánea con turno de máquina, serie, instantáneas incoherentes, claves propias |
| Progresión | `src/progresion/progresion.test.ts` | 14 | Entrada derivada de partida real, roundtrip, estadísticas sin inventar con historial vacío, porcentajes, rachas, media, por nivel, actividad, logros únicos y persistidos |
| Textos | `src/interfaz/textos.test.ts` | 8 | Diccionario castellano sin duplicados ni textos vacíos, logros con nombre y descripción, identidad CONNECT IV, interpolación |
| Tema | `src/interfaz/tema.test.ts` | 6 | Bloques claro equivalentes, paleta, movimiento reducido, tipografías locales, sin recursos externos |
| PWA | `src/pwa.test.ts` | 7 | Manifiesto, enlace en el índice, precarga, cache-first, navegación offline, `ignoreVary`, sin servicios externos |
| Interfaz SVG | `src/interfaz/TableroConnect.test.ts` + `componentes.test.ts` | 21 | Emisión de jugadas, columnas llenas y deshabilitadas, nombres accesibles, ficha ganadora, marcas de jugador más allá del color, gráficos derivados de props, medallas |
| IA en segundo plano | `src/interfaz/ia-gestor.test.ts` | 5 | Respuestas emparejadas por identidad, descarte de respuestas viejas, cancelación y terminación, copia plana, ausencia de fuente |
| Sonido | `src/interfaz/sonido.test.ts` | 3 | Contexto perezoso, apagado no construye, tonos breves |
| App | `src/interfaz/App.test.ts` | 14 | Portada, sin cambio de idioma y preferencias persistidas, configuración y arranque, partida humana y respuesta de la máquina, columnas bloqueadas, recuperación tras recarga, diálogo de resultado con historial y logro, progreso vacío y con datos |
| Arquitectura | `src/arquitectura.test.ts` | 3 | Motor/IA/dominio no importan Vue, interfaz, persistencia ni tocan `localStorage`; solo el adaptador lo hace |

## 3. Lo que no se ha verificado

- **Interacción en navegador real** (ratón, teclado, emulación táctil, PWA
  instalada, service worker y offline): pendiente. Ronda visual hecha con
  `playwright-cli` en Chromium sobre las cuatro pantallas, ambos temas y
  1440/390/320 px (capturas locales en `.run/v3-revision/`, no versionadas);
  la aceptación visual es del PO.
- **Última iteración visual** (fondos ilustrados de escena para inicio, duelo,
  configuración y progreso, con máscara inferior y fondos por tema): los
  comandos de la puerta siguen en verde, pero las capturas y la aceptación
  quedan pendientes de validación visual del PO; no se ejecutó verificación
  visual en navegador.
- **Iteración visual del pie** (banda `footer-original.webp` a todo el ancho
  con la leyenda superpuesta en el hueco central y apilada en móvil): los
  comandos de la puerta siguen en verde, pero la revisión visual a 320, 390,
  768 y 1440 px y la aceptación quedan pendientes de validación visual del PO;
  no se ejecutó Playwright ni navegador.
- **Auditoría con lector de pantalla** y medición de contraste con herramienta.
- **Web Worker real**: la lógica pura de la IA está probada y el gestor se
  probó con una fuente falsa; el worker en sí solo se compiló (chunk propio en
  `dist/assets/ia.worker-*.js`).
- **Rendimiento del nivel Experto** en hardware modesto: el presupuesto es de
  700 ms y 400 000 nodos, pero no se midió en dispositivo lento.

Una dependencia no demostrada es no verificada: no se declara en verde lo que
falta de la tabla anterior.
