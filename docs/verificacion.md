# Verificación

Evidencia de lo comprobado en este proyecto. Fecha de la última ronda: 2026-12-29.
Entorno: Linux, Node v26.13.1, npm 11.20.0.

## 1. Comandos de la puerta

Ejecutados desde la raíz del proyecto en la ronda del 2026-12-24:

| Comando | Resultado observado |
|---|---|
| `npm test` (`vitest run`) | 16 ficheros, **228 pruebas en verde** (9,00 s) |
| `npm run typecheck` (`vue-tsc --noEmit`) | sin errores |
| `npm run lint` (`biome check .`) | **0 errores**, 45 avisos y 2 informaciones de estilo, salida 0 |
| `npm run build` (`vue-tsc --noEmit && vite build`) | correcto; **74 módulos**; `dist/` con índice, CSS, JS, chunk del worker y `ia-*.js` |
| `.tasks-ai/bin/tasks-ai adr export --check --dir docs/decisions` | sin deriva (`{"dir": "docs/decisions"}`), salida 0; sin `--dir` falla con código 2 porque el directorio es obligatorio |
| `npm run preview` | no ejecutado en esta ronda (lo usa el PO para revisar) |

Artefactos del build: `dist/index.html`, `dist/assets/index-*.js`,
`dist/assets/index-*.css`, `dist/assets/ia.worker-*.js`, `dist/sw.js`,
`dist/manifest.webmanifest`, `dist/favicon.svg`, `dist/fonts/` y
`dist/art/` (incluye los ornamentos SVG y las ocho medallas WebP).

Los avisos de Biome son de estilo, no de corrección.

El 2026-12-29 se reejecutaron `npm test`, `npm run typecheck` y `npm run lint`
tras el ajuste del indicador de turno del duelo y de nuevo tras completar las
cifras de Progreso: 16 ficheros y **229 pruebas en verde** (7,27 s),
`typecheck` sin errores y `lint` con 0 errores, 45 avisos y 2 informaciones.
`npm run build` no se repitió en esa ronda.

## 2. Cobertura por área

| Área | Fichero | Pruebas | Qué acredita |
|---|---|---:|---|
| Motor | `src/motor/motor.test.ts` | 18 | Gravedad, inmutabilidad, columnas llenas e ilegales, turnos, victoria horizontal/vertical/diagonal ascendente y descendente en ambos sentidos, línea de cinco, empate, estado terminal, consultas tácticas |
| IA | `src/ia/ia.test.ts` | 14 | Legalidad en partidas completas, no mutación, victoria inmediata, bloqueo, errores deliberados, presupuesto de nodos, cancelación, determinismo, diferencias reales entre niveles, posición compleja |
| Dominio | `src/dominio/dominio.test.ts` | 16 | Turnos, rechazo fuera de turno y tras el final, victoria/derrota, deshacer de entrenamiento y coherencia del historial, ayudas, serie al mejor de tres |
| Persistencia | `src/persistencia/persistencia.test.ts` | 16 | Envoltorio versionado, descarte de corrupto/incompatible/forma inválida, preferencias con personaje por defecto, roundtrip, personaje inválido, registros antiguos sin personaje normalizados a El Estratega, tolerancia de registros antiguos con idioma, instantánea con turno de máquina, serie, instantáneas incoherentes, claves propias |
| Progresión | `src/progresion/progresion.test.ts` | 18 | Entrada derivada de partida real, roundtrip, estadísticas sin inventar con historial vacío, porcentajes, rachas, media, por nivel, actividad, paginación y filtrado con tamaño no finito, logros únicos y persistidos |
| Textos | `src/interfaz/textos.test.ts` | 9 | Diccionario castellano sin duplicados ni textos vacíos, logros con nombre y descripción, claves `desbloqueo.*`, identidad CONNECT IV, cinco personajes con nombre y descripción, textos de la portada (`inicio.*`, sin la clave retirada `inicio.etiqueta`), interpolación |
| Tema | `src/interfaz/tema.test.ts` | 14 | Bloques claro equivalentes, paleta, movimiento reducido (incluidos `--c4-dur-laton` y `--c4-luz-activa`), tipografías locales, sin recursos externos, tokens de cuero teñido centralizados y contraste AA |
| PWA | `src/pwa.test.ts` | 15 | Manifiesto, enlace en el índice, precarga, cache-first, navegación offline, `ignoreVary`, sin servicios externos, ocho medallas, cinco retratos de personaje WebP, los 21 iconos victorianos WebP precargados y versión de caché actual (`connect-iv-v35`) |
| Componentes | `src/interfaz/componentes.test.ts` | 18 | Gráficos derivados de props, iconografía centralizada (21 iconos ilustrados WebP decorativos y 4 SVG residuales), medallas WebP, estado bloqueado y vitrina de condecoraciones (orden, contador, tooltip, candado, resaltado, slot `pie` y props opcionales sin alterar la vitrina del duelo) |
| Cabecera de sección | `src/interfaz/CabeceraSeccion.test.ts` | 7 | Estructura semántica con `h1` y su `id`, icono ilustrado decorativo, descripción opcional sin rótulos de capítulo, materialización de esmalte opaco con doble filete e icono de 60/56 px, ausencia de variación por tema, relleno superior igual en las tres vistas y contraste AA |
| Tablero SVG | `src/interfaz/TableroConnect.test.ts` | 10 | Emisión de jugadas, columnas llenas y deshabilitadas, nombres accesibles, fichas ganadoras humana y máquina, marcas de jugador más allá del color |
| IA en segundo plano | `src/interfaz/ia-gestor.test.ts` | 5 | Respuestas emparejadas por identidad, descarte de respuestas viejas, cancelación y terminación, copia plana, ausencia de fuente |
| Sonido | `src/interfaz/sonido.test.ts` | 3 | Contexto perezoso, apagado no construye, tonos breves (incluido `recompensa`) |
| App | `src/interfaz/App.test.ts` | 59 | Portada (titular, descripción, indicadores derivados con 5 personalidades, 5 adversarios, 4 modos, 4 tratados y 8 condecoraciones; 4 modos y 3 reglas), protagonistas (diez retratos en orden, selección con distintivo y `.sr-only`, persistencia, acciones a Configuración), Academia en portada (4 portadas y títulos reales y acción), vitrina de honores (0 de 8, 2 de 8, actualización tras victoria real, contador y acción), sin cambio de idioma y preferencias persistidas, configuración y arranque, selección de personaje antes de Rival con cinco retratos en orden y selección visible, asociación fija de cada id con su retrato, persistencia y reflejo en Inicio, Configuración y El duelo, recuperación del personaje al continuar una partida guardada, compatibilidad con preferencias antiguas sin personaje, partida humana y respuesta de la máquina, columnas bloqueadas, recuperación tras recarga, diálogo de resultado con historial y logro, progreso vacío y con datos, cifras completas de progreso con duración media condicional, historial con paginación, filtro por resultado, estado vacío del filtro y anuncio en la región viva, celebración y cola de desbloqueo, desbloqueo tras derrota, recarga sin desbloqueo, movimiento reducido y vitrina del duelo con resplandor solo cuando queda visible |
| Arquitectura | `src/arquitectura.test.ts` | 3 | Motor/IA/dominio no importan Vue, interfaz, persistencia ni tocan `localStorage`; solo el adaptador lo hace |

## 3. Navegador real: iteración final de acabado artístico

Verificación visual ejecutada por el orquestador con `playwright-cli` 0.1.22
en Chromium headless sobre `http://localhost:5174`, con datos sembrados en
`localStorage` (instantánea a un movimiento de victoria o derrota y
preferencias de tema). Capturas no versionadas en `.run/v4-final/`:

- `v4-{dark,light}-1440-{inicio,juego,victoria-celebracion,desbloqueo-primera,desbloqueo-a-pulso,resultado-victoria,progreso,derrota,configuracion}.png`
- `v4-dark-1440-{progreso-recarga,reduce-celebracion,reduce-desbloqueo}.png`
- `v4-dark-390-{inicio,juego,victoria-celebracion,desbloqueo,resultado,progreso}.png`
- `v4-dark-320-{inicio,juego,victoria-celebracion,desbloqueo}.png`
- `v4-light-390-{inicio,juego}.png`
- `v4-dark-1440-desbloqueo-primera-sereno.png`

En esta ronda el subagente `verify` no pudo ejecutar `npm` por permisos de
shell y el subagente `ui` no completó su retorno por límite de pasos; por eso
la verificación visual la ejecutó el orquestador con `playwright-cli`.

Comprobaciones observadas:

- Victoria humana: cartel «Victoria», 14 partículas, 4 fichas
  `victoria-humana`, 4 destellos, 0 velos y tablero visible.
- Derrota: sin celebración, cartel, partículas ni desbloqueo; 4 fichas
  `victoria-maquina` con halo `animation-name: none` y color
  `rgb(173, 138, 112)`.
- Presentación de desbloqueo: foco en el diálogo, `.arena` con `inert`,
  `role="dialog"`, `aria-modal="true"`, cierre con botón y `Escape`, y cola
  Primera victoria → A pulso → resultado. Tras recargar no aparecen diálogo de
  desbloqueo ni velo y persisten 2 desbloqueadas y 6 bloqueadas.
- Medallas: 96 × 115,19 px, `alt=""`, tamaño natural 400 × 480, filtro
  bloqueado `grayscale(0.7) sepia(0.5) saturate(0.5) brightness(0.78)
  contrast(0.9)` y seis candados.
- Sin desbordamiento horizontal en 390 y 320 px (`scrollWidth === innerWidth`);
  el modal de desbloqueo a 320 px cabe en 284 × 508 px dentro de 568 px de
  alto.
- Estilos computados: `destello-laton`, `brillo-caida`, `aparicion`,
  `transform` en hover y active de botones, y luces interiores en controles
  activos.
- Con `prefers-reduced-motion: reduce`: tokens a 0.01ms, `animation-name: none`
  en cartel, halo, destello, medalla, paneles, tarjetas y remates;
  `.particula` y `.desbloqueo-destello` con `display: none`; halo visible con
  opacidad 0.9, medalla con opacidad 1, y cartel, nombre, descripción y botón
  visibles.
- Revisión independiente `verify` por lectura del diff: criterios 1–4
  cubiertos, sin hallazgos bloqueantes. Matices: el diálogo de desbloqueo no
  atrapa el foco (mismo patrón que el de resultado, con el fondo `inert`) y el
  temporizador de celebración no se limpia si se cambia de vista durante la
  celebración, aunque no reabre el diálogo al volver.
- La aceptación artística final corresponde al PO.

## 4. Ronda de refinamiento cromático del modo oscuro

