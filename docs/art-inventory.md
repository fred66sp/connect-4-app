# Inventario de arte servido de CONNECT IV

Estado a 29 de diciembre de 2026. Este es el inventario vigente del arte servido por CONNECT IV: lo que consume la aplicación desde `public/art/` y `public/favicon.svg`, con su función, dimensiones, formato, peso, origen y estado de uso visual. El catálogo visual hermano vive en `.explanations/art-catalog/connect-iv-asset-catalog.pdf` y se regenera con `python3 .explanations/art-catalog/generate_catalog.py`. El antiguo `docs/art-exploration/inventario.md` se conserva como histórico de las iteraciones previas.

Cifras actuales: **124 recursos servidos**, **124 en uso visual** y **0 sin uso visual**.

## 1. Clasificación

| Familia | Recursos | En uso | Sin uso | Formatos |
|---|---:|---:|---:|---|
| Escenas ambientales | 16 | 16 | 0 | AVIF (AV1) sin alfa, WebP sin alfa |
| Cielos de cabecera | 4 | 4 | 0 | WebP sin alfa |
| Retratos de personajes | 5 | 5 | 0 | WebP sin alfa |
| Retratos de rivales | 5 | 5 | 0 | WebP sin alfa |
| Portadas de Academia | 8 | 8 | 0 | WebP con alfa |
| Condecoraciones de logro | 32 | 32 | 0 | WebP con alfa |
| Fichas de cuerpo entero | 10 | 10 | 0 | WebP con alfa |
| Medallones del duelo | 10 | 10 | 0 | WebP con alfa |
| Capitulares de la Academia | 5 | 5 | 0 | WebP con alfa |
| Iconografía victoriana | 21 | 21 | 0 | WebP con alfa |
| Cartela, pie y texturas | 4 | 4 | 0 | WebP con alfa, WebP sin alfa |
| Ornamentos y favicon | 4 | 4 | 0 | SVG |
| **Total** | **124** | **124** | **0** | |

## 2. Arte servido por función

### 2.1 Escenas ambientales

Ocho escenas ilustradas servidas en AVIF con respaldo WebP (16 ficheros): cuatro parejas día/noche con la misma composición para Inicio, Duelo, Configuración/Progreso y Academia. Se aplican mediante los tokens CSS `--c4-escena-*` y `image-set`.

