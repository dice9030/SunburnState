# Assets provisionales (revisión de diseño)

Todas las imágenes salen del propio video `video/sunburn-state.mp4` (sin IA, sin stock). Son provisionales: sirven para revisar el diseño y se sustituirán por las definitivas tras aprobarlo. Carpeta: `sunburn/assets/img/`. Formato WebP, calidad ~86–88.

Scripts (en `sunburn/tools/`): `dump_frames.py` (fotogramas a resolución completa), `common.py`, `fill.py` (relleno vertical), `bg_build.py`, `items_build.py` → `items_color.py` → `items_denim.py` → `items_back.py` (orden de ejecución), `modal_build.py`, `models_build.py`, `thumbs_build.py`.

Tiempos: fotograma = t × 30. Ej.: t=15,0 s → f0450.

| archivo | fuente / tiempo | calidad | notas |
|---|---|---|---|
| hero-bg.webp (1920x1200) | f0030 (t=1,0 s) | Media | Texto, header, radar, tarjeta MISSION, SCROLL y cinta quitados con relleno vertical. Franjas verticales visibles en la zona izquierda (queda bajo el degradado oscuro). Escalado 1152→1920 (blando). |
| rack-bg.webp (1920x1200) | f0180 (t=6,0 s) | Media | Prendas, riel, ruedas, título, subtítulo, hint y botón quitados. Neón "Sunburn Supply" conservado. Las prendas tapan el centro, así que las franjas quedan ocultas. No hay fotograma sin prendas entre 5,5 y 6,0 s. |
| lineup-bg.webp (1920x1200) | f0735–f0930, mediana/relleno temporal (t 24,5–31) | Media | Sin modelos (máscara rembg por fotograma, cada píxel tomado de un fotograma donde no hay modelo), sin panel crema (recorte x 0–848, y 190–720 = 16:10), sin título. Anillo del suelo conservado. |
| item-1.webp (600x800) | f0450 (t=15,0 s), máscara por tono rosa | Buena | Camisa flamencos rosa, sin vecinos ni etiqueta. |
| item-1-lagoon.webp | f0525 (t=17,5 s), máscara por tono teal | Buena | Turquesa. |
| item-1-sunset.webp | Generada desde item-1 (HSV +24) | Buena | Naranja, cambio de tono. |
| item-2.webp (varsity) | f0180 (rest), corte por columna + apertura | Baja | Restos de la camisa rosa (borde izq.) y de la camiseta (borde der.). Pendiente de corte limpio. |
| item-3.webp (camiseta negra) | f0210 (hover) | Media-baja | Restos del camo a la derecha. |
| item-4.webp (camo) | f0216 (hover) | Media-baja | Bordes con restos de la camiseta negra. |
| item-5.webp (cortavientos) | f0228 (hover) | Media | Recorte razonable; halo del fondo en el borde. |
| item-6.webp (jersey 06) | f0240 (hover) | Media | Limpio; sin vecinos visibles. |
| item-7.webp (denim frontal) | f0300 (t=10,0 s), máscara por tono azul | Buena | Limpio. |
| item-7-back.webp (denim espalda) | Silueta de f0300 + textura de f0390 (t=13,0 s) | Media | Aerógrafo "Ride or Die" legible. Resto menor de vecino en el borde derecho. La silueta es la del frente (la espalda sale en la misma posición en la vista de enfoque). |
| modal-shirt.webp (800x900) | f0555 (t=18,5 s), mitad izquierda del modal | Buena | Textos "View back" y "Designed in" quitados. Escalado 1,54x y bordes laterales extendidos (replicados) para llegar a 800x900. |
| model-1.webp (The Getaway) | f0870 (t=29,0 s), izquierda | Dudosa | **No se localizó a The Getaway de frente en 24–30 s.** Lo que sale parece el mismo look que The Driver (chaqueta denim). Revisar o sustituir. |
| model-2.webp (The Driver) | f0810 (t=27,0 s), centro | Buena | Chaqueta denim, gafas. |
| model-3.webp (The Lookout) | f0900 (t=30,0 s), vista normal | Media | Gorro bucket, jersey 06, bermudas denim. Sin pines (se usó la vista normal, no la aislada). |
| model-4.webp (Swamp King) | f0735 (t=24,5 s), centro | Buena | Camisa camo, botas blancas, caña. |
| model-5.webp (The Inside Woman) | f0765 (t=25,5 s), derecha | Media | Varsity, shorts negros, deportivas. |
| model-6.webp (The Closer) | f0810 (t=27,0 s), izquierda | Media | Blusa rosa, shorts denim claros. Nota: sale en el mismo fotograma que The Driver. |
| thumb-swamp-runner-shirt.webp | f0735, fila 1 del panel (160x160) | Media | Camisa camo. |
| thumb-faded-trucker-cap.webp | f0735, fila 2 | Media | Gorra denim con visera de color. |
| thumb-white-deck-boots.webp | f0735, fila 3 | Media | Botas blancas, recorte parcial. |
| thumb-bail-bond-varsity.webp | f0765, fila 1 | Media | Varsity verde/crema. |
| thumb-night-biker-shorts.webp | f0765, fila 2 | Baja-media | Shorts negros, recorte parcial. |
| thumb-lagoon-court-sneakers.webp | f0765, fila 3 | Media | Zapatillas. |
| thumb-ride-or-die-denim.webp | f0810, fila 1 | Media | Chaqueta denim. |
| thumb-gold-aviators.webp | f0810, fila 2 | Media | Gafas doradas (muestra rostro, es el recorte del panel). |
| thumb-night-cargo-pants.webp | f0810, fila 3 | Media | Pantalón cargo negro. |
| thumb-cash-run-jersey.webp | f0870, fila 1 | Media | Jersey 06 (en 870 la fila 1 está en la misma posición). |
| thumb-wanted-tee.webp | f0870, fila 2 | Media | Camiseta negra. |
| thumb-cream-bucket-hat.webp | f0870, fila 3 | Media | Gorro bucket (muestra rostro, es el recorte del panel). |