Capturas de navegador tomadas por el orquestador en `.run/dark-refine/` (no
versionadas) para Inicio, Duelo, Configuración y Progreso en ambos temas a
1440 px, y en oscuro a 390 px (Progreso también en claro), sin desbordamiento
horizontal. La escena clara del Duelo y la igualdad de los paneles se
comprobaron visualmente. La aceptación visual/artística final es del PO y está
pendiente.

## 5. Ronda de la vitrina de condecoraciones (2026-12-22)

Ejecutado:

- Puerta: `npm run test` = 14 ficheros y 171 pruebas en verde;
  `npm run typecheck` sin errores; `npm run lint` con 0 errores, 18 avisos y 1
  información preexistentes; `npm run build` correcto con 68 módulos.
- Tamaños medidos: `src/interfaz/App.vue` 4.718 líneas; `src/` sin pruebas
  10.387 líneas; `src/progresion/` 753 líneas.
- Pruebas nuevas o ampliadas de la vitrina: `src/interfaz/App.test.ts` 27
  pruebas (vitrina con estado real y resplandor solo cuando queda visible),
  `src/interfaz/componentes.test.ts` 15 (8 condecoraciones en orden, contador
  real, tooltip con `aria-describedby`, candado, bloqueadas y resaltado sin
  tarjetas individuales).
- Verificación visual en Chromium real a 1440 × 900 en temas claro y oscuro: la
  vitrina y el SVG del tablero comparten bordes (588,6 px), los paneles
  laterales quedan centrados con la fila del tablero y se ven la rejilla 4 × 2
  y los candados de las medallas bloqueadas.

Pendiente en esta ronda:

- Recorrido real de foco y tooltips con lector de pantalla, y comprobación con
  emulación táctil.

## 5 bis. Ronda responsive de la vitrina de condecoraciones (2026-12-22)

Ejecutado:

- Puerta: `npm run test` = 14 ficheros y 171 pruebas en verde;
  `npm run typecheck` sin errores; `npm run lint` con 0 errores, 18 avisos y 1
  información preexistentes; `npm run build` correcto.
- Prueba de componentes actualizada (`src/interfaz/componentes.test.ts`):
  declara las rejillas 8 × 1, 4 × 2 y 2 × 4 por container query y las
  separaciones y medallas fluidas con `clamp()` y unidades `cqi`.
- Medido en Chromium real con `playwright-cli` sobre la vista del duelo:
  container queries por ancho de contenido de la vitrina, medallas sin
  deformación (proporción 5:6 constante), vitrina centrada respecto al tablero
  (desviación 0), sin desbordamiento horizontal y tooltips de la primera y
  última ficha dentro del viewport y de la vitrina.

| Viewport | Rejilla | Medalla | Separación vertical tablero–vitrina |
|---|---|---|---|
| 1440 × 900 (escritorio) | 8 × 1 | 56 px | 34 px |
| 1280 × 800 (portátil) | 4 × 2 | 87 px | 33,3 px |
| 1024 × 768 (portátil/tableta horizontal) | 4 × 2 | 77,5 px | 47,7 px |
| 768 × 1024 (tableta vertical) | 8 × 1 | 58,6 px | 22 px |
| 844 × 390 (móvil horizontal) | 8 × 1 | 58,2 px | 22 px |
| 390 × 844 (móvil vertical) | 2 × 4 | 84,4 px | 32 px |
| 320 × 568 (móvil pequeño) | 2 × 4 | 66,3 px | 32 px |

- Capturas revisadas: escritorio (vitrina y arena), tableta (vitrina), móvil
  vertical (vitrina) y móvil horizontal (arena); acabado verde petróleo con
  grano, marco de latón, candados, contador y tooltips visibles sin recortes.

Pendiente en esta ronda:

- Aceptación visual final del PO; comprobación con lector de pantalla real y
  emulación táctil.

## 6. Ronda de selección del personaje humano (2026-12-22)

Ejecutado:

- Puerta: `npm run test` = 14 ficheros y 179 pruebas en verde;
  `npm run typecheck` sin errores; `npm run lint` con 0 errores, 18 avisos y 1
  información preexistentes; `npm run build` correcto con 67 módulos.
- Pruebas nuevas o ampliadas: persistencia (16) cubre personaje por defecto,
  roundtrip con `capitan`, personaje inválido descartado, preferencias antiguas
  sin `personaje` normalizadas a El Estratega, y el antiguo `idioma` ya no se
  conserva; textos (9) declara los cinco personajes con nombre y descripción;
  App (32) comprueba el panel «Tu personaje» antes de «Rival», los cinco
  retratos en orden, el estado seleccionado, el mapeo fijo id→retrato, la persistencia tras remontar, el
  reflejo en Inicio, Configuración y El duelo, la recuperación al continuar una
  partida guardada y la compatibilidad con preferencias antiguas; PWA (8)
  precarga los cinco retratos y la caché `connect-iv-v20`.
- Raíz de recursos: los cinco PNG originales de 1254 × 1254 se movieron a
  `docs/connect-iv-v3/assets/originales/personaje-0-original.png` a
  `personaje-4-original.png` y la lámina de referencia a
  `docs/connect-iv-v3/referencias/personajes-galeria.png`. Los WebP servidos
  miden 360 × 360 con la receta de los rivales (vips thumbnail 360 + webpsave
  Q=82 effort=6): 56.524, 48.400, 67.798, 48.100 y 48.974 B. Se retiró
  `public/art/human-original.webp` y su precarga.
- Verificación visual y funcional en Chromium real con `playwright-cli` 0.1.22
  (sesión `c4-personaje`, perfil efímero headless sobre `http://localhost:5174`,
  cerrada al terminar; capturas en `.run/personaje/`, no versionadas):

| Viewport | Rejilla de personajes | Tarjetas | Retratos | Desbordamiento horizontal |
|---|---|---|---|---|
| 1440 × 900 (escritorio) | 5 columnas × 1 fila | 140,2 × 215,3 px | 118,2 × 118,2 px | 0 |
| 1024 × 768 (portátil/tableta horizontal) | 5 columnas × 1 fila | 111 × 230 px | 89 × 89 px | 0 |
| 768 × 1024 (tableta vertical) | 5 columnas × 1 fila | 128 × 222,2 px | 106 × 106 px | 0 |
| 390 × 844 (móvil vertical) | 2 columnas, 3 filas | 155 × 230,1 px | 133 × 133 px | 0 |
| 320 × 568 (móvil pequeño) | 2 columnas, 3 filas | 120 × ~195–214 px | 98 × 98 px | 0 |

- Alineación: las columnas de «Tu personaje» y «Rival» comparten los mismos
  ejes x (151 / 301,2 / 451,4 / 601,6 / 751,8 px a 1440; 51 / 172 / 293,1 /
  414,1 / 535,1 px a 1024; 44 / 182 / 320 / 458 / 596 px a 768), con el mismo
  ancho de tarjeta y retrato en ambas filas. Las alturas difieren porque la
  tarjeta rival conserva su nivel, puntos y descripción; la rejilla de
  personajes no fuerza alturas fijas.
- Temas: en oscuro y claro el panel conserva el pergamino victoriano; el
  estado seleccionado se distingue por borde de acento `#1e5b54`, velo interior
  y sombra frente al borde latón de las no seleccionadas. Se revisaron capturas
  a 1440, 768 y 390 px en oscuro y a 1440 y 390 px en claro.
- Persistencia y recuperación: al seleccionar El Capitán se escribió
  `personaje: "capitan"` en `connect4.preferencias`; tras recargar, Inicio
  mostró `/art/personaje-4-original.webp` y «El Capitán»; al iniciar partida el
  panel humano mostró el retrato y el nombre; tras recargar y pulsar
  «Continuar partida», el duelo conservó El Capitán.
- Compatibilidad: al sembrar en `localStorage` un registro antiguo sin
  `personaje` (con `idioma: "en"`), tras recargar se cargó El Estratega sin
  descartar el registro.

Pendiente en esta ronda:

- Aceptación visual final del PO.
- Recorrido con lector de pantalla real y emulación táctil de la nueva selección.

## 6 bis. Ronda de la Academia de Estrategia (2026-12-23)

- Puerta: `npx vitest run` en verde con 196 pruebas en 16 suites;
  `npm run typecheck`, `npm run lint` (sin errores; avisos preexistentes) y
  `npm run build` correctos.
- Contenido: `src/academia/academia.test.ts` valida las cuatro lecciones sobre
  el motor real: secuencias legales, gravedad, alternancia, ausencia de
  victorias previas, amenazas afirmadas y respuestas del rival. Cubre además
  que la doble amenaza crea dos victorias y que la columna impar reserva la
  última ficha.
- Navegador real: Chromium headless con `playwright-cli` 0.1.23 (sesión
  `academia`, perfil efímero sobre `http://localhost:5174`, cerrada al
  terminar; capturas en `.playwright-cli/`, no versionadas). Se revisaron el
  índice y la lección I en tema oscuro y claro a 1440 × 900, el índice y la
  demostración a 390 × 844 y la medida de 320 × 844, donde
  `scrollWidth = clientWidth = 320` (sin desbordamiento horizontal).
- Correcciones tras la primera inspección: cabecera con fondo legible sobre las
  escenas, lomos completos y con número y emblema anclados, y materiales y
  controles del sistema replicados en el componente porque los estilos
  `scoped` de `App.vue` no alcanzan a los hijos.
- Arte: `academia-dia-original` y `academia-noche-original` optimizados a
  1672 × 941 (WebP Q82 y AVIF Q45), integrados en `tema.css` para claro y
  oscuro y precargados en la caché `connect-iv-v22`.

Pendiente en esta ronda:

- Aceptación visual final del PO, que la revisa personalmente.
- Recorrido con lector de pantalla real y emulación táctil de la Academia.

## 6 ter. Segunda iteración de diseño de la Academia (2026-12-23)

- Puerta: `npm test` con 16 ficheros y **203 pruebas en verde**;
  `npm run typecheck` sin errores; `npm run lint` con 0 errores, 42 avisos y 2
  informaciones (avisos de estilo, en su mayoría aserciones no nulas de pruebas
  preexistentes y nuevas); `npm run build` correcto con 74 módulos.
- Portadas: los cuatro PNG normalizados del paquete del PO (1086 × 1448 px RGBA,
  alto de libro 1420 px, base común) se conservaron en
  `docs/connect-iv-v3/assets/originales/academia-libro-*-original.png` y se
  optimizaron con vips 8.18.0 a WebP de 600 × 800 px con alfa
  (`thumbnail 600 --height 800` + `webpsave --Q=82 --alpha-q=80 --effort=6`):
  centro 222 KB, doble amenaza 207 KB, amenazas superpuestas 206 KB y paridad
  215 KB. Se añadieron a `FIJOS` y la caché pasó a `connect-iv-v22`.