_16 recursos; 16 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/academia-dia-original.avif` | Escena de fondo de la Academia en tema claro (`--c4-escena-academia`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1672 × 941 px | AVIF (AV1) sin alfa | 187.972 B | `docs/connect-iv-v3/assets/originales/academia-dia-original.png` | Sí |
| `art/academia-dia-original.webp` | Escena de fondo de la Academia en tema claro (`--c4-escena-academia`). Respaldo WebP declarado en los tokens de tema e image-set. | 1672 × 941 px | WebP sin alfa | 437.240 B | `docs/connect-iv-v3/assets/originales/academia-dia-original.png` | Sí |
| `art/academia-noche-original.avif` | Escena de fondo de la Academia en tema oscuro (`--c4-escena-academia`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1672 × 941 px | AVIF (AV1) sin alfa | 146.582 B | `docs/connect-iv-v3/assets/originales/academia-noche-original.png` | Sí |
| `art/academia-noche-original.webp` | Escena de fondo de la Academia en tema oscuro (`--c4-escena-academia`). Respaldo WebP declarado en los tokens de tema e image-set. | 1672 × 941 px | WebP sin alfa | 353.124 B | `docs/connect-iv-v3/assets/originales/academia-noche-original.png` | Sí |
| `art/parlor-original.avif` | Escena de fondo de Inicio en tema claro (`--c4-escena-inicio`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1671 × 941 px | AVIF (AV1) sin alfa | 164.880 B | `docs/connect-iv-v3/assets/originales/parlor-original.png` | Sí |
| `art/parlor-original.webp` | Escena de fondo de Inicio en tema claro (`--c4-escena-inicio`). Respaldo WebP declarado en los tokens de tema e image-set. | 1671 × 941 px | WebP sin alfa | 374.310 B | `docs/connect-iv-v3/assets/originales/parlor-original.png` | Sí |
| `art/parlor-variant-original.avif` | Escena de fondo de Configuración y Progreso en tema claro (`--c4-escena-clara`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1672 × 941 px | AVIF (AV1) sin alfa | 156.048 B | `docs/connect-iv-v3/assets/originales/parlor-variant-original.png` | Sí |
| `art/parlor-variant-original.webp` | Escena de fondo de Configuración y Progreso en tema claro (`--c4-escena-clara`). Respaldo WebP declarado en los tokens de tema e image-set. | 1672 × 941 px | WebP sin alfa | 384.466 B | `docs/connect-iv-v3/assets/originales/parlor-variant-original.png` | Sí |
| `art/study-dark-original.avif` | Escena de fondo de Inicio en tema oscuro (`--c4-escena-inicio`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1671 × 941 px | AVIF (AV1) sin alfa | 167.120 B | `docs/connect-iv-v3/assets/originales/study-dark-original.png` | Sí |
| `art/study-dark-original.webp` | Escena de fondo de Inicio en tema oscuro (`--c4-escena-inicio`). Respaldo WebP declarado en los tokens de tema e image-set. | 1671 × 941 px | WebP sin alfa | 376.446 B | `docs/connect-iv-v3/assets/originales/study-dark-original.png` | Sí |
| `art/study-light-original.avif` | Escena de fondo del Duelo en tema claro (`--c4-escena-juego`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1672 × 941 px | AVIF (AV1) sin alfa | 181.021 B | `docs/connect-iv-v3/assets/originales/study-light-original.png` | Sí |
| `art/study-light-original.webp` | Escena de fondo del Duelo en tema claro (`--c4-escena-juego`). Respaldo WebP declarado en los tokens de tema e image-set. | 1672 × 941 px | WebP sin alfa | 432.182 B | `docs/connect-iv-v3/assets/originales/study-light-original.png` | Sí |
| `art/study-original.avif` | Escena de fondo del Duelo en tema oscuro (`--c4-escena-juego`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1672 × 941 px | AVIF (AV1) sin alfa | 127.233 B | `docs/connect-iv-v3/assets/originales/study-original.png` | Sí |
| `art/study-original.webp` | Escena de fondo del Duelo en tema oscuro (`--c4-escena-juego`). Respaldo WebP declarado en los tokens de tema e image-set. | 1672 × 941 px | WebP sin alfa | 330.628 B | `docs/connect-iv-v3/assets/originales/study-original.png` | Sí |
| `art/study-sunset-original.avif` | Escena de fondo de Configuración y Progreso en tema oscuro (`--c4-escena-clara`). Se sirve en AVIF preferente dentro de image-set, con WebP de respaldo. | 1672 × 941 px | AVIF (AV1) sin alfa | 119.045 B | `docs/connect-iv-v3/assets/originales/study-sunset-original.png` | Sí |
| `art/study-sunset-original.webp` | Escena de fondo de Configuración y Progreso en tema oscuro (`--c4-escena-clara`). Respaldo WebP declarado en los tokens de tema e image-set. | 1672 × 941 px | WebP sin alfa | 314.814 B | `docs/connect-iv-v3/assets/originales/study-sunset-original.png` | Sí |

### 2.2 Cielos de cabecera

Cuatro cielos grabados que rotan al azar en la cabecera de la marca al cargar la aplicación (`CIELOS_CABECERA`). Todos tienen consumo visual confirmado.

_4 recursos; 4 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/sky-original.webp` | Cielo de cabecera de la marca en Inicio; rota al azar entre los cuatro (`CIELOS_CABECERA`). | 1920 × 640 px | WebP sin alfa | 366.646 B | `docs/connect-iv-v3/assets/originales/sky-original.webp` | Sí |
| `art/sky-coast.webp` | Cielo de cabecera de la marca en Inicio; rota al azar entre los cuatro (`CIELOS_CABECERA`). | 2172 × 724 px | WebP sin alfa | 463.770 B | `docs/connect-iv-v3/assets/originales/sky-coast.png` | Sí |
| `art/sky-valley.webp` | Cielo de cabecera de la marca en Inicio; rota al azar entre los cuatro (`CIELOS_CABECERA`). | 2172 × 724 px | WebP sin alfa | 432.584 B | `docs/connect-iv-v3/assets/originales/sky-valley.png` | Sí |
| `art/sky-alpine.webp` | Cielo de cabecera de la marca en Inicio; rota al azar entre los cuatro (`CIELOS_CABECERA`). | 2172 × 724 px | WebP sin alfa | 512.884 B | `docs/connect-iv-v3/assets/originales/sky-alpine.png` | Sí |

### 2.3 Retratos de personajes

