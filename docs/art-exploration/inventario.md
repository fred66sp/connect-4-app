> Documento histórico de las iteraciones previas. El inventario vigente del arte servido, con las familias añadidas en diciembre de 2026, está en [`docs/art-inventory.md`](../art-inventory.md).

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
| `grain.webp` | Textura, 240 × 180 | Se usa como textura de veta de madera en el patrón SVG del tablero (`src/interfaz/TableroConnect.vue`). Se mantiene sin ampliación nueva. |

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

Los ocho fondos de escena forman cuatro parejas día/noche de 1672 × 941 con
composición idéntica dentro de cada pareja (aportadas por el PO en diciembre de
2026 y optimizadas en `public/art/`): Inicio (`parlor-original.webp` de día con
los personajes y `study-dark-original.webp` de noche), Duelo
(`study-light-original.webp` de día y `study-original.webp` de noche),
Academia (`academia-dia-original.webp` y `academia-noche-original.webp`) y
Configuración/Progreso (`parlor-variant-original.webp` de día y
`study-sunset-original.webp` de noche).
Sus fuentes en PNG viven en
`docs/connect-iv-v3/assets/originales/parlor-original.png`,
`docs/connect-iv-v3/assets/originales/study-original.png`,
`docs/connect-iv-v3/assets/originales/study-light-original.png`,
`docs/connect-iv-v3/assets/originales/study-sunset-original.png`,
`docs/connect-iv-v3/assets/originales/study-dark-original.png`,
`docs/connect-iv-v3/assets/originales/parlor-variant-original.png`,
`docs/connect-iv-v3/assets/originales/academia-dia-original.png` y
`docs/connect-iv-v3/assets/originales/academia-noche-original.png`.

La cabecera cuenta ahora con cuatro cielos intercambiables al azar:
`sky-original.webp` y las variantes `sky-coast.webp` (costa steampunk al
atardecer), `sky-valley.webp` (valle brumoso con mansión gótica) y
`sky-alpine.webp` (valle alpino con tren y lago), en el mismo estilo de grabado
victoriano coloreado. Las tres nuevas las generó el PO con ChatGPT a partir de
un prompt del agente y sus PNG originales se conservan en
`docs/connect-iv-v3/assets/originales/sky-coast.png`, `sky-valley.png` y
`sky-alpine.png`. Los tamaños servidos son 1920 × 640 para `sky-original.webp`
y 2172 × 724 para las tres variantes; la optimización aplicada está en la
sección siguiente.

## Optimización de los recursos servidos

Los originales de alta resolución viven en `docs/connect-iv-v3/assets/originales/`
y las PNG de las medallas en `docs/connect-iv-v3/medallas/`. Los ficheros de
`public/art/` son las versiones optimizadas que sirve la aplicación, medidas con
`stat -c%s` y `vipsheader` (vips 8.18.0). La calidad visual de todas ellas la
aprobó el PO; los tamaños servidos no siguen una regla uniforme de 2× respecto
al tamaño CSS de uso.

### Oleada 1 · WebP reencodados con vips

Tamaños en bytes. Variación respecto al fichero anterior.

| Recurso | Antes | Después | Variación | Dimensiones | Formato y calidad |
|---|---:|---:|---:|---|---|
| `footer-original.webp` | 407.420 | 206.494 | −49,3 % | 1600 × 533 | WebP, Q=80, effort 6, preset photo |
| `sky-original.webp` | 386.430 | 366.646 | −5,1 % | 1920 × 640 | WebP, Q=80, effort 6 |
| `sky-coast.webp` | 615.824 | 463.770 | −24,7 % | 2172 × 724 | WebP, Q=82, effort 6 |
| `sky-valley.webp` | 573.420 | 432.584 | −24,6 % | 2172 × 724 | WebP, Q=82, effort 6 |
| `sky-alpine.webp` | 659.060 | 512.884 | −22,2 % | 2172 × 724 | WebP, Q=82, effort 6 |
| `cartela.webp` | 208.366 | 172.744 | −17,1 % | 1120 × 560 | WebP, Q=82, effort 6 |
| `rival-0-original.webp` | 61.088 | 49.240 | −19,4 % | 360 × 360 | WebP, Q=82, effort 6 |
| `rival-1-original.webp` | 66.104 | 55.442 | −16,1 % | 360 × 360 | WebP, Q=82, effort 6 |
| `rival-2-original.webp` | 66.938 | 56.756 | −15,2 % | 360 × 360 | WebP, Q=82, effort 6 |
| `rival-3-original.webp` | 61.810 | 51.600 | −16,5 % | 360 × 360 | WebP, Q=82, effort 6 |
| `rival-4-original.webp` | 65.344 | 55.054 | −15,7 % | 360 × 360 | WebP, Q=82, effort 6 |
| `human-original.webp` | 68.142 | 56.678 | −16,8 % | 432 × 288 | WebP, Q=82, effort 6 (sustituido en la oleada 3) |
| `grain.webp` | 33.012 | 33.012 | 0 % | 240 × 180 | WebP sin cambios |
| `medalla-<nombre>-lista.webp` | 642.344 | 116.634 | −81,8 % | 192 × 230 | WebP con alfa, Q=60, alpha-q 80, effort 6, smart subsample |