- Fondo ambiental: causa corregida —`.escena-academia::before` heredaba
  `inset: 0` y se estiraba a la altura del contenido—; la capa se ancla arriba
  con `height: 100%` y `max-height: 100svh`, y la sección tiene
  `min-height: 100svh`. Medido en Chromium real a 1440 × 900:

| Vista | Alto de sección | Alto de capa de fondo | Posición / tamaño |
|---|---:|---:|---|
| Índice | 1146 px | 900 px | `50% 50%` / `cover` |
| Lección I | 1831 px | 900 px | `50% 50%` / `cover` |
| Lección II | 1862 px | 900 px | `50% 50%` / `cover` |
| Lección III | 1922 px | 900 px | `50% 50%` / `cover` |
| Lección IV | 1892 px | 900 px | `50% 50%` / `cover` |

Todas las vistas parten de `sectionTop = 237 px`; la imagen cambia entre
`academia-dia-original` y `academia-noche-original` con el tema. Al pedir pista
y resolver la lección I, el alto de sección pasó de 1877 a 1952 px mientras la
capa de fondo permaneció en 900 px. A 768 × 1024, 390 × 844 y 320 × 568 la capa
midió respectivamente 1024, 844 y 568 px, igual que el viewport, sin
desbordamiento horizontal (`scrollWidth = clientWidth`).
- Capturas reales revisadas con `playwright-cli` 0.1.23 (sesión
  `academia-verif`, perfil efímero headless sobre `http://localhost:5174`,
  cerrada al terminar; archivos en `.run/academia-verif/`, no versionados):
  índice en claro y oscuro a 1440 × 900, 768 × 1024, 390 × 844 y 320 px; las
  cuatro lecciones en claro y oscuro a 1440 × 900; demostración de centro y
  doble amenaza en ejecución; guía de amenazas superpuestas con casilla de
  apoyo; numeración de filas de paridad; ejercicio de centro con pista y
  ejercicio de doble amenaza resuelto; lección de paridad a 320 px.
- Interacción comprobada: pestañas «Demostración» y «Práctica» conservan el
  estado al alternar; al completar la demostración aparece la acción principal
  «Practicar lo aprendido» y conduce al ejercicio; la guía de práctica solo
  aparece con «Pista» y desaparece al resolver; la lección de paridad mantiene
  la numeración de filas en ambas fases; el tablero convencional no recibe la
  prop `guia` y conserva su viewBox y comportamiento.
- Pruebas nuevas o ampliadas: `Academia.test.ts` (8 pruebas: índice de libros,
  introducción solo en índice, cabecera compacta, estado de fases, acción
  principal al terminar la demostración, pista con guía, error explicado y
  paridad con teclado en pestañas), `TableroConnect.test.ts` (11: anotaciones
  solo con `guia`), `academia.test.ts` (14: `jugadasGanadoras`) y `pwa.test.ts`
  (9: portadas precargadas).

Pendiente en esta ronda:

- Aceptación visual final del PO y revisión en dispositivo táctil real y con
  lector de pantalla.

## 6 quater. Refinamiento de proporciones y composición de la Academia (2026-12-23)

- Puerta: `npm test` con 16 ficheros y **203 pruebas en verde**;
  `npm run typecheck` sin errores; `npm run lint` con 0 errores (42 avisos y 2
  informaciones preexistentes); `npm run build` correcto con 74 módulos.
- Medido en Chromium headless a 1440 × 900: la portada alinea presentación,
  cabecera del índice e invitación a 840 px (x = 300) y solo `.academia-catalogo`
  ocupa 1120 px (x = 160). La lección mide 1180 px con lectura (793 px) y
  conclusión (365 px) en columnas independientes, y el taller deja el tablero a
  la izquierda (683 px de envoltorio, SVG de 588,6 px) y la fase a la derecha.
- Mismo tablero que la partida convencional, medido en el mismo viewport:
  1440 × 900 → SVG 588,6 px en ambos; 768 × 1024 → 602 px en ambos; 390 × 844 →
  311,3 px en ambos. Sin desbordamiento horizontal en 1440, 768, 390 y 320 px;
  el fondo de la lección mide una altura de viewport (900 y 844 px) aunque el
  contenido crezca.
- Capturas revisadas en `.run/academia-refine/` (no versionadas): lección y
  práctica en oscuro a 1440 × 900, lección en claro a 1440 × 900, lección en
  oscuro a 390 × 844 y vista de juego en oscuro a 1440 × 900. La captura de
  portada fue aportada por el PO. La aceptación visual final corresponde al PO.

## 6 quinquies. Cuarta iteración de la Academia de Estrategia (2026-12-23)

- Puerta: `npx vitest run` con 16 ficheros y **217 pruebas en verde**;
  `npm run typecheck` sin errores; `npm run lint` con salida 0 (45 avisos y 2
  informaciones de estilo; 3 avisos nuevos de aserción no nula en las pruebas de
  Academia respecto a los 42 previos); `npm run build` correcto con 74 módulos.
- Revisión posterior: `amenazasApiladas` descarta el bloqueo rival que termina
  la partida antes de la ficha apilada (probado con una posición concreta), la
  pista de práctica se calcula sobre `tableroAnterior ?? tablero` si había una
  columna preparada sin comprobar, se retira la clave muerta
  `academia.repetir`, y los controles de demostración pasan a rejilla estable
  por container query `academia-fase` (≤430 px), de modo que a 1024 × 768 el pie
  mide 100,5 px tanto en inicio como completa (antes saltaba de 45,3 a 100,5) y
  a 1440 × 900 permanece en una fila (45,3 px).
- Identidad cromática por tratado en `tema.css`: tokens
  `--c4-academia-centro`, `--c4-academia-doble-amenaza`,
  `--c4-academia-superpuestas` y `--c4-academia-paridad` (escena oscura
  `#7fc8bb`/`#d98b78`/`#8bc5d6`/`#d9ad78`; escena clara
  `#134e45`/`#7d2a25`/`#164a5c`/`#6b4226`) y variantes `-papel`
  (`#0d3b34`/`#641d19`/`#0f3445`/`#4a2c15` en ambos temas). `tema.test.ts`
  comprueba contraste AA ≥ 4,5 sobre escena oscura `#1f1710`, escena clara
  `#f5ead1` y pergamino `#cdb78f` y `#fbf2dc`. Se aplican como acento en sello,
  numeración romana, cartelas de conceptos, filetes (`separador.svg`), principio,
  conclusión, etiqueta de ficha, número de cartela del índice y estado
  informativo de práctica; no son temas independientes ni alteran botones o
  estados semánticos.
- Cabecera editorial de lección: miniatura de portada (mismo WebP de 600 × 800,
  `alt=""`, 44–62 px de ancho, 3:4), sello «Academia de Estrategia · Lección N»,
  título, contexto, acceso al índice y ornamento de separador. Altura medida en
  1440 × 900: 139,6 px frente a 138,6 px anteriores; a 390 × 844 la miniatura va
  junto al título y la cabecera mide 259,6 px.
- Ficha didáctica: fila de `leccion.conceptos` como cartelas, etiqueta «Ficha
  didáctica», filete ornamental con `separador.svg`, capitular en el primer
  párrafo, principio estratégico como anotación ligera (regla lateral y fondo
  tenue, sin marco completo) y conclusión con título y filete en acento. Se
  conservan las dos columnas lectura/conclusión y el apilado a ≤980 px.
- Navegación de demostraciones: `irAPasoDemo(n)` reconstruye el tablero y la guía
  con el motor (`tableroDeSecuencia` + `soltar` + `turnoDeTablero`), sin duplicar
  reglas; controles Anterior (deshabilitado en 0), primario Siguiente paso que al
  completar pasa a Practicar lo aprendido y Reiniciar siempre visible; indicador
  segmentado `.academia-demo-indicador` con un botón numerado por paso,
  `aria-current="step"`, `aria-label` «Ver el paso n de total» y selección
  directa; texto «Paso n de total» y «N pasos» al inicio; sin reproducción
  automática.
- Indicadores pedagógicos: I conserva columnas centrales 2–4 y añade cuatro
  líneas `direccion` con `direccionesDeConexion` tras jugada humana; II mantiene
  las dos amenazas simultáneas numeradas; III añade `amenazasApiladas` (casilla
  `apilada` encima del objetivo y línea `vertical` entre ambas, además del
  `apoyo` existente) en demo y práctica con pista (la posición inicial de demo
  actual no produce amenaza apilada según el motor; la práctica con pista sí);
  IV numera filas 1–6 desde la base, pinta filas pares con círculo relleno e
  impares con aro discontinuo, destaca la fila con celda objetivo/amenaza/apilada
  y corrige la casilla objetivo de la práctica a la fila real de caída
  (`alturaColumna`). Extensión de `TableroConnect`: `CeldaGuia.tipo` admite
  `apilada`, `LineaGuia.tipo` admite `direccion` y `vertical`, animación breve
  `guia-aparecer` con reduced-motion; el tablero convencional sin `guia`
  conserva viewBox y geometría.
- Estabilidad y movimiento: contenido de fase alineado arriba (`align-self:
  start`) con `padding-block`, `min-height` de 5,4em en texto de demo y 7,8em en
  mensaje; cuando la columna de fase mide ≤430 px (container query
  `academia-fase`, que cubre móvil y 1024 px) los controles de demo pasan a
  rejilla estable (primario arriba, Anterior/Reiniciar debajo) y los segmentos
  caben en una fila incluso a 320 px con 9 pasos. Medido en 1440 × 900: cabecera de fase en 1035,6
  px, indicador en 1105,8 px y pie de controles en 1254,3 px en paso 0, paso 1 y
  paso 7; práctica inicial y resuelta con cabecera 1035,6 px y controles
  1300,1 px; SVG del tablero en 1039,8 px en todos los pasos y fases. Animaciones
  `academia-entrada` y `academia-realce`, contenido de fase con `:key="fase"`,
  anuladas con `prefers-reduced-motion`. No se añade sonido.
- Conservación: mismas portadas, anchuras 840/1120, lección 1180 px, taller con
  tablero en la misma columna y SVG de 588,6 × 554,9 px a 1440 × 900 igual que la
  partida convencional; 602 px a 768 × 1024 y 311,3 px a 390 × 844 igual que el
  juego; sin desbordamiento horizontal a 768/390/320; capa de escena de Academia
  y `min-height: 100svh` intactas.