Cinco retratos de 360 × 360 px para la selección de personaje humano y su presencia en Inicio, Configuración y la previa de partida; el duelo usa los medallones. Se resuelven desde `RETRATO_PERSONAJE` y `retratoPersonaje()`.

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/personaje-0-original.webp` | Retrato de El Estratega para la selección de personaje, Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 56.524 B | `docs/connect-iv-v3/assets/originales/personaje-0-original.png` | Sí |
| `art/personaje-1-original.webp` | Retrato de La Ingeniera para la selección de personaje, Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 48.400 B | `docs/connect-iv-v3/assets/originales/personaje-1-original.png` | Sí |
| `art/personaje-2-original.webp` | Retrato de El Profesor para la selección de personaje, Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 67.798 B | `docs/connect-iv-v3/assets/originales/personaje-2-original.png` | Sí |
| `art/personaje-3-original.webp` | Retrato de La Aristócrata para la selección de personaje, Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 48.100 B | `docs/connect-iv-v3/assets/originales/personaje-3-original.png` | Sí |
| `art/personaje-4-original.webp` | Retrato de El Capitán para la selección de personaje, Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 48.974 B | `docs/connect-iv-v3/assets/originales/personaje-4-original.png` | Sí |

### 2.4 Retratos de rivales

Cinco retratos de 360 × 360 px para los niveles de la IA en Inicio, Configuración y la previa de partida; el duelo usa los medallones. Se resuelven dinámicamente con `retratoRival()` a partir de `NIVELES_IA`.

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/rival-0-original.webp` | Retrato de El Aprendiz (nivel principiante) en Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 49.240 B | `docs/connect-iv-v3/assets/originales/rival-0-original.webp` | Sí |
| `art/rival-1-original.webp` | Retrato de El Relojero (nivel facil) en Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 55.442 B | `docs/connect-iv-v3/assets/originales/rival-1-original.webp` | Sí |
| `art/rival-2-original.webp` | Retrato de La Mecánica (nivel normal) en Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 56.756 B | `docs/connect-iv-v3/assets/originales/rival-2-original.webp` | Sí |
| `art/rival-3-original.webp` | Retrato de El Inventor (nivel dificil) en Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 51.600 B | `docs/connect-iv-v3/assets/originales/rival-3-original.webp` | Sí |
| `art/rival-4-original.webp` | Retrato de El Autómata (nivel experto) en Inicio, Configuración y la previa de partida. | 360 × 360 px | WebP sin alfa | 55.054 B | `docs/connect-iv-v3/assets/originales/rival-4-original.webp` | Sí |

### 2.5 Portadas de Academia

Ocho portadas de 600 × 800 px con alfa para los tratados de la Academia. Se resuelven desde `PORTADAS_ACADEMIA`, `PORTADAS` y `portadaDe()`.

