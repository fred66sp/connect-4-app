# DESIGN — CONNECT IV — El arte de la estrategia

Sistema visual del producto. Los tokens viven en `src/interfaz/tema.css`; este
documento explica el criterio, no los duplica enteros. La dirección artística de
referencia está en `docs/prototype-old-style/concepto.webp` y el prototipo de
`docs/prototype-old-style/` (ver su README); el prototipo es referencia de
composición y no sustituye al producto. El refinamiento V3 aprobado por el PO
(materiales de cartela, ornamentos y dirección artística) vive en
`docs/connect-iv-v3/`, con sus referencias en `referencias/` y las fuentes de
arte en `assets/`.

## 1. Concepto

CONNECT IV — El arte de la estrategia se presenta como un gabinete victoriano
de estrategia: una mesa física de nogal y latón sobre un ambiente de papel
envejecido o de gabinete de aceite. La referencia de familia es LEXIGRID
Studio, pero la identidad es propia (ADR-004 y ADR-003).

- **Dos temas equivalentes**:
  - **Claro, pergamino**: papel envejecido, tinta sepia, acento verde petróleo
    y detalles de cobre y latón.
  - **Oscuro, gabinete de aceite**: nogal profundo, marfil y luz ámbar; es la
    expresión de marca y el modo por defecto.
  - **Materiales compartidos**: los paneles `.pergamino` dependen del tema: en
    claro conservan el papel crema con tinta oscura y en oscuro usan pergamino
    tostado con tinta oscura; los paneles de jugador del duelo
    (`.panel-jugador`) mantienen el verde petróleo oscuro con marco dorado y
    texto crema en ambos temas, y la mesa del tablero no cambia.
- **Mesa de juego**: el tablero es un objeto físico de nogal con marco, remaches
  y postes de latón y fieltro verde petróleo; conserva los mismos materiales en
  ambos temas.
- **Fichas**: el desafiante juega en cobre rojo y el adversario en oro.
- **Arte local**: `public/art/` contiene las piezas de cabecera
  (`sky-original.webp`, `sky-coast.webp`, `sky-valley.webp`, `sky-alpine.webp` y
  `cartela.webp`), los ornamentos vectoriales
  (`esquina.svg`, `filigrana.svg` y `separador.svg`), los cinco retratos de
  personaje humano (`personaje-0-original.webp` a
  `personaje-4-original.webp`: El Estratega, La Ingeniera, El Profesor,
  La Aristócrata y El Capitán) y los retratos de los cinco niveles
  (`rival-0-original.webp` a `rival-4-original.webp`), la textura de madera
  (`grain.webp`), la banda ilustrada del pie (`footer-original.webp`) y las
  escenas ilustradas en AVIF con respaldo WebP (`parlor-original.avif`,
  `study-original.avif`, `study-light-original.avif`,
  `study-sunset-original.avif`, `study-dark-original.avif`,
  `parlor-variant-original.avif`, `academia-dia-original.avif` y
  `academia-noche-original.avif`, junto a sus `parlor-original.webp`,
  `study-original.webp`, `study-light-original.webp`,
  `study-sunset-original.webp`, `study-dark-original.webp`,
  `parlor-variant-original.webp`, `academia-dia-original.webp` y
  `academia-noche-original.webp`), las cuatro portadas de la Academia
  (`academia-libro-centro-original.webp`, `academia-libro-doble-amenaza-original.webp`,
  `academia-libro-amenazas-superpuestas-original.webp` y
  `academia-libro-paridad-original.webp`, 600 × 800 px con alfa). Las portadas
  de las cuatro lecciones nuevas (`defensa`, `iniciativa`, `finales` y
  `analisis`) ya están integradas; si faltara alguna imagen se muestra una
  portada provisional con su número romano como respaldo. Los 21 iconos
  victorianos se sirven como `icono-*.webp` (128 × 128 px con alfa; véase
  «Iconografía» e `docs/art-inventory.md`). Las ocho condecoraciones viven como WebP con
  transparencia: la lista de progreso usa las variantes
  `medalla-<nombre>-lista.webp` de 192 × 230 px (`medalla-primera-victoria-lista.webp`,
  `medalla-en-racha-lista.webp`, `medalla-rival-domado-lista.webp`,
  `medalla-cabeza-fria-lista.webp`, `medalla-maestro-de-la-maquina-lista.webp`,
  `medalla-a-pulso-lista.webp`, `medalla-veterano-lista.webp` y
  `medalla-serie-ganada-lista.webp`) y el modal de desbloqueo usa las de
  400 × 480 px (`medalla-primera-victoria.webp`, `medalla-en-racha.webp`,
  `medalla-rival-domado.webp`, `medalla-cabeza-fria.webp`,
  `medalla-maestro-de-la-maquina.webp`, `medalla-a-pulso.webp`,
  `medalla-veterano.webp` y `medalla-serie-ganada.webp`); sus PNG originales se
  conservan en `docs/connect-iv-v3/medallas/`. Los ficheros servidos ya no se
  reencodan todos a doble del tamaño CSS de uso: el pie mide 1600 px para
  mostrarse hasta 1000 CSS, los cielos 2172 px (1920 × 640 `sky-original`) para
  el ancho de ventana y las miniaturas de medalla 192 × 230 px para 96 CSS,
  mientras que las grandes de 400 × 480 se usan en el modal hasta 196 px. Los
  tamaños servidos, sus variaciones y los comandos de vips están en
  `docs/art-inventory.md` (inventario vigente; `docs/art-exploration/inventario.md` es histórico); las fuentes de alta resolución viven en
  `docs/connect-iv-v3/assets/originales/`. No hay arte externo.
- **Producto local**: interfaz en castellano y PWA offline con
  los mismos recursos locales.
- **Superficies con profundidad**: filo cálido, reflejo superior, sombra de
  gabinete y grano contenido. Los paneles principales (portada, previa de
  configuración, diálogos y condecoraciones) llevan filigrana central y esquinas
  de latón de 30 px; los secundarios (grupos de configuración, tarjetas y
  gráficos) conservan un filete fino con esquinas de 24 px. La separación es de
  jerarquía, no de cantidad de decoración.
- **Luz contenida**: el acento aparece en bordes, etiquetas, cifras y estados,
  nunca como bloques saturados.
- **Movimiento al servicio del juego**: caída de ficha, resaltado de victoria,
  transición de vista y microinteracciones de placas y controles (elevación de
  1 px, brillo de esmalte y desplazamiento del interruptor); nada decorativo
  compite con el tablero y todo queda anulado con `prefers-reduced-motion`.

## 2. Color

Valores oscuros (gabinete de aceite) y claros equivalentes (pergamino), ambos
en `tema.css`:

| Token | Oscuro | Claro | Uso |
|---|---|---|---|
| `--c4-fondo` | `#1f1710` | `#f5ead1` | Fondo de la aplicación |
| `--c4-fondo-2` | `#2a1f14` | `#e8d6b3` | Fondo inferior del degradado |
| `--c4-superficie` | `#2b2016` | `#fbf2dc` | Tarjetas, paneles, controles |
| `--c4-superficie-2` | `#37291b` | `#f0dfbd` | Superficies secundarias |
| `--c4-superficie-3` | `#46341f` | `#e3cda4` | Tercer nivel de superficie |
| `--c4-texto` | `#f0e2c6` | `#3f2a1c` | Texto principal |
| `--c4-texto-suave` | `#c8b18a` | `#5f4835` | Texto secundario |
| `--c4-texto-tenue` | `#a48b68` | `#6b533b` | Texto auxiliar |
| `--c4-borde` | `#84694a` | `#8f7046` | Bordes de control |
| `--c4-borde-fuerte` | `#ab8c5c` | `#5e4326` | Bordes destacados y marca |
| `--c4-acento` | `#7fc8bb` | `#1e5b54` | Verde petróleo: acción y foco |
| `--c4-acento-tinta` | `#072521` | `#fff8e6` | Tinta sobre acento |
| `--c4-acento-2` | `#d07f63` | `#9b4235` | Cobre: contraste y gráficos |
| `--c4-acento-3` | `#e3bf76` | `#8a5a00` | Oro: victoria y serie |
| `--c4-foco` | `#9adcd0` | `#1e5b54` | Contorno de foco |
| `--c4-victoria` | `#e3bf76` | `#8a5a00` | Estado de victoria |
| `--c4-peligro` | `#f09b87` | `#9e2f2f` | Estado de derrota y error |
| `--c4-luz` | `#e3bf76` | `#fff8e6` | Luz ambiental y reflejo |
| `--c4-luz-activa` | `rgba(227, 191, 118, 0.18)` | `rgba(255, 240, 200, 0.6)` | Luz interior de controles activos |