- Capturas comparables antes/después en `.run/academia-v4/antes` y
  `.run/academia-v4/despues` (no versionadas): índice oscuro/claro 1440 × 900,
  lección I oscura/clara 1440 × 900, lecciones I–IV oscuras 1440 × 900, demo de I
  en paso 1 y completa, práctica resuelta de I, demo de II en paso 5, práctica con
  pista de III y IV, índice y lección I oscuros 390 × 844, demo de IV oscura
  390 × 844.
- Verificación visual en Chromium headless con `playwright-cli`, ambos temas,
  1440 × 900, 768 × 1024, 390 × 844 y 320 × 844; en la lección III el `apoyo` se
  ve en la demo y la `apilada` + `vertical` en la práctica con pista.

Limitaciones declaradas en esta ronda:

- Aceptación visual final del PO pendiente.
- Sin lector de pantalla real ni dispositivo táctil.
- Sin verificación de PWA offline en navegador real en esta ronda.
- Sin medición con herramienta externa de contraste: el contraste se comprueba
  por prueba de tokens.
- Las capturas no se versionan; el uso de Playwright se limitó a la comprobación
  visual solicitada.
- No hay sonido de apertura de libro porque no existe recurso adecuado y era
  opcional; no se añadieron ilustraciones nuevas.

## 6 sexies. Revisión de la portada (2026-12-24)

- Puerta final: `npm test` = 16 ficheros y **228 pruebas en verde**;
  `npm run typecheck` sin errores; `npm run lint` con salida 0 (45 avisos y 2
  informaciones de estilo de Biome, sin errores); `npm run build` correcto con
  74 módulos; `.tasks-ai/bin/tasks-ai adr export --check --dir docs/decisions`
  sin deriva (código 0). El comando sin `--dir` falla con código 2: la bandera
  es obligatoria.
- Pruebas por fichero: `src/interfaz/App.test.ts` 41 (portada con titular,
  descripción e indicadores derivados con las cinco cifras; diez protagonistas
  en orden, selección con distintivo y `.sr-only`, persistencia y acciones a
  Configuración; Academia con las cuatro portadas y títulos reales y acción;
  vitrina con 0 de 8, 2 de 8, actualización tras victoria real, contador y
  botón dentro de `.vitrina`, y acceso a progreso), `src/interfaz/componentes.test.ts`
  17 (slot `pie` de `VitrinaLogros`, props opcionales sin alterar el duelo,
  geometría y tooltips existentes) y `src/interfaz/textos.test.ts` 9.
- Medidas en Chromium headless (1440 × 900 salvo indicación): `.hero` de
  1180 × 598,8 px, texto 484,8 px y escena 569,2 px; fila de indicadores en dos
  líneas (4 + 1) a 1440 y en una a 768; paneles de protagonistas de
  582 × 335,1 px, retratos de 95,2 × 95,2 px alineados en y (1391,3) y por
  columnas, botones de 190 px centrados a y = 1552,2; bloque de Academia con
  colección de 652,7 px, 1180 × 377,8 px, portadas de 151,2 × 201,6 px con base
  común en y = 1908,4 y números/títulos alineados en y = 1923,4
  independientemente de la longitud; vitrina de 1180 × 371,2 px e interior de
  1158 × 349,2 px; tooltips primero y último dentro del viewport y de la vitrina
  (x 162–311,6 y 1096,2–1278 dentro de 130–1310 a 1440).
- Fondo ambiental: `.escena-inicio::before` anclado arriba con
  `inset: 0 0 auto 0; height: 100%; max-height: 100svh`; alto medido 657,7/900
  px a 1440 × 900, 591,3/768 px a 1024 × 768, 922,7/1024 px a 768 × 1024,
  844/844 px a 390 × 844 y 568/568 px a 320 × 568.
- Responsive: ≤1024 px protagonistas y Academia a una columna; ≤980 px hero a
  una columna; ≤760 px ayuda a una columna y tratados a 2 columnas; ≤560 px
  protagonistas en 3 columnas, indicadores sin separadores y botones de
  Academia y honores a ancho completo. Sin desbordamiento horizontal en 1440,
  1024, 768, 390 y 320 px.
- Defecto corregido en esta revisión: `.inicio-tratados::before` con
  `inset: -14% -7%` extendía el resplandor y provocaba 1 px de desbordamiento
  horizontal a 1024 px; se cambió a `inset: -14% 0` y se volvió a medir sin
  desbordamiento en 1024 y en el resto de anchos. También se corrigió antes
  `.como-jugar.panel` en la regla de 760 px (especificidad) para que la ayuda
  pase a una columna en móvil.
- Evidencias visuales de la revisión en `.run/portada-revision/` (no
  versionadas): capturas completas en ambos temas a 1440 × 900, 768 × 1024 y
  390 × 844 (`rev-{dark,light}-{1440,768,390}.png`), tras cargar todas las
  imágenes y sin foco activo; la ronda «antes» está en `.run/portada-antes/`.
  Medidas de alineación de protagonistas y portadas de Academia y comprobación
  de tooltips registradas arriba.
- Movimiento: `aparicion` escalonada incluye `.protagonista` e
  `.inicio-tratado`; hover de libros con elevación de 4 px; `inicio-halo` en
  condecoraciones conseguidas; todo anulado en `prefers-reduced-motion`
  (`App.vue` y `VitrinaLogros.vue`).
- Sin cambios en `Academia.vue`, motor, IA, dominio, persistencia, progresión,
  `public/sw.js` ni `public/art`; sin imágenes, dependencias ni claves de
  persistencia nuevas. Los tratados no enlazan a su lección porque
  `Academia.vue` no expone prop ni ruta para abrir una lección concreta.

- Aceptación del PO: recibida el 2026-12-24 («revisión ok, tienes mi visto
  bueno») tras revisar la aplicación ejecutada.

Limitaciones declaradas en esta ronda:

- Sin lector de pantalla real ni dispositivo táctil; foco y tooltips
  comprobados en Chromium headless.
- Sin verificación de contraste con herramienta externa; contraste por tokens
  y revisión visual.
- El offline se verificó en la ronda previa con `npm run preview` y service
  worker (`connect-iv-v22`, 46 entradas) antes de las correcciones de acabado;
  no se repitió tras ellas porque el cambio es de CSS/Vue y el build sirve los
  assets. Se cita como verificado antes de la revisión y no repetido después.

## 6 septies. Indicador de turno del duelo (2026-12-29)

Ajuste de c4-66: el indicador de turno único `.estado` vive en `.mesa-juego`,
inmediatamente antes de `.mesa-marco`, y ya no dentro de `.panel-jugador.humano`.
Sesión `playwright-cli` 0.1.23, Chromium headless con perfil en memoria sobre
`http://localhost:5174`, duelo tras una jugada humana y respuesta de la máquina;
sesión cerrada al terminar. Capturas no versionadas en `.run/c4-66/`:
`c4-66-390-current.png` y `c4-66-390-dark.png` (390 × 800 claro y oscuro),
`c4-66-1440-light.png` y `c4-66-1440-dark.png` (1440 × 900 claro y oscuro) y
`c4-66-320-light.png` (320 × 568 claro).

Medidas observadas en el DOM y en las capturas:

- 390 × 800, claro y oscuro: `.estado` ocupa 379,28–409,67 px y el tablero
  419,67–747,22 px; ambos visibles a la vez, `scrollWidth` 390, sin `.estado`
  en `.panel-jugador.humano`.
- 1440 × 900, claro y oscuro: `.estado` ocupa 303–333,39 px, el tablero
  343,39–919,84 px; sin solape con tablero ni paneles, `scrollWidth` 1440.
- 768 × 1024 en claro: indicador y tablero completos en el encuadre, sin
  solapes, `scrollWidth` 768.
- 320 × 568 en claro: indicador (373,80–404,19 px) y controles de columna
  (414,19–454,19 px) visibles a la vez; el tablero completo (hasta 687,66 px)
  exige desplazamiento vertical; `scrollWidth` 320, sin desbordamiento
  horizontal.
- Estados: «Tu turno» en la espera humana; el estado «La máquina piensa…» con
  la clase `pensando` y el retorno a «Tu turno» quedan cubiertos por
  `src/interfaz/App.test.ts`. La regla de movimiento reducido que anula la
  animación de puntos se conserva en `src/interfaz/App.vue`; no se emuló
  movimiento reducido en el navegador en esta ronda. El estado de resultado no
  se reobservó en el navegador.

## 6 octies. Cifras completas del progreso (2026-12-29)

En `src/interfaz/App.vue`, la fila `.kpis` de Progreso añade racha actual,
duración media (solo cuando `duracionMedia` no es nula) y partidas con ayudas,
a partir de `src/progresion/estadisticas.ts` y de los textos `progreso.*`
existentes; sin claves de persistencia, textos ni dependencias nuevas.
`src/interfaz/App.test.ts` comprueba los siete valores y la ausencia de
duración media cuando todas las duraciones son cero.

- Comandos: `npm test` (16 ficheros, 229 pruebas en verde, 7,27 s),
  `npm run typecheck` (sin errores) y `npm run lint` (0 errores, 45 avisos y
  2 informaciones).
- Revisión visual y funcional de Alfredo en navegador: conforme (2026-12-29);
  no se ejecutó ronda de navegador con mediciones para este bloque.
- Sin cambios en persistencia ni en datos guardados.

## 7. Lo que no se ha verificado

- **Vitrina de condecoraciones con lector de pantalla real o emulación táctil**:
  sus anchos y rejillas se midieron en Chromium real el 2026-12-22 (ver §5 bis),
  pero la interacción accesible con lector y táctil sigue pendiente.
- **Emulación táctil real** en dispositivo o emulador táctil.
- **PWA instalada, service worker y offline** en navegador real: pendientes; el
  manifiesto, el service worker, la caché `connect-iv-v26`, los cinco retratos
  de personaje y las ocho medallas precacheadas están cubiertos por pruebas
  unitarias. El offline se comprobó con `npm run preview` antes de las
  correcciones de acabado de la portada, pero no se repitió tras ellas (§6
  sexies).
- **Auditoría con lector de pantalla** y medición de contraste con herramienta.
- **Web Worker real**: la lógica pura de la IA está probada y el gestor se
  probó con una fuente falsa; el worker en sí solo se compiló (chunk propio en
  `dist/assets/ia.worker-*.js`).
- **Rendimiento del nivel Experto** en hardware modesto: el presupuesto es de
  700 ms y 400 000 nodos, pero no se midió en dispositivo lento.
- **Aceptación estética final del PO** y despliegue: no realizados. Las
  capturas de `.run/v4-final/` no se versionan.