El pie y las tres variantes de cielo parten de PNG originales; `sky-original`
parte de `docs/connect-iv-v3/assets/originales/sky-original.webp` (2172 × 724).
El pie se
redimensiona a 1600 px de ancho; `sky-original` se redimensiona a 1920 px; las
tres variantes de cielo salen directamente de su PNG a 2172 × 724. Cartela,
rivales y retrato humano se reducen con `vips thumbnail` a 1120, 360 y 432 px de
ancho respectivamente. Los ocho valores de `-lista` sustituyen en la lista de
progreso a los WebP de 400 × 480 que ya existían; estos últimos se conservan
para el modal de desbloqueo.

Comandos de referencia (desde la raíz del repositorio; sustituir `/tmp` por un
directorio temporal):

```sh
O=docs/connect-iv-v3/assets/originales
vips thumbnail "$O/footer-original.png" /tmp/footer.png 1600
vips webpsave /tmp/footer.png /tmp/footer-original.webp --Q=80 --effort=6 --preset=photo
for n in coast valley alpine; do
  vips webpsave "$O/sky-$n.png" "/tmp/sky-$n.webp" --Q=82 --effort=6
done
vips thumbnail "$O/sky-original.webp" /tmp/sky-original.png 1920
vips webpsave /tmp/sky-original.png /tmp/sky-original.webp --Q=80 --effort=6
vips thumbnail "$O/cartela.webp" /tmp/cartela.png 1120
vips webpsave /tmp/cartela.png /tmp/cartela.webp --Q=82 --effort=6
for i in 0 1 2 3 4; do
  vips thumbnail "$O/rival-$i-original.webp" "/tmp/rival-$i.png" 360
  vips webpsave "/tmp/rival-$i.png" "/tmp/rival-$i-original.webp" --Q=82 --effort=6
done
vips thumbnail "$O/human-original.webp" /tmp/human.png 432
vips webpsave /tmp/human.png /tmp/human-original.webp --Q=82 --effort=6
vips thumbnail docs/connect-iv-v3/medallas/<nombre>.png /tmp/medalla.png 192 --height 230
vips webpsave /tmp/medalla.png "/tmp/medalla-<nombre>-lista.webp" --Q=60 --alpha-q=80 --effort=6 --smart-subsample
```

Estos comandos reproducen exactamente los tamaños servidos de cielos, pie,
cartela, rivales y retrato humano. Para las medallas `-lista`, la reproducción
con vips 8.18.0 difiere entre 1,5 y 1,9 % por fichero (118.448 B en total frente
a 116.634 B servidos), dentro de la tolerancia de ±2 %; la diferencia procede
del redimensionado previo al guardado.

### Oleada 3 · Retratos de los cinco personajes humanos

La selección del personaje humano incorpora cinco retratos cuadrados de
1254 × 1254 px aportados por el PO. Sus PNG originales viven renombrados como
`docs/connect-iv-v3/assets/originales/personaje-0-original.png` a
`personaje-4-original.png`, en el orden de la interfaz: El Estratega, La
Ingeniera, El Profesor, La Aristócrata y El Capitán. La lámina de referencia
se conserva en `docs/connect-iv-v3/referencias/personajes-galeria.png`. Se
sustituye el antiguo `human-original.webp` (432 × 288) por la ilustración nueva
del Estratega y los cuatro retratos restantes; el original anterior permanece
en `docs/connect-iv-v3/assets/originales/human-original.webp`.