Los tokens `--c4-papel-*` centralizan las superficies de pergamino, su tinta,
filetes y sombras; en claro reproducen los valores crema anteriores y en oscuro
el pergamino tostado.

Cada tratado de la Academia tiene una identidad cromática propia en `tema.css`,
aplicada solo como acento (sello, numeración romana, cartelas de conceptos,
filetes con `separador.svg`, principio, conclusión, etiqueta de ficha, número de
la cartela del índice y estado informativo de la práctica). No son temas
independientes ni alteran botones o estados semánticos:

| Token | Oscuro | Claro | Variante `-papel` (ambos temas) |
|---|---|---|---|
| `--c4-academia-centro` | `#7fc8bb` | `#134e45` | `#0d3b34` |
| `--c4-academia-doble-amenaza` | `#d98b78` | `#7d2a25` | `#641d19` |
| `--c4-academia-superpuestas` | `#8bc5d6` | `#164a5c` | `#0f3445` |
| `--c4-academia-paridad` | `#d9ad78` | `#6b4226` | `#4a2c15` |

`tema.test.ts` comprueba el contraste AA (≥ 4,5) de los acentos de escena sobre
`#1f1710` en oscuro y `#f5ead1` en claro, y el de las variantes `-papel` sobre
pergamino `#cdb78f` y `#fbf2dc`.

La mesa y las fichas se definen en el ámbito del tablero
(`src/interfaz/TableroConnect.vue`: `--mesa-madera-*`, `--mesa-laton-*`,
`--mesa-hueco-*`, `--mesa-roja-*`, `--mesa-oro-*`); `tema.css` expone además
`--c4-ficha-humana-*` y `--c4-ficha-maquina-*` para muestras de jugador. **La
humana usa cobre rojo y la máquina oro**, y **nunca se identifican solo por
color**: la ficha humana lleva un anillo interior y la de la máquina un rombo
de cuatro puntas, también en la previsualización y en las muestras de jugador.

El tema oscuro es el valor por defecto. El claro se activa por
`prefers-color-scheme: light` (salvo `data-theme="dark"`) o por
`data-theme="light"` forzado; la preferencia de apariencia admite automático,
claro y oscuro. El bloque claro está duplicado a propósito entre la media query
y el atributo: ambos deben permanecer equivalentes.

Las barras de desplazamiento siguen el mismo gabinete: pista de superficie del
tema con grabado tenue, pulgar de latón con brillo y estado activo en esmalte
verde petróleo; los diálogos y paneles comparten el tratamiento. En navegadores
sin `::-webkit-scrollbar` se usa `scrollbar-width: thin` y `scrollbar-color` con
los mismos tokens.

## 3. Tipografía

- **Cinzel variable**, local y con licencia OFL, para la marca y los encabezados:
  sus capitales de inspiración epigráfica dan carácter a las cartelas.
- **Alegreya variable**, local y con licencia OFL, para la lectura y los controles:
  sus minúsculas y cifras mantienen una textura editorial legible. El cuerpo
  base es 16 px con interlineado 1,55; los textos secundarios se mantienen en
  13–15 px con interlineado 1,4–1,55 para fichas, estadísticas y controles.
- **Inconsolata**, local y con licencia OFL, se conserva en indicadores y cifras
  breves. Los archivos de licencia están junto a las fuentes en `public/fonts/`.
- Las fuentes usan `font-display: swap` y tienen alternativas locales. Los subconjuntos latinos y pesos variables cubren las necesidades del producto
  sin peticiones externas. La muestra de Cinzel frente a Cormorant Garamond
  está en `docs/art-exploration/muestras-tipograficas.png`: Cinzel conserva más
  presencia en cartelas pequeñas; Alegreya resulta más cómoda para la lectura.

## 4. Forma y profundidad

- Radios pequeños en controles y paneles. Retratos circulares en la mesa y
  rectangulares en la galería de adversarios.
- Sombra en dos niveles (`--c4-sombra`, `--c4-sombra-suave`), con filo cálido y
  sombra de gabinete; más un reflejo superior (`--c4-reflejo`) en las
  superficies con profundidad.
- Grano en SVG data-URI (`--c4-grano`) en el fondo y el papel de los paneles,
  por debajo del contenido.
- Fondo: luz radial cenital, trama diagonal tenue (`repeating-linear-gradient` a
  105°) y degradado de `--c4-fondo` a `--c4-fondo-2`.
- Iluminación estática con degradados radiales de petróleo, cobre y oro.
  La cabecera recibe un halo cálido sobre el cielo y el pie, otro detrás de
  la ilustración. El cuerpo conserva el ruido SVG original.
- Escenas: capas de fondo CSS a todo el ancho (`cover` centrado) que se
  desplazan con el contenido y se funden por su borde inferior con una máscara
  aplicada solo a la capa de fondo; sin blur, sin `fixed` ni marcos de página.
  Inicio usa `parlor-original.avif` en tema claro y `study-dark-original.avif`
  en oscuro, ambos con respaldo `.webp`, alrededor del panel
  `.hero` centrado; el duelo usa `study-original.avif` en oscuro y
  `study-light-original.avif` en claro, ambos con respaldo `.webp` (título y
  ayuda en crema con sombra oscura sobre la escena); configuración y
  progreso usan `parlor-variant-original.avif` en tema claro y
  `study-sunset-original.avif` en oscuro, ambos con respaldo `.webp`. La
  Academia usa `academia-dia-original.avif` en tema claro y
  `academia-noche-original.avif` en oscuro, ambos con respaldo `.webp` y
  declarados en `--c4-escena-academia` con `image-set` dentro de `@supports`.
  En Inicio, configuración, progreso, Academia y Duelo la capa se ancla arriba
  con `inset: 0 0 auto 0`, `height: 100%` y `max-height: 100svh`; las secciones
  de Academia y Duelo añaden `min-height: 100svh`, de modo que la ilustración
  conserva la misma escala y posición aunque el contenido de la lección o de la
  partida cambie de altura.
  En Inicio (`.escena-inicio::before`) la capa mide como máximo un viewport
  (657,7/900 px a 1440 × 900, 591,3/768 px a 1024 × 768, 922,7/1024 px a
  768 × 1024, 844/844 px a 390 × 844 y 568/568 px a 320 × 568) y permanece
  estable al crecer la portada.
- Pie: `footer-original.webp` (1600 × 533, con alfa; original de 2172 × 724) es
  una banda decorativa de hasta 1000 px con dos racimos de objetos a los lados; la leyenda se
  superpone centrada en el hueco transparente. La jerarquía es: ornamento
  horizontal de `filigrana.svg`, nombre **CONNECT IV** en Cinzel (19–25 px),
  sufijo «Gabinete de estrategia» en Alegreya versalita y lema en cursiva con
  el oro del tema. El pie no tiene barra opaca ni borde superior: el separador
  dorado queda integrado encima con margen negativo contenido y fondo
  transparente para fundirse con `.ambiente` en ambos temas. Hasta 760 px la
  ilustración ocupa todo el ancho y la leyenda queda debajo, centrada y sin
  solapamientos.

## 5. Componentes

### Tablero SVG (`TableroConnect.vue`)
- `viewBox 0 0 700 660`: franja superior para la ficha fantasma y mesa de 7 × 6
  con celda 96 y margen 14. La geometría lógica de huecos, fichas y zonas
  interactivas no cambia.
- Mesa de nogal con veta por capas, marco de latón con bisel y doble filete,
  postes laterales torneados con fuste, anillos, capiteles, basas y remate
  superior de llama y orbe; esquinas de latón, remaches y base de madera
  tallada con filigranas metálicas y medallón central de engranaje.
- Huecos con aro de latón, gradiente radial oscuro, sombra cenital y brillo
  inferior para dar profundidad de cavidad; fichas con volumen, aro, reflejo
  elíptico y marca interior propia (anillo en la humana, rombo en la máquina).
- Los siete controles de columna son placas de latón envejecido con remache
  inferior que enlaza con la columna; al pasar el ratón o enfocar cambian a
  esmalte verde petróleo.
- Columna activa resaltada al pasar el ratón, enfocar o pulsar, con luz
  interior (`--c4-luz-activa`); ficha fantasma translúcida antes de soltar.
- Postes de latón con reflejo metálico de una pasada (`destello-laton` sobre
  `.poste-llama-brillo`, `.poste-remate-brillo` y `.poste-capital-brillo`, con
  `--c4-dur-laton`); los reflejos de la ficha caen con `brillo-caida` durante
  `.ficha.cayendo`.