## Slugs de miniaturas (12)
`swamp-runner-shirt`, `faded-trucker-cap`, `white-deck-boots`, `bail-bond-varsity`, `night-biker-shorts`, `lagoon-court-sneakers`, `ride-or-die-denim`, `gold-aviators`, `night-cargo-pants`, `cash-run-jersey`, `wanted-tee`, `cream-bucket-hat`.

No hay miniaturas de The Getaway ni de The Closer: sus looks no aparecen en el panel entre 24 y 38 s.

## Problemas conocidos
- item-2, item-3 e item-4 conservan restos de prendas vecinas (rembg no separa bien prendas oscuras que se tocan). Mejor corte: recortar a mano o usar otro fotograma.
- model-1 (The Getaway) no está confirmado: no hay fotograma de frente de este personaje en 24–30 s.
- Las imágenes de fondo son blandas al escalar de 1152 a 1920 px.
- Los recortes de modelos vienen de 1152x720: las figuras se amplían ~2,5x y se ven suaves.

## Retoques (agente del mockup)
- item-4.webp: recortado de nuevo desde f0222 (camo al frente, rango x 498–700). Ya no sale la camiseta.
- item-3.webp: recortado de nuevo desde f0216, con máscara por columnas del cuerpo. Quedan restos mínimos de los vecinos.
- hero-bg.webp: zona izquierda rayada, botones fantasma "HIT THE RACK" / "MEET THE CREW", banda superior y zonas de abajo rellenadas con inpaint a baja resolución, desenfocado y fundido con borde suave (queda bajo el overlay oscuro).
- lineup-bg.webp: anillo y texto "CLICK TO ISOLATE…" quitados con inpaint. Fantasmas de modelos, banda superior y barra inferior rellenados con neblina suave.
- Dato del video: el cortavientos (item 5) se llama "CAUSEWAY TRACK JACKET", $148 (etiqueta de hover en f0226). No hay thumb-causeway-track-jacket.
