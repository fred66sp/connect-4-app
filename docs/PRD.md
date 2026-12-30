# PRD — CONNECT IV — El arte de la estrategia

> Documento de producto derivado del código existente. La interfaz gráfica está
> integrada en código y revisada en Chromium (pendiente de aceptación visual del
> PO): este documento describe lo implementado y señala de forma explícita lo
> que aún no existe o no se ha verificado. Motor: [`motor.md`](motor.md). IA:
> [`ia.md`](ia.md).

## 1. Metadatos

| Campo | Valor |
|---|---|
| Nombre | CONNECT IV — El arte de la estrategia |
| Descripción del paquete | Conecta 4 contra la máquina en un gabinete de estrategia, local, sin servidor y sin cuentas |
| Versión | 0.1.0 |
| Estado | Implementación en curso (núcleo de juego, IA, persistencia, progresión, Academia de Estrategia e interfaz presentes; identidad CONNECT IV y recursos PWA en código; verificación visual en Chromium en `docs/verificacion.md`; aceptación visual del PO pendiente) |
| Idioma de la interfaz | Español (castellano), idioma único |
| Fuentes | `src/motor/`, `src/ia/`, `src/dominio/`, `src/persistencia/`, `src/progresion/`, `src/academia/`, `src/interfaz/`, `package.json`, `index.html`, `vite.config.ts` |

## 2. Visión, problema y propuesta de valor

**Visión.** Un Connect 4 de un solo jugador contra la máquina, jugable en el
navegador, sin registro, sin servidor y sin dependencias externas, con reglas
claras, rival de cinco niveles y progreso guardado en el propio dispositivo.

**Problema.** Las versiones web de Connect 4 suelen mezclar publicidad, cuentas,
servidores y rivales opacos, o carecen de una IA con niveles diferenciados y de
un registro fiable de lo jugado. El jugador que quiere una partida rápida o
practicar táctica no dispone de una experiencia local, predecible y privada.

**Propuesta de valor.**

- Juego completo de Connect 4 en tablero 6 × 7 con reglas implementadas en un
  motor puro y probado.
- Cinco niveles de IA con comportamiento observable distinto, acotados en
  tiempo y nodos, ejecutados en segundo plano.
- Cuatro modos declarados (clásica, rápida, mejor de tres y entrenamiento con
  deshacer) y serie al mejor de tres.
- Academia de Estrategia con ocho lecciones tácticas guiadas (centro, doble
  amenaza, amenazas superpuestas, paridad, defensa, iniciativa, finales y
  análisis), con demostración sobre el tablero y ejercicios que se repiten sin
  consecuencias y sin progreso persistido. Las ocho lecciones tienen su portada
  ilustrada; si faltara una imagen se muestra una portada provisional con su
  número romano.
- Progreso derivado exclusivamente de partidas reales: historial, estadísticas
  y logros objetivos.
- Privacidad por diseño: sin cuentas, sin red, sin telemetría, sin LLM; los
  datos se guardan en un almacén local versionado con claves propias.
- Identidad CONNECT IV — El arte de la estrategia, con dos temas equivalentes
  (claro pergamino y oscuro gabinete de aceite), tablero de nogal y latón,
  fichas roja y oro, arte local y sistema de diseño propio.
- Interfaz en castellano, con textos de anuncios accesibles y
  recursos locales.

## 3. Alcance y no-objetivos

### 3.1 En alcance

- Motor de reglas puro de Connect 4 (`src/motor/`).
- IA local de cinco niveles con búsqueda negamax alfa-beta acotada (`src/ia/`).
- Dominio de partida, modos, ayudas y serie al mejor de tres (`src/dominio/`).
- Academia de Estrategia (`src/academia/`, `src/interfaz/Academia.vue`): cuatro
  lecciones implementadas, con demostración guiada y ejercicio interactivo de
  estado local; no guarda progreso académico ni añade claves de persistencia.
- Persistencia local versionada de instantánea, preferencias, historial y
  logros (`src/persistencia/`, `src/progresion/`).
- Textos en castellano (`src/interfaz/textos.ts`), sonido sintetizado
  (`src/interfaz/sonido.ts`), sistema de diseño CONNECT IV
  (`src/interfaz/tema.css`), arte local (`public/art/`), PWA
  (`public/manifest.webmanifest`, `public/sw.js`, `public/favicon.svg`) y
  ejecución de la IA en Web Worker con gestor de respuestas obsoletas
  (`src/interfaz/ia.worker.ts`, `src/interfaz/ia-gestor.ts`).
- Base de aplicación Vue 3 + TypeScript + Vite + Vitest.

### 3.2 No-objetivos

- Juego online, multijugador remoto, salas, emparejamiento o cuentas.
- Backend, base de datos remota o funciones de servidor.
- IA basada en modelos de lenguaje o servicios externos; la IA es búsqueda
  local sobre el motor.
- Telemetría, analítica o publicidad.
- Descarga de recursos externos en ejecución: fuentes locales, sonido sintético
  y recursos propios.
- Motor con reloj, aleatoriedad o dependencia de la interfaz.

## 4. Reglas del juego implementadas

Están implementadas en `src/motor/` y documentadas con sus invariantes en
[`motor.md`](motor.md):

- Tablero de **6 filas × 7 columnas** (42 celdas), fila 0 en la base, índice
  `fila * 7 + columna`; celda `0` vacía, `1` humano, `2` máquina.
- Cada jugada elige una columna; la ficha cae hasta la primera celda libre
  desde la base (gravedad). Una columna llena o inexistente se rechaza.
- El jugador 1 abre siempre; el turno se deriva del número de fichas (par →
  jugador 1, impar → jugador 2).
- Gana quien alinea **cuatro o más** fichas propias en horizontal, vertical o
  diagonal, en cualquier sentido. La línea de cinco se devuelve completa.
- Si el tablero se llena sin línea de cuatro, es **empate**.
- Tras una victoria o un empate no se aceptan más jugadas.
- El tablero es inmutable y las operaciones son puras.

## 5. Modos de juego

`MODOS_JUEGO` en `src/dominio/partida.ts` declara cuatro modos. El dominio
almacena el modo en cada `Partida` y aplica las reglas específicas que existen:

| Modo | Identificador | Comportamiento implementado | Límite actual |
|---|---|---|---|
| Clásica | `clasica` | Partida única contra la máquina con nivel, comienzo y ayudas configurados; turnos, terminal y ayudas de dominio. | Interfaz en `src/interfaz/App.vue`; verificada visualmente en Chromium (ver `docs/verificacion.md`); aceptación visual del PO pendiente. |
| Rápida | `rapida` | Declarado en `MODOS_JUEGO`; la interfaz la inicia con comienzo humano y la configuración vigente. | El dominio no le añade reglas propias ni un temporizador. |
| Mejor de tres | `mejor_de_tres` | Serie de hasta **3 rondas** (`RONDAS_MAXIMAS = 3`): termina al alcanzar **2 victorias** o 2 derrotas (`VICTORIAS_PARA_GANAR = 2`) o al agotar las 3 rondas; con 1 victoria, 1 derrota y 1 empate, o sin mayoría, el resultado es empate. El empate cuenta como ronda jugada y no suma victoria. | Persistencia en instantánea e interfaz de rondas en `App.vue`; verificación en navegador pendiente. |
| Entrenamiento | `entrenamiento` | Permite deshacer la última jugada humana y todo lo posterior (incluida la respuesta de la máquina si ya llegó), reconstruye el tablero desde el historial, devuelve el turno a la persona y contabiliza el deshacer. | Deshacer presentado en la interfaz de juego; verificación en navegador pendiente. |

Estado de parte: `jugando`, `victoria`, `derrota` o `empate`, siempre desde el
punto de vista de la persona (`JUGADOR_HUMANO = 1`, `JUGADOR_MAQUINA = 2`). La
serie se representa en `src/dominio/serie.ts` (`crearSerie`,
`registrarResultado`, `serieTerminada`, `resultadoSerie`).

## 6. Niveles de IA

La IA local tiene cinco niveles con perfiles distintos en `src/ia/niveles.ts`.
En lenguaje no técnico:

| Nivel | Descripción | Profundidad | Azar | Omite victoria | Omite bloqueo | ms | Nodos | Iterativa |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Principiante | Juega suelta y comete errores a propósito; ideal para aprender. | 1 | 0.55 | 0.5 | 0.7 | 30 | 2000 | false |
| Fácil | Aprovecha victorias claras y a veces bloquea amenazas. | 2 | 0.25 | 0 | 0.4 | 60 | 8000 | false |
| Normal | Piensa unas jugadas, prioriza el centro y no regala tácticas. | 4 | 0.06 | 0 | 0 | 120 | 40000 | false |
| Difícil | Calcula más jugadas por delante y castiga descuidos. | 6 | 0 | 0 | 0 | 250 | 120000 | false |
| Experto | La búsqueda más profunda, con profundización iterativa y presupuesto mayor. | 9 | 0 | 0 | 0 | 700 | 400000 | true |

Detalle del algoritmo, garantías G1–G5 y límites en [`ia.md`](ia.md). El nivel
Experto no se declara invencible: la búsqueda está acotada por tiempo y nodos.

## 7. Capacidades transversales

### 7.1 Configuración y ayudas

