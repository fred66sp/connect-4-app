# Solicitud de imágenes para ChatGPT

Lista de arte pendiente para la alineación de CONNECT IV con Jade VI. Las
imágenes las genera el PO con ChatGPT y este documento fija qué pedir, con qué
formato y dónde se integra cada pieza. La generación masiva no empieza hasta
que el PO apruebe las tres muestras de la sección 1.

## Estado de la solicitud (2026-12-29)

- **Recibido e integrado**: todas las familias solicitadas —cuatro parejas de
  escenas día/noche, diez fichas de cuerpo entero, ocho portadas de la Academia,
  diez medallones, ocho condecoraciones bloqueadas y cinco capitulares—.
- **Opcional, no solicitado todavía**: sección 8 (iconos ilustrados, accesos y
  materiales del duelo).

## Reglas comunes

- **Estilo**: grabado victoriano coloreado a acuarela y tinta, coherente con los
  originales de `docs/connect-iv-v3/assets/originales/`: caoba y nogal, latón
  envejecido, verde petróleo, burdeos, marfil y luz de vela o de ventana.
- **Referencias por encargo**: adjuntar a ChatGPT las imágenes actuales del
  mismo rol (retrato del personaje para su ficha, escena actual del mismo
  espacio, medalla existente para su versión bloqueada).
- **Sin texto, sin interfaz, sin marcas de agua ni bordes de hoja**. Los textos
  de la interfaz son HTML; no deben quedar incrustados en la ilustración.
- **Un asunto por encargo** y una imagen por respuesta. Si una entrega no
  encaja, iterar con la misma referencia antes de pasar a la siguiente.
- **Entrega**: PNG original a la máxima resolución que dé ChatGPT, guardado en
  `docs/connect-iv-v3/assets/originales/` con el nombre indicado. La aplicación
  sirve WebP/AVIF optimizados con `vips` según `docs/art-exploration/inventario.md`.
- **Aprobación**: ninguna imagen sustituye a la actual sin revisión visual del
  PO en claro y oscuro.

## 1. Muestras previas (puerta de estilo)

Recibidas el 2026-12-29 en `docs/Connect-IV-muestras-arte.zip` e integradas en
la aplicación (falta la aceptación visual del PO). Si se aprueban, son
definitivas:

1. **Portada día** (encargo 2.1, variante día): salón victoriano con El
   Estratega y La Mecánica frente al tablero, figuras secundarias al fondo.
2. **Duelo día** (encargo 2.2, variante día): estancia de estrategia victoriana
   vacía, con hueco central para el tablero.
3. **Ficha de cuerpo entero de El Estratega** (encargo 3, `estratega`).

## 2. Escenas día/noche (8 imágenes, 4 parejas) — recibidas e integradas

Las ocho escenas (cuatro parejas) se recibieron en
`docs/Connect-IV-escenas-dia-noche.zip` y `docs/Connect-IV-muestras-arte.zip`,
se integraron el 2026-12-29 y están pendientes de aceptación visual del PO.
Se conservan los prompts como referencia para futuras revisiones.

Cada pareja usa **exactamente la misma composición, encuadre y personajes**;
solo cambia la iluminación (ventanas altas y luz diurna frente a lámparas de
aceite y penumbra cálida). Tamaño objetivo: 1672 × 941 px, PNG opaco. Los
nombres coinciden con los ficheros servidos actuales, de modo que la
integración no requiere cambiar rutas.

| Pareja | Día (fichero) | Noche (fichero) |
|---|---|---|
| Portada / Inicio | `parlor-original.png` | `study-dark-original.png` |
| Duelo | `study-light-original.png` | `study-original.png` |
| Academia | `academia-dia-original.png` | `academia-noche-original.png` |
| Progreso y Configuración | `parlor-variant-original.png` | `study-sunset-original.png` |