Los cinco WebP se generan con la misma receta que los rivales —`vips
thumbnail` a 360 px de ancho (cuadrado 360 × 360) y `vips webpsave` con
Q=82 y effort 6—, de modo que comparten nitidez, proporción y peso con los
adversarios.

| Recurso | Tamaño servido | Dimensiones | Formato y calidad |
|---|---:|---|---|
| `personaje-0-original.webp` | 56.524 B | 360 × 360 | WebP, Q=82, effort 6 |
| `personaje-1-original.webp` | 48.400 B | 360 × 360 | WebP, Q=82, effort 6 |
| `personaje-2-original.webp` | 67.798 B | 360 × 360 | WebP, Q=82, effort 6 |
| `personaje-3-original.webp` | 48.100 B | 360 × 360 | WebP, Q=82, effort 6 |
| `personaje-4-original.webp` | 48.974 B | 360 × 360 | WebP, Q=82, effort 6 |

```sh
O=docs/connect-iv-v3/assets/originales
for i in 0 1 2 3 4; do
  vips thumbnail "$O/personaje-$i-original.png" "/tmp/personaje-$i.png" 360
  vips webpsave "/tmp/personaje-$i.png" "public/art/personaje-$i-original.webp" --Q=82 --effort=6
done
```

### Oleada 2 · Escenas AVIF con respaldo WebP

Las escenas de fondo se sirven en AVIF con el WebP anterior como respaldo
(`src/interfaz/tema.css` los declara en `image-set` dentro de `@supports`). El
AVIF se genera desde el PNG original a 1672 × 941 con `vips heifsave` a Q=45 y
effort 4; al ejecutar ese comando en `/tmp` sobre cada PNG se obtiene exactamente
el tamaño servido.

| Recurso | WebP de respaldo | AVIF servido | Variación frente al WebP | Dimensiones | Formato y calidad |
|---|---:|---:|---:|---|---|
| `parlor-original.avif` | 383.530 | 134.942 | −64,8 % | 1672 × 941 | AVIF (AV1), Q=45, effort 4 |
| `study-original.avif` | 191.364 | 68.140 | −64,4 % | 1672 × 941 | AVIF (AV1), Q=45, effort 4 |
| `study-light-original.avif` | 287.138 | 121.899 | −57,5 % | 1672 × 941 | AVIF (AV1), Q=45, effort 4 |
| `study-sunset-original.avif` | 243.572 | 92.740 | −61,9 % | 1672 × 941 | AVIF (AV1), Q=45, effort 4 |
| `study-dark-original.avif` | 260.192 | 106.673 | −59,0 % | 1671 × 941 | AVIF (AV1), Q=45, effort 4 |
| `parlor-variant-original.avif` | 398.344 | 136.090 | −65,8 % | 1672 × 941 | AVIF (AV1), Q=45, effort 4 |

```sh
O=docs/connect-iv-v3/assets/originales
for n in parlor-original study-original study-light-original study-sunset-original study-dark-original parlor-variant-original; do
  vips heifsave "$O/$n.png" "/tmp/$n.avif" --Q=45 --effort=4
done
```

### Escenas de la Academia · conversión con sharp

La Academia de Estrategia estrena dos escenas de biblioteca de estudio a
1672 × 941. Sus PNG originales pesan 2.735.438 B
(`academia-dia-original.png`) y 2.076.645 B
(`academia-noche-original.png`); como los originales ya medían 1672 × 941, el
recorte o redimensionado no cambió nada.

Se convirtieron con **sharp** (instalado con npm en `/tmp`, fuera del proyecto)
porque `vips` no estaba disponible en este entorno, aplicando la misma receta
que las demás escenas: AVIF a Q=45, effort 4 y WebP de respaldo a Q=82, effort
6.

| Recurso | WebP de respaldo | AVIF servido | Variación del AVIF frente al WebP | Dimensiones | Formato y calidad |
|---|---:|---:|---:|---|---|
| `academia-dia-original.avif` | 295.932 | 114.154 | −61,4 % | 1672 × 941 | WebP Q=82, effort 6; AVIF (AV1) Q=45, effort 4 |
| `academia-noche-original.avif` | 181.848 | 73.108 | −59,8 % | 1672 × 941 | WebP Q=82, effort 6; AVIF (AV1) Q=45, effort 4 |