- `Preferencias` (`src/persistencia/preferencias.ts`) guarda apariencia, sonido
  y configuración habitual de partida: nivel, modo, comienzo, ayudas activas y
  personaje humano (`PERSONAJES_HUMANOS`: `estratega`, `ingeniera`, `profesor`,
  `aristocrata` y `capitan`). Valores por defecto: apariencia automática (`""`),
  sonido activado, nivel `normal`, modo `clasica`, comienza `humano`, ayudas
  activadas y personaje `estratega` (El Estratega). Los registros antiguos sin
  `personaje` se normalizan a El Estratega sin descartarse; un `personaje`
  inválido descarta el registro. Los registros antiguos que aún guardaban
  idioma se cargan tolerándolo y no se vuelve a escribir. La elección de
  personaje no cambia reglas, capacidades ni dificultad y se conserva al
  continuar una partida guardada; además, cada personalidad acumula sus propias
  condecoraciones e historial (§7.2) y abre su ficha narrativa (§7.10).
- Ayudas de dominio (`src/dominio/partida.ts`): contador de sugerencias y de
  deshaceres; `registrarSugerencia` anota una sugerencia sin cambiar tablero ni
  turno; `sugerirColumna` propone una columna con el mismo motor de la IA de
  forma determinista (`azar: () => 1`); `victoriaInmediata` y
  `amenazaInmediata` consultan al motor; `usoAyudas` indica si se ha usado
  alguna.
- La interfaz de configuración y de ayudas en partida está en
  `src/interfaz/App.vue`; verificación en navegador pendiente. Los avisos de
  victoria y amenaza inmediatas y la sugerencia de columna se muestran debajo
  del tablero, en una bandeja propia (`.mesa-mensajes`) de ancho menor que el
  tablero, centrada y separada de él, con placas diferenciadas por tipo; la
  bandeja ocupa su propia fila de `.arena`, de modo que su aparición no
  desplaza los paneles laterales, y es una región `role="status"` persistente
  que anuncia los avisos y la sugerencia a tecnologías de apoyo.

### 7.2 Progresión, estadísticas y logros

- **Historial** (`src/progresion/historial.ts`): una entrada por partida
  terminada con fecha ISO UTC, modo, nivel, resultado, duración, movimientos,
  ayudas usadas (sugerencias + deshaceres) y resultado de serie si procede.
  `crearRegistro` devuelve `null` si la partida sigue en juego.
- **Estadísticas** (`src/progresion/estadisticas.ts`): totales de partidas,
  victorias, derrotas y empates; porcentaje de victorias (`null` sin partidas,
  nunca un cero engañoso); racha actual y mejor racha (una derrota o empate
  cortan la racha); duración media sobre partidas con duración > 0, con número
  de partidas `n`; partidas con ayudas; grupos por nivel y por modo solo con
  combinaciones que tienen partidas; actividad de los últimos 14 días UTC.
  `paginarHistorial` filtra y pagina el historial completo del más reciente al
  más antiguo (8 registros por página, filtros `todas`, `victorias` y
  `derrotas`) sin alterar el resto de estadísticas.
- **Panel de historial** (`src/interfaz/App.vue`): «Historial reciente»
  muestra 8 partidas por página, con la primera página como la más reciente;
  los controles «Anterior» y «Siguiente» solo aparecen con más de una página,
  el filtro por resultado reinicia a la página 1 y cada fila muestra chip de
  resultado, nivel, modo, fecha, duración y movimientos; los cambios de página
  o filtro se anuncian en la región viva existente («Página X de Y») y un
  filtro sin coincidencias muestra «No hay partidas con este resultado.».
  Textos en `progreso.*`.
- **Logros** (`src/progresion/logros.ts`): ocho logros objetivos evaluados solo
  desde el historial real, sin puntos ni experiencia:
  `primera_victoria`, `racha_tres`, `victoria_facil`, `victoria_dificil`,
  `victoria_experto`, `victoria_sin_ayudas`, `diez_partidas` y
  `serie_ganada`. Cada uno se desbloquea una vez y persiste en
  `connect4.logros`; `valorLogro` calcula el avance hacia la meta mostrada.
  La vista del duelo integra una vitrina de condecoraciones
  (`src/interfaz/VitrinaLogros.vue`) bajo el tablero, con las ocho
  condecoraciones en rejilla 8 × 1, 4 × 2 o 2 × 4 según su ancho disponible
  (container queries), contador real y tooltip de nombre, descripción, estado
  y progreso; reutiliza `logrosVista`, `logrosDesbloqueados` e
  `IMAGEN_MEDALLA_LISTA`, sin lógica de dominio nueva. La misma pieza se
  reutiliza en la portada dentro de `.vitrina-cuerpo`, con props opcionales
  `titulo` (por defecto `progreso.logros`) y `subtitulo` (vacío por defecto) y
  slot opcional `pie`, sin alterar el comportamiento de la vitrina del duelo
  (ver §7.9).
- **Por personaje** (`src/progresion/logros.ts`, `historial.ts`): el historial
  guarda `personaje` en cada registro; los registros antiguos sin ese campo se
  normalizan al personaje predeterminado (El Estratega) al cargar, sin
  descartar entradas. `LogrosPorPersonaje` guarda una lista por personalidad;
  la lista antigua de `connect4.logros` se carga bajo El Estratega. Progreso
  añade un selector de los cinco personajes que reevalúa las condecoraciones
  sobre `historialDePersonaje` y muestra el nombre del personaje en el contador;
  la portada y el duelo muestran las condecoraciones y el subtítulo del
  personaje activo. El desbloqueo de una partida nueva se evalúa solo contra el
  historial de su personaje.

### 7.3 Persistencia y privacidad

- Puerto `Almacen` (`src/persistencia/almacen.ts`) con implementación en
  memoria (`crearAlmacenMemoria`) y adaptador de navegador sobre `localStorage`
  (`src/interfaz/almacen-local.ts`, `crearAlmacenLocal`).
- Registros con envoltorio versionado `{ version, datos }` y
  `VERSION_ESQUEMA = 1` (`src/persistencia/registro.ts`). Al cargar se valida
  versión y forma; un registro ausente, corrupto o incompatible devuelve
  `ok: false` con un motivo y, si estaba presente, se elimina solo a sí mismo.
  Claves propias con prefijo `connect4.`: `instantanea`, `preferencias`,
  `historial`, `logros`.
- `Instantanea` (`src/persistencia/instantanea.ts`) guarda partida, serie
  (solo en mejor de tres y con el mismo nivel), configuración y fecha; tolera
  el campo `idioma` de instantáneas antiguas sin volver a escribirlo; valida
  tablero, historial coherente con tablero y turno, estados terminales
  y coherencia de la serie. `borrarInstantanea` la elimina explícitamente.
- Privacidad: no hay código de red, cuentas, cookies ni telemetría; todos los
  datos previstos viven en el almacén local del dispositivo.

### 7.4 Accesibilidad

Lo existente: textos de anuncios para lectores de pantalla (`anuncio.*` en
`textos.ts`, con turno, columnas disponibles, jugada, victoria, derrota,
empate y columna llena), foco visible (`:focus-visible` con contorno de 2 px y
desplazamiento en `tema.css`), respeto de `prefers-reduced-motion` (los tokens
de duración bajan a 0.01 ms y las animaciones y transiciones nuevas se anulan;
verificado en Chromium en `docs/verificacion.md`) y contraste de los tokens de
ambos temas. Los diálogos (resultado, confirmación y desbloqueo) usan
`role="dialog"`, `aria-modal="true"`, foco inicial, cierre con `Escape` y
trampa de foco al pulsar Tab (`src/interfaz/foco.ts`); al cerrarse se devuelve
el foco al control de origen y, si ya no existe, al botón de nueva partida. La
ficha narrativa (§7.10) mantiene su propia trampa de foco, restaura el foco y
marca `inert` el contenido de fondo. Los componentes de interfaz consumen estos
recursos; no hay verificación WCAG sobre interfaz montada.

### 7.5 Idioma

La interfaz es monolingüe en castellano: `src/interfaz/textos.ts` es el único
diccionario, con todas las claves tipadas (`ClaveTexto`) e interpolación
`{campo}` mediante `t(clave, valores)` e `interpolar`. Incluye marca,
navegación, modos, niveles, configuración, juego, resultados, progreso, logros
y anuncios. No hay selector de idioma ni preferencia persistida; los registros
antiguos que guardaban `idioma` se cargan tolerándolo.

### 7.6 Sonido

`src/interfaz/sonido.ts` genera efectos con Web Audio, sin ficheros ni
licencias: `ficha`, `maquina`, `victoria`, `derrota`, `empate`, `deshacer` y
`recompensa`. `recompensa` (presentación de desbloqueo) emite tres notas
`triangle` (659.25, 783.99 y 987.77 Hz), con inicio cada 0.12 s, duración
0.32 s y volumen 0.13; `victoria` conserva sus cuatro notas y añade una nota
grave `triangle` de 0.42 s. El `AudioContext` se crea de forma perezosa en el
primer tono con el sonido activo; desactivado no se construye ni se reproduce
nada. Si el navegador no ofrece Web Audio, no falla. Los tonos duran como
máximo 0.8 s (`MAXIMA_DURACION_TONO_SEGUNDOS`).

### 7.7 Presentación, identidad y PWA