- Línea ganadora humana: cuatro fichas con `victoria-humana`, halo dorado
  (`halo-victoria`, una pasada que termina en opacidad 0.82) y destello
  secuencial `destello-victoria` (620 ms, retraso `600ms + orden * 150ms` según
  la posición en `linea`). Victoria de la máquina: cuatro fichas
  `victoria-maquina` con halo estático sobrio (`stroke #ad8a70`, opacidad 0.4,
  sin animación ni filtro), sin destello.
- Caída animada solo de la última ficha, con `--c4-dur-ficha` y
  `--c4-curva-caida`; con movimiento reducido no hay animación y el estado es
  estático y visible.
- Encima, siete botones de columna con nombre accesible y navegación con
  flechas. Es la vía de ratón, tacto y teclado.

### Cabecera, arte y retratos
- Cabecera con marca CONNECT IV sobre la cartela V3 (`cartela.webp`) y el cielo
  sepia, que alterna al azar en cada carga entre `sky-original.webp`,
  `sky-coast.webp`, `sky-valley.webp` y `sky-alpine.webp`, navegación principal y
  acciones de sonido y
  apariencia; los retratos de personaje (`personaje-0-original.webp` a
  `personaje-4-original.webp`) y de rival (`rival-0-original.webp` a
  `rival-4-original.webp`) y el resto del arte viven en `public/art/`. Los
  retratos de personaje comparten con los rivales el recorte cuadrado 360 × 360
  y el lenguaje de tarjeta; «Prepara la partida» presenta el panel «Tu
  personaje» justo antes de «Rival» con la misma rejilla de cinco columnas y
  selección por `:has(input:checked)`. La PWA precarga un cielo por defecto, las
  miniaturas de medalla y los AVIF de escena; los cielos alternativos y las
  medallas grandes se cachean bajo demanda.
- Materiales: `.pergamino` usa papel crema con tinta oscura en tema claro y
  pergamino tostado con tinta oscura en tema oscuro; los paneles del duelo (`.panel-jugador`) son verde petróleo con marco dorado y
  texto crema, con las filas de datos y los botones de acción como placas de pergamino.
  El turno vive en `.mesa-juego`, inmediatamente antes de `.mesa-marco`, como placa
  compacta centrada de esmalte verde petróleo, marco de latón y texto crema,
  legible en ambos temas y visible encima del tablero en todos los tamaños; conserva
  la tipografía de título y la animación de puntos de `.estado.pensando::after`.
  Los avisos de ayuda y la sugerencia se agrupan en `.mesa-mensajes`, una fila
  propia de la rejilla `.arena` bajo el tablero (fuera de `.mesa-juego`, para que
  su aparición no desplace los paneles laterales), centrada con
  `width: min(86%, 560px)` y separada por `margin: clamp(12px, 1.5vw, 16px) auto 0`.
  Cada `.aviso` es una placa de esmalte verde petróleo con doble filete de latón,
  borde redondeado y sombra; la amenaza usa burdeos, la victoria un filete dorado
  más luminoso y la sugerencia el icono `pista` en lugar del marcador circular.
  Los chips del duelo y el botón de cerrar son placas pergamino. Las escenas
  ilustradas quedan detrás de esos materiales, que conservan su opacidad y
  contraste en ambos temas.
- Los textos de marca, personajes y retratos están en `src/interfaz/textos.ts`
  (`marca.*`, `personaje.*`, `retrato.*`, `ficha.*`); el retrato rival se asigna por nivel
  con `retratoRival` y el de personaje por la lista `PERSONAJES_HUMANOS` con
  `retratoPersonaje`. La elección de personaje no altera reglas ni dificultad,
  se muestra en Inicio, Configuración y El duelo y determina las condecoraciones
  y el historial propios del personaje activo. El rival de nivel Normal se
  llama «La Mecánica».
- La marca se compone sobre una cartela con engranajes; el icono
  de la PWA (`public/favicon.svg`) comparte mesa verde petróleo, marco de latón
  y fichas roja y oro.

### Cabecera de sección (`CabeceraSeccion.vue`)

- Componente único `src/interfaz/CabeceraSeccion.vue` para Configuración,
  Academia (solo en la vista de índice) y Progreso. Props: `idTitulo`,
  `titulo`, `descripcion` (opcional, por defecto `""`) e `icono`
  (`NombreIconoIlustrado` de `Icono.vue`). Renderiza
  `<header class="cabecera-seccion">` (sin clase `panel` ni animación propia)
  con `<Icono>` a la izquierda y un bloque de texto con `<h1 :id="idTitulo">` y
  `<p v-if="descripcion">`. Los títulos y descripciones y su contrato de
  contenido son los definidos en `docs/PRD.md` («Cabecera de sección» en §7.7).
- Composición y medidas: fila `display: flex; align-items: center` con
  `text-align: left` en el texto, `width: 100%` del contenedor principal de la
  página (el ancho interior de `.escena`, hasta 1180 px), margen superior 0 y
  margen inferior uniforme `margin: 0 auto 28px`. Configuración, Progreso y Academia comparten
  el mismo relleno superior `clamp(14px, 2.4vw, 30px)` (`.escena-clara` en
  Configuración y Progreso y `.escena-academia` en Academia), de modo que la
  distancia superior hasta la cabecera es idéntica a cualquier ancho. Altura mínima de 120 px en escritorio (dentro
  de 115–125 px: icono de 60 px, título Cinzel `var(--c4-fuente-titulo)` en
  `clamp(24px, 2vw, 28px)` / 1,2 en `#f2ddb0` y descripción Alegreya
  `var(--c4-fuente)` de 16 px / 1,45 en `#f9edce` con `max-width: 76ch`).
  A ≤640 px pasa a `min-height: 0`, `padding: 16px 20px`, `gap: 12px`, icono de
  56 px, título en `clamp(20px, 5.5vw, 23px)` y descripción de 15 px, sin
  desbordamiento y sin cambiar el orden icono → texto.
- Material fijo en claro y oscuro (sin variantes por `data-theme` ni
  `prefers-color-scheme`, misma receta que el terciopelo de `.vitrina`): fondo
  opaco `linear-gradient(166deg, #1e504d 0%, #133a39 48%, #0b2728 100%)` con
  textura sutil `var(--c4-grano)` y luz radial superior tenue (`rgba(126, 186,
  172, 0.12)` en `background-blend-mode: soft-light, normal, normal`). Doble
  filete fino de latón envejecido: borde exterior de 1 px
  `rgba(201, 162, 92, 0.85)` y segundo filete interior de 1 px con
  `inset 0 0 0 4px #133a39, inset 0 0 0 5px rgba(201, 162, 92, 0.48)` sobre
  canal de esmalte, más dos esquinas discretas de `esquina.svg` de 17 px en las
  esquinas superior izquierda e inferior derecha (`opacity: 0.72`). Sin
  `separador.svg` inferior, sin rótulos `.etiqueta` de capítulo y sin
  transparencias de fondo. Contraste medido: `#f2ddb0` y `#f9edce` dan 6,82:1 y
  7,81:1 sobre `#1e504d` y 5,61:1 y 6,43:1 sobre el punto más claro de la luz
  superior (`#2a5d58`), por encima de WCAG AA (4,5:1).

### Material de cuero teñido

- Aplicado a cuatro superficies: la barra del menú `.cabecera-barra` en
  `src/interfaz/App.vue` (cuero petróleo), los paneles
  `.protagonistas-panel.personalidades` («Elige tu personalidad») y
  `.protagonistas-panel.adversarios` («Desafía a tus adversarios») de la
  portada en `src/interfaz/App.vue`, y `.ficha-ilustracion` de
  `src/interfaz/FichaPersonaje.vue` (con `.ficha-dialogo-rival
  .ficha-ilustracion` para adversarios). Ningún otro panel o sección usa este
  material y `.ficha-contenido` conserva su superficie y sus textos.
- Recurso único: `public/art/leather.webp` (300 × 300 px con alfa, WebP
  obtenido con `vips webpsave --Q=82 --alpha-q=80 --effort=6` sin redimensionar
  desde `docs/connect-iv-v3/assets/originales/leather-original.png`, original intacto; tamaños y pesos vigentes en
  `docs/art-inventory.md`). El original lleva el grano en el canal alfa y un
  RGB gris claro casi uniforme.