Los cuatro ficheros servidos viven en `public/art/` y los AVIF se declararon en
`tema.css` (`--c4-escena-academia`) con respaldo WebP y en `image-set` dentro
de `@supports`, igual que las otras seis escenas.

### Precarga selectiva del service worker

`public/sw.js` precarga en `install` la caché `connect-iv-v21` con el shell y
el arte mínimo para la primera pantalla: un único cielo (`sky-original.webp`),
las ocho miniaturas `medalla-<nombre>-lista.webp` y los ocho AVIF de escena (la
escena clara del Duelo, `study-light-original.avif`, añade 121.899 B, y las dos
escenas de la Academia, `academia-dia-original.avif` y
`academia-noche-original.avif`, añaden 114.154 B y 73.108 B), además de
cartela, ornamentos, los cinco retratos de personaje, retrato rival, textura,
pie y fuentes.
El resto del arte —los otros tres cielos y las medallas grandes de 400 × 480—
queda fuera de la precarga y se cachea bajo demanda en el primer uso. Respecto
a la caché anterior `connect-iv-v14`, la precarga base de `connect-iv-v18`
bajó de 4.888.540 B a 1.559.472 B (−68,1 %); esta cifra suma solo los ficheros
de `public/art/` incluidos en `FIJOS`.

## Arte pendiente de la alineación con Jade VI (2026-12-29)

La solicitud de arte está en `docs/art-exploration/image-prompts-chatgpt.md`:
cuatro parejas de escenas día/noche de misma composición (reemplazan los ocho
ficheros servidos actuales sin cambiar rutas), diez fichas de cuerpo entero,
diez medallones, ocho condecoraciones bloqueadas, cuatro portadas de lecciones
nuevas y tres capitulares ilustradas. Mientras no se entreguen y aprueben, la
aplicación usa los recursos actuales y alternativas provisionales identificadas
(portada con número romano y capitular CSS); no se ha añadido ningún fichero
servido en esta ronda.

## Muestras de arte de la alineación (2026-12-29)

El paquete `docs/Connect-IV-muestras-arte.zip` aporta tres PNG originales,
copiados a `docs/connect-iv-v3/assets/originales/`: `parlor-original.png`
(3.784.668 B, 1672 × 941, RGB), `study-light-original.png` (3.343.837 B,
1672 × 941, RGB) y `ficha-personaje-estratega-original.png` (2.167.450 B,
1024 × 1536, RGBA con transparencia real, alfa 0–254). Sustituyen a los
originales anteriores de las dos escenas y añaden la ficha de El Estratega.

Versiones servidas, medidas con `stat -c%s`:

| Recurso | Peso | Dimensiones | Receta |
|---|---:|---|---|
| `public/art/parlor-original.webp` | 510.862 B | 1672 × 941 | WebP Q=82, effort 6 |
| `public/art/parlor-original.avif` | 237.669 B | 1672 × 941 | AVIF Q=45, effort 4 |
| `public/art/study-light-original.webp` | 432.182 B | 1672 × 941 | WebP Q=82, effort 6 |
| `public/art/study-light-original.avif` | 181.021 B | 1672 × 941 | AVIF Q=45, effort 4 |
| `public/art/ficha-personaje-estratega-original.webp` | 191.806 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |

```sh
O=docs/connect-iv-v3/assets/originales
vips webpsave "$O/parlor-original.png" public/art/parlor-original.webp --Q=82 --effort=6
vips heifsave "$O/parlor-original.png" public/art/parlor-original.avif --Q=45 --effort=4
vips webpsave "$O/study-light-original.png" public/art/study-light-original.webp --Q=82 --effort=6
vips heifsave "$O/study-light-original.png" public/art/study-light-original.avif --Q=45 --effort=4
vips webpsave "$O/ficha-personaje-estratega-original.png" \
  public/art/ficha-personaje-estratega-original.webp --Q=82 --alpha-q=80 --effort=6
```

La caché del service worker pasa a `connect-iv-v23`. La ficha de cuerpo entero
se carga bajo demanda al abrir la ficha de El Estratega y no se precarga. El
resto del arte de la alineación sigue solicitado en
`docs/art-exploration/image-prompts-chatgpt.md`; la pareja nocturna de portada
y la de duelo aún no están entregadas, por lo que claro y oscuro no comparten
todavía composición en esas dos vistas.

