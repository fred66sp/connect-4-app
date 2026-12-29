# CONNECT IV — Iconografía victoriana

21 iconos originales con transparencia, preparados para integrarse en claro y oscuro.
La colección utiliza latón envejecido, grabado ornamental y pequeños detalles de
esmalte verde petróleo. Las ilustraciones no contienen texto ni fondos de botón.

## Entrega

- `originales/`: recortes PNG de las ilustraciones de generación a su resolución nativa;
  conservarlos como fuentes.
- `integracion-128/`: PNG cuadrados 128 × 128 px, de margen homogéneo.
- `integracion-256/`: PNG cuadrados 256 × 256 px para cabeceras, tarjetas y vistas ampliadas.

Los dos tamaños de integración usan idéntica composición. Optimizar a WebP/AVIF
con transparencia mediante el flujo ya existente del proyecto, sin modificar originales.

## Mapa de recursos

| Nombre base | Uso |
|---|---|
| icono-inicio | Inicio |
| icono-jugar | Jugar, Jugar ahora, Empezar partida |
| icono-academia | Academia, Entrar en la Academia, tratados |
| icono-configuracion | Configuración, Configurar partida |
| icono-progreso | Progreso, Consultar mi progreso, condecoraciones |
| icono-sonido | Sonido activado |
| icono-silencio | Sonido desactivado |
| icono-tema-claro | Tema claro |
| icono-tema-oscuro | Tema oscuro |
| icono-tema-auto | Tema automático |
| icono-continuar | Continuar partida, cuando exista |
| icono-personaje | Elegir personaje, personalidades |
| icono-adversario | Elegir adversario, rivales |
| icono-clasica | Modo Clásica, resumen de modos |
| icono-rapida | Modo Rápida |
| icono-mejor-de-tres | Modo Mejor de tres |
| icono-entrenamiento | Modo Entrenamiento |
| icono-cerrar | Cierre de modal |
| icono-anterior | Ficha anterior |
| icono-siguiente | Ficha siguiente |
| icono-confirmar | Seleccionar/confirmar cuando proceda |

## Integración propuesta

1. Reutiliza un mapa/componente centralizado de iconos; no dupliques recursos
   según el tema ni repitas las imágenes en distintas carpetas.
2. En menú: tamaño visible de 20–24 px; botones hero: 26–30 px; tarjetas y
   encabezados: 32–48 px según el tamaño del texto. Icono + etiqueta con separación
   homogénea, alinear verticalmente y no variar la altura de los botones por icono.
3. Los iconos de estado deben actualizarse con las preferencias reales. Conserva el
   texto accesible, aria-label, foco visible y funcionamiento del teclado.
4. Si el diseño de fichas admite navegación lateral, utiliza las flechas de la colección
   y un contenedor circular de latón/verde petróleo coherente con el cierre.
   No cambies la navegación ni lógica del juego.
5. Evita saturar: los botones de gestión de partida pueden permanecer de texto;
   no añadir iconos decorativos que no apoyen la comprensión de la acción.
6. Revisión visual manual por el PO en claro/oscuro y escritorio/móvil.
   Actualizar inventario artístico y versión de caché del service worker cuando proceda.

La colección es una propuesta de integración; no modifica el repositorio ni se
ha validado todavía en una compilación del juego.