_8 recursos; 8 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/academia-libro-centro-original.webp` | Portada del tratado «El dominio del centro» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 227.012 B | `docs/connect-iv-v3/assets/originales/academia-libro-centro-original.png` | Sí |
| `art/academia-libro-doble-amenaza-original.webp` | Portada del tratado «La doble amenaza» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 211.376 B | `docs/connect-iv-v3/assets/originales/academia-libro-doble-amenaza-original.png` | Sí |
| `art/academia-libro-amenazas-superpuestas-original.webp` | Portada del tratado «Las amenazas superpuestas» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 210.006 B | `docs/connect-iv-v3/assets/originales/academia-libro-amenazas-superpuestas-original.png` | Sí |
| `art/academia-libro-paridad-original.webp` | Portada del tratado «La paridad y el control del final» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 219.992 B | `docs/connect-iv-v3/assets/originales/academia-libro-paridad-original.png` | Sí |
| `art/academia-libro-defensa-original.webp` | Portada del tratado «El arte de bloquear» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 183.498 B | `docs/connect-iv-v3/assets/originales/academia-libro-defensa-original.png` | Sí |
| `art/academia-libro-iniciativa-original.webp` | Portada del tratado «La iniciativa y la casilla de apoyo» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 196.668 B | `docs/connect-iv-v3/assets/originales/academia-libro-iniciativa-original.png` | Sí |
| `art/academia-libro-finales-original.webp` | Portada del tratado «El final y el tablero lleno» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 199.318 B | `docs/connect-iv-v3/assets/originales/academia-libro-finales-original.png` | Sí |
| `art/academia-libro-analisis-original.webp` | Portada del tratado «Análisis de una partida» en el índice de la Academia y en la cabecera de la lección. | 600 × 800 px | WebP con alfa | 169.200 B | `docs/connect-iv-v3/assets/originales/academia-libro-analisis-original.png` | Sí |

### 2.6 Condecoraciones de logro

Treinta y dos recursos: ocho medallas grandes de 400 × 480 px para el desbloqueo y ocho miniaturas de 192 × 230 px para la vitrina y la lista; además, sus ocho versiones bloqueadas grandes y ocho miniaturas bloqueadas en plata.

_32 recursos; 32 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/medalla-primera-victoria.webp` | Medalla de Primera victoria en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 78.498 B | `docs/connect-iv-v3/medallas/primera-victoria.png` | Sí |
| `art/medalla-primera-victoria-lista.webp` | Miniatura de Primera victoria en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 14.320 B | `docs/connect-iv-v3/medallas/primera-victoria.png` | Sí |
| `art/medalla-primera-victoria-bloqueada.webp` | Medalla de Primera victoria en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 39.296 B | `docs/connect-iv-v3/medallas/medalla-primera-victoria-bloqueada.png` | Sí |
| `art/medalla-primera-victoria-bloqueada-lista.webp` | Miniatura de Primera victoria bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 11.482 B | `docs/connect-iv-v3/medallas/medalla-primera-victoria-bloqueada.png` | Sí |
| `art/medalla-en-racha.webp` | Medalla de En racha en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 77.728 B | `docs/connect-iv-v3/medallas/en-racha.png` | Sí |
| `art/medalla-en-racha-lista.webp` | Miniatura de En racha en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 14.054 B | `docs/connect-iv-v3/medallas/en-racha.png` | Sí |
| `art/medalla-en-racha-bloqueada.webp` | Medalla de En racha en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 39.858 B | `docs/connect-iv-v3/medallas/medalla-en-racha-bloqueada.png` | Sí |
| `art/medalla-en-racha-bloqueada-lista.webp` | Miniatura de En racha bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 11.398 B | `docs/connect-iv-v3/medallas/medalla-en-racha-bloqueada.png` | Sí |
| `art/medalla-rival-domado.webp` | Medalla de Rival domado en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 78.322 B | `docs/connect-iv-v3/medallas/rival-domado.png` | Sí |
| `art/medalla-rival-domado-lista.webp` | Miniatura de Rival domado en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 13.888 B | `docs/connect-iv-v3/medallas/rival-domado.png` | Sí |
| `art/medalla-rival-domado-bloqueada.webp` | Medalla de Rival domado en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 40.052 B | `docs/connect-iv-v3/medallas/medalla-rival-domado-bloqueada.png` | Sí |
| `art/medalla-rival-domado-bloqueada-lista.webp` | Miniatura de Rival domado bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 11.276 B | `docs/connect-iv-v3/medallas/medalla-rival-domado-bloqueada.png` | Sí |
| `art/medalla-cabeza-fria.webp` | Medalla de Cabeza fría en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 81.834 B | `docs/connect-iv-v3/medallas/cabeza-fria.png` | Sí |
| `art/medalla-cabeza-fria-lista.webp` | Miniatura de Cabeza fría en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 14.814 B | `docs/connect-iv-v3/medallas/cabeza-fria.png` | Sí |
| `art/medalla-cabeza-fria-bloqueada.webp` | Medalla de Cabeza fría en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 41.202 B | `docs/connect-iv-v3/medallas/medalla-cabeza-fria-bloqueada.png` | Sí |
| `art/medalla-cabeza-fria-bloqueada-lista.webp` | Miniatura de Cabeza fría bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 11.782 B | `docs/connect-iv-v3/medallas/medalla-cabeza-fria-bloqueada.png` | Sí |
| `art/medalla-maestro-de-la-maquina.webp` | Medalla de Maestro de la máquina en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 81.530 B | `docs/connect-iv-v3/medallas/maestro-de-la-maquina.png` | Sí |
| `art/medalla-maestro-de-la-maquina-lista.webp` | Miniatura de Maestro de la máquina en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 14.944 B | `docs/connect-iv-v3/medallas/maestro-de-la-maquina.png` | Sí |
| `art/medalla-maestro-de-la-maquina-bloqueada.webp` | Medalla de Maestro de la máquina en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 47.228 B | `docs/connect-iv-v3/medallas/medalla-maestro-de-la-maquina-bloqueada.png` | Sí |
| `art/medalla-maestro-de-la-maquina-bloqueada-lista.webp` | Miniatura de Maestro de la máquina bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 11.946 B | `docs/connect-iv-v3/medallas/medalla-maestro-de-la-maquina-bloqueada.png` | Sí |
| `art/medalla-a-pulso.webp` | Medalla de A pulso en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 79.886 B | `docs/connect-iv-v3/medallas/a-pulso.png` | Sí |
| `art/medalla-a-pulso-lista.webp` | Miniatura de A pulso en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 14.532 B | `docs/connect-iv-v3/medallas/a-pulso.png` | Sí |
| `art/medalla-a-pulso-bloqueada.webp` | Medalla de A pulso en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 43.752 B | `docs/connect-iv-v3/medallas/medalla-a-pulso-bloqueada.png` | Sí |
| `art/medalla-a-pulso-bloqueada-lista.webp` | Miniatura de A pulso bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 12.820 B | `docs/connect-iv-v3/medallas/medalla-a-pulso-bloqueada.png` | Sí |
| `art/medalla-veterano.webp` | Medalla de Veterano en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 83.696 B | `docs/connect-iv-v3/medallas/veterano.png` | Sí |
| `art/medalla-veterano-lista.webp` | Miniatura de Veterano en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 15.454 B | `docs/connect-iv-v3/medallas/veterano.png` | Sí |
| `art/medalla-veterano-bloqueada.webp` | Medalla de Veterano en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 49.276 B | `docs/connect-iv-v3/medallas/medalla-veterano-bloqueada.png` | Sí |
| `art/medalla-veterano-bloqueada-lista.webp` | Miniatura de Veterano bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 13.678 B | `docs/connect-iv-v3/medallas/medalla-veterano-bloqueada.png` | Sí |
| `art/medalla-serie-ganada.webp` | Medalla de Serie ganada en el diálogo de desbloqueo y su destello. | 400 × 480 px | WebP con alfa | 80.850 B | `docs/connect-iv-v3/medallas/serie-ganada.png` | Sí |
| `art/medalla-serie-ganada-lista.webp` | Miniatura de Serie ganada en la vitrina de Inicio y la lista de logros. | 192 × 230 px | WebP con alfa | 14.628 B | `docs/connect-iv-v3/medallas/serie-ganada.png` | Sí |
| `art/medalla-serie-ganada-bloqueada.webp` | Medalla de Serie ganada en su versión bloqueada (400 × 480 px), exportada en `IMAGEN_MEDALLA_BLOQUEADA`. | 400 × 480 px | WebP con alfa | 42.876 B | `docs/connect-iv-v3/medallas/medalla-serie-ganada-bloqueada.png` | Sí |
| `art/medalla-serie-ganada-bloqueada-lista.webp` | Miniatura de Serie ganada bloqueada (192 × 230 px) en la vitrina y la lista de logros. | 192 × 230 px | WebP con alfa | 12.480 B | `docs/connect-iv-v3/medallas/medalla-serie-ganada-bloqueada.png` | Sí |