## Escenas día/noche de la alineación (2026-12-29)

El paquete `docs/Connect-IV-escenas-dia-noche.zip` aporta seis PNG originales
de 1672 × 941 px (RGB, sin alfa), copiados a
`docs/connect-iv-v3/assets/originales/` y con los mismos nombres servidos:
`academia-dia-original.png` (3.300.338 B), `academia-noche-original.png`
(2.938.431 B), `parlor-variant-original.png` (3.237.159 B),
`study-dark-original.png` (3.352.003 B), `study-original.png` (2.822.924 B) y
`study-sunset-original.png` (2.793.730 B). Junto con `parlor-original.png` y
`study-light-original.png` de la sección anterior completan las cuatro parejas
día/noche con la misma composición: portada, duelo, Academia y
Progreso/Configuración.

Versiones servidas, medidas con `stat -c%s`:

| Recurso | WebP | AVIF | Dimensiones | Receta |
|---|---:|---:|---|---|
| `academia-dia-original` | 437.240 B | 187.972 B | 1672 × 941 | WebP Q=82, effort 6; AVIF Q=45, effort 4 |
| `academia-noche-original` | 353.124 B | 146.582 B | 1672 × 941 | WebP Q=82, effort 6; AVIF Q=45, effort 4 |
| `parlor-variant-original` | 384.466 B | 156.048 B | 1672 × 941 | WebP Q=82, effort 6; AVIF Q=45, effort 4 |
| `study-dark-original` | 431.122 B | 189.524 B | 1672 × 941 | WebP Q=82, effort 6; AVIF Q=45, effort 4 |
| `study-original` | 330.628 B | 127.233 B | 1672 × 941 | WebP Q=82, effort 6; AVIF Q=45, effort 4 |
| `study-sunset-original` | 314.814 B | 119.045 B | 1672 × 941 | WebP Q=82, effort 6; AVIF Q=45, effort 4 |

```sh
O=docs/connect-iv-v3/assets/originales
for n in academia-dia-original academia-noche-original parlor-variant-original \
         study-dark-original study-original study-sunset-original; do
  vips webpsave "$O/$n.png" "public/art/$n.webp" --Q=82 --effort=6
  vips heifsave "$O/$n.png" "public/art/$n.avif" --Q=45 --effort=4
done
```

La caché del service worker pasa a `connect-iv-v24`. Siguen solicitadas las
nueve fichas de cuerpo entero restantes, los medallones, las condecoraciones
bloqueadas, las portadas nuevas y las capitulares ilustradas.

## Fichas de cuerpo entero y portadas V–VIII (2026-12-29)

`docs/Connect-IV-fichas-personajes-y-rivales.zip` aporta los nueve PNG de
1024 × 1536 RGBA (transparencia real) para `ficha-personaje-{ingeniera,profesor,aristocrata,capitan}-original.png`
y `ficha-rival-{principiante,facil,normal,dificil,experto}-original.png`;
`docs/Connect-IV-portadas-academia-V-VIII.zip` aporta los cuatro PNG de
1086 × 1448 RGBA para `academia-libro-{defensa,iniciativa,finales,analisis}-original.png`.
Todos se copiaron a `docs/connect-iv-v3/assets/originales/`.

| Recurso servido | Peso | Dimensiones | Receta |
|---|---:|---|---|
| `ficha-personaje-ingeniera-original.webp` | 248.948 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-personaje-profesor-original.webp` | 214.774 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-personaje-aristocrata-original.webp` | 240.862 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-personaje-capitan-original.webp` | 207.908 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-rival-principiante-original.webp` | 160.554 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-rival-facil-original.webp` | 205.996 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-rival-normal-original.webp` | 242.024 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-rival-dificil-original.webp` | 247.352 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `ficha-rival-experto-original.webp` | 227.006 B | 1024 × 1536 | WebP Q=82, alpha-q=80, effort 6 |
| `academia-libro-defensa-original.webp` | 183.498 B | 600 × 800 | thumbnail 600×800 + WebP Q=82, alpha-q=80, effort 6 |
| `academia-libro-iniciativa-original.webp` | 196.668 B | 600 × 800 | thumbnail 600×800 + WebP Q=82, alpha-q=80, effort 6 |
| `academia-libro-finales-original.webp` | 199.318 B | 600 × 800 | thumbnail 600×800 + WebP Q=82, alpha-q=80, effort 6 |
| `academia-libro-analisis-original.webp` | 169.200 B | 600 × 800 | thumbnail 600×800 + WebP Q=82, alpha-q=80, effort 6 |

```sh
O=docs/connect-iv-v3/assets/originales
for id in aristocrata capitan ingeniera profesor; do
  vips webpsave "$O/ficha-personaje-$id-original.png" \
    "public/art/ficha-personaje-$id-original.webp" --Q=82 --alpha-q=80 --effort=6