- Propiedades centralizadas en el `:root` base de `src/interfaz/tema.css` (sin
  redefinición en los bloques de tema claro, de modo que el cuero es idéntico
  en claro y oscuro): `--c4-cuero-imagen: url("/art/leather.webp")`,
  `--c4-cuero-tamano: 300px` (tamaño nativo 1:1), `--c4-cuero-mezcla: multiply`,
  `--c4-cuero-luz` (`radial-gradient` elíptico cenital con `rgba(255, 240, 214,
  0.045)` que se desvanece a alfa 0 al 72 %), paradas
  `--c4-cuero-personaje-claro: #26635c`, `--c4-cuero-personaje-fondo: #1f5d56` y
  `--c4-cuero-personaje-oscuro: #15443f` con `--c4-cuero-personaje-degradado`
  (`linear-gradient(165deg, …)` en `0 % / 52 % / 100 %`), y sus equivalentes de
  adversario `--c4-cuero-adversario-claro: #7a2320`,
  `--c4-cuero-adversario-fondo: #6b1c1a` y `--c4-cuero-adversario-oscuro:
  #4a1210` con `--c4-cuero-adversario-degradado`, más `--c4-cuero-texto:
  #f9edce` y `--c4-cuero-texto-suave: #f2ddb0`. Para ajustar volumen o tono
  basta cambiar esas paradas en `tema.css`.
- Receta de fondo en capas: tres imágenes de fondo en orden
  `var(--c4-cuero-imagen), var(--c4-cuero-luz), var(--c4-cuero-degradado)`
  (cada variante fija `--c4-cuero-degradado` a su degradado de personaje o de
  adversario), con `background-color` opaco del tono medio como respaldo,
  `background-repeat: repeat, no-repeat, no-repeat`,
  `background-size: var(--c4-cuero-tamano), auto, auto` (solo la textura se
  repite en mosaico a tamaño nativo con alto proporcional, sin deformación; los
  degradados cubren el panel una sola vez) y `background-blend-mode:
  var(--c4-cuero-mezcla), normal, normal`. La textura multiplica **por encima**
  del degradado y de la luz radial: la iluminación da volumen de luz arriba y
  sombra profunda abajo (media superior frente a inferior ≈ `#265d53` frente a
  `#174740` en petróleo y `#70231f` frente a `#4f1412` en burdeos) sin velar ni
  aplastar el grano. La barra del menú `.cabecera-barra` usa la textura de
  cuero sobre color plano `#1b4a46`, el mismo tono medio de los botones de
  acciones de la cabecera, sin degradado ni luz radial.
- Legibilidad y foco: en los dos paneles de portada (que en claro tenían fondo
  crema) usan `--c4-cuero-texto` los `h3` de `.protagonistas-texto` y
  `.protagonista-nombre`, y `--c4-cuero-texto-suave` los `p` de
  `.protagonistas-texto` y `.protagonista-nivel`, con `--c4-foco: #fff0c4`
  local (mismo valor que `.inicio-academia` y `.vitrina`). Contraste medido en
  prueba sobre la cota superior del píxel más claro para cualquier alineación
  del mosaico (`#2d665e` en petróleo y `#7a2a26` en burdeos): marfil 5,68:1 y
  8,25:1, dorado suave 4,96:1 y 7,20:1 (WCAG AA ≥ 4,5:1 en ambos temas).
  Tipografías, tamaños, marcos de latón, doble filete interior, retratos y
  botones sin cambios. El recurso se precarga en `FIJOS` del service worker.

### Portada (vista Inicio)

La portada de `App.vue` ordena cabecera/hero, «Elige cómo jugar» con ayuda
compacta, «Los protagonistas del duelo», Academia de Estrategia, «La vitrina de
honores.» y el pie existente. Todas las cadenas viven en `textos.ts` bajo
`inicio.*`. El detalle vigente del hero a sangre, la previa animada del tablero
y las portadas ilustradas está en §5.11; las medidas históricas de las rondas
anteriores se conservan en `docs/verificacion.md`.

- **Hero e indicadores**: `.escena-inicio .hero` ocupa el ancho completo sobre
  la escena día/noche de portada con fundido inferior; el contenido editorial
  vive en una columna de hasta 660 px a la izquierda, alineada arriba, sobre un
  velo horizontal oscuro
  que se desvanece hacia la mitad, sin panel de pergamino opaco. `.hero-duelo`
  muestra dentro de la columna los dos medallones de 46 px y los nombres
  vigentes; a ≤980 px la escena es una banda superior sobre fondo oscuro y el
  contenido se apila debajo. La lista `.hero-indicadores` (`aria-label` «El
  gabinete en cifras») agrupa cinco `.hero-indicador` con cifra en Cinzel
  dorada, etiqueta en versalitas y separadores verticales de latón: 5
  personalidades, 5 adversarios, 4 modos, 8 tratados y 8 condecoraciones,
  derivadas del dominio. A ≤560 px pierde los separadores y reduce tamaño.
- **Modalidades y ayuda**: mismas cuatro tarjetas `.modo` con
  `.modo-descripcion` a 15 px/1,55. «Cómo se juega» vive dentro de
  `.inicio-previa`, en la columna editorial de «La mesa en juego»: subtítulo
  `.como-jugar-titulo`, filete superior y las tres reglas a 15 px/1,55 con
  marcadores numerados de 20 px en una columna.
- **Protagonistas**: dos `.protagonistas-panel` simétricos (582 × 335,1 px cada
  uno a 1440 × 900) con `grid-template-rows: auto 1fr auto`, cabeceras y
  descripciones centradas con `min-height: 75px`. Cinco retratos por panel en
  `.protagonistas-lista` (5 columnas; 3 a ≤560 px) de 95,2 × 95,2 px, alineados
  en y y por columnas entre paneles. Los botones «Elegir personaje.» y «Elegir
  adversario.» están en `.protagonistas-pie`, centrados bajo los retratos
  (190 px de ancho), y abren Configuración. La selección usa el distintivo
  `.protagonista-distintivo` (sello circular verde petróleo con marca de
  verificación, `aria-hidden="true"`) en la esquina superior derecha de
  `.protagonista-marco`, el texto `.sr-only` «Seleccionado» y la clase
  `.seleccionado` en el `<li>`, sin inputs ni otro mecanismo de selección. El
  panel tiene superficie diferenciada (mezcla de `--c4-fondo` y `--c4-superficie`), doble filete de latón interior y sombra interna; en esos paneles ese fondo de superficie queda sustituido por el material de cuero teñido descrito arriba (petróleo en personalidades y burdeos oscuro en adversarios) en ambos temas. A ≤1024 px se apilan.
- **Academia**: bloque `.inicio-academia` de 1180 × 377,8 px a 1440 × 900 con
  columnas `0.78fr / 1.22fr` (652,7 px para la colección), materiales oscuros,
  latón, `esquina.svg` y `separador.svg`. Las cuatro portadas WebP originales
  (600 × 800, 3:4; `PORTADAS_ACADEMIA`) miden 151,2 × 201,6 px, comparten base
  (y = 1908,4 a 1440) con `grid-template-rows: 1fr auto` y `align-self: end`;
  `.inicio-tratado-numero` tiene 24 px de ancho fijo y `.inicio-tratado-titulo`
  reserva `min-height: calc(1.25em * 3)`, de modo que números y títulos quedan
  alineados en y (1923,4) aunque cambie la longitud. `.inicio-tratados::before`
  añade un resplandor cálido discreto (radial ámbar 0,2 → 0,07 → transparente,
  `inset: -14% 0`, `z-index: -1`); el `inset` horizontal es 0 para no desbordar
  a 1024 px. La acción «Entrar en la Academia.» abre la vista Academia; los
  tratados no enlazan a su lección concreta porque `Academia.vue` no expone
  prop ni ruta para abrirla. A ≤1024 px pasa a una columna y a ≤760 px las
  portadas pasan a 2 columnas (2 + 2 filas); el hover de los libros eleva 4 px.
- **Vitrina de honores**: reutiliza `VitrinaLogros.vue` dentro de `.vitrina`
  (1180 × 371,2 px a 1440 × 900) con marco de madera oscura y latón envejecido
  (gradientes, `--c4-grano`, `esquina.svg` de 20–26 px), interior
  `.vitrina-cuerpo` (1158 × 349,2 px) de terciopelo verde petróleo con luz
  cálida superior, sombras interiores y filete de latón. Encabezado
  `.vitrina-titulo` en `clamp(19px, 2.2vw, 28px)` y subtítulo
  `.vitrina-subtitulo` en `clamp(14px, 1.3vw, 16.5px)`; el contador
  `.inicio-honores-contador` y el botón «Consultar mi progreso.» viven en el
  slot `pie` (`.vitrina-pie`), centrados sobre un filete de latón
  (`border-image`). El `.vitrina-contador` interno se oculta en portada. La
  identidad es oscura fija en ambos temas; las ocho medallas conservan
  ilustración, estados (desbloqueada a color; bloqueada con su ilustración
  plateada propia y candado),
  rejillas por container queries y tooltips (`role="tooltip"`,
  `aria-label`/`aria-describedby`, visibles con hover y `:focus-within`),
  comprobados el primero y el último dentro del viewport y de la vitrina
  (x 162–311,6 y 1096,2–1278 dentro de 130–1310 a 1440). Las condecoraciones
  conseguidas reciben el reflejo `inicio-halo` de una pasada.