Una dependencia no demostrada es no verificada: no se declara en verde lo que
falta de la tabla anterior.

## 6 nonies. Alineación con Jade VI (2026-12-29)

Implementado en esta ronda: ficha narrativa de las diez figuras con navegación
circular y trampa de foco; condecoraciones, historial y selector por personaje
con migración de datos antiguos a El Estratega; trampa de foco y restauración en
los diálogos modales; renombre del rival «La Mecánica»; Academia de ocho
lecciones con cuatro pruebas específicas nuevas; previa animada del tablero en
«Elige cómo jugar»; acceso directo desde la portada a cada lección y portadas
provisionales para las cuatro lecciones nuevas; documento de solicitud de arte
en `docs/art-exploration/image-prompts-chatgpt.md`.

- Comandos ejecutados desde la raíz el 2026-12-29:
  - `npm test` → 18 ficheros, **263 pruebas en verde**.
  - `npm run typecheck` (`vue-tsc --noEmit`) → sin errores.
  - `npm run lint` (`biome check .`) → 0 errores, 74 avisos y 2 informaciones de
    estilo, salida 0.
  - `npm run build` → correcto, **79 módulos**; `dist/` generado.
- Sin verificación visual en navegador en esta ronda: el render y la aceptación
  estética corresponden al PO. No se ejecutó ronda de Playwright.
- Pendiente de arte: escenas día/noche, fichas de cuerpo entero, medallones,
  condecoraciones bloqueadas, portadas nuevas y capitulares ilustradas.

## 6 decies. Muestras de arte integradas (2026-12-29)

Recibido `docs/Connect-IV-muestras-arte.zip` con tres PNG originales copiados a
`docs/connect-iv-v3/assets/originales/`: `parlor-original.png` (portada día con
personajes), `study-light-original.png` (duelo día) y
`ficha-personaje-estratega-original.png` (cuerpo entero de El Estratega,
1024 × 1536 con transparencia real). Optimizados con vips según
`docs/art-exploration/inventario.md`; `public/art/` actualiza los WebP y AVIF de
las dos escenas y añade `ficha-personaje-estratega-original.webp`.
`src/interfaz/fichas.ts` y `FichaPersonaje.vue` usan la ficha de cuerpo entero
para El Estratega y mantienen el retrato para el resto; la caché del service
worker pasa a `connect-iv-v26`.

- Comandos ejecutados desde la raíz:
  - `npm test` → 18 ficheros, **264 pruebas en verde**.
  - `npm run typecheck` → sin errores.
  - `npm run lint` → 0 errores, 75 avisos y 2 informaciones.
  - `npm run build` → correcto, 79 módulos.
- Sin verificación visual en navegador: la revisión del arte integrado
  corresponde al PO. La pareja nocturna y el resto de recursos siguen pendientes.

## 6 undecies. Escenas día/noche integradas (2026-12-29)

Recibido `docs/Connect-IV-escenas-dia-noche.zip` con las seis escenas restantes
de 1672 × 941 px: `academia-dia-original.png`, `academia-noche-original.png`,
`parlor-variant-original.png`, `study-dark-original.png`, `study-original.png`
y `study-sunset-original.png`. Copiadas a
`docs/connect-iv-v3/assets/originales/` y optimizadas con vips (WebP Q=82 y
AVIF Q=45) a los mismos nombres servidos; completan las cuatro parejas
día/noche con composición idéntica. La caché del service worker pasa a
`connect-iv-v26`.

- Comandos ejecutados desde la raíz:
  - `npm test` → 18 ficheros, **264 pruebas en verde**.
  - `npm run typecheck` → sin errores.
  - `npm run lint` → 0 errores, 75 avisos y 2 informaciones.
  - `npm run build` → correcto, 79 módulos.
- Revisión visual del arte en navegador: corresponde al PO. En esa ronda
  quedaban solicitadas las nueve fichas restantes, los medallones, las
  condecoraciones bloqueadas, las portadas nuevas y las capitulares; las fichas
  y portadas se integraron después (§6 duodecies).

## 6 duodecies. Fichas de cuerpo entero y portadas V–VIII integradas (2026-12-29)

Recibidos `docs/Connect-IV-fichas-personajes-y-rivales.zip` (nueve PNG
1024 × 1536 RGBA con transparencia) y `docs/Connect-IV-portadas-academia-V-VIII.zip`
(cuatro PNG 1086 × 1448 RGBA). Copiados a
`docs/connect-iv-v3/assets/originales/` y optimizados con vips:

- Fichas: `public/art/ficha-{personaje,rival}-<id>-original.webp` a 1024 × 1536
  con WebP Q=82, alpha-q=80, effort 6; pesos entre 160.554 B y 248.948 B.
- Portadas: `public/art/academia-libro-{defensa,iniciativa,finales,analisis}-original.webp`
  a 600 × 800 con `vips thumbnail` y WebP Q=82, alpha-q=80, effort 6; pesos
  entre 169.200 B y 199.318 B.

`src/interfaz/fichas.ts` usa las diez fichas de cuerpo entero (retrato como
respaldo); `PORTADAS` en `Academia.vue` y `PORTADAS_ACADEMIA` en `App.vue`
incluyen las ocho portadas. `public/sw.js` pasa a la caché `connect-iv-v26` y
precarga las ocho portadas; las fichas se cargan bajo demanda.

- Comandos ejecutados desde la raíz:
  - `npm test` → 18 ficheros, **264 pruebas en verde**.
  - `npm run typecheck` → sin errores.
  - `npm run lint` → 0 errores, 76 avisos y 2 informaciones.
  - `npm run build` → correcto.
- Revisión visual en navegador: corresponde al PO. Siguen solicitados los 10
  medallones, las 8 condecoraciones bloqueadas y las 3 capitulares ilustradas.

## 6 terdecies. Medallones, condecoraciones bloqueadas y capitulares (2026-12-29)

Recibidos `docs/Connect-IV-medallones.zip` (10 PNG 1254 × 1254 RGBA, con
versión normalizada en `integracion-448/`), `docs/Connect-IV-condecoraciones-bloqueadas.zip`
(8 PNG 1145 × 1374 RGBA, con `integracion-400x480/`) y
`docs/Connect-IV-capitulares.zip` (5 PNG 1254 × 1254 RGBA, con
`integracion-256/`). Los originales grandes se guardan en
`docs/connect-iv-v3/assets/originales/`; las versiones normalizadas en
`docs/connect-iv-v3/medallones/`, `docs/connect-iv-v3/medallas/` y
`docs/connect-iv-v3/capitulares/`; los servidos en `public/art/`:

- 10 medallones `medallon-<id>-original.webp` (448 × 448, 54.720–61.528 B).
- 8 condecoraciones `medalla-<nombre>-bloqueada.webp` (400 × 480, 39.296–49.276 B)
  y `medalla-<nombre>-bloqueada-lista.webp` (192 × 230, 11.276–13.678 B).
- 5 capitulares `capitular-<letra>-original.webp` (256 × 256, 14.886–16.608 B).

`App.vue` usa los medallones en los paneles del duelo; `MedallaLogro.vue` y
`VitrinaLogros.vue` usan el arte bloqueado propio sin filtro CSS de
desaturación, con candado; `Academia.vue` renderiza la capitular ilustrada del
primer párrafo con el texto completo en `.sr-only`. `public/sw.js` pasa a la
caché `connect-iv-v26` y precarga medallones, listas bloqueadas y capitulares.

- Comandos ejecutados desde la raíz:
  - `npm test` → 18 ficheros, **266 pruebas en verde**.
  - `npm run typecheck` → sin errores.
  - `npm run lint` → 0 errores, 77 avisos y 2 informaciones.
  - `npm run build` → correcto.
- Revisión visual en navegador: corresponde al PO. La solicitud de arte está
  completa; solo quedan los recursos opcionales de la sección 8 del documento
  de prompts.

## 6 quaterdecies. Portada: hero sobre la escena (2026-12-29)

Tras la revisión visual del PO sobre la captura de portada (1440 px, tema
oscuro), se corrige el hero: el panel de pergamino opaco tapaba la escena de
portada con personajes. Ahora la escena ocupa todo el hero, el contenido
editorial se alinea a la izquierda sobre un velo horizontal localizado y los
personajes y el tablero de la ilustración quedan visibles; `.hero-duelo` pasa a
la columna de texto con los dos medallones de 46 px. A ≤980 px la escena es una
banda superior sobre fondo oscuro con el contenido apilado debajo. No cambia
la lógica, los datos ni los textos.

- Comandos ejecutados desde la raíz:
  - `npm test` → 18 ficheros, **266 pruebas en verde**.
  - `npm run typecheck` → sin errores.
  - `npm run lint` → 0 errores, 79 avisos y 2 informaciones.
  - `npm run build` → correcto, 79 módulos.
- Revisión visual posterior en navegador: corresponde al PO. La captura
  desechable aportada por el PO se eliminó del repositorio tras la corrección.
  Ajuste posterior: la columna del hero pasa a 660 px y se alinea arriba
  (`align-items: start`, 64–92 px de aire superior; ajustado tras revisión del PO para no quedar tan arriba) para que el título parta en
  dos líneas; a ≤980 px conserva el apilado con 560 px de ancho máximo de texto.

## 6 quindecies. Previa del tablero aislada y pausada fuera de pantalla (2026-12-29)

El PO reportó lag del navegador con la previa animada de «Así se juega». La
causa era que el temporizador vivía en `App.vue`: cada paso re-renderizaba toda
la portada y seguía ejecutándose aunque la previa no estuviera en pantalla. Se
extrae a `src/interfaz/TableroPrevia.vue` con su propio temporizador; solo
avanza cuando el componente es visible (`IntersectionObserver`, umbral 0,15),
la pestaña está activa y no hay movimiento reducido; al salir de Inicio se
desmonta y limpia el temporizador. `src/interfaz/demo-previa.ts` concentra
`JUGADAS_PREVIA`, duraciones y `estadoPrevia`. Como el lag continuaba, el
tablero SVG de `TableroConnect` se monta una sola vez vacío y estático (el
filtro de sombra del marco no se repinta) y las fichas de ejemplo se superponen
encima; cada paso añade un nodo y no re-renderiza el SVG pesado ni la portada.
Tras comprobar el PO que las fichas del overlay no coincidían con las del juego,
cada ficha superpuesta se dibuja como SVG ligero con el mismo dibujo de
`TableroConnect` (gradientes de cobre y oro, sombra, aro, reflejos, anillo
interior y rombo). Se corrige así la causa frente a Jade VI, cuyo
`TableroDemo.vue` no usa Web Worker: precomputa los estados y usa temporizador +
IntersectionObserver.