- Identidad **CONNECT IV — El arte de la estrategia** (ADR-004; dirección
  artística de referencia en `docs/prototype-old-style/concepto.webp`),
  documentada en [`DESIGN.md`](DESIGN.md).
- Sistema de diseño en `src/interfaz/tema.css`: tema oscuro por defecto
  («gabinete de aceite»: nogal, marfil y luz ámbar) y tema claro equivalente
  («pergamino») por `prefers-color-scheme: light` o `[data-theme="light"]`;
  `data-theme="dark"` fuerza el oscuro. Tipografía serif del sistema para
  interfaz y prosa, e Inconsolata variable local en `public/fonts/` con
  licencia OFL para cifras y marcadores. Tokens de color, radios, sombras,
  grano, reflejo, movimiento y foco. Los paneles en pergamino usan papel crema
  con tinta oscura en ambos temas, y los paneles del duelo, sus chips y
  controles usan verde petróleo y pergamino con marco dorado.
- Tablero de nogal con marco y postes de latón torneados, remates, base tallada
  con medallón de engranaje y fieltro verde petróleo; fichas del jugador en
  cobre rojo y de la máquina en oro, distinguidas además por anillo interior y
  rombo, no solo por color. Los controles comparten el lenguaje victoriano de
  esmalte verde petróleo, pergamino envejecido, placa grabada y esmalte burdeos
  para acciones destructivas; las ocho condecoraciones tienen ilustración WebP
  propia y estado bloqueado con ilustración propia en plata y candado (ver
  `docs/DESIGN.md`).
- Acabado de interacción: la victoria humana se celebra sobre el marco del
  tablero con cartel «Victoria», 14 partículas deterministas, halo y destello
  secuencial en las fichas ganadoras y sonido `victoria`; la victoria de la
  máquina y el empate no celebran. Los desbloqueos se presentan al terminar
  una partida real en un diálogo modal en cola (medalla, halo, aparición y
  destello) con sonido `recompensa`; después se abre el diálogo de resultado.
  En el duelo, la vitrina de condecoraciones reutiliza el catálogo existente,
  muestra las bloqueadas con filtro y candado y resplandece brevemente al
  cerrar los diálogos cuando un logro nuevo queda visible; en la portada la
  misma vitrina se presenta como «La vitrina de honores.» con contador real,
  acción «Consultar mi progreso.» y reflejo de una pasada en las condecoraciones
  conseguidas (ver §7.9).
  Las microinteracciones de latón, caída, pulsación y luz de controles activos
  usan `--c4-dur-laton` y `--c4-luz-activa` y se anulan con movimiento reducido.
- Arte local en `public/art/`: piezas de cabecera (`sky-original.webp`,
  `sky-coast.webp`, `sky-valley.webp`, `sky-alpine.webp` y
  `cartela.webp`), ornamentos vectoriales (`esquina.svg`, `filigrana.svg` y
  `separador.svg`), cinco retratos de personaje humano (`personaje-0-original.webp`
  a `personaje-4-original.webp`, en orden El Estratega, La Ingeniera, El Profesor,
  La Aristócrata y El Capitán) y retratos de los cinco niveles
  (`rival-0-original.webp` a `rival-4-original.webp`), textura
  de madera (`grain.webp`), banda ilustrada del pie (`footer-original.webp`) y
  las escenas ilustradas de fondo en AVIF con respaldo WebP
  (`parlor-original.avif`, `study-original.avif`,
  `study-sunset-original.avif`, `study-dark-original.avif`,
  `parlor-variant-original.avif`, `academia-dia-original.avif` y
  `academia-noche-original.avif`, junto a `parlor-original.webp`,
  `study-original.webp`, `study-sunset-original.webp`,
  `study-dark-original.webp`, `parlor-variant-original.webp`,
  `academia-dia-original.webp` y `academia-noche-original.webp`), y las ocho medallas
  WebP con transparencia: variantes `medalla-<nombre>-lista.webp` de 192 × 230 px
  para la lista de progreso (`medalla-primera-victoria-lista.webp`,
  `medalla-en-racha-lista.webp`, `medalla-rival-domado-lista.webp`,
  `medalla-cabeza-fria-lista.webp`,
  `medalla-maestro-de-la-maquina-lista.webp`, `medalla-a-pulso-lista.webp`,
  `medalla-veterano-lista.webp` y `medalla-serie-ganada-lista.webp`) y de
  400 × 480 px para el modal de desbloqueo (`medalla-primera-victoria.webp`,
  `medalla-en-racha.webp`, `medalla-rival-domado.webp`,
  `medalla-cabeza-fria.webp`, `medalla-maestro-de-la-maquina.webp`,
  `medalla-a-pulso.webp`, `medalla-veterano.webp` y
  `medalla-serie-ganada.webp`), cuyos PNG originales se conservan en
  `docs/connect-iv-v3/medallas/`. Las condecoraciones bloqueadas tienen sus
  propias ilustraciones en plata (`medalla-<nombre>-bloqueada.webp`, 400 × 480,
  y `medalla-<nombre>-bloqueada-lista.webp`, 192 × 230), los diez medallones del
  duelo viven en `public/art/medallon-<id>-original.webp` (448 × 448 con alfa) y
  las cinco capitulares de la Academia en
  `public/art/capitular-<letra>-original.webp` (256 × 256 con alfa), y los 21
  iconos ilustrados en latón se sirven en `public/art/icono-*.webp`
  (128 × 128 con alfa, misma imagen en ambos temas, centralizados en
  `Icono.vue`; véase «Iconografía» en `docs/DESIGN.md`). Los paneles
  del duelo usan los medallones; portada y Configuración conservan el retrato
  cuadrado. `retratoRival` asigna el retrato según el nivel,
  `retratoPersonaje` según `PERSONAJES_HUMANOS` y los textos
  `personaje.*`, `retrato.*` y `marca.*` están en castellano. El panel «Tu
  personaje» de «Prepara la partida» se coloca antes de «Rival» con la misma
  rejilla de tarjetas, se refleja en Inicio, Configuración y El duelo y su
  elección es solo estética. Los ficheros
  servidos se optimizaron con vips a los tamaños documentados en
  `docs/art-inventory.md` (inventario vigente; el de `docs/art-exploration/inventario.md` es histórico) y las fuentes de diseño viven en
  `docs/connect-iv-v3/assets/`.
- PWA: `index.html` declara título, descripción, `theme-color` claro y oscuro,
  `/manifest.webmanifest` y `/favicon.svg`; `src/main.ts` registra el service worker bajo
  `BASE_URL` en producción (`/` en Netlify y `/connect-4-app/` en GitHub Pages) si el navegador
  soporta service workers. El service worker
  (`public/sw.js`, caché `connect-iv-v35`) precarga el shell, las fuentes, el
  arte mínimo —un cielo por defecto, las ocho miniaturas de medalla y sus ocho
  variantes bloqueadas, los diez medallones, las cinco capitulares, los cinco
  retratos de personaje y los ocho AVIF de escena, incluidos los dos de la
  Academia— y los assets del build; el resto del arte (cielos alternativos,
  fichas de cuerpo entero y medallas grandes) se cachea bajo demanda. Sirve navegación con red primero y
  respaldo cacheado, y assets con caché primero ignorando `Vary`. La operación
  offline en navegador real no está verificada.
- La interfaz `src/interfaz/App.vue` conecta las vistas de inicio, juego,
  academia, configuración y progreso con el dominio, la IA, la persistencia y
  la progresión. La portada evolucionada se describe en §7.9 y su tratamiento
  visual en [`DESIGN.md`](DESIGN.md).
- Las cabeceras principales de Configuración, Academia (solo en la vista de
  índice) y Progreso comparten un único componente,
  `src/interfaz/CabeceraSeccion.vue`: `<header class="cabecera-seccion">` con
  icono ilustrado decorativo a la izquierda, `<h1>` con el `id` referenciado por
  el `aria-labelledby` de la vista y descripción en `<p>`, sin rótulo de
  capítulo, subtítulo, separador ornamental inferior ni fondo translúcido, y
  con el mismo ancho que el contenedor principal de su página y un margen
  inferior uniforme de 28 px. Contenidos exactos: Configuración usa
  `config.titulo` («Prepara la partida»), `config.descripcion` («Elige tu
  personaje, adversario, modalidad y ayudas de juego.») y el icono
  `configuracion`; Academia usa `academia.titulo` («Academia de Estrategia»),
  `academia.descripcion` («Ocho tratados con demostraciones y ejercicios
  interactivos.») y el icono `academia`; Progreso usa `progreso.titulo` («Tu
  progreso»), `progreso.descripcion` («Consulta tus estadísticas, victorias y
  condecoraciones.») y el icono `progreso`. El diseño visual y las medidas
  están en [`DESIGN.md`](DESIGN.md).