- **Responsive y movimiento**: ≤1024 px protagonistas y Academia a una columna;
  ≤980 px hero a una columna; ≤760 px ayuda a una columna y tratados a 2
  columnas; ≤560 px protagonistas en 3 columnas, indicadores sin separadores y
  botones de Academia y honores a ancho completo. Sin desbordamiento horizontal
  en 1440, 1024, 768, 390 y 320 px. `aparicion` escalonada incluye
  `.protagonista` e `.inicio-tratado`; `inicio-halo`, el resto de animaciones y
  el hover se anulan con `prefers-reduced-motion` (`App.vue` y
  `VitrinaLogros.vue`).

### Botones y controles
- Materiales compartidos en `tema.css`: `--c4-esmalte-*` (verde petróleo),
  `--c4-burdeos-*` (acción destructiva), `--c4-laton-*` (marcos y remaches) y
  `--c4-pergamino-*` (placas secundarias).
- Primario: placa de esmalte verde petróleo con texto marfil, marco de latón
  fino, reflejo interior y sombra de profundidad; hover con brillo y elevación
  de 1 px, active hundido.
- Secundario: placa de pergamino envejecido con tinta oscura y borde de latón
  gastado; el hover enciende el verde petróleo. Fantasma: sin fondo para
  acciones de cierre.
- Destructivo: placa de esmalte burdeos con marco de latón; se usa en salir del
  duelo y en confirmar una partida nueva.
- Navegación superior: placas grabadas sobre barra verde petróleo; la vista
  activa es una placa de esmalte con marco de latón.
- Selectores y pestañas: placas grabadas pequeñas (`segmentado`, modos y
  niveles); la selección se marca con esmalte, borde y `aria-pressed` o
  `:has(input:checked)`, no solo con color.
- Interruptores: mecanismo físico con pista metálica estriada, marco de latón
  y émbolo desplazable; checked pasa a esmalte verde con marco dorado.
- Botones de icono de 42×42 con marco metálico (44×44 los de sonido y
  apariencia de la cabecera); hover, active, focus visible y
  disabled diferenciados. El foco usa `--c4-foco` con 2–3 px de contorno.
- Microinteracciones (`App.vue`): pulsación mecánica de botones, placas y
  tarjetas (hundido de 1 px y sombra interior), iluminación tenue de controles
  activos (navegación, segmentados, tarjeta seleccionada, interruptor y panel
  activo) con `--c4-luz-activa`, y transición de vista `vista-entrar` con
  desplazamiento vertical de 6 px.

### Iconografía
- `Icono.vue` centraliza la iconografía: `ICONOS_ILUSTRADOS` asocia los 21
  nombres con sus ilustraciones originales en latón envejecido, grabado
  ornamental y detalles de esmalte verde petróleo, servidas en WebP de
  128 × 128 px con alfa y margen homogéneo (`public/art/icono-*.webp`, trazadas
  con `rutaPublica`). Se renderizan como `<img>` con `alt=""`,
  `aria-hidden="true"` y `object-fit: contain`, usando la misma imagen en claro
  y en oscuro (sin variantes por tema ni recolorado CSS); en botones
  secundarios sobre pergamino llevan una sombra suave mínima para separarse.
- Correspondencia: navegación (inicio, jugar, academia, progreso,
  configuración); estados de cabecera (`sonido`/`silencio` y apariencia según la
  preferencia real `apariencia`: `claro`, `oscuro` o `auto`); hero (`jugar`,
  `configuracion` y `continuar` en la reanudación); protagonistas
  (`personaje` y `adversario` en cabeceras de sección y botones de elegir);
  modalidades (`clasica`, `rapida`, `mejor_de_tres` y `entrenamiento` en las
  tarjetas de Inicio y en la selección de Configuración); cabeceras de sección
  `CabeceraSeccion` (`configuracion`, `academia` y `progreso`, pasados por la
  prop `icono`); Academia (libro en el botón de volver al índice desde la
  lección y en los accesos); progreso (medalla estrella en la cabecera común,
  estado vacío y consulta desde honores); ficha narrativa (`cerrar`,
  `anterior`, `siguiente` y `confirmar` en «Elegir personaje.» /
  «Elegir adversario.»).
- Proporciones: menú de 24 px (en navegación y estados de cabecera), botones
  del hero de 26 px, botones generales con icono de 22 px,
  cierre y navegación de ficha de 28 px dentro de sus botones circulares de
  46 px de esmalte con marco de latón, cabeceras de bloques y tarjetas de
  40–44 px (48 px en el estado vacío de Progreso), cabeceras comunes
  `CabeceraSeccion` de 60 px en escritorio y 56 px a ≤640 px, y modos de 28 px
  dentro del medallón
  circular `.modo-emblema` de 38 px de Inicio. Los botones conservan su
  `min-height` y alinean verticalmente icono y texto; no todos los botones
  llevan icono (la navegación de lecciones y la gestión de partida priorizan
  el texto).
- Los cuatro modos de la portada conservan su medallón circular de esmalte
  verde petróleo con marco de latón albergando la nueva ilustración.
- Quedan en SVG en línea (`currentColor`, 24 px de lienzo) solo cuatro
  recursos sin ilustración entregada: `deshacer`, `pista` y `reiniciar` en la
  gestión del duelo y `flecha` en la fila compacta de acción de cada libro de
  la Academia.

### Gráficos y condecoraciones
- Fila de cifras de progreso con partidas, victorias, porcentaje de victorias,
  mejor racha, racha actual, duración media (solo cuando hay partidas con
  duración mayor que cero) y partidas con ayudas; se derivan de
  `estadisticas` y reutilizan los textos `progreso.*` existentes.
- Donut de resultados, línea de evolución, barras por dificultad y actividad de
  14 días, en SVG y CSS a partir de datos reales; sin librerías.
- Ocho medallas victorianas con ilustración original propia en
  `MedallaLogro.vue`: Primera victoria, En racha, Rival domado, Cabeza fría,
  Maestro de la máquina, A pulso, Veterano y Serie ganada. La lista enlaza la
  miniatura transparente de 192 × 230 px desde `IMAGEN_MEDALLA_LISTA` y el modal
  de desbloqueo enlaza la de 400 × 480 px desde `IMAGEN_MEDALLA`; la imagen es
  decorativa (`alt=""`) y en la lista se muestra a 96 px de ancho con proporción
  5:6, mientras que en el modal ocupa hasta 196 px de ancho.
- Las desbloqueadas lucen la ilustración a color completo. Las bloqueadas usan
  su propia ilustración plateada (`IMAGEN_MEDALLA_BLOQUEADA_LISTA`, servida
  desde `public/art/medalla-<nombre>-bloqueada-lista.webp`), opacidad 0.94 y un
  candado pequeño sobre una placa discreta en la esquina superior izquierda,
  que no tapa el emblema; no se aplica filtro CSS de desaturación. El fondo de
  la tarjeta pasa a discontinuo y el estado se refleja siempre en texto.
- Panel «Historial reciente» (`App.vue`): filas en retícula de seis columnas
  (chip de resultado, nivel, modo, fecha, duración y movimientos) con cabecera
  en versalitas Cinzel; filtro con `segmentado` (Todas, Victorias y Derrotas) y
  paginación con botones `secundario` de 44 px e indicador «Página X de Y» en
  Inconsolata; los cambios de página y filtro se anuncian en la región viva
  global y el filtro sin coincidencias muestra «No hay partidas con este
  resultado.». Hasta 760 px las filas pasan a flujo con etiquetas visibles de
  duración y movimientos; conserva pergamino, latón y esmalte.
- Los detalles de integración y la conservación de las fuentes PNG están en
  `docs/connect-iv-v3/README.md`.