- Comandos ejecutados desde la raíz:
  - `npm test` → 19 ficheros, **269 pruebas en verde**.
  - `npm run typecheck` → sin errores.
  - `npm run lint` → 0 errores, 80 avisos y 2 informaciones.
  - `npm run build` → correcto, 83 módulos.
- Revisión visual y de fluidez en navegador: corresponde al PO.

### Ajuste de la ficha narrativa (2026-12-29)

El diálogo de ficha de personajes y adversarios reparte sus dos columnas al
50 % en escritorio (`grid-template-columns: repeat(2, minmax(0, 1fr))`);
en ≤760 px sigue en una sola columna.

- El botón «Elegir personaje.» / «Elegir adversario.» de `FichaPersonaje.vue`
  recibe el acabado primario de esmalte y latón del juego dentro del propio
  componente, con hover, pulsación, foco visible y anulación de movimiento;
  prueba en `src/interfaz/fichas.test.ts`.

## 6 sexdecies. Inventario vigente y catálogo de arte regenerados (2026-12-29)

Se crea `docs/art-inventory.md` como inventario vigente del arte servido (102
recursos: 101 de `public/art/` y `public/favicon.svg`; 102 en uso visual, 0 sin
uso), con clasificación por familias, fichas por función con dimensiones, peso,
origen y uso visual, originales conservados, descartados, solicitudes y límites.
El histórico `docs/art-exploration/inventario.md` se marca como documento de
iteraciones previas.

Se actualiza `.explanations/art-catalog/generate_catalog.py` (fecha, escenas
día/noche, rival La Mecánica, ocho portadas, medallones, fichas de cuerpo
entero, condecoraciones bloqueadas, capitulares, origen de los nuevos recursos y
generación del inventario Markdown) y se regeneran el `.tex`, los 102
thumbnails y `connect-iv-asset-catalog.pdf` (22 páginas, 102 recursos, 102 en
uso). `AGENTS.md`, `docs/PRD.md` y `docs/DESIGN.md` apuntan al inventario nuevo.

## 6 septdecies. Doble despliegue preparado: Netlify en raíz y GitHub Pages bajo `/connect-4-app/` (2026-12-29)

Se prepara el doble despliegue estático de CONNECT IV como en Jade VI, sin
publicar ni tocar remotos: Netlify conserva su configuración en raíz
(`netlify.toml` sin cambios) y se añade GitHub Pages como copia alternativa
bajo `https://fred66sp.github.io/connect-4-app/`.

Cambios realizados:

- `src/interfaz/rutas.ts` añade `rutaPublica(ruta)`, que prefija con
  `import.meta.env.BASE_URL` (`/` o `/connect-4-app/`). Se aplica a todas las
  rutas de arte construidas en tiempo de ejecución de `App.vue` (retratos,
  medallones, portadas, cielos y `retratoRival`), `Academia.vue` (portadas y
  capitulares), `MedallaLogro.vue` (cuatro mapas de medallas) y `fichas.ts`
  (fichas de cuerpo entero y retratos de respaldo). Con base `/` devuelve
  exactamente las mismas cadenas `/art/...` anteriores.
- `src/main.ts` registra el service worker con `${import.meta.env.BASE_URL}sw.js`.
- `public/manifest.webmanifest`: `id`, `start_url` y `scope` pasan a `"./"` y el
  icono a `"./favicon.svg"`; en Netlify resuelven a `/` y en Pages a
  `/connect-4-app/`. No se genera JSON por build.
- `public/sw.js`: `CACHE` pasa a `connect-iv-v27`; calcula `BASE` desde
  `self.location.href`, prefija `FIJOS` y `OBLIGATORIOS`, descubre los assets
  del build (incluido `ia.worker-*.js`) bajo `PREFIJO_ASSETS`, poda assets
  antiguos al cambiar el índice y en `activate` borra solo cachés cuyo nombre
  empieza por `connect-iv-` (no toca cachés de otras aplicaciones del dominio
  `github.io`). Mantiene navegación network-first con caída al índice cacheado,
  cache-first para assets y `ignoreVary: true`.
- `src/interfaz/tema.css`: las dos consultas `@supports` de `image-set` usan
  un `url("data:image/webp;base64,UklGRg==")` en lugar de una ruta raíz, para
  que el CSS construido no conserve ninguna `url(/art/...)` sin prefijar.
- `.github/workflows/pages.yml`: workflow con `push` a `main`,
  `pull_request` a `main` y `workflow_dispatch`; permisos `contents: read`,
  `pages: write`, `id-token: write`; concurrencia `pages`; build con Node 22,
  `npm ci`, `npm run typecheck`, `npm test`, `npx vite build --base=/connect-4-app/`,
  `.nojekyll` y `actions/upload-pages-artifact@v4`; deploy con
  `actions/deploy-pages@v4` solo fuera de PR. No incluye `npm run lint` (misma
  salvedad preexistente de esquema de Biome que Jade VI). No se añade `CNAME`
  ni `404.html` porque la navegación es estado interno sin rutas de URL.
- `src/pwa.test.ts`: manifiesto con resolución relativa en las dos URLs;
  pruebas en `node:vm` del SW bajo `/connect-4-app/` (precarga, assets, worker,
  navegación y offline), tolerancia a fallo opcional, poda de assets de builds
  anteriores y limpieza de solo cachés `connect-iv-*`. Se añade la declaración
  de `node:vm` en `src/recursos.d.ts`.
- `README.md`, `CONTRIBUTING.md` y `AGENTS.md` documentan los dos destinos y la
  autorización expresa necesaria para publicar o activar Pages.

Puerta técnica local (desde la raíz):

- `npm test` → 19 ficheros, **274 pruebas en verde** (7,38 s).
- `npm run typecheck` → sin errores.
- `npm run lint` → 0 errores, 80 avisos y 2 informaciones (preexistentes).
- `npm run build` → correcto, 84 módulos; `index.html` con base `/`, sin
  `/connect-4-app/`.
- `npx vite build --base=/connect-4-app/ --outDir /tmp/opencode/c4-ghpages-dist`
  → correcto, 84 módulos; `index.html` con `/connect-4-app/assets/...`,
  `/connect-4-app/favicon.svg`, `/connect-4-app/manifest.webmanifest` y
  `/connect-4-app/fonts/...`; CSS con 75 `url(/connect-4-app/art/...)` y 0
  `url(/art/...)` de raíz.
- `yq '.' .github/workflows/pages.yml` → YAML válido.
- `git diff --check` → sin errores de espacio.

Verificación en Chromium real por CDP con dos servidores locales simultáneos:

- **GitHub Pages simulado** (sirve el build de subruta solo bajo
  `/connect-4-app/`, 301 de `/connect-4-app` a `/connect-4-app/`, 404 fuera):
  scope del SW `/connect-4-app/`, `scriptURL` y `controller`
  `/connect-4-app/sw.js`; única caché `connect-iv-v27` con **75 entradas, 0
  fuera de la subruta** (índice, CSS, 3 JS incluido `ia.worker-*.js`, fuentes y
  arte); manifiesto servido desde `/connect-4-app/manifest.webmanifest` y campos
  `./` resueltos en la subruta; **33 imágenes** cargadas con carga diferida,
  **0 rotas y 0 fuera de la subruta**; **44 recursos** de red, 0 fuera; **0
  peticiones al servidor fuera de la subruta, 0 respuestas HTTP ≥ 400 y 0
  errores o avisos de consola**. Recarga offline real con la red cortada por
  CDP: la aplicación carga desde el SW con título correcto y 33 imágenes, 0
  rotas y 0 fuera de base.
- **Netlify en raíz simulado** (fallback SPA y cabeceras `no-cache`):
  paridad comprobada con scope `/`, `controller` `/sw.js`, misma caché
  `connect-iv-v27` de 75 entradas sin entradas fuera de `/`, manifiesto en
  `/manifest.webmanifest`, 33 imágenes cargadas sin roturas ni rutas
  `/connect-4-app/`, 0 errores HTTP o de consola y recarga offline correcta.

Queda **pendiente de autorización expresa del PO**: activar en GitHub la fuente
Pages «GitHub Actions» para `fred66sp/connect-4-app`, hacer `push` a `main` o
ejecutar `workflow_dispatch`, y comprobar la aceptación en las URLs públicas
reales. Tampoco se ha operado en Netlify ni se ha medido el peso transferido en
producción; la revisión visual en destino corresponde al PO. El detalle de
ambos destinos se documenta en `README.md`.

## 6 duodevicies. Refinamiento artístico e iconografía victoriana (2026-12-29)

Recibidos `Connect-IV-portada-corregida.zip` (`parlor-original.png` y
`study-dark-original.png`, 1671 × 941 px sin alfa) y
`Connect-IV-iconos-menu-y-botones.zip` (21 PNG originales RGBA con recorte
nativo, `integracion-128/` e `integracion-256/` de 128 × 128 y 256 × 256 px y
`LEEME.md`).

Gestión de recursos:

- Originales conservados: las dos portadas corregidas sustituyen a
  `docs/connect-iv-v3/assets/originales/parlor-original.png` y
  `study-dark-original.png` (las anteriores quedan en la historia de Git); los
  21 PNG originales se añaden en la misma carpeta con nombre
  `icono-<nombre>-original.png`. Las versiones normalizadas de 256 px se guardan
  en `docs/connect-iv-v3/iconos/icono-<nombre>-256.png` y la guía de entrega en
  `docs/connect-iv-v3/iconos-LEEME.md`.
- Optimización con vips 8.18.0 siguiendo la receta existente:
  - Portadas a tamaño nativo 1671 × 941 sin redimensionar: `vips webpsave`
    (`--Q=82 --effort=6`) y `vips heifsave` (`--Q=45 --effort=4`) a los mismos
    nombres servidos. Pesos: `parlor-original.avif` 164.880 B y `.webp`
    374.310 B; `study-dark-original.avif` 167.120 B y `.webp` 376.446 B.
  - Iconos desde `integracion-128/` (128 × 128 px) a `public/art/icono-<nombre>.webp`
    con `vips webpsave` (`--Q=82 --alpha-q=80 --effort=6`), conservando alfa (4
    bandas verificadas con `vipsheader`). Pesos entre 3.160 B y 6.622 B; total
    de los 21 iconos: 108.810 B.
- Inventario y catálogo: `docs/art-inventory.md` y el catálogo PDF hermano se
  regeneran con `.explanations/art-catalog/generate_catalog.py` (actualizado con
  la familia «Iconografía victoriana» y `docs/connect-iv-v3/iconos/`). Resultado
  observado: **123 recursos servidos, 123 en uso visual y 0 sin uso visual**.
