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
  - **Materiales compartidos**: los paneles `.pergamino` usan papel crema con
    tinta oscura en ambos temas y los paneles de jugador del duelo mantienen el
    verde petróleo oscuro con marco dorado y texto crema; el tema cambia el
    fondo, no esos materiales.
- **Mesa de juego**: el tablero es un objeto físico de nogal con marco, remaches
  y postes de latón y fieltro verde petróleo; conserva los mismos materiales en
  ambos temas.
- **Fichas**: el desafiante juega en cobre rojo y el adversario en oro.
- **Arte local**: `public/art/` contiene las piezas de cabecera
  (`sky-original.webp` y `cartela.webp`), el ornamento de esquina y el separador
  (`esquina.svg`, `separador.svg`), el retrato del estratega
  (`human-original.webp`) y los retratos de los cinco niveles
  (`rival-0-original.webp` a `rival-4-original.webp`), la textura de madera
  (`grain.webp`), la banda ilustrada del pie (`footer-original.webp`) y las
  escenas ilustradas (`parlor-original.webp`, `study-original.webp` y
  `parlor-variant-original.webp`). Los ficheros servidos
  están reencodados a doble del tamaño CSS de uso; las fuentes de alta
  resolución viven en `docs/connect-iv-v3/assets/originales/`. No hay arte
  externo.
- **Producto local**: interfaz en castellano y PWA offline con
  los mismos recursos locales.
- **Superficies con profundidad**: filo cálido, reflejo superior, sombra de
  gabinete y grano contenido.
- **Luz contenida**: el acento aparece en bordes, etiquetas, cifras y estados,
  nunca como bloques saturados.
- **Movimiento al servicio del juego**: caída de ficha, resaltado de victoria y
  transición de vista; nada decorativo compite con el tablero.

## 2. Color

Valores oscuros (gabinete de aceite) y claros equivalentes (pergamino), ambos
en `tema.css`:

| Token | Oscuro | Claro | Uso |
|---|---|---|---|
| `--c4-fondo` | `#17110d` | `#f5ead1` | Fondo de la aplicación |
| `--c4-fondo-2` | `#221811` | `#e8d6b3` | Fondo inferior del degradado |
| `--c4-superficie` | `#241a13` | `#fbf2dc` | Tarjetas, paneles, controles |
| `--c4-superficie-2` | `#2f2118` | `#f0dfbd` | Superficies secundarias |
| `--c4-superficie-3` | `#3c2a1e` | `#e3cda4` | Tercer nivel de superficie |
| `--c4-texto` | `#f5ead1` | `#3f2a1c` | Texto principal |
| `--c4-texto-suave` | `#cbb694` | `#5f4835` | Texto secundario |
| `--c4-texto-tenue` | `#a68f70` | `#6b533b` | Texto auxiliar |
| `--c4-borde` | `#8c7259` | `#8f7046` | Bordes de control |
| `--c4-borde-fuerte` | `#b89a6a` | `#5e4326` | Bordes destacados y marca |
| `--c4-acento` | `#8fd4c8` | `#1e5b54` | Verde petróleo: acción y foco |
| `--c4-acento-tinta` | `#082823` | `#fff8e6` | Tinta sobre acento |
| `--c4-acento-2` | `#e08a6f` | `#9b4235` | Cobre: contraste y gráficos |
| `--c4-acento-3` | `#f4cf85` | `#8a5a00` | Oro: victoria y serie |
| `--c4-foco` | `#a6e3d9` | `#1e5b54` | Contorno de foco |
| `--c4-victoria` | `#f4cf85` | `#8a5a00` | Estado de victoria |
| `--c4-peligro` | `#ff9f8f` | `#9e2f2f` | Estado de derrota y error |
| `--c4-luz` | `#f4cf85` | `#fff8e6` | Luz ambiental y reflejo |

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

## 3. Tipografía

- **Cinzel variable**, local y con licencia OFL, para la marca y los encabezados:
  sus capitales de inspiración epigráfica dan carácter a las cartelas.
- **Alegreya variable**, local y con licencia OFL, para la lectura y los controles:
  sus minúsculas y cifras mantienen una textura editorial legible.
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
- Escenas: capas de fondo CSS a todo el ancho (`cover` centrado) que se
  desplazan con el contenido y se funden por su borde inferior con una máscara
  aplicada solo a la capa de fondo; sin blur, sin `fixed` ni marcos de página.
  Inicio usa `parlor-original.webp` alrededor del panel `.hero` centrado; el
  duelo usa `study-original.webp` (título y ayuda en crema con sombra oscura
  sobre la escena); configuración y progreso usan
  `parlor-variant-original.webp` en tema claro y `study-original.webp` en
  oscuro.