- **Cuero teñido en la barra del menú, paneles de personajes y adversarios y fichas**:
  una única textura con alfa `public/art/leather.webp` (300 × 300 px con
  alfa, optimizada con `vips webpsave` desde el original `docs/connect-iv-v3/assets/originales/leather-original.png`, que se
  conserva sin cambios) se aplica en mosaico a tamaño nativo, sin estiramientos,
  teñida por CSS con mezcla `multiply` sobre un degradado lineal y una luz
  radial cenital suaves colocados debajo de la textura para dar volumen sin
  ocultar el grano. Se aplica en la barra del menú `.cabecera-barra` (color
  plano `#1b4a46`, el tono medio de los botones de cabecera, con la textura
  encima y sin degradado ni luz radial), en
  `.protagonistas-panel.personalidades`
  («Elige tu personalidad», verde petróleo) y `.protagonistas-panel.adversarios`
  («Desafía a tus adversarios», burdeos oscuro) de la portada y en
  `.ficha-ilustracion` de los modales de fichas de personajes y adversarios
  (`.ficha-dialogo-rival .ficha-ilustracion` en burdeos oscuro). Los tokens
  `--c4-cuero-*` se centralizan en `src/interfaz/tema.css` con valores fijos
  iguales en modo claro y oscuro; el contrato de medidas y contraste está en
  [`DESIGN.md`](DESIGN.md). Se conservan marcos de latón, ornamentos, retratos,
  botones y tipografías; en los paneles de portada los textos directos pasan a
  marfil y dorado suave con contraste AA sobre el grano, y la columna narrativa
  de las fichas mantiene su superficie. La textura se precarga en la caché
  del service worker. No se extiende a ningún otro panel o sección: cualquier
  extensión exige aceptación visual previa del PO.
- Comportamiento de aplicación: `src/interfaz/tema.css` desactiva la selección
  de texto en `body` (`user-select: none`, `-webkit-user-select: none` y
  `-webkit-touch-callout: none`) y `src/interfaz/App.vue` suprime el menú
  contextual del navegador con un oyente `contextmenu` en `document` que aplica
  `preventDefault` (`bloquearMenuContextual`) y se retira en `beforeUnmount`.

### 7.8 Academia de Estrategia

- Contenido didáctico en `src/academia/`: `tipos.ts` define el contrato
  (`Leccion`, `Ejercicio`, `PasoEjercicio`, `Demostracion`, `PasoDemostracion`,
  `ExplicacionColumna` y las anotaciones visuales en `TableroConnect` vía
  `GuiaTablero`); `contenidos.ts` declara `LECCIONES` con ocho lecciones en
  orden fijo: `centro` (I, «El dominio del centro»), `doble-amenaza` (II, «La
  doble amenaza»), `amenazas-superpuestas` (III, «Las amenazas superpuestas»),
  `paridad` (IV, «La paridad y el control del final»), `defensa` (V, «El arte
  de bloquear»), `iniciativa` (VI, «La iniciativa y la casilla de apoyo»),
  `finales` (VII, «El final y el tablero lleno») y `analisis` (VIII, «Análisis
  de una partida»), cada una con resumen, explicación, principio,
  demostración guiada sobre el tablero, ejercicio con pasos y conclusión. Las
  cuatro nuevas tienen identidad cromática propia y al menos una prueba
  específica de su mecánica en `src/academia/academia.test.ts`.
- `ejercicios.ts` deriva posiciones con el motor existente
  (`tableroDeSecuencia`, `JUGADOR_ACADEMIA`) y ofrece las consultas tácticas
  `jugadasGanadoras` (columna, fila y línea ganadora), `columnasGanadoras`,
  `huecosDe`, `duenoDeLaUltimaFicha`, `direccionesDeConexion` y
  `amenazasApiladas` (que descarta los bloqueos rivales que terminan la partida
  antes de la ficha apilada); las anotaciones pedagógicas de la guía se derivan de estas
  consultas y del estado real del tablero, sin tocar las reglas ni el tablero
  convencional. Los indicadores específicos se reservan a las lecciones I–IV
  (las demás usan los indicadores generales de amenazas, objetivo y apoyo): la I conserva las
  columnas centrales 2–4 y añade las cuatro líneas de conexión tras la jugada
  humana; la II numera las dos amenazas simultáneas; la III marca la casilla
  apilada sobre el objetivo y la línea vertical entre ambas, además del apoyo
  existente, en demostración y en práctica con pista; la IV numera las filas 1–6
  desde la base, distingue pares e impares por círculo relleno y aro discontinuo,
  destaca la fila afectada y sitúa el objetivo de la práctica en la fila real de
  caída.
- La vista `src/interfaz/Academia.vue` (componente `AcademiaEstrategia`) se
  alcanza desde la navegación principal de `App.vue` entre Jugar y Progreso,
  y acepta la prop `leccionInicial` para abrir una lección
  concreta desde la portada. El índice abre con la cabecera común
  `CabeceraSeccion.vue` (descrita en §7.7) y presenta directamente debajo, sin
  franja visible de «Índice de lecciones» ni texto descriptivo propio —la
  colección conserva el nombre accesible de región «Índice de lecciones»—, ocho
  libros con su portada ilustrada —y portada provisional con el número romano
  como respaldo si faltara una imagen— y cartela HTML en una rejilla al ancho
  del contenedor principal de la página (hasta 1180 px), separada de la
  cabecera únicamente por su margen inferior de 28 px; al abrir una lección
  (desde el índice, la portada o la navegación entre lecciones) la página queda
  con el scroll arriba del todo, el foco pasa al título de la lección y se
  muestra una
  cabecera editorial con miniatura de la portada, sello «Academia de Estrategia ·
  Lección N», título, contexto, acceso al índice y ornamento `separador.svg`, una
  ficha didáctica con etiqueta, conceptos como cartelas, filete, capitular
  ilustrada (`a`, `e`, `n`, `t`, `u`; 256 × 256 con transparencia y texto
  completo en `.sr-only`; alternativa tipográfica CSS si faltara la imagen) y
  principio como anotación ligera, una composición de dos columnas con la
  conclusión práctica a la derecha, un taller con un único `TableroConnect` de
  la misma escala que el de una partida convencional y el contenido de las fases
  «Demostración» y «Práctica» a su lado en escritorio, que conservan su estado.
  La demostración navega con `irAPasoDemo(n)` sobre el motor, controles
  «Anterior» (deshabilitado en el paso 0), «Siguiente paso» (que al completar
  pasa a «Practicar lo aprendido») y «Reiniciar» siempre visible, e indicador
  segmentado `.academia-demo-indicador` con un botón por paso, `aria-current="step"`
  y selección directa, sin reproducción automática. El contenido de fase se
  alinea arriba y reserva altura para no saltar entre pasos; cuando la columna
  de fase es estrecha (≤430 px, incluido móvil y 1024 px) los controles pasan a
  rejilla estable. La pista se calcula sobre la posición previa a la columna
  preparada sin comprobar. El ejercicio incluye «Comprobar», «Pista»,
  «Ver solución» y «Reiniciar», la conclusión y la navegación
  anterior/siguiente. Los aciertos y errores se anuncian en una región viva y
  cada error explica la columna elegida sin penalizar.
- Cada tratado tiene identidad cromática propia en `tema.css`
  (`--c4-academia-centro`, `--c4-academia-doble-amenaza`,
  `--c4-academia-superpuestas`, `--c4-academia-paridad` y variantes `-papel`),
  aplicada como acento en cabecera, ficha e indicadores; `tema.test.ts`
  comprueba contraste AA ≥ 4,5 sobre escena oscura `#1f1710`, escena clara
  `#f5ead1` y pergamino `#cdb78f` y `#fbf2dc`. No son temas independientes ni
  alteran botones o estados semánticos.
- El estado de demostración y ejercicio es local e independiente del componente:
  vive en memoria mientras la Academia está montada, sin escribir en
  `localStorage` ni añadir claves propias. No existe progreso académico
  persistido: las claves persistidas siguen siendo `instantanea`,
  `preferencias`, `historial` y `logros`. La invitación «Practicar en una
  partida» emite `practicar` y `App.vue` la conduce a la vista de configuración
  existente, sin alterar la configuración ni la partida guardada.
- La escena de la Academia se ancla arriba y se acota a `100svh` como en
  configuración y progreso, con `min-height: 100svh` en la sección, de modo que
  la escala y posición de la biblioteca son estables entre índice y lecciones de
  distinta altura y en ambos temas. La escena del Duelo usa el mismo anclaje
  (`min-height: 100svh` en `.escena-juego` y capa anclada arriba con
  `max-height: 100svh`), de modo que la imagen de fondo conserva su escala
  aunque el contenido de la partida cambie de altura. Se conservan las mismas portadas, la
  anchura de 840 px de la invitación a practicar, la lección de 1180 px, la
  cabecera común y la colección al ancho del contenedor principal (hasta
  1180 px), el taller con el tablero en la
  misma columna y el SVG de 588,6 × 554,9 px a 1440 × 900 igual que la partida
  convencional (602 px a 768 × 1024 y 311,3 px a 390 × 844 igual que el juego),
  sin desbordamiento horizontal a 768, 390 y 320 px. Las portadas normalizadas
  (1086 × 1448 px, alfa, 3:4) se conservan como originales y se sirven como WebP
  de 600 × 800 px con alfa; se precargan en la caché `connect-iv-v35`.
- Textos de interfaz en `src/interfaz/textos.ts` (`academia.*`); los textos
  didácticos viven en `contenidos.ts`. Verificación visual en Chromium real de
  ambos temas y anchos 1440, 768, 390 y 320 px en `docs/verificacion.md`; las
  pruebas unitarias de dominio y de interfaz están en
  `src/academia/academia.test.ts`, `src/interfaz/Academia.test.ts` y
  `src/interfaz/TableroConnect.test.ts`; la puerta se ejecutó con 16 ficheros y
  228 pruebas en verde, typecheck sin errores y build correcto con 74 módulos.
  La alineación del 2026-12-29 amplía a ocho lecciones y cubre las nuevas con
  cuatro pruebas específicas; la puerta queda en 18 ficheros y 263 pruebas.