### 2.7 Fichas de cuerpo entero

Diez fichas de 1024 × 1536 px con alfa para el diálogo de ficha narrativa: cinco personalidades y cinco adversarios. Se resuelven desde `fichas.ts` y `FichaPersonaje.vue` y se cargan bajo demanda.

_10 recursos; 10 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/ficha-personaje-estratega-original.webp` | Ficha de cuerpo entero de El Estratega (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 191.806 B | `docs/connect-iv-v3/assets/originales/ficha-personaje-estratega-original.png` | Sí |
| `art/ficha-personaje-ingeniera-original.webp` | Ficha de cuerpo entero de La Ingeniera (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 248.948 B | `docs/connect-iv-v3/assets/originales/ficha-personaje-ingeniera-original.png` | Sí |
| `art/ficha-personaje-profesor-original.webp` | Ficha de cuerpo entero de El Profesor (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 214.774 B | `docs/connect-iv-v3/assets/originales/ficha-personaje-profesor-original.png` | Sí |
| `art/ficha-personaje-aristocrata-original.webp` | Ficha de cuerpo entero de La Aristócrata (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 240.862 B | `docs/connect-iv-v3/assets/originales/ficha-personaje-aristocrata-original.png` | Sí |
| `art/ficha-personaje-capitan-original.webp` | Ficha de cuerpo entero de El Capitán (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 207.908 B | `docs/connect-iv-v3/assets/originales/ficha-personaje-capitan-original.png` | Sí |
| `art/ficha-rival-principiante-original.webp` | Ficha de cuerpo entero de El Aprendiz (adversario) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 160.554 B | `docs/connect-iv-v3/assets/originales/ficha-rival-principiante-original.png` | Sí |
| `art/ficha-rival-facil-original.webp` | Ficha de cuerpo entero de El Relojero (adversario) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 205.996 B | `docs/connect-iv-v3/assets/originales/ficha-rival-facil-original.png` | Sí |
| `art/ficha-rival-normal-original.webp` | Ficha de cuerpo entero de La Mecánica (adversario) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 242.024 B | `docs/connect-iv-v3/assets/originales/ficha-rival-normal-original.png` | Sí |
| `art/ficha-rival-dificil-original.webp` | Ficha de cuerpo entero de El Inventor (adversario) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 247.352 B | `docs/connect-iv-v3/assets/originales/ficha-rival-dificil-original.png` | Sí |
| `art/ficha-rival-experto-original.webp` | Ficha de cuerpo entero de El Autómata (adversario) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa | 227.006 B | `docs/connect-iv-v3/assets/originales/ficha-rival-experto-original.png` | Sí |

### 2.8 Medallones del duelo

Diez medallones circulares de 448 × 448 px con alfa para los paneles de jugador del duelo; portada y Configuración conservan los retratos.

_10 recursos; 10 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/medallon-estratega-original.webp` | Medallón de El Estratega en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 61.528 B | `docs/connect-iv-v3/assets/originales/medallon-estratega-original.png` | Sí |
| `art/medallon-ingeniera-original.webp` | Medallón de La Ingeniera en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 56.422 B | `docs/connect-iv-v3/assets/originales/medallon-ingeniera-original.png` | Sí |
| `art/medallon-profesor-original.webp` | Medallón de El Profesor en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 61.106 B | `docs/connect-iv-v3/assets/originales/medallon-profesor-original.png` | Sí |
| `art/medallon-aristocrata-original.webp` | Medallón de La Aristócrata en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 56.430 B | `docs/connect-iv-v3/assets/originales/medallon-aristocrata-original.png` | Sí |
| `art/medallon-capitan-original.webp` | Medallón de El Capitán en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 58.260 B | `docs/connect-iv-v3/assets/originales/medallon-capitan-original.png` | Sí |
| `art/medallon-principiante-original.webp` | Medallón de El Aprendiz en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 54.720 B | `docs/connect-iv-v3/assets/originales/medallon-principiante-original.png` | Sí |
| `art/medallon-facil-original.webp` | Medallón de El Relojero en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 55.966 B | `docs/connect-iv-v3/assets/originales/medallon-facil-original.png` | Sí |
| `art/medallon-normal-original.webp` | Medallón de La Mecánica en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 57.004 B | `docs/connect-iv-v3/assets/originales/medallon-normal-original.png` | Sí |
| `art/medallon-dificil-original.webp` | Medallón de El Inventor en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 57.584 B | `docs/connect-iv-v3/assets/originales/medallon-dificil-original.png` | Sí |
| `art/medallon-experto-original.webp` | Medallón de El Autómata en los paneles del duelo (448 × 448 px con alfa). | 448 × 448 px | WebP con alfa | 58.566 B | `docs/connect-iv-v3/assets/originales/medallon-experto-original.png` | Sí |

