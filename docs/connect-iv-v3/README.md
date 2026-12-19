# CONNECT IV V3 — Entrega parcial de recursos

Abrir index.html para la muestra HTML y assets.html para el catálogo. No requiere dependencias. La muestra no reemplaza el juego Vue ni su motor.

## Integración
- assets/cartela.png: original generado independiente, RGBA 1774 × 887; cartela.webp: versión optimizada. Mantener proporción y alt localizado; el texto español está incrustado, por lo que la variante inglesa queda pendiente.
- assets/esquina.svg, filigrana.svg y separador.svg: ornamentos vectoriales originales realizados por código, aproximación al estilo aprobado, no extraídos de la lámina. Los servidos por la aplicación viven en `public/art/` con los mismos nombres.
- referencias/: imágenes de dirección artística; no son assets de producción ni deben recortarse.
- style.css: muestra de controles y superficies; adaptar a tokens y componentes existentes, sin sustituir el motor, estadísticas, accesibilidad ni PWA.

## Recursos rasterizados opcionales
La interfaz actual resuelve marcos, tablero y condecoraciones con SVG y CSS reutilizables; no necesita recursos rasterizados nuevos para esta iteración. Si el PO decide sustituir las ocho medallas por ilustraciones definitivas, el contrato de integración es:
- Finalidad: medallas de colección individuales para Primera victoria, En racha, Rival domado, Cabeza fría, Maestro de la máquina, A pulso, Veterano y Serie ganada.
- Dimensiones: 512 × 512 px para fondo de alta densidad, mostradas a 96 px CSS.
- Formato: WebP o PNG con transparencia; fondo transparente real en todo el contorno (sin halo ni rectángulo opaco) y sin texto incrustado.
- Requisito: la variante bloqueada puede derivarse en CSS/SVG, pero conviene que exista una versión apagada o un tratamiento compatible con `filter` y superposición de candado sin tapar el emblema.
- Integración: sustituir únicamente el bloque `<svg class="medalla-svg">` de `MedallaLogro.vue` por `<img>` con las mismas dimensiones lógicas y `alt=""` decorativo; el nombre, estado y progreso siguen en texto HTML.

## Pendientes
Retratos, panorama, ambientes, escudo, instrumentos y texturas independientes de alta resolución todavía no se han generado. Conservar los actuales hasta aprobar sustitutos. No usar las láminas como sprites. No desplegar sin autorización del PO.