### 7.9 Portada (vista Inicio)

La portada es la vista `inicio` de `src/interfaz/App.vue`. Presenta sus
secciones en este orden: cabecera/hero; «Elige cómo jugar» con las cuatro
modalidades, la previa animada del tablero y la ayuda «Cómo se juega» dentro del
bloque de la mesa; «Los protagonistas del duelo»; bloque
«Academia de Estrategia»; «La vitrina de honores.»; y el pie existente.

- **Cabecera y hero**: la escena día/noche de portada ocupa ahora todo el hero
  como fondo a sangre (`parlor-original` / `study-dark-original`, 1671 × 941,
  fundido inferior); ya no hay panel de pergamino opaco sobre ella. El
  contenido editorial vive en una columna de hasta 660 px a la izquierda,
  alineada con la columna de 1180 px de las secciones y alineada arriba del
  hero (`align-items: start`, con 64–92 px de aire superior), sobre un velo horizontal
  localizado que arranca en el borde izquierdo de la sección
  (`.escena-inicio::after`, `rgba(7,18,17)` del 95 % al transparente en el 62 %
  y con el mismo fundido inferior que la escena), con título y texto claros,
  indicadores en oro, `.hero-duelo`
  dentro de la columna con los dos medallones de 46 px y los nombres según
  `personaje` y `nivel`, y las acciones `jugarRapida`, `configurar` y
  `continuarPartida`. El hero mide `clamp(560px, 52vw, 880px)` de alto mínimo,
  alinea su contenido con la columna de 1260 px y anima su entrada con
  `aparicion`. A ≤980 px la escena pasa a una banda superior de
  `clamp(220px, 46vw, 380px)` fundida sobre un fondo oscuro y el contenido se
  apila debajo, legible en ambos temas. La previa del tablero vive en
  «Elige cómo jugar», dentro de `.inicio-previa`, con una partida de ejemplo
  determinista (`JUGADAS_PREVIA`, 10 jugadas legales) aislada en
  `src/interfaz/TableroPrevia.vue`: el tablero SVG de `TableroConnect` se monta
  una sola vez vacío y estático y las fichas de ejemplo se superponen encima
  con el mismo dibujo SVG de ficha que usa el juego (gradientes, aro, reflejos,
  anillo/rombo) en nodos SVG ligeros (sin re-renderizar el tablero ni la
  portada); avanza cada
  `DURACION_PREVIA_PASO_MS` solo si la
  previa está visible en pantalla (IntersectionObserver) y la pestaña activa,
  se detiene al salir de Inicio o al desmontarse, y queda en la posición
  inicial con movimiento reducido. Las cuatro parejas día/noche están integradas (ver la actualización
  del 2026-12-29), con composición idéntica por pareja en portada, duelo,
  Academia y Progreso/Configuración.
- **Indicadores del gabinete**: lista `.hero-indicadores` con `aria-label`
  «El gabinete en cifras» (`inicio.indicadores`) y cinco `.hero-indicador`
  (cifra en Cinzel dorada, etiqueta en versalitas y separadores verticales de
  latón): 5 personalidades, 5 adversarios, 4 modos, 8 tratados y 8
  condecoraciones. Las cifras se derivan del dominio en `indicadoresInicio`
  (`personajesDisponibles.length`, `nivelesDisponibles.length`,
  `modosDisponibles.length`, `leccionesAcademia.length`,
  `logrosVista.length`); las etiquetas son `inicio.indicador.*` en
  `src/interfaz/textos.ts`. Se retiró la clave anterior `inicio.etiqueta`; la
  cabecera usa `inicio.capitulo` («Capítulo I · El gabinete de estrategia»),
  `inicio.titulo` («El arte de anticiparse al adversario.») y
  `inicio.descripcion` («Elige tu personalidad, desafía a cinco adversarios,
  perfecciona tu estrategia en la Academia y conquista tus propias
  condecoraciones.»).
- **Modalidades y ayuda**: se conservan las cuatro tarjetas `elegirModo`;
  `.modo-descripcion` a 15 px/1,55. «Cómo se juega» (`.como-jugar.panel`) con
  las tres reglas a 15 px/1,55 y marcadores numerados de 20 px, en tres
  columnas en escritorio y una columna a ≤760 px.
- **Protagonistas del duelo**: dos paneles `.protagonistas-panel` simétricos
  (582 × 335,1 px cada uno a 1440 × 900) con `grid-template-rows: auto 1fr auto`,
  cabeceras y descripciones centradas con `min-height: 75px`, cinco retratos
  por panel en `.protagonistas-lista` (5 columnas; 3 a ≤560 px), botones
  «Elegir personaje.» y «Elegir adversario.» en `.protagonistas-pie`, ambos con
  `@click="configurar"`. La selección se marca con el distintivo
  `.protagonista-distintivo` (sello circular verde petróleo con marca de
  verificación, `aria-hidden="true"`) sobre `.protagonista-marco`, el texto
  `.sr-only` «Seleccionado» (`inicio.seleccionado`) y la clase `.seleccionado`
  en el `<li>`; se retiró la etiqueta visible `.protagonista-placa`. No hay
  inputs ni un segundo mecanismo de selección; la persistencia sigue siendo la
  de preferencias (§7.1). En ≤1024 px los paneles se apilan.
- **Academia en la portada**: importa `LECCIONES` y declara `PORTADAS_ACADEMIA`
  en `App.vue` con las ocho portadas WebP originales (600 × 800, 3:4); existe
  una portada provisional con el número romano como respaldo si faltara una
  imagen. Cada tratado es un botón que abre directamente su lección mediante
  `abrirLeccionAcademia` y la prop `leccionInicial` de `Academia.vue`. El
  bloque `.inicio-academia` (1180 × 377,8 px a 1440 × 900) usa materiales
  oscuros, latón, `esquina.svg` y `separador.svg`, con las ocho portadas en dos
  filas de cuatro, alineadas por su base y numeración/título (`.inicio-tratado-numero`,
  `.inicio-tratado-titulo` con `min-height: calc(1.25em * 3)`) alineados en y
  con independencia de la longitud del título. La acción «Entrar en la
  Academia.» abre el índice; cada tratado abre su lección concreta mediante
  `abrirLeccionAcademia` y la prop `leccionInicial`. Las ocho lecciones tienen
  su portada ilustrada y la portada provisional con número romano queda como
  respaldo. A ≤1024 px pasa a una columna; a ≤760 px las portadas pasan a 2
  columnas (cuatro filas).
- **Vitrina de honores**: reutiliza `VitrinaLogros.vue` con `logrosVista` y
  `logrosDesbloqueados` del personaje activo dentro de `.vitrina` (1180 × 371,2 px
  a 1440 × 900), marco de madera oscura y latón envejecido con interior de
  terciopelo verde petróleo (`.vitrina-cuerpo`), encabezado «La vitrina de
  honores.» con subtítulo «Cada victoria de {personaje} escribe una página de tu
  historia.» y, en el slot `pie`, el contador
  `inicio.vitrinaContadorPersonaje` («{personaje}: {n} de {total}
  condecoraciones conseguidas.») y el botón «Consultar mi progreso.» que abre la
  vista de progreso. Se oculta el `.vitrina-contador` interno en portada; las ocho
  medallas conservan ilustraciones, estados, rejillas por container queries y
  tooltips accesibles (`role="tooltip"`, `aria-label` y `aria-describedby`),
  visibles con hover y `:focus-within`; los de los extremos quedan dentro del
  viewport. Identidad oscura fija en ambos temas y reflejo `inicio-halo` de una
  pasada en las condecoraciones conseguidas, anulado con movimiento reducido.
- **Fondo ambiental**: `.escena-inicio::before` se ancla arriba con
  `inset: 0 0 auto 0; height: 100%; max-height: 100svh`, el mismo criterio que
  la Academia, de modo que la capa mide como máximo un viewport y permanece
  estable al crecer el contenido.
- **Responsive**: ≤1024 px protagonistas y Academia a una columna; ≤980 px hero
  a una columna; ≤760 px ayuda a una columna y tratados a 2 columnas; ≤560 px
  protagonistas en 3 columnas, indicadores sin separadores y botones de
  Academia y honores a ancho completo. Sin desbordamiento horizontal en 1440,
  1024, 768, 390 y 320 px.
- **Movimiento**: la animación escalonada `aparicion` incluye `.protagonista`,
  `.inicio-tratado` y `.hero-duelo`; el hover de los libros eleva 4 px;
  `inicio-halo` recorre las condecoraciones conseguidas; la previa del tablero
  de `.inicio-previa` recorre `JUGADAS_PREVIA` cada 1100 ms con una pausa de
  2200 ms al terminar y se detiene al salir de Inicio, con la pestaña oculta o
  con movimiento reducido (queda en la posición inicial). Todo queda anulado en
  `prefers-reduced-motion` (`App.vue` y `VitrinaLogros.vue`).