- Service worker: caché `connect-iv-v28` en `public/sw.js`, con los 21 iconos
  añadidos a `FIJOS` y las nuevas portadas AVIF ya precargadas por nombre.

Integración en interfaz (sin tocar motor, IA, reglas, persistencia ni
dependencias):

- `Icono.vue` centraliza `ICONOS_ILUSTRADOS` (21 nombres → WebP con
  `rutaPublica`), renderizados como `<img>` con `alt=""` y `aria-hidden="true"`,
  misma imagen en claro y oscuro. Conserva en SVG con `currentColor` solo
  `deshacer`, `pista`, `reiniciar` (gestión del duelo) y `flecha` (fila compacta
  de acción de los libros de la Academia).
- Menú principal: iconos victorianos de 22 px en `.nav-boton` (contenedor sin
  cambio de `min-height: 40px`); botones de estado de 42 × 42 con iconos de
  24 px. Sonido refleja `sonidoActivo`; apariencia usa la preferencia real
  (`auto` en automático, `claro` en claro y `oscuro` en oscuro, corrigiendo que
  el modo automático mostraba antes sol o luna del sistema). Se retira el
  computado `aparienciaEfectiva`, que ya no tenía consumidores.
- Hero y portada: `jugar` y `configuracion` a 26 px, `continuar` en el botón de
  reanudar (24 px), `personaje` y `adversario` en cabeceras de Personalidades y
  Adversarios (40 px) y en sus botones de elegir (antes ambos usaban
  `configuracion`), y los cuatro iconos de modo a 28 px dentro del medallón de
  38 px. Sin iconos añadidos a los contadores ni a la previa.
- Configuración y Progreso: cabeceras `.vista-cabecera` con `configuracion` y
  `progreso` (44 px); selección de modalidad `.modo-config` con icono de modo de
  28 px y `min-height: 52px` uniforme; estado vacío de Progreso con `progreso` a
  48 px. Acceso a Academia: icono `academia` a 22 px en los botones existentes y
  emblema de 40 px en la cabecera del índice de Academia. Iconos de 22 px en
  botones generales (con `drop-shadow` suave en `.boton.secundario` para
  separación sobre pergamino, comprobada con composiciones estáticas sobre los
  colores de esmalte y pergamino de ambos temas).
- Ficha narrativa (`FichaPersonaje.vue`): mantiene el patrón visual ya presente
  (y coincidente con Jade VI) de cierre centrado en el borde superior
  (`top: -23px; left: 50%`) y navegación lateral sobresaliendo (`left`/`right:
  -23px`) en botones circulares de 46 px de esmalte y latón. Se sirven
  `icono-cerrar`, `icono-anterior` e `icono-siguiente` (sin `scaleX(-1)` al ser
  recursos propios) a 28 px, y `icono-confirmar` (24 px) en «Elegir personaje.» /
  «Elegir adversario.». La navegación sigue limitada al grupo por
  `fichasVecinas` (prueba existente en `fichas.test.ts`). Los diálogos de
  confirmación, resultado y desbloqueo de partida no se rediseñan: conservan su
  disposición ya aceptada, como en Jade VI.

Pruebas actualizadas y añadidas (`src/pwa.test.ts`,
`src/interfaz/componentes.test.ts`, `src/interfaz/App.test.ts`): versión de caché
`connect-iv-v28` y limpieza de `connect-iv-v27` al activar, precarga y firma
RIFF/WebP de los 21 iconos, render `<img>` de los 21 nombres ilustrados y `<svg>`
de los 4 residuales, estados reales de sonido/apariencia en cabecera e iconos de
cierre/navegación/elegir de la ficha.

Comandos ejecutados desde la raíz del proyecto:

- `npm test` (`vitest run`) → salida 0; **19 ficheros, 278 pruebas en verde**
  (7,96 s). Recuentos observados: PWA 15, componentes 18 y App 55.
- `npm run typecheck` (`vue-tsc --noEmit`) → salida 0, sin errores.
- `npm run lint` (`biome check .`) → salida 0, **0 errores**, 83 avisos y
  2 informaciones (avisos preexistentes de estilo; el único error de formato
  inicial en `Icono.vue` se corrigió antes de esta ejecución).
- `npm run build` (`vue-tsc --noEmit && vite build`) → salida 0; 84 módulos;
  `dist/art/` contiene los 21 `icono-*.webp` y las cuatro versiones AVIF/WebP de
  portada actualizadas, y `dist/sw.js` declara `connect-iv-v28`.

Revisión y aceptación:

- El orquestador no lanzó sesiones de Playwright ni navegador automatizado de
  comprobación visual (preferencia activa `verificacion/visual-render`).
- La revisión visual del PO se realizó sobre el trabajo presentado y obtuvo su
  aceptación estética expresa: «revisado y todo ok, tienes mi v.b.».
- Pendiente fuera del alcance local de esta ronda: la comprobación offline real
  del service worker `connect-iv-v28` en un navegador sirviendo producción y su
  publicación remota (requieren autorización expresa).

## Normalización de cabeceras de sección (2026-12-29)

Trabajo correspondiente a la tarea `c4-78`.

- Componente único `src/interfaz/CabeceraSeccion.vue` (props `idTitulo`,
  `titulo`, `descripcion` e `icono`) aplicado a Configuración y Progreso en
  `src/interfaz/App.vue` y a la vista de índice de `src/interfaz/Academia.vue`.
  Reutiliza los iconos ilustrados existentes `icono-configuracion.webp`,
  `icono-academia.webp` e `icono-progreso.webp` a través de `Icono.vue` y el
  ornamento `esquina.svg`; no añade recursos gráficos ni dependencias.
- Retirados de las tres cabeceras los rótulos de capítulo, los subtítulos y
  párrafo introductor redundantes y los separadores ornamentales inferiores,
  junto con sus estilos y claves huérfanas de `src/interfaz/textos.ts`. En el
  índice de la Academia se elimina la franja visible «Índice de lecciones» y su
  texto descriptivo; la colección conserva su nombre accesible mediante
  `aria-label` y las ocho portadas quedan directamente después de la cabecera,
  separadas por el mismo margen inferior de 28 px y al mismo ancho de
  contenedor que Configuración y Progreso. La cabecera editorial de cada
  lección con su botón de vuelta al índice permanece intacta.
- Relleno superior unificado: `.escena-clara` y `.escena-academia` comparten
  `clamp(14px, 2.4vw, 30px)` arriba, de modo que la distancia superior hasta la
  cabecera es la misma en Configuración, Progreso y Academia a cualquier ancho.
- Ilustraciones de fondo, navegación, contenido funcional, motor, IA,
  persistencia y demás secciones sin cambios. El service worker incrementa su
  versión de caché y `src/pwa.test.ts` comprueba la invalidación de la caché
  anterior.
- Documentación sincronizada: `docs/PRD.md`, `docs/DESIGN.md` y el inventario
  de arte.

Comandos ejecutados desde la raíz del proyecto por el orquestador sobre el
conjunto integrado:

- `npm test` (`vitest run`) → salida 0, suite completa en verde.
- `npm run typecheck` (`vue-tsc --noEmit`) → salida 0, sin errores.
- `npm run lint` (`biome check .`) → salida 0, 0 errores y los mismos avisos e
  informaciones preexistentes.
- `npm run build` (`vue-tsc --noEmit && vite build`) → salida 0, compilación
  de producción correcta.

Revisión visual y aceptación:

- No se ha ejecutado ninguna sesión de Playwright, captura ni navegador
  automatizado de comprobación visual, por la preferencia activa
  `verificacion/visual-render` y el criterio del encargo.
- La primera revisión visual del PO detectó menor relleno superior en
  Configuración y Progreso frente a Academia; ajustado en `.escena-clara` y
  pendiente de nueva comprobación visual por el PO.
- Validación estructural, tipos y pruebas automatizadas: verificadas.
- Aceptación visual definitiva del render: **pendiente del PO**. La tarea del
  tablero permanece abierta hasta esa revisión.

## Textura de cuero en paneles de personajes y adversarios (2026-12-29)

Trabajo correspondiente a la tarea `c4-79` (prueba artística limitada),
desarrollado en el mismo árbol de trabajo que `c4-78` por decisión del PO.

- Optimización del recurso entregado: `docs/connect-iv-v3/assets/originales/leather-original.png` se conserva intacto
  (300 × 300 px con alfa, sha256 sin cambios) y genera
  `public/art/leather.webp` con `vips webpsave --Q=82 --alpha-q=80 --effort=6`
  al mismo tamaño nativo. Peso de origen y servido documentados en la tabla de
  `docs/art-inventory.md`. La textura se sirve en mosaico a tamaño nativo, sin
  estiramientos, conservando el grano en su canal alfa.
- Tokens centralizados `--c4-cuero-*` en `src/interfaz/tema.css` (sin variantes
  en los bloques de tema claro: mismo acabado en claro y oscuro). Tras ver la
  primera prueba con color de fondo plano —a la que el PO dio buena acogida en
  textura y pidió más volumen— se sustituye el fondo plano por un degradado
  lineal de luz cenital y una luz radial suave situados **debajo** de la
  textura, que se aplica con mezcla `multiply` por encima para no ocultar el
  grano. Tonos fijos petróleo para personajes y burdeos oscuro para adversarios.
- Alcance limitado a `.protagonistas-panel.personalidades` y
  `.protagonistas-panel.adversarios` en `src/interfaz/App.vue` y a
  `.ficha-ilustracion` (con `.ficha-dialogo-rival .ficha-ilustracion`) en
  `src/interfaz/FichaPersonaje.vue`. Se conservan marcos de latón, doble filete
  interior, retratos, botones, tipografías y la columna `.ficha-contenido`.
  Los textos directos de los paneles de portada usan los tokens marfil y dorado
  suave con contraste AA comprobado por prueba sobre la cota máxima del píxel
  más claro para cualquier alineación del mosaico (`#2d665e` y `#7a2a26`:
  5,68:1 / 4,96:1 en petróleo y 8,25:1 / 7,20:1 en burdeos), y foco local claro.
- Service worker: `public/sw.js` incluye `/art/leather.webp` en `FIJOS` y su
  caché queda en `connect-iv-v31`, con `src/pwa.test.ts` validando la versión y
  el WebP servido. `docs/art-inventory.md` y el catálogo se regeneraron desde
  su generador con todos los recursos en uso y documentación sincronizada
  (`docs/PRD.md` y `docs/DESIGN.md`).

Comandos ejecutados desde la raíz del proyecto por el orquestador tras el
ajuste de degradado:

- `npm test` (`vitest run`) → salida 0, suite completa en verde.
- `npm run typecheck` (`vue-tsc --noEmit`) → salida 0, sin errores.
- `npm run lint` (`biome check .`) → salida 0, 0 errores y sin incremento en los
  avisos preexistentes.
- `npm run build` (`vue-tsc --noEmit && vite build`) → salida 0, compilación de
  producción correcta con `dist/art/leather.webp` y `dist/sw.js` declarando
  `connect-iv-v31`.

Revisión visual y aceptación:

- No se ha lanzado ninguna sesión de Playwright ni navegador automatizado
  (preferencia activa `verificacion/visual-render`).
- Se inspeccionaron muestras estáticas de materia prima con degradado y textura
  calculadas sobre el WebP real para fijar las paradas y contrastes antes de
  editar el CSS.
- Comprobación visual del degradado y la textura en la aplicación renderizada
  en modo claro y oscuro, y aceptación estética final: **pendiente del PO**. El
  tratamiento no se extenderá a otros paneles sin ese visto bueno, y la tarea
  del tablero permanece abierta.

## Restauración del fondo de ruido (2026-12-30)

El PO descartó Groovepaper: se retiraron el WebP y su PNG original. Se recuperó
el ruido SVG y se añadieron halos radiales solo en la cabecera y el pie de
página, sin cambiar el cuero ni las cabeceras de sección.

## Ajustes de cabecera, diálogos y previa de portada (2026-12-30)

Trabajo correspondiente a las tareas `c4-81` y `c4-82`.

- `src/interfaz/App.vue`: la cartela de cabecera y la barra de navegación
  adoptan la geometría de Jade VI (cartela de 430 px como máximo con proporción
  442 / 236 y relleno vertical fluido; barra interior de hasta 1180 px con
  54 px de alto mínimo y navegación de botones de 44 px); el orden de la
  navegación pasa a Inicio, Jugar, Academia, Progreso y Configuración. La
  imagen de la cartela fija `aspect-ratio: 442 / 236` para compensar que
  `cartela.webp` es más ancha que el emblema de Jade VI y conserva la altura
  exacta de la cabecera; además se amplía un 6 % con `transform: scale(1.06)`
  sin alterar el flujo. El icono de navegación pasa a 24 px, igual que la
  cabecera de la referencia, con lo que también coinciden las alturas móviles.
  La barra del menú `.cabecera-barra` usa la textura de cuero `leather.webp`
  en mosaico sobre color plano `#1b4a46`, el tono medio de los botones de
  cabecera, sin degradado ni luz radial. Los
  botones de sonido y apariencia quedan a la derecha
  dentro de la barra interior en 44 × 44 y se recolocan en los cortes de 960 y
  760 px. Los
  diálogos de la partida se elevan por encima de la cabecera mediante
  `.vista:has(.velo)` (z-index 70), porque `.escena` crea un contexto de
  apilamiento que atrapaba el velo. En Configuración, las tarjetas de
  personaje y rival pasan a botones con `aria-pressed` y `aria-haspopup` que
  abren la ficha narrativa sin cambiar la selección; la elección se confirma
  desde la ficha. `src/interfaz/App.test.ts` cubre el orden de la navegación, la
  apertura de fichas desde ambas rejillas, el cambio solo al confirmar y la
  geometría y el apilamiento por comprobación de la fuente.
- `src/interfaz/TableroPrevia.vue`: la previa arranca oculta hasta que el
  `IntersectionObserver` confirma visibilidad; sin observador queda estática.
  El callback comprueba también el movimiento reducido antes de avanzar.
  `src/interfaz/TableroPrevia.test.ts` cubre carga fuera de pantalla, salida y
  vuelta sin duplicar temporizadores, pestaña oculta y movimiento reducido.
- `public/sw.js`: la caché pasa a `connect-iv-v35`, con `src/pwa.test.ts`
  actualizado. `docs/PRD.md` y `docs/DESIGN.md` reflejan el nuevo orden de
  navegación, la apertura de fichas desde Configuración y la pausa de la previa.

Comandos ejecutados desde la raíz del proyecto:

- `npm test` (`vitest run`) → salida 0, todas las pruebas en verde.
- `npm run typecheck` (`vue-tsc --noEmit`) → salida 0, sin errores.
- `npm run lint` (`biome check .`) → salida 0, 0 errores; se conservan los
  avisos preexistentes de versión de esquema y aserciones no nulas.
- `npm run build` (`vue-tsc --noEmit && vite build`) → salida 0, compilación
  de producción correcta y `dist/sw.js` con `connect-iv-v35`.

Límites:

- Medidas de geometría por DOM en Chromium headless, sin capturas ni revisión
  visual: la altura de `.cabecera` de CONNECT IV y de Jade VI coincide en
  1920 × 1080 (299,77 px), 1440 × 900 (265,17 px), 1024 × 768 (233,08 px),
  768 × 900 (253,98 px), 390 × 844 (364,03 px) y 320 × 640 (334,89 px); la
  cartela, la barra, el menú y los botones de acción también coinciden.
- La verificación visual del render y la aceptación estética quedan
  **pendientes del PO**, sin sesión de navegador automatizada por la
  preferencia activa `verificacion/visual-render`.
- Fluidez medida en Chromium headless a 1440 × 900 con la previa visible
  (dos ejecuciones de 12 s por versión, antes y después): 60,1 fps, intervalo
  medio de 16,67 ms, p95 de 16,7–16,8 ms, máximo de 16,8 ms, 0 fotogramas
  sobre 20 ms y 0 tareas largas; el hilo principal consume unas 0,32–0,36 s en
  12 s y se observan las 19 mutaciones esperadas de la animación. Fuera de
  pantalla, en 6,6 s no hay mutaciones ni cambios de fichas y la previa no
  programa trabajo hasta recibir visibilidad. El scroll programático con
  renderizado software de headless da ~20 fps en ambos lados y no discrimina;
  la medición de carga gráfica real en dispositivo queda como límite.

## Escena del Duelo, scroll de Academia, mensajes y modo aplicación (2026-12-30)

Trabajo correspondiente a las tareas `c4-85`, `c4-86` y `c4-87`.

- `src/interfaz/App.vue`: la escena del Duelo heredaba `.escena::before` con
  `inset: 0` y `background-size: cover`, de modo que la capa medía lo mismo que
  el contenido de la partida y la imagen cambiaba de escala cuando aparecían
  avisos o el mensaje de ayuda. Se le aplica el mismo anclaje ya usado en
  Inicio, Configuración, Progreso y Academia: `.escena-juego` añade
  `min-height: 100svh` y `.escena-juego::before` fija `inset: 0 0 auto 0`,
  `height: 100%` y `max-height: 100svh`, conservando `background-position:
  center` y `background-size: cover` de `.escena::before`.
- `src/interfaz/Academia.vue`: `abrirLeccion` programa `window.scrollTo(0, 0)`
  tras `nextTick`, de modo que abrir cualquier lección desde el índice, la
  portada, la lección anterior o la siguiente deja la página arriba del todo.
- `src/interfaz/App.test.ts`: nueva prueba «ancla la capa de fondo a un viewport
  estable durante la partida» que comprueba las reglas CSS de `.escena-juego` y
  `.escena-juego::before`. `src/interfaz/Academia.test.ts`: nueva prueba «lleva
  la página arriba al abrir una lección» que comprueba la llamada a
  `window.scrollTo(0, 0)`. Las pruebas de ambos ficheros instalan un doble de
  `window.scrollTo` para no depender del navegador. `docs/DESIGN.md` y
  `docs/PRD.md` describen el anclaje del Duelo y el desplazamiento al inicio de
  la lección.
- Los avisos y la sugerencia bajo el tablero se movieron fuera de `.mesa-juego`
  a `.mesa-mensajes`, una fila propia de `.arena` en la columna central (y bajo
  el tablero en los cortes de 980 y 560 px), con `width: min(86%, 560px)`,
  centrado y `margin: clamp(12px, 1.5vw, 16px) auto 0`. Al vivir en otra fila
  de la rejilla, su aparición no cambia la altura de la fila de paneles y estos
  no se desplazan. Cada `.aviso` es una placa de esmalte verde petróleo con doble
  filete de latón; `aviso-victoria` ilumina el filete dorado, `aviso-amenaza`
  usa burdeos y `aviso-sugerencia`/`.mensaje-ayuda` lleva el icono `pista`.
  `avisos` pasa a devolver `AvisoPartida[]` con `tipo` y `texto`.
- `src/interfaz/App.test.ts` añade la prueba «los avisos del tablero viven en su
  propia fila de la arena, con tipo y formato de placa», que comprueba que
  `.mesa-mensajes` es hijo directo de `.arena` y no de `.mesa-juego`, las clases
  de victoria y amenaza, sus textos, la rejilla de tres filas y las medidas de
  la bandeja. `docs/DESIGN.md` y `docs/PRD.md` describen el nuevo formato.
- Para el comportamiento de aplicación, `src/interfaz/tema.css` añade
  `-webkit-user-select: none`, `user-select: none` y `-webkit-touch-callout:
  none` a `body`, y `src/interfaz/App.vue` registra `bloquearMenuContextual` en
  `document` para el evento `contextmenu` en `mounted`, con `preventDefault` y
  limpieza en `beforeUnmount`. `src/interfaz/App.test.ts` comprueba que un
  `contextmenu` lanzado sobre `.hero` queda con `defaultPrevented` y
  `src/interfaz/tema.test.ts` comprueba las declaraciones de `body`.
  `docs/DESIGN.md` y `docs/PRD.md` describen este comportamiento.

Comandos ejecutados desde la raíz del proyecto:

- `npx vitest run src/interfaz/App.test.ts src/interfaz/tema.test.ts` →
  salida 0, 2 ficheros y 81 pruebas en verde.
- `npm test` (`vitest run`) → salida 0, 20 ficheros y 304 pruebas en verde.
- `npm run typecheck` (`vue-tsc --noEmit`) → salida 0, sin errores.
- `npm run lint` (`biome check .`) → salida 0, 0 errores, 85 avisos y 3
  informaciones de estilo preexistentes.
- `npm run build` (`vue-tsc --noEmit && vite build`) → salida 0, compilación de
  producción correcta con 87 módulos.

Límites:

- No se ha lanzado ninguna sesión de Playwright ni navegador automatizado
  (preferencia activa `verificacion/visual-render`); la comprobación visual del
  fondo del Duelo, del scroll al abrir una lección, del nuevo formato de los
  mensajes y del bloqueo de selección y menú contextual queda **pendiente del
  PO**.
