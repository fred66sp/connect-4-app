# CONNECT IV V3 — Entrega parcial de recursos

Abrir index.html para la muestra HTML y assets.html para el catálogo. No requiere dependencias. La muestra no reemplaza el juego Vue ni su motor.

## Integración
- assets/cartela.png: original generado independiente, RGBA 1774 × 887; cartela.webp: versión optimizada. Mantener proporción y alt localizado; el texto español está incrustado, por lo que la variante inglesa queda pendiente.
- assets/esquina.svg, filigrana.svg y separador.svg: ornamentos vectoriales originales realizados por código, aproximación al estilo aprobado, no extraídos de la lámina. Los servidos por la aplicación viven en `public/art/` con los mismos nombres.
- referencias/: imágenes de dirección artística; no son assets de producción ni deben recortarse.
- style.css: muestra de controles y superficies; adaptar a tokens y componentes existentes, sin sustituir el motor, estadísticas, accesibilidad ni PWA.

## Medallas integradas
Las ocho condecoraciones ya usan ilustraciones originales en lugar del SVG anterior:
- Fuentes: `medallas/` conserva los ocho PNG originales (400 × 480 px, RGBA con fondo transparente real) para Primera victoria, En racha, Rival domado, Cabeza fría, Maestro de la máquina, A pulso, Veterano y Serie ganada.
- Producción: `public/art/medalla-*.webp` contiene las ocho versiones optimizadas a WebP con alfa, 400 × 480 px y calidad 0.84; se muestran a 96 px CSS de ancho conservando la proporción 5:6.
- Componente: `MedallaLogro.vue` exporta `IMAGEN_MEDALLA` y sustituye el SVG por `<img class="medalla-imagen" alt="" aria-hidden="true">` decorativo. El nombre, la descripción, el estado y el progreso siguen en texto HTML y las condiciones de desbloqueo no cambian.
- Estados: las desbloqueadas muestran la ilustración a color completo; las bloqueadas aplican un filtro CSS desaturado y envejecido y un candado pequeño superpuesto en la esquina superior izquierda, sin tapar el emblema.
- PWA: `public/sw.js` precarga las ocho rutas en `FIJOS` y usa la caché `connect-iv-v13`.

## Acabado final
La celebración de victoria, la presentación de desbloqueo y las microinteracciones (destello de latón, brillo de caída, pulsación de botones y luz de controles activos) se resuelven con CSS, SVG en línea y Vue; no añaden recursos rasterizados nuevos ni modifican los PNG de `medallas/`.

## Pendientes
Retratos, panorama, ambientes, escudo, instrumentos y texturas independientes de alta resolución todavía no se han generado. Conservar los actuales hasta aprobar sustitutos. No usar las láminas como sprites. No desplegar sin autorización del PO.