- **Textos**: todas las cadenas nuevas viven en `src/interfaz/textos.ts` bajo
  `inicio.*` (`inicio.capitulo`, `inicio.indicadores`, `inicio.indicador.*`,
  `inicio.titulo`, `inicio.descripcion`, `inicio.protagonistasTitulo`,
  `inicio.personalidad*`, `inicio.adversarios*`, `inicio.seleccionado`,
  `inicio.academia*`, `inicio.vitrina*`). No se añadieron imágenes,
  dependencias ni claves de persistencia; no se modificaron `Academia.vue`,
  motor, IA, dominio, persistencia, progresión, `public/sw.js` ni `public/art`.
- **Aceptación**: el PO revisó la portada en la aplicación ejecutada y dio su
  visto bueno el 2026-12-24. Los cambios de la alineación del 2026-12-29 están
  cubiertos por pruebas unitarias; la verificación visual del render
  corresponde al PO.

### 7.10 Fichas narrativas de personajes y rivales

- **Componente único** (`src/interfaz/FichaPersonaje.vue`): diálogo modal para
  las diez figuras con nombre, tipo, subtítulo, historia, cita y, en rivales,
  la dificultad. Se abre desde los retratos de la portada, las tarjetas y la
  previa de Configuración y los paneles del duelo. En la portada y
  Configuración, abrir una ficha no cambia la selección: se confirma con
  «Elegir personaje.» o «Elegir adversario.». En el duelo es solo informativa.
- **Catálogo y navegación** (`src/interfaz/fichas.ts`): `fichasVecinas` recorre
  en circular las cinco personalidades o los cinco rivales sin mezclar grupos;
  `contenidoFicha` compone el contenido desde `textos.ts` (`ficha.*`,
  `personaje.*`, `rival.*`, `nivel.*`). Las flechas izquierda y derecha del
  teclado y los botones laterales navegan; `Escape`, el botón de cierre o
  pulsar el fondo cierran sin cambiar la selección.
- **Accesibilidad**: `role="dialog"`, `aria-modal="true"`,
  `aria-labelledby`/`aria-describedby`, foco inicial en el diálogo, trampa de
  foco con `src/interfaz/foco.ts`, `inert` en cabecera, contenido principal,
  pie y enlace de salto mientras está abierta, y restauración del foco al
  origen al cerrar.
- **Ilustración**: las diez figuras usan su ficha de cuerpo entero recibida
  (`public/art/ficha-personaje-<id>-original.webp` y
  `public/art/ficha-rival-<id>-original.webp`, 1024 × 1536 con transparencia,
  cargadas bajo demanda); el retrato cuadrado 360 × 360 queda como respaldo en
  el mapa centralizado de `src/interfaz/fichas.ts`. El rival de nivel Normal se
  llama «La Mecánica» para no coincidir con la personalidad La Ingeniera.

## 8. Requisitos funcionales

Cada requisito deriva de código existente y cita sus módulos y símbolos reales.
La columna «Estado» distingue lo implementado de lo pendiente.