done
for id in dificil experto facil normal principiante; do
  vips webpsave "$O/ficha-rival-$id-original.png" \
    "public/art/ficha-rival-$id-original.webp" --Q=82 --alpha-q=80 --effort=6
done
for id in defensa iniciativa finales analisis; do
  vips thumbnail "$O/academia-libro-$id-original.png" "/tmp/libro-$id.png" 600 --height 800
  vips webpsave "/tmp/libro-$id.png" "public/art/academia-libro-$id-original.webp" \
    --Q=82 --alpha-q=80 --effort=6
done
```

La caché del service worker pasa a `connect-iv-v25` y precarga las ocho
portadas; las diez fichas de cuerpo entero se cargan bajo demanda. Quedan
solicitados los 10 medallones, las 8 condecoraciones bloqueadas y las 3
capitulares ilustradas.

## Medallones, condecoraciones bloqueadas y capitulares (2026-12-29)

`docs/Connect-IV-medallones.zip`, `docs/Connect-IV-condecoraciones-bloqueadas.zip`
y `docs/Connect-IV-capitulares.zip` completan el arte solicitado. Los originales
grandes (medallones y capitulares 1254 × 1254 RGBA; bloqueadas 1145 × 1374 RGBA)
viven en `docs/connect-iv-v3/assets/originales/`; las versiones normalizadas
del paquete se conservan en `docs/connect-iv-v3/medallones/*-448.png`,
`docs/connect-iv-v3/medallas/medalla-*-bloqueada.png` y
`docs/connect-iv-v3/capitulares/capitular-*-256.png`.

| Familia | Servido | Peso | Dimensiones | Receta |
|---|---|---:|---|---|
| Medallones (10) | `public/art/medallon-<id>-original.webp` | 54.720–61.528 B | 448 × 448 | WebP Q=82, alpha-q=80, effort 6 desde `integracion-448` |
| Bloqueadas grandes (8) | `public/art/medalla-<nombre>-bloqueada.webp` | 39.296–49.276 B | 400 × 480 | WebP Q=82, alpha-q=80, effort 6 desde `integracion-400x480` |
| Bloqueadas lista (8) | `public/art/medalla-<nombre>-bloqueada-lista.webp` | 11.276–13.678 B | 192 × 230 | thumbnail 192×230 + WebP Q=60, alpha-q=80, effort 6, smart subsample |
| Capitulares (5) | `public/art/capitular-<letra>-original.webp` | 14.886–16.608 B | 256 × 256 | WebP Q=82, alpha-q=80, effort 6 desde `integracion-256` |

```sh
vips webpsave docs/connect-iv-v3/medallones/medallon-<id>-448.png \
  public/art/medallon-<id>-original.webp --Q=82 --alpha-q=80 --effort=6
vips webpsave docs/connect-iv-v3/medallas/medalla-<nombre>-bloqueada.png \
  public/art/medalla-<nombre>-bloqueada.webp --Q=82 --alpha-q=80 --effort=6
vips thumbnail docs/connect-iv-v3/medallas/medalla-<nombre>-bloqueada.png \
  /tmp/mb.png 192 --height 230
vips webpsave /tmp/mb.png public/art/medalla-<nombre>-bloqueada-lista.webp \
  --Q=60 --alpha-q=80 --effort=6 --smart-subsample
vips webpsave docs/connect-iv-v3/capitulares/capitular-<letra>-256.png \
  public/art/capitular-<letra>-original.webp --Q=82 --alpha-q=80 --effort=6
```

La caché del service worker pasa a `connect-iv-v26` y precarga los diez
medallones, las ocho listas bloqueadas y las cinco capitulares. Con ello la
solicitud de arte de `docs/art-exploration/image-prompts-chatgpt.md` está
completa; queda como opcional la sección 8 (iconos ilustrados, accesos y
materiales del duelo).