**2.1 Portada / Inicio (con personajes).** *Pareja recibida e integrada.*
Prompt: «Ilustración editorial victoriana a acuarela y tinta, estilo grabado
coloreado, salón-gabinete de estrategia inglés del siglo XIX con boiserie de
nogal, estanterías, lámpara de aceite y un tablero de Connect 4 sobre una mesa
de caoba. En primer plano, El Estratega (caballero de mediana edad, chaleco
oscuro, mirada serena) y La Mecánica (mujer de taller, delantal de cuero,
llave inglesa al cinturón) se miden frente al tablero; al fondo, como figuras
secundarias reconocibles, La Ingeniera, El Profesor, La Aristócrata, El Capitán,
El Aprendiz, El Relojero, El Inventor y El Autómata. Composición horizontal
16:9, sin texto ni marco. Variante día: luz de mañana por ventanas altas.
Variante noche: exactamente la misma escena y personajes con luz de lámparas de
aceite y sombras cálidas.»

**2.2 Duelo.** *Pareja recibida e integrada.*
Prompt: «Estancia de estrategia victoriana (estudio-biblioteca) vista de frente,
sin personajes, con un espacio central despejado y simétrico donde se colocará
el tablero de juego. Estanterías de libros, reloj de pie, mapas y engranajes de
latón, suelo de madera. Composición 16:9, sin texto. Variante día: luz clara de
ventanal. Variante noche: misma composición iluminada por lámparas y chimenea.»

**2.3 Academia.** *Pareja recibida e integrada.*
Prompt: «Biblioteca de estudio victoriana con mesas de lectura, libros, atlas y
una escalera de caracol, sin personas, con luz proveniente de la izquierda.
Composición 16:9, sin texto. Variante día: luz dorada de mañana. Variante noche:
misma biblioteca en penumbra con lámparas de lectura y reflejos de latón.»

**2.4 Progreso y Configuración.** *Pareja recibida e integrada.*
Prompt: «Galería de honores victoriana: pared con marcos de medallas y retratos
velados, vitrinas de madera y latón, reloj de pared, sin personas.
Composición 16:9, sin texto. Variante día: luz difusa de ventanal. Variante
noche: misma galería con lámparas de pared y velas.»

## 3. Fichas de cuerpo entero (10 imágenes)

1024 × 1536 px, PNG con transparencia real (si la transparencia sale sucia,
entregar sobre fondo plano verde petróleo oscuro y avisar para recortar).
Cuerpo entero, de pie, postura serena, sin texto ni pedestal. Sirven en el
modal de ficha narrativa; hasta que lleguen, la interfaz usa el retrato actual.
Nombres de entrega en `docs/connect-iv-v3/assets/originales/`:
`ficha-personaje-<id>-original.png` y `ficha-rival-<id>-original.png`.

| id | Personaje | Referencia y matiz |
|---|---|---|
| `estratega` | El Estratega | `personaje-0-original.png`; planificador sereno, mapa o compás en la mano (recibido e integrado) |
| `ingeniera` | La Ingeniera | `personaje-1-original.png`; precisión de taller, diseño de engranajes |
| `profesor` | El Profesor | `personaje-2-original.png`; académico con libro y anteojos |
| `aristocrata` | La Aristócrata | `personaje-3-original.png`; elegancia victoriana, abanico o guantes |
| `capitan` | El Capitán | `personaje-4-original.png`; abrigo de viaje, brújula |
| `principiante` | El Aprendiz | `rival-0-original.webp`; joven curioso con libreta |
| `facil` | El Relojero | `rival-1-original.webp`; delantal de taller, relojes y lupa |
| `normal` | La Mecánica | `rival-2-original.webp`; taller de autómatas, llave inglesa |
| `dificil` | El Inventor | `rival-3-original.webp`; planos y artilugios de vapor |
| `experto` | El Autómata | `rival-4-original.webp`; autómata de latón y engranajes |

### Prompts listos para copiar (recibidas e integradas el 2026-12-29)

Base común: «Ilustración editorial victoriana a acuarela y tinta, estilo grabado
coloreado, figura de cuerpo entero de pie, postura serena, luz suave de
gabinete, fondo transparente real, sin texto, sin pedestal, sin recortar la
cabeza ni los pies, proporción vertical 2:3. Mantén el rostro, el peinado y la
paleta de la imagen de referencia adjunta: [referencia].» Añadir a cada uno el
párrafo siguiente:

- **`ingeniera`** — La Ingeniera (`personaje-1-original.png`): mujer joven de
  taller victoriana, vestido verde petróleo con delantal de cuero, gafas o
  monóculo de latón en la frente, un engranaje o plano mecánico en las manos,
  expresión precisa y serena.
- **`profesor`** — El Profesor (`personaje-2-original.png`): caballero mayor
  académico, levita marrón, anteojos redondos, barba cuidada, un libro
  encuadernado en cuero bajo el brazo, gesto reflexivo.
- **`aristocrata`** — La Aristócrata (`personaje-3-original.png`): mujer
  elegante victoriana, vestido burdeos con encaje marfil, guantes claros y
  abanico plegado o camafeo, porte distinguido.
- **`capitan`** — El Capitán (`personaje-4-original.png`): hombre curtido de
  viaje, abrigo largo verde petróleo con botonadura de latón, sombrero o gorra
  marinera, brújula en la mano, postura decidida.
- **`principiante`** — El Aprendiz (`rival-0-original.webp`): muchacho joven con
  gorra de paño, jersey y chaleco, libreta y lápiz en las manos, expresión
  curiosa.
- **`facil`** — El Relojero (`rival-1-original.webp`): artesano de mediana edad
  con delantal de cuero, lupa en la mano, relojes de bolsillo y pequeñas
  herramientas en el cinturón.
- **`normal`** — La Mecánica (`rival-2-original.webp`): mujer de taller
  decidida, delantal de cuero con bolsillos, cabello recogido, llave inglesa en
  una mano y un pequeño autómata o engranaje en la otra.
- **`dificil`** — El Inventor (`rival-3-original.webp`): inventor excéntrico,
  levita o bata con manchas de taller, planos enrollados y un artilugio de vapor
  o engranaje en la mano, mirada astuta.
- **`experto`** — El Autómata (`rival-4-original.webp`): autómata humanoide de
  latón bruñido y placas de cobre, ojos de lente ámbar, articulaciones y
  engranajes visibles, postura erguida e impecable, sin rasgos humanos.

Nombres de entrega: `ficha-personaje-<id>-original.png` (los cuatro personajes) y
`ficha-rival-<id>-original.png` (los cinco rivales), en un zip o carpeta.

## 4. Medallones para el duelo (10 imágenes) — recibidas e integradas

448 × 448 px, PNG con transparencia real y 8 px de margen; medallón circular
con marco dorado y motivo victoriano propio de cada figura. Se usan en los
paneles de jugador y en el duelo. Nombres:
`medallon-<id>-original.png` (mismos diez ids que la sección 3). Prompt tipo:
«Medallón circular de latón dorado y esmalte verde petróleo, con el retrato de
[personaje] en el centro, marco ornamentado con [motivo del personaje],
fondo transparente, sin texto, estilo grabado victoriano coloreado; misma cara
que la referencia adjunta.»

## 5. Condecoraciones bloqueadas (8 imágenes) — recibidas e integradas

400 × 480 px, PNG con transparencia real. Misma silueta que las ocho medallas
actuales de `docs/connect-iv-v3/medallas/` (primera-victoria, en-racha,
rival-domado, cabeza-fria, maestro-de-la-maquina, a-pulso, veterano,
serie-ganada), pero en versión plateada apagada, sin color ni brillo dorado,
legible sobre fondos claros y oscuros. Nombres:
`medalla-<nombre>-bloqueada-original.png`. Se deriva después la miniatura de
192 × 230 con `vips`.

## 6. Portadas de lecciones nuevas (4 imágenes) — recibidas e integradas