| ID | Requisito | Trazabilidad | Estado |
|---|---|---|---|
| RF-1 | Mantener un tablero 6 × 7 de 42 celdas con índice `fila * 7 + columna`, fila 0 en la base y valores 0/1/2. | `src/motor/tipos.ts`: `FILAS`, `COLUMNAS`, `CELDAS`, `Tablero`, `Celda`; `src/motor/tablero.ts`: `indice`, `crearTablero` | Implementado |
| RF-2 | Aplicar gravedad al soltar una ficha y rechazar columnas llenas o inexistentes. | `tablero.ts`: `soltar`, `alturaColumna`, `columnaDisponible`, `columnasDisponibles`, `tableroLleno` | Implementado |
| RF-3 | Mantener el tablero inmutable en todas las operaciones. | `tablero.ts`: `soltar`, `crearTablero`; `reglas.ts` (I3, I7) | Implementado |
| RF-4 | Derivar el turno del número de fichas: par → jugador 1, impar → jugador 2. | `tablero.ts`: `fichasDe`, `fichasTotales`, `turnoDeTablero` | Implementado |
| RF-5 | Detectar victoria por línea continua de 4 o más fichas en horizontal, vertical y diagonales, en ambos sentidos. | `reglas.ts`: `lineaGanadora` | Implementado |
| RF-6 | Determinar estado terminal: victoria, empate con tablero lleno o en curso, sin aceptar jugadas posteriores. | `reglas.ts`: `estadoDelTablero`, `estadoTrasJugada`; `partida.ts`: `partidaTerminada`, `aplicarJugada` | Implementado |
| RF-7 | Ofrecer consultas tácticas de victoria y amenaza inmediatas con preferencia por el centro. | `reglas.ts`: `columnaGanadora`, `columnaAmenaza`, `ORDEN_CENTRAL` | Implementado |
| RF-8 | Declarar cinco niveles de IA con perfiles diferenciados y validar valores externos. | `src/ia/niveles.ts`: `NIVELES_IA`, `PERFILES`, `perfilDe`, `esNivelIa` | Implementado |
| RF-9 | Garantizar que la IA devuelve siempre una columna legal y juega la victoria inmediata salvo error deliberado configurado. | `src/ia/busqueda.ts`: `buscarMovimiento` (G1, G2), `omiteVictoria`, `omiteBloqueo`, `azar` | Implementado |
| RF-10 | Buscar con negamax y poda alfa-beta, evaluación por ventanas de cuatro y centro, y ordenación ganar/bloquear/centro. | `busqueda.ts`: `negamax`, `buscarRaiz`, `ordenarColumnas`; `evaluacion.ts`: `evaluar`, `PESO_CENTRO` | Implementado |
| RF-11 | Acotar la búsqueda por nodos y tiempo, con cancelación cooperativa y desempate determinista. | `busqueda.ts`: `sinPresupuesto`, `SenalCancelacion`, `CHECK_RELOJ` (G3–G5) | Implementado |
| RF-12 | Profundizar iterativamente en el nivel Experto conservando la última iteración completa. | `busqueda.ts`: `perfil.iterativa`, `buscarRaiz`; `niveles.ts`: `experto.iterativa = true` | Implementado |
| RF-13 | Ejecutar la IA en un Web Worker y descartar respuestas obsoletas al cancelar o sustituir peticiones. | `src/interfaz/ia.worker.ts`; `src/interfaz/ia-gestor.ts`: `crearGestorIa`, `pedir`, `cancelar` | Implementado |
| RF-14 | Modelar la partida con turnos alternos, estado desde la vista humana, bloqueo terminal y reconstrucción desde el historial. | `src/dominio/partida.ts`: `crearPartida`, `aplicarJugada`, `aplicarJugadaHumana`, `aplicarJugadaMaquina`, `deshacerRonda` | Implementado |
| RF-15 | Declarar los modos clásica, rápida, mejor de tres y entrenamiento. | `partida.ts`: `MODOS_JUEGO`, `esModoJuego` | Implementado (la interfaz inicia rápida con comienzo humano y la configuración vigente) |
| RF-16 | Gestionar la serie al mejor de tres: hasta 3 rondas, 2 victorias, empate si no hay dos victorias. | `src/dominio/serie.ts`: `RONDAS_MAXIMAS`, `VICTORIAS_PARA_GANAR`, `crearSerie`, `registrarResultado`, `serieTerminada`, `resultadoSerie` | Implementado |
| RF-17 | Permitir deshacer en entrenamiento la última jugada humana y lo posterior, devolviendo el turno a la persona. | `partida.ts`: `deshacerPermitido`, `deshacerRonda`, `reconstruir` | Implementado |
| RF-18 | Ofrecer ayudas de dominio: sugerencia determinista, aviso de victoria y amenaza inmediatas y contabilización de ayudas. | `partida.ts`: `registrarSugerencia`, `sugerirColumna`, `victoriaInmediata`, `amenazaInmediata`, `usoAyudas` | Implementado en dominio |
| RF-19 | Persistir registros con versión, validándolos al cargar y descartando solo el registro corrupto o incompatible. | `src/persistencia/registro.ts`: `VERSION_ESQUEMA`, `CLAVES`, `guardarRegistro`, `cargarRegistro`; `src/interfaz/almacen-local.ts`: `crearAlmacenLocal` | Implementado |
| RF-20 | Guardar y cargar preferencias de apariencia, sonido, nivel, modo, comienzo, ayudas y personaje humano, con compatibilidad para registros antiguos sin personaje. | `src/persistencia/preferencias.ts`: `Preferencias`, `PERSONAJES_HUMANOS`, `esPersonajeHumano`, `PREFERENCIAS_POR_DEFECTO`, `cargarPreferencias`, `guardarPreferencias` | Implementado |
| RF-21 | Guardar y recuperar la instantánea de la partida y de la serie con validación de coherencia. | `src/persistencia/instantanea.ts`: `Instantanea`, `esPartida`, `esSerie`, `esInstantanea`, `cargarInstantanea`, `guardarInstantanea`, `borrarInstantanea` | Implementado |
| RF-22 | Derivar una entrada de historial por partida terminada y rechazar las que siguen en juego. | `src/progresion/historial.ts`: `crearRegistro`, `cargarHistorial`, `guardarHistorial`, `esHistorial` | Implementado |
| RF-23 | Calcular estadísticas solo desde el historial real, sin inventar ceros: porcentaje, rachas, duración media, grupos por nivel y modo, actividad de 14 días, y paginar y filtrar el historial completo del más reciente al más antiguo. | `src/progresion/estadisticas.ts`: `calcularEstadisticas`, `porcentaje`, `rachas`, `duracionMedia`, `porNivel`, `porModo`, `actividad`, `paginarHistorial`, `FiltroHistorial`, `PaginaHistorial` | Implementado |
| RF-24 | Evaluar ocho logros objetivos por personaje desde su historial real, desbloquearlos una vez, persistirlos por personaje con migración de la lista antigua a El Estratega y presentarlos al desbloqueo con su medalla y en la vitrina del personaje activo. | `src/progresion/logros.ts`: `LOGROS`, `cumpleLogro`, `logrosCumplidos`, `nuevosLogros`, `valorLogro`, `cargarLogros`, `guardarLogros`, `LogrosPorPersonaje`, `historialDePersonaje`; `src/interfaz/MedallaLogro.vue` (`IMAGEN_MEDALLA`); `src/interfaz/VitrinaLogros.vue`; `src/interfaz/App.vue` (presentación de desbloqueo, selector de Progreso y vitrina) | Implementado |
| RF-37 | Ofrecer ficha narrativa modal de las cinco personalidades y los cinco rivales, con navegación circular, selección sin duplicar estado y accesibilidad de diálogo. | `src/interfaz/FichaPersonaje.vue`, `fichas.ts`, `textos.ts` (`ficha.*`), `App.vue` | Implementado en código; pruebas en `src/interfaz/fichas.test.ts` y `src/interfaz/App.test.ts`; aceptación visual pendiente |
| RF-38 | Registrar el personaje en cada partida y normalizar los registros antiguos sin personaje a El Estratega sin perderlos. | `src/progresion/historial.ts`, `src/interfaz/App.vue` | Implementado; pruebas `src/progresion/progresion.test.ts` y `src/interfaz/App.test.ts` |
| RF-39 | Atrapar el foco en los diálogos modales, devolverlo al origen y marcar el fondo como inerte. | `src/interfaz/foco.ts`, `App.vue`, `FichaPersonaje.vue` | Implementado; `src/interfaz/foco.test.ts` y `src/interfaz/App.test.ts` |
| RF-25 | Ofrecer todos los textos de interfaz en castellano con interpolación. | `src/interfaz/textos.ts`: `TEXTOS`, `ClaveTexto`, `t`, `interpolar` | Implementado |
| RF-26 | Sintetizar efectos de sonido reales para jugada humana, máquina, victoria (con nota grave añadida), derrota, empate, deshacer y recompensa, sin ficheros ni fallo si no hay Web Audio. | `src/interfaz/sonido.ts`: `crearReproductorSonido`, `EventoSonido`, `MAXIMA_DURACION_TONO_SEGUNDOS` | Implementado |
| RF-27 | Ofrecer tokens de tema oscuro (gabinete de aceite) y claro (pergamino) equivalentes, tipografía serif del sistema e Inconsolata local, y estilos de foco y movimiento reducido. | `src/interfaz/tema.css`; `public/fonts/inconsolata-var.woff2` y `OFL-Inconsolata.txt` | Implementado en estilos |
| RF-28 | Mantener textos de anuncios accesibles para turno, jugadas, victoria, derrota, empate y columna llena. | `textos.ts`: claves `anuncio.*` | Implementado como textos |
| RF-29 | Preparar el registro de service worker en producción, el manifiesto y el icono, con caché offline de shell, fuentes y arte local. | `src/main.ts`; `index.html`; `public/manifest.webmanifest`; `public/sw.js`; `public/favicon.svg` | Implementado en código; offline pendiente de verificación en navegador |
| RF-30 | No realizar peticiones de red ni recoger datos personales o telemetría. | Ausencia de red en `src/`; `persistencia/registro.ts` con claves locales `connect4.*` | Implementado en el código existente |
| RF-31 | Mantener la interfaz gráfica de inicio, juego, configuración y progreso. | `src/interfaz/App.vue` | Implementado en código; verificación visual en Chromium realizada (1440, 390 y 320 px, ambos temas y movimiento reducido); aceptación visual del PO pendiente |
| RF-32 | Mantener la identidad CONNECT IV — El arte de la estrategia con arte local y retratos por nivel. | `index.html`; `public/manifest.webmanifest`; `public/art/`; `textos.ts` (`marca.*`, `retrato.*`); `App.vue` (`retratoRival`) | Implementado en código |
| RF-33 | Ofrecer cinco personajes humanos seleccionables (El Estratega, La Ingeniera, El Profesor, La Aristócrata y El Capitán) en un panel «Tu personaje» antes de «Rival», persistir la elección y mostrarla en Inicio, Configuración y El duelo sin afectar a las reglas, la dificultad ni los adversarios. | `src/persistencia/preferencias.ts`: `PERSONAJES_HUMANOS`, `PersonajeHumano`; `src/interfaz/App.vue`: `personaje`, `retratoPersonaje`, `nombrePersonaje`, panel `.grupo-personaje`, `previa-personaje`, panel humano del duelo; `src/interfaz/textos.ts`: `personaje.*`, `config.personaje*`, `retrato.personaje`; `public/art/personaje-0-original.webp` a `personaje-4-original.webp` | Implementado en código; composición verificada en Chromium (1440, 1024, 768, 390 y 320 px, ambos temas) con persistencia y recuperación; aceptación visual del PO pendiente |
| RF-34 | Ofrecer la Academia de Estrategia con ocho lecciones (centro, doble amenaza, amenazas superpuestas, paridad, defensa, iniciativa, finales y análisis), con `leccionInicial` para abrir una lección desde la portada y ocho portadas ilustradas con respaldo provisional con identidad cromática propia por tratado, cabecera editorial con miniatura de portada, y cada una con explicación, ficha didáctica, principio, demostración guiada paso a paso con anterior, siguiente, reinicio y selección directa, ejercicio con comprobación, pista, solución, reinicio, conclusión y navegación entre lecciones. | `src/academia/tipos.ts`: `Leccion`, `Demostracion`, `Ejercicio`, `PasoEjercicio`, `PasoDemostracion`, `ExplicacionColumna`; `src/academia/contenidos.ts`: `LECCIONES`; `src/interfaz/tema.css`: tokens `--c4-academia-*`; `src/interfaz/Academia.vue`: `abrirLeccion`, `cambiarFase`, `practicarLoAprendido`, `irAPasoDemo`, `avanzarDemo`, `retrocederDemo`, `reiniciarDemo`, `jugarColumna`, `comprobar`, `pedirPista`, `verSolucion`, `reiniciarEjercicio`, `leccionAnterior`, `leccionSiguiente`; `src/interfaz/TableroConnect.vue`; `src/interfaz/App.vue`: vista `academia` y componente `Academia` | Implementado y verificado en Chromium real; aceptación visual final del PO pendiente |
| RF-35 | Derivar las posiciones y las anotaciones de la Academia con el motor sin DOM —incluidas direcciones de conexión, amenazas apiladas, filas de paridad y fila real de caída—, mantener el estado de demostración y ejercicio solo en memoria local, sin persistir progreso académico ni alterar la configuración al invitar a practicar. | `src/academia/ejercicios.ts`: `JUGADOR_ACADEMIA`, `tableroDeSecuencia`, `jugadasGanadoras`, `columnasGanadoras`, `huecosDe`, `duenoDeLaUltimaFicha`, `direccionesDeConexion`, `amenazasApiladas`; `src/interfaz/Academia.vue`: estado local `leccionActiva`, `fase`, `demoTablero`, `pasoActual`, `tablero`, `guiaDemo`, `guiaPractica`, `irAPasoDemo`, sin almacén; `src/interfaz/TableroConnect.vue`: `CeldaGuia`, `LineaGuia`, `guia-aparecer`; `src/interfaz/App.vue`: `configurar`; `src/interfaz/textos.ts`: `academia.*` | Implementado en código; pruebas `src/academia/academia.test.ts`, `src/interfaz/Academia.test.ts` y `src/interfaz/TableroConnect.test.ts`; sin persistencia académica |
| RF-36 | Presentar la portada en el orden hero con protagonistas, «Elige cómo jugar» con previa animada del tablero y ayuda compacta, «Los protagonistas del duelo», Academia con ocho tratados y acceso directo, «La vitrina de honores.» del personaje activo y pie; indicadores derivados del dominio; selección de personaje y adversario con distintivo y texto accesible; portadas ilustradas con respaldo provisional; fondo anclado a un viewport; responsive sin desbordamiento y movimiento reducido. | `src/interfaz/App.vue`: `indicadoresInicio`, `PORTADAS_ACADEMIA`, `portadaAcademia`, `leccionesAcademia`, `personajesDisponibles`, `nivelesDisponibles`, `modosDisponibles`, `logrosVista`, `logrosDesbloqueados`, `.hero-indicadores`, `.protagonistas-panel`, `.protagonista-distintivo`, `.inicio-academia`, `.inicio-tratados`, `.inicio-honores`, `.escena-inicio::before`; `src/interfaz/VitrinaLogros.vue`: props `titulo`, `subtitulo`, slot `pie`, `.vitrina-cuerpo`; `src/interfaz/textos.ts`: `inicio.*` | Implementado en código; verificado en Chromium el 2026-12-24 y con 228 pruebas; aceptado por el PO el 2026-12-24 |

## 9. Requisitos no funcionales