### Vitrina de condecoraciones del duelo
- Pieza `src/interfaz/VitrinaLogros.vue`, integrada en la vista del duelo de
  `src/interfaz/App.vue`: ocupa una fila propia de la rejilla `.arena`
  (`grid-area: vitrina`), debajo del tablero y antes del separador ornamental
  del pie. En escritorio vive en la columna central, centrada bajo el tablero;
  en pantallas estrechas (hasta 760 px) ocupa su propia fila entre el tablero y
  los paneles de jugador (`"tablero tablero" / "vitrina vitrina" /
  "humano rival"`), sin desbordamiento.
- Mide el ancho del SVG del tablero (`86%` de la columna, máximo 602 px) y se
  centra bajo él, con margen vertical `clamp(22px, 2.6vw, 34px)` arriba y
  `clamp(28px, 3.8vw, 46px)` abajo. El acabado es el esmalte verde petróleo
  texturizado y el marco de latón de los paneles laterales: grano `--c4-grano`,
  luz superior, degradado `#1e504d → #133a39 → #0b2728`, borde y filetes
  interiores de latón `rgba(201, 162, 92, …)` y sombra de gabinete; conserva
  las esquinas de latón (`/art/esquina.svg`, 17 × 17 px), sin tarjetas
  individuales por medalla. Título en crema `#f2ddb0`, contador en oro
  `#e2bd72`, foco `#fff0c4` y halo `#d9b46a`.
- Encabezado «Condecoraciones» en Cinzel versalita de 11,5 px entre filetes de
  latón y contador real `desbloqueados / total` en Inconsolata. La vitrina
  declara `container-type: inline-size` y adapta la rejilla a su ancho real de
  contenido con container queries: `8 × 1` desde 500 px, `4 × 2` entre 350 y
  499 px y `2 × 4` por debajo de 350 px; la media query propia de 760 px se
  retiró. El tamaño de la medalla y las separaciones son fluidos con `clamp()`
  y unidades `cqi` de la vitrina (medalla de 44 a 88 px según configuración y
  proporción 5:6; separación horizontal de 4 a 16 px y vertical de 8 a 16 px).
- Ocho medallas: las desbloqueadas lucen su ilustración a color; las bloqueadas
  usan su ilustración plateada propia
  (`medalla-<nombre>-bloqueada-lista.webp`), opacidad 0.92 y un candado SVG
  sobre placa circular crema con borde de latón en la esquina superior
  izquierda. El estado y el progreso (`valorLogro` frente a la meta) se muestran
  en texto dentro del tooltip.
- Tooltip `.vitrina-tooltip` por ficha (nombre, descripción, estado y
  progreso), con fondo de pergamino, borde de latón y transición
  `--c4-dur-micro`; aparece al pasar el ratón y al recibir foco (`:hover` y
  `:focus-within`), y las fichas de los extremos alinean su tooltip al borde
  para no desbordar.
- Resplandor dorado breve (`.resplandor`, `resplandor-vitrina` +
  `brillo-vitrina`, `--c4-dur-celebracion` = 1100 ms) sobre halo y medalla
  cuando un logro nuevo queda visible: se dispara al cerrar los diálogos de la
  partida, nunca al cargar logros persistidos ni mientras el diálogo de
  desbloqueo está abierto, y se limpia al cambiar de vista.
- Reutiliza `logrosVista` y `logrosDesbloqueados` de `App.vue` e
  `IMAGEN_MEDALLA_LISTA` de `MedallaLogro.vue`; no añade lógica de dominio. El
  tooltip conserva el pergamino de los tokens `--c4-papel-*` (crema con tinta
  oscura en claro y tostado en oscuro) y respeta `prefers-reduced-motion`: se
  anulan las animaciones del halo y la medalla y se oculta el halo, mientras el
  contenido, las medallas y el tooltip siguen disponibles.
- **Reutilización en la portada**: el componente envuelve su contenido en
  `.vitrina-cuerpo`, acepta las props opcionales `titulo` (por defecto
  `progreso.logros`) y `subtitulo` (vacío por defecto) y un slot opcional `pie`
  que solo se renderiza si se pasa (`.vitrina-pie`). La portada aplica su
  variante victoriana descrita en «Portada (vista Inicio)» sin alterar el
  comportamiento de la vitrina del duelo.

### Academia de Estrategia
- **Concepto**: `src/interfaz/Academia.vue` presenta la Academia como una
  biblioteca victoriana de estudio, una estancia más del mismo universo: un
  índice de ocho volúmenes con portada precedido por la cabecera común
  `CabeceraSeccion.vue`, una lección editorial con cabecera
  compacta y un taller con un único tablero protagonista en dos fases. La
  escena de fondo es `academia-dia-original.avif` en claro y
  `academia-noche-original.avif` en oscuro, definidas en `--c4-escena-academia`
  de `tema.css` (WebP base e `image-set` AVIF/WebP bajo `@supports`); la capa
  mide siempre el alto del viewport (`100svh`), se ancla arriba y se funde por
  su borde inferior con la máscara de `.escena`, sin depender de la altura del
  contenido. El índice no muestra párrafo introductor, rótulo de capítulo,
  subtítulo ni franja de título de índice: solo la cabecera común, las ocho
  portadas y la invitación a practicar.
  Cada tratado tiene una identidad cromática propia definida en `tema.css` y
  aplicada como acento en su sello, numeración romana, cartelas de conceptos,
  filetes, principio, conclusión, etiqueta de ficha, número de la cartela del
  índice y estado informativo de la práctica; no son temas independientes ni
  alteran botones o estados semánticos.
- **Índice de volúmenes**: la cabecera `CabeceraSeccion.vue` y la colección
  ocupan el ancho del contenedor principal de la página (100 % del ancho
  interior de `.escena`, hasta 1180 px), y la invitación a practicar conserva
  840 px. Entre la cabecera y la colección solo media el margen inferior de
  28 px de la cabecera, el mismo espaciado que entre la cabecera y el primer
  bloque de Configuración y Progreso. La colección vive en
  `<section class="academia-indice" :aria-label="texto('academia.indice')">`
  sin franja visible de cabecera (conserva el nombre accesible «Índice de
  lecciones») y su `<ul class="academia-catalogo">` usa `max-width: none;
  margin: 0; padding: 0;` (también en los cortes de ≤960 px y ≤380 px, sin
  `max-width` propio que lo desalinee de la cabecera). La rejilla dispone ocho
  botones `.libro` (cuatro por fila en escritorio) con la portada a color
  (`<img alt="" width="600" height="800">`, sin texto
  incrustado) y una cartela HTML inferior en pergamino con filete de latón:
  número romano en medalla, título en Cinzel, resumen breve en Alegreya y la
  acción permanente «Abrir lección →». El número de la cartela usa el acento del
  tratado. No hay estantería estriada ni tarjetas
  genéricas: el libro es el control y la cartela es una etiqueta de colección.
  La rejilla pasa de cuatro columnas a dos desde 960 px y a una desde 380 px,
  con ancho máximo por volumen para no depender de medidas fijas de escritorio.
  Al pasar el ratón o recibir foco, la portada se eleva 5 px con sombra más
  profunda y la flecha avanza 3 px; con movimiento reducido la elevación se
  anula y el foco conserva contorno visible. Los cuatro originales normalizados
  viven en `docs/connect-iv-v3/assets/originales/` y los WebP servidos en
  `public/art/`.
- **Cabecera y lectura**: la lección sustituye la cabecera común del índice por una
  cabecera editorial compacta sobre velo del tema con miniatura de la portada
  (mismo WebP de 600 × 800 px, `alt=""`, de 44 a 62 px de ancho y proporción
  3:4), sello «Academia de Estrategia · Lección N» con la numeración romana en el
  acento del tratado, título, resumen como contexto didáctico, acceso al índice y
  ornamento de `separador.svg` en la cabecera. La altura se mantiene: 139,6 px en
  1440 × 900 frente a 138,6 px de la cabecera anterior; a 390 × 844 la miniatura
  va junto al título y la cabecera mide 259,6 px. La composición editorial de la
  lección tiene 1180 px y dos columnas independientes en escritorio: a la
  izquierda la ficha didáctica (`.academia-lectura`, con prosa de 68ch), con
  etiqueta «Ficha didáctica», fila de `leccion.conceptos` como cartelas, filete
  ornamental con `separador.svg`, capitular ilustrada en el primer párrafo
  (`capitular-{a,e,n,t,u}-original.webp`, 256 × 256, con el texto completo en
  `.sr-only` y alternativa tipográfica CSS si faltara la imagen) y principio
  estratégico como anotación ligera (regla lateral y fondo tenue, sin marco
  completo); a la derecha la conclusión práctica (`.academia-conclusion`) con
  título y filete en el acento del tratado. Se conservan las dos columnas
  lectura/conclusión; por debajo de 1200 px la ficha pasa a una columna y, por
  debajo de 980 px, todo se apila con orden
  cabecera, lectura, taller, conclusión y navegación. El cuerpo es de 16,5–18 px
  con interlineado 1,65.