- Pie: `footer-original.webp` (2172 × 724, con alfa) es una banda decorativa
  de hasta 1080 px con dos racimos de objetos a los lados; la leyenda de marca
  y el lema se superponen centrados en el hueco transparente, con los tokens
  del tema. El pie no tiene barra opaca ni borde superior: mantiene el
  separador dorado encima y fondo transparente para fundirse con `.ambiente`.
  Hasta 760 px la ilustración ocupa todo el ancho y la leyenda queda debajo,
  centrada.

## 5. Componentes

### Tablero SVG (`TableroConnect.vue`)
- `viewBox 0 0 700 660`: franja superior para la ficha fantasma y mesa de 7 × 6
  con celda 96 y margen 14.
- Mesa de nogal con veta, marco de latón con bisel, postes torneados con
  anillos, esquinas decoradas, remaches y placa de latón; huecos con aro de
  latón, gradiente radial y brillo; fichas con volumen, aro, reflejo elíptico y
  marca interior propia (anillo en la humana, rombo en la máquina).
- Columna activa resaltada al pasar el ratón o enfocar; ficha fantasma
  translúcida antes de soltar.
- Línea ganadora: halo y aro destacados sobre las fichas ganadoras.
- Caída animada solo de la última ficha, con `--c4-dur-ficha` y
  `--c4-curva-caida`; con movimiento reducido no hay animación.
- Encima, siete botones de columna con nombre accesible y navegación con
  flechas. Es la vía de ratón, tacto y teclado.

### Cabecera, arte y retratos
- Cabecera con marca CONNECT IV sobre la cartela V3 (`cartela.webp`) y el cielo
  sepia (`sky-original.webp`), navegación principal y acciones de sonido y
  apariencia; los retratos (`human-original.webp`, `rival-0-original.webp` a
  `rival-4-original.webp`) y el resto del arte viven en `public/art/` y se
  precargan en la PWA.
- Materiales: `.pergamino` es papel crema con tinta oscura en ambos temas; los
  paneles del duelo (`.panel-jugador`) son verde petróleo con marco dorado y
  texto crema, con cinta de turno verde y filas de datos perfiladas en dorado.
  Los chips del duelo y el botón de cerrar son placas pergamino. Las escenas
  ilustradas quedan detrás de esos materiales, que conservan su opacidad y
  contraste en ambos temas.
- Los textos de marca y retratos están en `src/interfaz/textos.ts` (`marca.*`,
  `retrato.*`); el retrato rival se asigna por nivel con `retratoRival`.
- La marca se compone sobre una cartela con engranajes; el icono
  de la PWA (`public/favicon.svg`) comparte mesa verde petróleo, marco de latón
  y fichas roja y oro.

### Botones y controles
- Primario: placa redondeada de esmalte verde petróleo con texto marfil, marco
  de latón, reflejo interior y sombra de profundidad.
- Secundario: placa pergamino con tinta oscura y borde dorado; el hover enciende
  el verde petróleo. Fantasma: sin fondo para acciones de cierre.
- Tarjetas con borde y sombra suave; selección por borde de acento y
  `aria-pressed` o `:has(input:checked)`.
- Botones de icono de 40×40 con borde; segmentados con `aria-pressed`; interruptores
  nativos estilizados.

### Gráficos
- Donut de resultados, línea de evolución, barras por dificultad y actividad de
  14 días, en SVG y CSS a partir de datos reales; sin librerías.
- Medallas con glifo por logro y estado apagado cuando están bloqueadas.

## 6. Movimiento

| Token | Valor | Uso |
|---|---|---|
| `--c4-dur-micro` | 140 ms | Hover y estados |
| `--c4-dur-entrada` | 220 ms | Entrada de vista |
| `--c4-dur-progreso` | 320 ms | Gráficos y progreso |
| `--c4-dur-panel` | 340 ms | Diálogos |
| `--c4-dur-ficha` | 330 ms | Caída de ficha |
| `--c4-dur-celebracion` | 1100 ms | Celebración |

Curvas: `--c4-curva` para transiciones de interfaz y `--c4-curva-caida` para la
caída de ficha. Con `prefers-reduced-motion: reduce` todos los tokens caen a
`0.01ms` y los componentes cortan además sus animaciones decorativas.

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