| ID | Requisito | Trazabilidad | Estado |
|---|---|---|---|
| RNF-1 | Usar Vue 3, TypeScript, Vite y Vitest. | `package.json`, `vite.config.ts`, `tsconfig.json` | Implementado |
| RNF-2 | Mantener motor, dominio, IA, persistencia y progresión libres de Vue y del DOM. | Imports de `src/motor/`, `src/ia/`, `src/dominio/`, `src/persistencia/`, `src/progresion/` | Implementado |
| RNF-3 | Hacer inmutables las operaciones de tablero, partida y preferencias. | `tablero.ts` (I3), `partida.ts` (D3), `serie.ts`, `preferencias.ts` | Implementado |
| RNF-4 | Garantizar determinismo de la IA con tablero, nivel y azar inyectado. | `busqueda.ts` (G5), `ia.test.ts` | Implementado |
| RNF-5 | Acotar el coste de la IA por presupuesto de nodos y tiempo, con cancelación. | `busqueda.ts` (G3, G4), `niveles.ts` | Implementado |
| RNF-6 | Preservar el resto de datos ante un registro corrupto o incompatible y no sobrescribir datos válidos con inválidos. | `registro.ts`: `cargarRegistro`; `persistencia.test.ts` | Implementado |
| RNF-7 | Evitar dependencias de ejecución innecesarias: Vue es la única dependencia de runtime. | `package.json` | Implementado |
| RNF-8 | Cargar Inconsolata local con licencia OFL, usar pila serif del sistema sin descargas y no usar CDN. | `tema.css` (`@font-face`, `--c4-fuente`), `public/fonts/` | Implementado |
| RNF-9 | Respetar `prefers-reduced-motion` y mostrar foco visible. | `tema.css`: `@media (prefers-reduced-motion: reduce)`, `:focus-visible` | Implementado en estilos |
| RNF-10 | Cubrir el diccionario castellano sin claves duplicadas ni textos vacíos. | `textos.ts`: tipo `ClaveTexto` y `TEXTOS_ES`; `textos.test.ts` | Implementado |
| RNF-11 | Mantener pruebas unitarias ejecutables sin navegador. | `vite.config.ts` (`environment: "node"`), `src/**/*.test.ts` | Implementado |
| RNF-12 | Evitar fallos del sonido si el navegador no ofrece Web Audio. | `sonido.ts`: `crearContextoDelNavegador`, `crearReproductorSonido`; `sonido.test.ts` | Implementado |
| RNF-13 | No usar LLM ni servicios externos en la IA. | `src/ia/` sin red ni dependencias | Implementado |
| RNF-14 | Satisfacer accesibilidad WCAG 2.2 AA en la interfaz completa. | — | No verificable en este alcance: verificación WCAG sobre interfaz montada pendiente |

## 10. Criterios de aceptación medibles

1. `npx vitest run src/motor src/ia src/dominio` termina en verde con las 48
   pruebas de motor (18), IA (14) y dominio (16).
2. `npx vitest run` termina en verde con las 228 pruebas de las 16 suites
   (motor, IA, dominio, persistencia, progresión, textos —9—, tema, PWA —8—,
   SVG e interfaz, gestor de IA, sonido, App —41—, componentes —17—, Academia
   de dominio —18—, Academia de interfaz —16—, TableroConnect y arquitectura).
3. Los valores de los cinco perfiles en `docs/ia.md` coinciden exactamente con
   `src/ia/niveles.ts` en `profundidad`, `azar`, `omiteVictoria`,
   `omiteBloqueo`, `presupuestoMs`, `presupuestoNodos` e `iterativa`.
4. Las invariantes I1–I7 de `src/motor/tablero.ts` y `src/motor/reglas.ts`
   aparecen recogidas y explicadas en `docs/motor.md` sin contradicción.
5. Toda partida generada por la suite de IA en los niveles probados conserva
   `esTableroValido` y no produce movimientos ilegales.
6. Un registro corrupto o incompatible devuelve `{ ok: false, motivo }` y solo
   se elimina a sí mismo; una instantánea incoherente se rechaza como
   `corrupto`; todas las claves persistidas empiezan por `connect4.`.
7. Con historial vacío, `calcularEstadisticas` devuelve `porcentajeVictorias:
   null`, `duracionMedia: null`, `porNivel: []` y actividad de 14 días a cero;
   `logrosCumplidos([])` devuelve lista vacía.
8. La cobertura de textos en `textos.ts` es completa por tipo: toda clave del
   diccionario castellano está tipada y sin duplicados, y ninguna queda vacía.
9. Los recursos PWA referenciados (`/manifest.webmanifest`, `/sw.js`,
   `/favicon.svg`) existen, el service worker precarga el arte mínimo (un cielo,
   las miniaturas de medalla y sus variantes bloqueadas, los diez medallones,
   las cinco capitulares, los cinco retratos de personaje y los ocho AVIF de
   escena, incluidos `academia-dia-original.avif` y
   `academia-noche-original.avif`) con la caché `connect-iv-v27`
   y el registro se completa; la operación offline en navegador real no está
   verificada.
10. La interfaz cubre inicio, configuración, juego, resultado y progreso en
    castellano, en ambos temas y a 1440, 390 y 320 px, incluidas la
    celebración, la presentación de desbloqueo y el movimiento reducido,
    verificadas en Chromium el 2026-12-19 (ver `docs/verificacion.md`); la
    vitrina de condecoraciones del duelo se verificó en Chromium el 2026-12-22
    a 1440×900, 1280×800, 1024×768, 768×1024, 844×390, 390×844 y 320×568, con
    su diseño responsive por container queries y la ronda anterior a 1440×900
    en ambos temas; la selección del personaje humano se verificó en Chromium el
    2026-12-22 a 1440×900, 1024×768, 768×1024, 390×844 y 320×568 en ambos temas,
    con persistencia y recuperación comprobadas; la portada evolucionada se
    verificó en Chromium el 2026-12-24 en ambos temas a 1440×900, 768×1024 y
    390×844, con medidas a 1440, 1024, 768, 390 y 320 px, y quedó aceptada por
    el PO el 2026-12-24.
11. La Academia de Estrategia cubre sus cuatro lecciones con las 18 pruebas de
    `src/academia/academia.test.ts`, las 16 de `src/interfaz/Academia.test.ts` y
    las 12 de `src/interfaz/TableroConnect.test.ts` en verde (16 ficheros y 228
    pruebas en total), sin claves de persistencia académica; `tema.test.ts`
    comprueba el contraste AA de los acentos de los tratados; su composición
    visual en ambos temas y a 1440, 768, 390 y 320 px se verificó en Chromium el
    2026-12-23 (ver `docs/verificacion.md`).
12. La portada presenta las secciones en el orden hero, «Elige cómo jugar» con
    ayuda compacta, «Los protagonistas del duelo», Academia, «La vitrina de
    honores.» y pie; los cinco indicadores derivan del dominio (5
    personalidades, 5 adversarios, 4 modos, 8 tratados y 8 condecoraciones); los
    diez protagonistas se muestran en orden con selección visual y accesible;
    las cuatro portadas de los tratados se alinean por su base; la vitrina
    reutiliza `VitrinaLogros.vue` con contador real y acción «Consultar mi
    progreso.»; no hay desbordamiento horizontal en 1440, 1024, 768, 390 y 320
    px; se cubre con 41 pruebas de `src/interfaz/App.test.ts`, 17 de
    `src/interfaz/componentes.test.ts` y 9 de `src/interfaz/textos.test.ts`
    (228 en total), verificado en Chromium el 2026-12-24 (ver
    `docs/verificacion.md`) y aceptado por el PO el 2026-12-24.

### Actualización de la alineación (2026-12-29)

- Puerta ejecutada: `npm test` → 18 ficheros y **263 pruebas en verde**;
  `npm run typecheck` sin errores; `npm run lint` con 0 errores (74 avisos y
  2 informaciones de estilo); `npm run build` correcto con 79 módulos.
- Añadido: ficha narrativa de diez figuras, condecoraciones e historial por
  personaje con migración de datos antiguos, trampa de foco en diálogos,
  renombre del rival «La Mecánica», Academia de ocho lecciones, previa animada
  del tablero en «Elige cómo jugar», acceso directo a cada lección desde la
  portada y portadas ilustradas para las ocho lecciones.
- Arte recibido e integrado: las cuatro parejas de escenas día/noche, las diez
  fichas de cuerpo entero (5 personajes y 5 rivales), las ocho portadas de la
  Academia, los diez medallones del duelo, las ocho condecoraciones bloqueadas
  y las cinco capitulares, desde `docs/Connect-IV-muestras-arte.zip`,
  `docs/Connect-IV-escenas-dia-noche.zip`,
  `docs/Connect-IV-fichas-personajes-y-rivales.zip`,
  `docs/Connect-IV-portadas-academia-V-VIII.zip`,
  `docs/Connect-IV-medallones.zip`,
  `docs/Connect-IV-condecoraciones-bloqueadas.zip` y
  `docs/Connect-IV-capitulares.zip`. La caché del service worker pasa a
  `connect-iv-v27`.
- Solicitud de arte completada. Quedan solo los recursos opcionales de la
  sección 8 de `docs/art-exploration/image-prompts-chatgpt.md`; la verificación
  visual final del render y la aceptación del PO siguen abiertas.