- **Tablero único y fases**: `.academia-taller` reúne las pestañas ARIA
  «Demostración» y «Práctica» (`role="tablist"`, `aria-selected`, navegación con
  flechas, Inicio y Fin) y un solo `TableroConnect`. En escritorio el tablero
  ocupa la misma columna que en la partida convencional
  (`minmax(410px, min(58%, 112svh - 276px))`) con el envoltorio de hasta 700 px
  y el padding lateral del 7 % de `TableroConnect`, y el contenido de la fase se
  sitúa a su derecha; por debajo de 980 px se apilan pestañas, tablero y fase.
  La demostración se gobierna con `irAPasoDemo(n)`, que reconstruye el tablero y
  la guía con el motor (`tableroDeSecuencia`, `soltar` y `turnoDeTablero`), sin
  duplicar reglas; cualquier salto deja tablero y guía consistentes. Los
  controles son «Anterior» (deshabilitado en el paso 0), el botón primario
  «Siguiente paso», que al completar pasa a «Practicar lo aprendido», y
  «Reiniciar» siempre visible. El indicador segmentado
  `.academia-demo-indicador` ofrece un botón numerado por paso con
  `aria-current="step"`, `aria-label` «Ver el paso n de total» y selección
  directa; el texto muestra «Paso n de total» y «N pasos» al inicio. No hay
  reproducción automática. El contenido de fase se alinea arriba
  (`align-self: start`) con `padding-block` y reserva `min-height` de 5,4em en el
  texto de demostración y 7,8em en el mensaje para no saltar; cuando la columna
  de fase mide ≤430 px (container query `academia-fase`, que cubre móvil y
  1024 px) los controles pasan a una rejilla estable (primario arriba,
  Anterior/Reiniciar debajo) y los segmentos caben en una fila incluso a 320 px
  con 9 pasos. Medido
  en 1440 × 900: cabecera de fase en 1035,6 px, indicador en 1105,8 px y pie de
  controles en 1254,3 px en los pasos 0, 1 y 7; práctica inicial y resuelta con
  cabecera en 1035,6 px y controles en 1300,1 px; SVG del tablero en 1039,8 px en
  todos los pasos y fases. Cada fase conserva su estado al alternar: la
  demostración mantiene su paso y el ejercicio su selección, mensaje y pista. Al
  completar la demostración se ofrece la acción principal «Practicar lo
  aprendido», que pasa a la pestaña de práctica con el ejercicio listo;
  «Repetir la demostración» queda como secundaria. La práctica conserva
  «Comprobar» como primaria, «Pista» y «Ver solución» como secundarias y
  «Reiniciar» como fantasma. Los mensajes usan el texto de estado como respaldo
  del color.
- **Guía visual opcional**: `TableroConnect` acepta la prop `guia` (nula por
  defecto) con `columnas` (central, recomendada o estudio), `celdas` (objetivo,
  amenaza, apoyo o apilada), `lineas` (potencial, amenaza, direccion o vertical)
  y `numerarFilas`. Todo el marcado es SVG `aria-hidden` y no altera el tablero
  convencional cuando no se pasa la prop; sin `guia` se conservan `viewBox` y
  geometría. La Academia deriva las anotaciones del estado real del tablero y de
  los datos didácticos: `jugadasGanadoras` (en `src/academia/ejercicios.ts`)
  devuelve casilla de caída y línea ganadora; `direccionesDeConexion` devuelve
  las cuatro líneas que cruzan la última ficha humana; `amenazasApiladas`
  devuelve la casilla apilada sobre el objetivo y la línea vertical entre ambas.
  La lección I conserva las columnas centrales 2–4 y añade cuatro líneas
  `direccion` tras la jugada humana; la II mantiene las dos amenazas simultáneas
  numeradas; la III añade la casilla `apilada` encima del objetivo y la línea
  `vertical` entre ambas, además del `apoyo` existente, en demostración y en
  práctica con pista (la posición inicial de la demostración no produce amenaza
  apilada según el motor; la práctica con pista sí); la IV numera las filas 1–6
  desde la base, pinta las pares con círculo relleno y las impares con aro
  discontinuo, destaca la fila que contiene la celda objetivo, amenaza o apilada
  y sitúa el objetivo de la práctica en la fila real de caída (`alturaColumna`).
  Las anotaciones aparecen con la animación breve `guia-aparecer`, anulada con
  movimiento reducido. En práctica la guía de solución solo aparece con la pista
  y nunca antes, para no revelar la respuesta; al resolver se limpia y queda el
  resaltado de la línea ganadora.
- **Materiales y movimiento**: los paneles reutilizan los materiales `.pergamino`
  con pergamino crema en claro y tostado en oscuro, filete de latón, esquinas de
  24 px y sombra de gabinete. Las transiciones usan `--c4-dur-micro` y la caída
  de ficha sus tokens; las animaciones `academia-entrada` y `academia-realce` y
  el cambio de contenido de fase con `:key="fase"` se anulan con
  `prefers-reduced-motion: reduce`, sin ocultar contenido ni estados. Los
  mensajes se anuncian en regiones vivas (`role="status"`); no hay animaciones
  infinitas propias ni se añade sonido. Se conservan las mismas portadas, la
  anchura de 840 px de la invitación a practicar, la lección de 1180 px, la
  cabecera común y la colección al ancho del contenedor principal (hasta
  1180 px), el taller con el tablero en la
  misma columna y el SVG de 588,6 × 554,9 px a 1440 × 900 igual que la partida
  convencional, 602 px a 768 × 1024 y 311,3 px a 390 × 844 igual que el juego,
  sin desbordamiento horizontal a 768, 390 y 320 px; la capa de escena de Academia
  y `min-height: 100svh` permanecen intactas.

### Celebración y presentación de desbloqueo
- **Victoria humana** (`App.vue`): capa `.celebracion-victoria` superpuesta al
  marco del tablero sin velo ni modal, cartel ornamental «Victoria» sobre la
  zona superior del marco y 14 partículas doradas deterministas de 2–5 px con
  animación finita de una pasada; suena `victoria`. `DURACION_CELEBRACION_MS`
  fija la duración en 2400 ms.
- **Victoria de la máquina y empate**: sin capa de celebración, cartel,
  partículas ni destello; en la victoria de la máquina suena `derrota` y el
  diálogo de resultado se abre directamente.
- **Presentación de desbloqueo**: solo se dispara desde `nuevosLogros` al
  terminar una partida real, nunca al cargar; si hay varios logros se encolan.
  Modal `.dialogo.desbloqueo.panel.pergamino` con `role="dialog"`,
  `aria-modal="true"`, `aria-labelledby="titulo-desbloqueo"` y `tabindex="-1"`;
  el foco va al diálogo al abrir y al siguiente, y se cierra con «Continuar» o
  `Escape`; el fondo `.arena` y la cabecera quedan `inert`. Contiene overline
  «Nueva condecoración», «Distinción honorífica», la medalla
  (`IMAGEN_MEDALLA`), halo cálido `.desbloqueo-halo`, aparición progresiva
  `.desbloqueo-medalla` (560 ms), destello diagonal `.desbloqueo-destello` con
  máscara de la medalla (820 ms, retraso 250 ms), nombre y descripción en HTML
  (`logro.<id>` y `logro.<id>.desc`) y botón primario «Continuar». Claves en
  `textos.ts`: `desbloqueo.etiqueta`, `desbloqueo.distincion` y
  `desbloqueo.continuar`; suena `recompensa`.
- **Secuencia de cierre**: celebración → presentación de desbloqueo en cola →
  diálogo de resultado existente. El temporizador de celebración se limpia al
  iniciar, reiniciar, abandonar, deshacer, continuar o desmontar.
- **Sonido**: `recompensa` añade tres notas `triangle` (659.25, 783.99 y
  987.77 Hz), con inicio cada 0.12 s, duración 0.32 s y volumen 0.13; respeta
  `sonidoActivo` (apagado no construye `AudioContext`). `victoria` conserva
  sus cuatro notas y añade una nota grave `triangle` de 0.42 s; todos los tonos
  duran como máximo 0.8 s.

### 5.11 Alineación con Jade VI (2026-12-29)