### 2.9 Capitulares de la Academia

Cinco capitulares ilustradas de 256 × 256 px con alfa para la inicial del primer párrafo de las ocho lecciones; la tipográfica CSS queda como respaldo.

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/capitular-a-original.webp` | Capitular ilustrada «A» de la lección V «El arte de bloquear». | 256 × 256 px | WebP con alfa | 16.608 B | `docs/connect-iv-v3/assets/originales/capitular-a-original.png` | Sí |
| `art/capitular-e-original.webp` | Capitular ilustrada «E» de la lecciones III «Las amenazas superpuestas» y VII «El final y el tablero lleno». | 256 × 256 px | WebP con alfa | 15.956 B | `docs/connect-iv-v3/assets/originales/capitular-e-original.png` | Sí |
| `art/capitular-n-original.webp` | Capitular ilustrada «N» de la lección IV «La paridad y el control del final». | 256 × 256 px | WebP con alfa | 16.184 B | `docs/connect-iv-v3/assets/originales/capitular-n-original.png` | Sí |
| `art/capitular-t-original.webp` | Capitular ilustrada «T» de la lección VI «La iniciativa y la casilla de apoyo». | 256 × 256 px | WebP con alfa | 15.088 B | `docs/connect-iv-v3/assets/originales/capitular-t-original.png` | Sí |
| `art/capitular-u-original.webp` | Capitular ilustrada «U» de la lecciones I «El dominio del centro», II «La doble amenaza» y VIII «Análisis de una partida». | 256 × 256 px | WebP con alfa | 14.886 B | `docs/connect-iv-v3/assets/originales/capitular-u-original.png` | Sí |

### 2.10 Iconografía victoriana

Veintiún iconos originales en latón envejecido, grabado y esmalte verde petróleo, servidos en WebP de 128 × 128 px con alfa y margen homogéneo (misma imagen en tema claro y oscuro). Se centralizan en `ICONOS_ILUSTRADOS` de `Icono.vue` a partir de `integracion-128` y se muestran entre 22 y 48 px CSS según su contexto.

_21 recursos; 21 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/icono-inicio.webp` | Inicio en la navegación principal (`NombreIcono` «inicio»). | 128 × 128 px | WebP con alfa | 6.454 B | `docs/connect-iv-v3/assets/originales/icono-inicio-original.png` | Sí |
| `art/icono-jugar.webp` | Jugar en navegación, hero, Configuración, Academia y progreso vacío. | 128 × 128 px | WebP con alfa | 3.778 B | `docs/connect-iv-v3/assets/originales/icono-jugar-original.png` | Sí |
| `art/icono-academia.webp` | Academia en navegación, acceso desde Inicio, botón volver y cabecera de la Academia. | 128 × 128 px | WebP con alfa | 4.334 B | `docs/connect-iv-v3/assets/originales/icono-academia-original.png` | Sí |
| `art/icono-configuracion.webp` | Configurar en navegación, hero y cabecera de Configuración. | 128 × 128 px | WebP con alfa | 5.950 B | `docs/connect-iv-v3/assets/originales/icono-configuracion-original.png` | Sí |
| `art/icono-progreso.webp` | Progreso en navegación, cabecera de Progreso, estado vacío y consulta desde honores. | 128 × 128 px | WebP con alfa | 6.218 B | `docs/connect-iv-v3/assets/originales/icono-progreso-original.png` | Sí |
| `art/icono-sonido.webp` | Estado de sonido activado en la cabecera. | 128 × 128 px | WebP con alfa | 5.992 B | `docs/connect-iv-v3/assets/originales/icono-sonido-original.png` | Sí |
| `art/icono-silencio.webp` | Estado de sonido silenciado en la cabecera. | 128 × 128 px | WebP con alfa | 4.966 B | `docs/connect-iv-v3/assets/originales/icono-silencio-original.png` | Sí |
| `art/icono-tema-claro.webp` | Preferencia de tema claro en la cabecera. | 128 × 128 px | WebP con alfa | 6.190 B | `docs/connect-iv-v3/assets/originales/icono-tema-claro-original.png` | Sí |
| `art/icono-tema-oscuro.webp` | Preferencia de tema oscuro en la cabecera. | 128 × 128 px | WebP con alfa | 6.370 B | `docs/connect-iv-v3/assets/originales/icono-tema-oscuro-original.png` | Sí |
| `art/icono-tema-auto.webp` | Preferencia de tema automático en la cabecera. | 128 × 128 px | WebP con alfa | 6.366 B | `docs/connect-iv-v3/assets/originales/icono-tema-auto-original.png` | Sí |
| `art/icono-continuar.webp` | Continuar partida guardada en la portada. | 128 × 128 px | WebP con alfa | 3.676 B | `docs/connect-iv-v3/assets/originales/icono-continuar-original.png` | Sí |
| `art/icono-personaje.webp` | Personalidades en cabecera de sección y botón «Elegir personaje». | 128 × 128 px | WebP con alfa | 5.200 B | `docs/connect-iv-v3/assets/originales/icono-personaje-original.png` | Sí |
| `art/icono-adversario.webp` | Adversarios en cabecera de sección y botón «Elegir adversario». | 128 × 128 px | WebP con alfa | 6.622 B | `docs/connect-iv-v3/assets/originales/icono-adversario-original.png` | Sí |
| `art/icono-clasica.webp` | Modalidad Clásica en tarjetas de Inicio y selección de Configuración. | 128 × 128 px | WebP con alfa | 3.782 B | `docs/connect-iv-v3/assets/originales/icono-clasica-original.png` | Sí |
| `art/icono-rapida.webp` | Modalidad Rápida en tarjetas de Inicio y selección de Configuración. | 128 × 128 px | WebP con alfa | 5.298 B | `docs/connect-iv-v3/assets/originales/icono-rapida-original.png` | Sí |
| `art/icono-mejor-de-tres.webp` | Modalidad Mejor de tres en tarjetas de Inicio y selección de Configuración. | 128 × 128 px | WebP con alfa | 5.806 B | `docs/connect-iv-v3/assets/originales/icono-mejor-de-tres-original.png` | Sí |
| `art/icono-entrenamiento.webp` | Modalidad Entrenamiento en tarjetas de Inicio y selección de Configuración. | 128 × 128 px | WebP con alfa | 5.632 B | `docs/connect-iv-v3/assets/originales/icono-entrenamiento-original.png` | Sí |
| `art/icono-cerrar.webp` | Cierre de la ficha narrativa (borde superior centrado) y abandonar en cabecera del duelo. | 128 × 128 px | WebP con alfa | 5.998 B | `docs/connect-iv-v3/assets/originales/icono-cerrar-original.png` | Sí |
| `art/icono-anterior.webp` | Navegación lateral anterior de la ficha narrativa dentro de su grupo. | 128 × 128 px | WebP con alfa | 3.512 B | `docs/connect-iv-v3/assets/originales/icono-anterior-original.png` | Sí |
| `art/icono-siguiente.webp` | Navegación lateral siguiente de la ficha narrativa dentro de su grupo. | 128 × 128 px | WebP con alfa | 3.506 B | `docs/connect-iv-v3/assets/originales/icono-siguiente-original.png` | Sí |
| `art/icono-confirmar.webp` | Confirmar la elección de personaje o adversario en la ficha narrativa. | 128 × 128 px | WebP con alfa | 3.160 B | `docs/connect-iv-v3/assets/originales/icono-confirmar-original.png` | Sí |

