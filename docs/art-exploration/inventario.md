# Inventario visual de la iteración

La referencia `docs/prototype-old-style/concepto.webp` mide 1536 × 1024. Los
archivos del prototipo incluyen además `concepto-2.webp` (1672 × 941),
`panorama.webp` (1536 × 130), una copia del concepto y cinco retratos de
176 × 206. Son material de referencia; no son originales independientes.

| Recurso anterior | Función y tamaño original | Evaluación |
|---|---|---|
| `rival-0.webp` a `rival-4.webp` | Rivales, 176 × 206 cada uno | El retrato de configuración se presenta hasta 180 × 180 CSS; a densidad 2 su resolución efectiva es inferior a 1 píxel de origen por píxel físico. Grabado y detalles ya mezclados por la compresión. Sustituidos por originales. |
| `human.webp` | Jugador, 144 × 144 | Insuficiente para las vistas ampliadas y pantallas de alta densidad; sustituido por un original. |
| `sky.webp` | Cabecera, 1152 × 130 | Puede ampliarse a todo el ancho del escritorio y perder definición. Sustituido por un panorama independiente. |
| `crest.webp` | Cartela de marca, 560 × 132, alfa | Presenta restos rectangulares visibles alrededor de la silueta y detalle limitado a alta densidad. Sustituida por `crest-original.svg`, cartela vectorial con engranajes. |
| `library.webp` | Libros del pie, 310 × 150, alfa | Se presenta hasta 310 CSS px; resolución insuficiente para 2×. Sustituido por una ilustración original de mayor resolución; se conserva la composición del pie. |
| `sphere.webp` | Esfera del pie, 118 × 160, alfa | Se presenta hasta 118 CSS px; resolución insuficiente para 2×. Sustituido por una ilustración original de mayor resolución; se conserva la composición del pie. |
| `pillar.webp` | Poste rasterizado, 65 × 490, alfa | Se estiraba a 72 × 618 CSS px. Retirado del tablero, que conserva sus postes vectoriales. El archivo se conserva en docs/connect-iv-v3/assets/descartados/. |
| `grain.webp` | Textura, 240 × 180 | No se usa directamente en la interfaz actual. Se mantiene sin ampliación nueva. |

Los nuevos `rival-0-original.webp` a `rival-4-original.webp` son
ilustraciones independientes de 1254 × 1254; `human-original.webp` mide
1536 × 1024 y `sky-original.webp` 2172 × 724. Generados con la herramienta
nativa de imágenes a partir de indicaciones de grabado victoriano coloreado y,
para los retratos, con el concepto como referencia de estilo. Todos usan fondos
integrados opacos: no se ha forzado una máscara alrededor del cabello o los
engranajes. Sus WebP proceden de los originales PNG sin escalado, a calidad
0,88 en Chromium; cada rival pesa entre 782 y 844 KiB.

Se conserva la disposición anterior del pie por preferencia del PO. Las capturas
son de Chromium local; no equivalen a una revisión en otros navegadores o dispositivos físicos.

Las propuestas transparentes de esfera y libros se descartaron por sus bordes y
fondos. Se recuperó la composición anterior del pie por preferencia del PO.

Las ilustraciones del pie se reemplazaron por `library-original.webp` (1774 × 887)
y `sphere-original.webp` (1174 × 1340). Generadas por separado con fondo
transparente y convertidas a WebP con alfa; los contornos se revisaron sobre
fondos claros y oscuros antes de integrarlas.

Por indicación del PO se usaron un tiempo `library-illustrated.webp` y
`sphere-illustrated.webp` (dibujos de tinta y acuarela tomados del concepto);
después el PO pidió recuperar las ilustraciones originales del pie
(`library-original.webp` y `sphere-original.webp`). En la iteración actual el
pie se sustituye por una única ilustración ancha, `footer-original.webp`
(2172 × 724, con alfa; fuente
`docs/connect-iv-v3/assets/originales/footer-original.png`), con dos racimos
de objetos a los lados y un hueco central amplio para la leyenda. Las
ilustraciones `library-original.webp` y `sphere-original.webp` salen del pie y
de `public/art/`; sus fuentes se conservan en `docs/connect-iv-v3/assets/`.

Los tres fondos de escena son ilustraciones independientes de 1672 × 941
aportadas por el PO y optimizadas en `public/art/`: `parlor-original.webp`
(salón victoriano cálido), `study-original.webp` (estudio oscuro al anochecer)
y `parlor-variant-original.webp` (variante clara del salón). Sus fuentes en
PNG viven en `docs/connect-iv-v3/assets/originales/parlor-original.png`,
`docs/connect-iv-v3/assets/originales/study-original.png` y
`docs/connect-iv-v3/assets/originales/parlor-variant-original.png`.

La cabecera cuenta ahora con cuatro cielos intercambiables al azar:
`sky-original.webp` y las variantes `sky-coast.webp` (costa steampunk al
atardecer), `sky-valley.webp` (valle brumoso con mansión gótica) y
`sky-alpine.webp` (valle alpino con tren y lago), todas de 2172 × 724 y en el
mismo estilo de grabado victoriano coloreado. Las tres nuevas las generó el PO
con ChatGPT a partir de un prompt del agente y sus PNG originales se conservan
en `docs/connect-iv-v3/assets/originales/sky-coast.png`, `sky-valley.png` y
`sky-alpine.png`; los WebP servidos se reencodaron a calidad 0,88 con Chromium.