- **Ficha narrativa** (`src/interfaz/FichaPersonaje.vue`): diálogo modal centrado
  de hasta 860 px, doble columna al 50 % en escritorio (ilustración sobre panel verde
  petróleo para personalidades y burdeos para rivales; narrativa sobre la
  superficie del tema) y una columna a ≤760 px. Usa los tokens de CONNECT IV
  (`--c4-esmalte-*`, `--c4-burdeos-*`, `--c4-laton-*`, `--c4-superficie`,
  `--c4-texto`, `--c4-acento-3`), `esquina.svg` en las cuatro esquinas,
  `separador.svg` entre dificultad y biografía, cierre circular centrado en el
  borde superior (`icono-cerrar`) y dos botones laterales circulares que
  sobresalen de los bordes para navegar (`icono-anterior` e `icono-siguiente`,
  sin volteo CSS, limitados al grupo de personalidades o de adversarios). El
  botón «Elegir personaje.» / «Elegir adversario.» replica el acabado primario
  del juego dentro del componente (esmalte verde petróleo, borde de latón,
  relieve, hover, pulsación y foco visible) y antepone `icono-confirmar`. La ilustración
  de las diez figuras es su ficha de cuerpo entero entregada (1024 × 1536 con
  transparencia, sin marco ni fondo; `ficha-personaje-*` y `ficha-rival-*`); el
  retrato cuadrado 360 × 360 queda como respaldo en `fichas.ts`. El panel
  `.ficha-ilustracion` usa el material de cuero teñido (petróleo en personajes
  y burdeos oscuro en adversarios) descrito en «Material de cuero teñido»,
  mientras `.ficha-contenido` conserva la superficie del tema.
- **Portada**: el hero es una escena a sangre (`parlor-original` /
  `study-dark-original`) con fundido inferior; el contenido editorial se sitúa
  a la izquierda (columna de 660 px, alineada con las secciones y arriba del
  hero) sobre un velo
  horizontal oscuro en `.escena-inicio::after` que arranca en el borde
  izquierdo de la sección y se desvanece hacia la mitad, de modo que los
  personajes y el tablero de la ilustración quedan visibles. Dentro de la columna, `.hero-duelo` muestra los
  dos medallones de 46 px y los nombres de los protagonistas vigentes. A
  ≤980 px la escena es una banda superior sobre fondo oscuro y el texto se
  apila debajo. La previa del tablero vive en `.inicio-previa`, dentro de
  «Elige cómo jugar», con una partida de ejemplo determinista (`JUGADAS_PREVIA`,
  10 jugadas legales) animada con la caída de ficha de `TableroConnect`; vive en
  `TableroPrevia.vue`: el SVG pesado se monta una vez vacío y estático y las
  fichas se superponen como SVG ligeros con el mismo dibujo que las del juego
  (mismos gradientes, aro, reflejo, anillo en cobre y rombo en oro), sin
  re-renderizar el tablero. La animación espera a que el observador confirme
  que la previa está en pantalla. Se pausa fuera de pantalla y con la pestaña
  oculta, no avanza con movimiento reducido y limpia el temporizador al
  desmontar. Sin observador, la previa queda estática. La Biblioteca muestra
  los ocho tratados en dos filas de cuatro, con acceso directo a cada lección y sus ocho portadas ilustradas
  (portada provisional con número romano solo como respaldo). La vitrina nombra
  al personaje activo. Las cuatro parejas
  día/noche ya sustituyen a las escenas servidas anteriores con composición
  idéntica: portada (`parlor-original`/`study-dark-original`), duelo
  (`study-light-original`/`study-original`), Academia
  (`academia-dia-original`/`academia-noche-original`) y Progreso/Configuración
  (`parlor-variant-original`/`study-sunset-original`). El resto del arte está
  solicitado en `docs/art-exploration/image-prompts-chatgpt.md`.
- **Academia**: identidad cromática propia de los tratados V–VIII en
  `tema.css` (`--c4-academia-defensa`, `-iniciativa`, `-finales`, `-analisis` y
  variantes `-papel`), con contraste AA comprobado en `tema.test.ts`. La
  capitular del primer párrafo usa las cinco ilustradas recibidas (`a`, `e`,
  `n`, `t`, `u`); la tipográfica CSS queda como respaldo. Los paneles del duelo
  usan los diez medallones con alfa (`medallon-<id>-original.webp`, 448 × 448)
  y las condecoraciones bloqueadas usan su arte plateado propio.
- **Cabecera y navegación**: la cartela usa la geometría de Jade VI
  (`width: min(430px, 70vw, 36vh)`, proporción `442 / 236` y relleno vertical
  `clamp(0.5rem, 1vw, 0.85rem)`); la imagen de la cartela fija también
  `aspect-ratio: 442 / 236` para que la proporción más ancha de `cartela.webp`
  no reduzca la altura total de la cabecera, y amplía el emblema un 6 % con
  `transform: scale(1.06)` sin cambiar el alto de la cabecera. La barra interior ocupa hasta 1180 px con
  `min-height: 54px` y `padding-block: 5px`; la navegación sigue el orden
  Inicio, Jugar, Academia, Progreso y Configuración con botones de 44 px de
  alto. Los botones de sonido y apariencia se sitúan a la derecha dentro de la
  barra interior, en 44×44 con el acabado de la referencia, y se recolocan en
  ≤960 px y ≤760 px. Los diálogos de la partida se elevan con
  `.vista:has(.velo)` (z-index 70) para quedar por delante de la cabecera y el
  menú sin perder el contexto de apilamiento de `.escena`. En Configuración,
  las tarjetas de personaje y rival son botones que abren su ficha narrativa;
  la selección solo cambia al confirmar «Elegir personaje.» o «Elegir
  adversario.», con estado actual en `aria-pressed`.
- **Foco**: los diálogos modales atrapan el foco con `foco.ts` y devuelven el
  foco al origen al cerrarse; la ficha marca `inert` la cabecera, el contenido,
  el pie y el enlace de salto.

## 6. Movimiento

| Token | Valor | Uso |
|---|---|---|
| `--c4-dur-micro` | 140 ms | Hover y estados |
| `--c4-dur-entrada` | 220 ms | Entrada de vista |
| `--c4-dur-progreso` | 320 ms | Gráficos y progreso |
| `--c4-dur-panel` | 340 ms | Diálogos |
| `--c4-dur-ficha` | 330 ms | Caída de ficha |
| `--c4-dur-celebracion` | 1100 ms | Celebración |
| `--c4-dur-laton` | 1500 ms | Reflejo metálico de latón de una pasada (colapsa a 0.01ms con reduce) |

Curvas: `--c4-curva` para transiciones de interfaz y `--c4-curva-caida` para la
caída de ficha.

`DURACION_CELEBRACION_MS` (`App.vue`) fija en 2400 ms la celebración de victoria.
`--c4-luz-activa` ilumina el interior de controles activos. La coreografía de
entrada usa `vista-entrar` (translateY de 6 px) y `aparicion` progresiva en
paneles, tarjetas, KPIs y medallas con retrasos escalonados hasta 175 ms; en la
portada incluye `.protagonista` e `.inicio-tratado`. `inicio-halo` recorre de
una pasada las condecoraciones conseguidas. No hay animaciones infinitas
nuevas: solo persiste `.estado.pensando::after`.

Con `prefers-reduced-motion: reduce` todos los tokens caen a `0.01ms` (incluido
`--c4-dur-laton`), las animaciones y transiciones nuevas quedan anuladas
(incluidas `academia-entrada`, `academia-realce`, `guia-aparecer` e
`inicio-halo`, y el hover de los libros de la portada sin elevación),
`.particula` y `.desbloqueo-destello` se ocultan con `display: none`, y el
cartel, el halo (opacidad 0.9), la medalla (opacidad 1), el nombre, la
descripción y el botón permanecen visibles.

## 7. Criterios de calidad

1. Ninguna pantalla parece un panel administrativo: hay gabinete, mesa, fichas
   y marcador.
2. Los temas claro (pergamino) y oscuro (gabinete de aceite) son equivalentes y
   conservan el contrato funcional.
3. El tablero es legible antes que decorativo; el contraste de fichas, huecos y
   texto se mantiene en ambos temas.
4. Cada estado tiene texto además de color; las fichas se distinguen por marca
   interior, no solo por color.
5. Ningún recurso externo: arte local en `public/art/`, fuentes locales, SVG
   en línea y grano data-URI.
6. La interfaz responde de 320px a escritorio sin perder el tablero.
7. La interfaz se comporta como aplicación: el texto no es seleccionable
   (`user-select: none` y `-webkit-user-select: none` en `body`, con
   `-webkit-touch-callout: none`) y el clic derecho no abre el menú contextual
   del navegador (`contextmenu` interceptado en `App.vue`).