### 2.11 Cartela, pie y texturas

Cuatro recursos de identidad y ambiente: la cartela de marca (1120 × 560 px), la banda ilustrada del pie (1600 × 533 px), la textura de veta del tablero (240 × 180 px) y la textura de cuero teñida de paneles y fichas (300 × 300 px con alfa).

_4 recursos; 4 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/cartela.webp` | Cartela de marca en la cabecera de la aplicación. | 1120 × 560 px | WebP con alfa | 172.744 B | `docs/connect-iv-v3/assets/cartela.png` | Sí |
| `art/footer-original.webp` | Banda ilustrada del pie común de la aplicación. | 1600 × 533 px | WebP con alfa | 206.494 B | `docs/connect-iv-v3/assets/originales/footer-original.png` | Sí |
| `art/grain.webp` | Textura de veta de madera en el patrón SVG del tablero. | 240 × 180 px | WebP sin alfa | 33.012 B | `Textura local sin original de mayor resolución en docs/` | Sí |
| `art/leather.webp` | Textura de cuero teñido en los paneles de personalidades y adversarios de la portada y en la ilustración de las fichas modales. | 300 × 300 px | WebP con alfa | 57.690 B | `docs/connect-iv-v3/assets/originales/leather-original.png` | Sí |

### 2.12 Ornamentos y favicon

Cuatro vectores SVG locales: tres ornamentos de interfaz (esquina, filigrana y separador) y el favicon de la aplicación.

_4 recursos; 4 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso | Origen | Uso visual |
|---|---|---|---|---:|---|---|
| `art/esquina.svg` | Esquina ornamental de paneles, vitrina, tablero y Academia. | 120 × 120 px | SVG | 1.829 B | `docs/connect-iv-v3/assets/esquina.svg` | Sí |
| `art/filigrana.svg` | Filigrana central de los paneles principales. | 320 × 36 px | SVG | 1.485 B | `docs/connect-iv-v3/assets/filigrana.svg` | Sí |
| `art/separador.svg` | Separador ornamental entre secciones y filete de las lecciones. | 600 × 60 px | SVG | 1.355 B | `docs/connect-iv-v3/assets/separador.svg` | Sí |
| `favicon.svg` | Icono de pestaña, manifiesto PWA y precache del service worker. | 32 × 32 px | SVG | 1.802 B | `Vector local propio` | Sí |

## 3. Originales conservados fuera del directorio servido

Los originales de alta resolución y las versiones normalizadas de entrega se conservan en `docs/connect-iv-v3/` para trazabilidad, pero no se sirven desde `public/`. El catálogo PDF incluye la tabla completa de originales; en resumen:

| Carpeta | Ficheros | Peso total |
|---|---:|---:|
| `docs/connect-iv-v3/assets/` | 1 | 2.177.674 B |
| `docs/connect-iv-v3/assets/originales/` | 91 | 196.175.189 B |
| `docs/connect-iv-v3/capitulares/` | 5 | 645.885 B |
| `docs/connect-iv-v3/iconos/` | 21 | 1.640.861 B |
| `docs/connect-iv-v3/medallas/` | 16 | 5.574.214 B |
| `docs/connect-iv-v3/medallones/` | 10 | 3.812.358 B |

Los paquetes de entrega recibidos del PO se conservan en `docs/Connect-IV-*.zip` (`muestras-arte`, `escenas-dia-noche`, `fichas-personajes-y-rivales`, `portadas-academia-V-VIII`, `medallones`, `condecoraciones-bloqueadas`, `capitulares`, `portada-corregida` e `iconos-menu-y-botones`) y las imágenes de referencia de dirección artística en `docs/connect-iv-v3/referencias/`. Las versiones normalizadas de 256 px de los iconos se conservan en `docs/connect-iv-v3/iconos/` y su guía de entrega en `docs/connect-iv-v3/iconos-LEEME.md`.

## 4. Recursos descartados y solicitudes

- **Histórico de la iteración anterior:** el inventario de `docs/art-exploration/inventario.md` recoge los recursos del prototipo sustituidos (retratos de 176 × 206, `human.webp`, `sky.webp`, `crest.webp`, `library.webp`, `sphere.webp`, `pillar.webp`), las propuestas transparentes descartadas y las oleadas de optimización con vips.
- **Arte de la alineación con Jade VI (diciembre de 2026):** paquetes de escenas día/noche, fichas de cuerpo entero, portadas V–VIII, medallones, condecoraciones bloqueadas y capitulares; la solicitud y los prompts están en `docs/art-exploration/image-prompts-chatgpt.md`.
- **Opcionales no solicitados:** accesos de «Elige tu camino» y materiales rasterizados del duelo (sección 8 del documento de prompts). Los iconos ilustrados de menú, acciones, modos y modales ya están integrados desde los paquetes `Connect-IV-portada-corregida.zip` y `Connect-IV-iconos-menu-y-botones.zip` (29 de diciembre de 2026).

## 5. Límites

- La verificación de uso visual es estática (trazado de referencias en código sin pruebas automáticas); no sustituye la revisión renderizada ni la aceptación visual del PO. El render del arte integrado en diciembre de 2026 está revisado por el PO en escritorio, pero no se han medido pesos de transferencia reales ni otros navegadores.
- El service worker precarga un subconjunto del arte (escenas AVIF, un cielo, miniaturas de medalla en color y bloqueadas, medallones, capitulares, los 21 iconos victorianos, retratos, ocho portadas y recursos de identidad) en la caché `connect-iv-v34`; el resto (respaldos WebP de escenas, cielos alternativos, fichas de cuerpo entero y medallas grandes) se cachea bajo demanda.
- Los recursos son locales y originales; no hay CDN, fuentes ni imágenes externas en ejecución. Los pesos servidos no siguen una regla uniforme de 2× respecto al tamaño CSS de uso: se detallan por fichero en la tabla anterior.
- Las escenas son fondos opacos sin transparencia; las fichas, medallones, condecoraciones y capitulares usan WebP con alfa real. Las portadas de Academia se sirven a 600 × 800 px desde originales de 1086 × 1448 px.