Solo para las lecciones V–VIII: `defensa`, `iniciativa`, `finales` y
`analisis`. 1086 × 1448 px, PNG con transparencia real, relación 3:4, libro
cerrado sobre base común con fondo transparente, sin texto ni títulos
incrustados; misma familia visual que las cuatro portadas actuales
(`public/art/academia-libro-*-original.webp`): cuero con relieve, filigrana
dorada en esquinas y motivo central en relieve, sin texto ni títulos. Adjuntar
siempre una de las portadas existentes como referencia de factura. Hasta que
lleguen, la interfaz muestra una portada provisional con el número romano.

Base común: «Portada de libro cerrado victoriano, ilustración editorial a
acuarela y tinta, tapa de cuero [color] con herrajes, filetes y filigrana
dorada en las esquinas, motivo central en relieve de [motivo], misma factura y
proporción 3:4 que la portada de referencia adjunta, vista frontal, fondo
transparente real, sin texto, sin título, sin letras, sin lomo ancho.» Añadir a
cada uno:

- **`defensa`** — El arte de bloquear: cuero verde oliva oscuro; motivo central
  de escudo heráldico con candado y llave dorados, enmarcado por una barrera de
  fichas doradas.
- **`iniciativa`** — La iniciativa y la casilla de apoyo: cuero violeta
  empolvado; motivo central de estandarte heráldico con una ficha dorada
  avanzando y una flecha que obliga a responder.
- **`finales`** — El final y el tablero lleno: cuero terracota o cobre; motivo
  central de reloj de arena dorado junto a una fila de fichas que se cierra.
- **`analisis`** — Análisis de una partida: cuero azul acero; motivo central de
  lupa y compás dorados sobre un tablero con cuatro fichas en diagonal.

Nombres de entrega: `academia-libro-defensa-original.png`,
`academia-libro-iniciativa-original.png`,
`academia-libro-finales-original.png` y
`academia-libro-analisis-original.png`.

## 7. Capitulares ilustradas (5 recibidas: a, e, n, t, u)

256 × 256 px, PNG con transparencia real; letra inicial dorada sobre placa
verde petróleo oscura con filete ornamentado. Se piden las iniciales de la
primera palabra de la explicación de cada lección que se quiera ilustrar:

| Letra | Lecciones |
|---|---|
| `u` | I El dominio del centro y II La doble amenaza |
| `e` | III Las amenazas superpuestas |
| `n` | IV La paridad y el control del final |

Cuando se redacten nuevas lecciones se añadirán sus iniciales (las actuales V–VIII
empiezan por «A», «T», «E» y «U»). Mientras no existan, la interfaz usa la
capitular tipográfica CSS actual. Nombre: `capitular-<letra>-original.png`.

## 8. Opcionales posteriores (no pedir todavía)

- **Iconos ilustrados** (128 × 128 con transparencia; resumen 256 × 256):
  menú (inicio, sonido activo/silenciado, tema claro/oscuro/automático),
  acciones de portada (jugar, academia, configurar, continuar), cierre y cuatro
  iconos de resumen.
- **Accesos «Elige tu camino»** (455 × 141): Jugar, Academia, Progreso.
- **Materiales de duelo** (casillas 224 × 224, paneles ~160 × 207, botones
  ~405 × 54, barras de turno ~450 × 50): solo si tras revisar el render se
  decide sustituir los materiales CSS/SVG actuales.

## 9. Integración al recibir el arte

1. Guardar los PNG originales en `docs/connect-iv-v3/assets/originales/`.
2. Optimizar con `vips` y actualizar `docs/art-exploration/inventario.md` con
   dimensiones, peso y comando de reproducción.
3. Sustituir las rutas servidas de escenas (mismos nombres) y actualizar la
   caché de `public/sw.js`.
4. Para fichas y medallones, actualizar el mapa centralizado de `fichas.ts` y
   `MedallaLogro.vue`; para portadas nuevas, `PORTADAS_ACADEMIA` en `App.vue` y
   `PORTADAS` en `Academia.vue`; para capitulares, la regla de lectura de
   `Academia.vue`.
5. Revisar en claro y oscuro, escritorio y móvil, y registrar la aceptación del
   PO en `docs/verificacion.md`.
