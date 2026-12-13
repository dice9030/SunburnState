# Sunburn State — spec de maquetación

Video: 1152x720 px, 30 fps, 42 s (1260 fotogramas). Frames en `docs/frames/f_NNNN.jpg` (NNNN = nº de fotograma a 30 fps; t = NNNN/30 s; 960x600). `docs/contact.jpg` = hoja de contacto cada 0,5 s (rotulada con segundos). Solo se ve escritorio (viewport 1152x720, ratio 16:10).

## 1. Marca
Tienda ficticia de ropa "Sunburn State" (parodia estilo GTA Vice City / Miami 80s): temporada "Season VI — The Getaway Collection", 7 prendas, 6 "looks". Lenguaje de videojuego (wanted level en estrellas, dinero "$00000128", "Stash" = carrito, "Mission", "Look secured", radar). Demo: "Demo store: nothing is charged." Todos los personajes y lugares ficticios (Port Mirage, Sunburn State).
Logo: wordmark "Sunburn" en script cursivo itálico (tipo Yellowtail/"Mr Dafoe"), blanco con leve glow, seguido de "STATE" en condensada bold con degradado naranja->rosa (#faa45a -> #ff3c8e). Recrear con SVG/texto. Alto aprox. 20 px, esquina sup. izq. (x=16..115 de 960).

## 2. Paleta (medida)
| uso | hex |
|---|---|
| fondo noche/ciruela base | #180c24 (header/oscuro), #371343 -> #51184b (fondo Brief, degradado vertical) |
| header (fondo semitransp.) | #3c092a / rgba(24,12,36,.7) con línea inferior 1px rgba(255,255,255,.12) |
| sol/Brief círculo | #733b3e (arriba, ocre) -> #a0305f (abajo); franjas #782c52 |
| crema papel (modal y panel look) | #fdeedb / #fff0db |
| tinta oscura sobre crema | #14041e (títulos #1e100d) |
| degradado CTA / gradiente marca | #ffb45a (naranja) -> #ff3c8e (rosa, intermedio, estimado) -> #8d32b4 (violeta). Dirección izq->der 90deg |
| rosa acento (números 01/02/03, puntos, badge) | ~#ff3c8e (estimado; muestra #fb92bb en antialias) |
| verde dinero | #86e0a0 (texto con glow verde) |
| ámbar etiquetas ("MISSION", "LOOK 03") | #e8c08d / #f5b84a |
| tarjetas oscuras | #1e0e2b, #251427 |
| riel de ropa | #d7c1c4 (tubo rosa-plata) |
| texto secundario sobre oscuro | rgba(255,238,233,.65) ~ #c9b8c4; texto principal #ffeee9 |
Neón: texto blanco #fff con text-shadow múltiple rosa (#ff3c8e) y violeta, blur 8–40 px.

## 3. Tipografía (Google Fonts probables)
- Display condensada bold, mayúsculas: **Anton** o **Bebas Neue**/"League Gothic" (títulos "THE RACK", "TRY THE LOOK.", "NO WITNESSES.", nombre de prenda). Probable: Anton/League Gothic. Tracking ~0,01em. Números de sección "01/02/03" con la misma fuente en contorno (-webkit-text-stroke 1.5px rosa, relleno transparente), ~40 px.
- Script neón: **Yellowtail** o **Mr Dafoe**/"Kaushan Script" (itálico) para "Sunburn", "Sunburn Supply", "Stashed", "Look secured", "Only fits.".
- Mono/tecnica: **Space Mono** o "JetBrains Mono"/"Martian Mono"/"Space Grotesk Mono"; todo en MAYÚSCULAS con tracking ancho (~0,12em), 10–12 px: nav, botones, hints, etiquetas, precios en panel (Space Mono bold).
- Cuerpo: sans humanista geométrica tipo **Hanken Grotesk / Inter Tight / Instrument Sans**, 13–16 px, interlineado 1.45.
Tamaños (a 960 de ancho; x1.2 para 1152): hero "STATE" ~110 px alto de glifo, "Sunburn" script ~120 px; subtítulo "SEASON VI — THE GETAWAY COLLECTION" mono-bold 14 px, mayúsculas, "VI" en ámbar; título sección ~42 px; nombre de prenda en carrusel ~34 px; título modal ~30 px; "NO WITNESSES." ~92 px; "Only fits." script ~100 px rotado -8deg.

## 4. Estructura global
Header fijo (alto ~42/600 = 50 px a 720) en todas las pantallas: logo izq; nav centro `01 THE RACK`, `02 THE LINEUP`, `03 THE BRIEF` (número en rosa, texto crema, mono 10px; el activo con subrayado degradado 2px y el texto blanco); a la derecha: 5 estrellas (☆ vacías -> ★ llenas, "wanted level"), contador verde `$00000128` (8 dígitos, mono, glow verde) y botón pill `STASH (n)` con badge circular rosa con el número. Borde 1px rgba blanco .2, radio 999px.
El scroll de la página es secuencial (hero -> rack -> lineup -> brief+footer). Cada sección a pantalla completa (100vh); tramos pinned/scroll-snap. Nav se actualiza con scroll-spy.

## 5. Secciones

### 5.1 Hero (t 0–4,3 s, f_0000–f_0120)
```
+--------------------------------------------------+
| logo        01 RACK 02 LINEUP 03 BRIEF  ☆☆☆☆☆ $0 STASH(0)|
| • NOW DROPPING · PORT MIRAGE, SUNBURN STATE       |
|  Sunburn (script neon, grande, solapa STATE)      |
|  STATE (gradiente vertical naranja->violeta)      |
|  SEASON VI — THE GETAWAY COLLECTION               |
|  Seven pieces. Six suspects. One clean exit. A heist-season |
|  wardrobe from the city where the sun sets pink and nobody |
|  saw anything.                       [foto coche rojo convertible] |
|  [HIT THE RACK →] [MEET THE CREW]                 |
|  (radar)  PORT MIRAGE · 25°46'N (vertical)  SCROLL | MISSION  |
|                                          | DRESS FOR THE GETAWAY |
|                                          | Objective: get the look before the sun goes down. |
+==cinta marquee inclinada (abajo)=================+
```
- Fondo: foto a pantalla completa (atardecer rosa/naranja sobre bahía con skyline de Miami, puente-calzada con quitamiedos y un Ferrari Testarossa-cabrio rojo con conductor de gafas). Coche en el centro-derecha (x 40–76 %, y 55–88 %). Overlay degradado oscuro de izquierda (rgba(24,12,36,.65)) y abajo.
- Texto columna izquierda x=48/960 (5 %), "Sunburn" script ancho ~400 px, ángulo ~-6deg, top 130/600; "STATE" debajo solapada (bottom del script cubre la parte alta de STATE). "STATE" ~250 px de ancho, degradado vertical #faf6f5 (arriba) -> #ff9a5a -> #ff3c8e -> #a135af (abajo).
- Eyebrow: punto rosa + "NOW DROPPING · PORT MIRAGE, SUNBURN STATE" mono 10px.
- Párrafo 15px, ancho ~320px, color rgba(255,255,255,.6).
- CTA primario: pill con degradado naranja->rosa->violeta, texto mono bold oscuro "HIT THE RACK →"; secundario: pill borde 1px blanco .4 transparente "MEET THE CREW". Alto ~32/600.
- Radar (circulo 72 px, esquina inf. izq., borde teal tenue, fondo #12202a): puntos rosa, ámbar, verde y un triángulo blanco central (flecha). Probable animación de barrido (no confirmada). Al lado texto vertical rotado -90deg "PORT MIRAGE · 25°46'N".
- "SCROLL" mono 9px centrado abajo (x≈480, y≈548) con línea vertical.
- Tarjeta "MISSION": caja oscura #251427 (opac .9), borde izquierdo ámbar 2px, 220x75 px, esquina inf. dcha (x 702–920, y 497–573). Eyebrow "MISSION" ámbar mono 8px; título "DRESS FOR THE GETAWAY" condensada 15px blanca; texto mono 9px.
- Cinta marquee (visible al final del hero, t 3,5–4,5 s; f_0105+): banda con degradado naranja->rosa->violeta, inclinada ~-1.5deg, alto ~36px, texto repetido en bucle: `★★★★★ WANTED ✦ Season VI ✦ NO REFUNDS ON ALIBIS (script cursivo) ✦ SEVEN PIECES ✦ ... DRESS FOR THE GETAWAY ✦`. Mezcla de mono/ condensada/ script, separadores ✦. Desplaza hacia la izquierda en continuo (~60 px/s, linear).
- Animación hero: en reposo hay glow pulsante sutil del neón; no hay cambios apreciables 0–3,5 s (puede haber parallax del fondo al ratón; no visible). Hero fotograma f_0000 vs f_0105 casi idénticos.

### 5.2 Transición hero -> Rack (t 4,0–5,5 s; f_0120–f_0165)
Scroll vertical (smooth, ~1,1 s, ease-in-out). Durante la transición se ven simultáneos: parte baja del hero, la cinta inclinada, y arriba de la sección Rack. La cinta queda como separador entre ambos. En f_0125 el hero se desplaza hacia arriba ~(40 % del alto) con el header encima (header con fondo transparente en el hero, opaco-gradiente al entrar en Rack).

### 5.3 01 THE RACK (t 5,5–23,5 s)
Estado A: percha completa (f_0180)
```
| 01 THE RACK  [tag: ● GETAWAY SILK SHIRT $128 (etiqueta crema inclinada, sigue el cursor)] |
| Seven pieces on one rail. Hover to pull one out, click to try it on, drag to see the back. |
|  ┌───────────────── riel horizontal (y=150/600) ─────────────────┐
|  │ 7 perchas con prendas: camisa rosa flamencos(1), varsity verde/crema(2), camiseta negra(3), camuflaje verde(4), cortavientos multicolor rosa/naranja/violeta(5), jersey blanco 06(6), chaqueta denim(7) |
|  ╰ patas con ruedas negras (pies en forma de "L")            |
| [HOVER] TO PULL · [CLICK] TO TRY ON · [SWIPE] THE RAIL      [TRY THE FIRST PIECE] |
```
- Fondo: foto de boutique al atardecer (ventanal con palmeras a la izquierda, pared coral con neón "Sunburn Supply" en script rosa, planta derecha, suelo pulido reflejando). Con overlay violeta abajo. Riel: tubo #d7c1c4 grosor ~6px, montantes verticales x=57 y x=897, pies a y=520 con ruedas negras; ancho 840/960.
- Título "01 THE RACK" arriba izq (x 40, y 60–95); "01" contorno rosa. Subtexto 12px.
- Las prendas son recortes PNG con transparencia colgando de ganchos (hook plateado con tope marrón/cobre). Separación ~87 px; entre ellas se superponen en perspectiva con ligera rotación 3D (rotateY ~±25deg: las prendas laterales aparecen de canto).
- Hover: la prenda bajo cursor se "saca" (translateZ / scale 1.1, gira a frontal), las demás se apartan; etiqueta flotante crema "● NOMBRE $precio" sigue el cursor (t 6,0–8,5 s va recorriendo: camisa -> varsity -> camiseta -> camo -> cortavientos -> jersey -> denim). Rotación del cursor tipo inercia ~300 ms ease-out.
- Hint inferior: teclas como "keycaps" (borde 1px, radio 4) HOVER / CLICK / SWIPE, mono 9px. Botón pill "TRY THE FIRST PIECE" abajo derecha (x 780–920, y 553–583), borde blanco, transparente.
- Entrada t 4,5–5,5 s: título y riel con fade+slide up 24 px, 600 ms.

Estado B: prenda seleccionada "focus" (t 8,5–22 s; f_0255–f_0660)
- Click en una prenda (denim): fondo se desenfoca (blur ~12px + oscurece), la prenda elegida sube al centro, escala x1.9 (de ~220 a ~420 px de alto), se centra en x=470; las otras se encogen/atenúan a izq y der del riel con rotación 3D. Transición ~700 ms cubic-bezier(.2,.8,.2,1). Aparecen: botón `BACK TO RACK ✕` (pill, arriba dcha, x 817–921,y 57–82), flechas circulares `←` `→` a los lados (x 57 y 903, y 282, 36px, borde blanco .3), gancho propio sobre la prenda (y 50–90).
- Bajo prenda: contador `07 / 07` (ámbar mono 9px), nombre `RIDE OR DIE DENIM` (condensada 32px, blanco, text-shadow), precio `$210` verde mono 12px, toggle segmentado `FRONT | BACK` (pill oscura, activo = fondo crema texto oscuro), CTA `SEE AVAILABILITY ↗` (pill degradado, 136x32, centrado y=553), hint `DRAG THE PIECE TO TURN IT · SCROLL OR ← → FOR THE NEXT` mono 8px.
- Drag para girar: t 11,5–13 s la chaqueta gira en Y (flip 3D, ~900 ms) mostrando la espalda con un aerógrafo "Ride or Die" (neón rosa, atardecer con sol y palmeras, coche rojo deportivo en la playa). Toggle FRONT/BACK se sincroniza (BACK activo). Prenda vuelve al frente al navegar.
- Navegación siguiente (t 14,2–15 s): flecha -> / scroll horizontal: avanza al item 01 con efecto carrusel (la fila se desliza ~500 ms; nombre cambia a `GETAWAY SILK SHIRT` `$128`, `01 / 07`). Aparece fila de 3 "etiquetas de ropa" tipo tag colgante (crema, esquinas cortadas, ojal): `FLAMINGO` (rosa), `LAGOON` (teal, seleccionada: fondo rosa con raya teal), `SUNSET` (naranja). Clic en etiqueta cambia el color de la camisa (t 16–17 s: rosa -> azul/violeta transición -> turquesa; cross-fade ~400 ms con hue-rotate). Puntos blancos laterales a y=282 (x 912/ 957?) son el cursor/indicador de swipe (en t 14–16 s círculos blancos de 8px aparecen en los bordes: puntos de arrastre).
- Los fondos de la escena se desenfocan pero mantienen colores.

Estado C: modal producto (t 17,7–19,8 s; f_0540–f_0600)
```
+--------- fondo oscuro (blur+negro .7) ---------+
|  ┌───────────────┬─────────────────────┐ ✕ |
|  │  foto camisa   │ THE RACK / 01 (rosa)│     |
|  │  fondo degradado│ GETAWAY SILK SHIRT  │     |
|  │  rosa-salmón    │ $128                │     |
|  │  #edb09e->#df949b│ descripcion         │     |
|  │                │ COLOUR — LAGOON     │     |
|  │                │ (●rosa ●teal ●naranja)|    |
|  │                │ SIZE [S][M●][L][XL tachado]|
|  │ ↻ View back    │ In stock · size M ships today (verde)|
|  │ DESIGNED IN PORT MIRAGE | − 1 + [ADD TO STASH +] |
|  └───────────────┴─────────────────────┘     |
```
- Caja 720x497 de 960 (x120–840, y52–548), radio 14 px, mitad izq 52 % foto (camisa turquesa de palmeras blancas, flamencos y sol violeta sobre fondo melocotón con degradado a rosa) y mitad dcha crema #fff0db.
- Textos exactos: `THE RACK / 01` (rosa mono 8px), `GETAWAY SILK SHIRT` (condensada 30px #14041e), `$128`, "Camp-collar washed silk, printed with palm fronds, flamingos and a sun that never quite sets. Cut loose for a warm night and a quick exit." , `COLOUR — LAGOON` (LAGOON rosa), swatches circulares 22px (rosa #ff3c8e, teal #17c3b0 seleccionado con anillo oscuro, naranja #ff9a3c), `SIZE`, botones tamaño 4 (S, M activo = #14041e texto crema, L, XL tachado y gris), `In stock · size M ships today` (verde #1a7a4a 9px), stepper `− 1 +` pill borde, `ADD TO STASH +` pill degradado naranja->violeta (ancho 210), `▾ DETAILS` (acordeón abierto): lista viñetas `100% washed silk`, `Mother-of-pearl buttons`, `Boxy fit, true to size`, `Dry clean only`; `▸ SHIPPING & RETURNS` (cerrado); `Demo store: nothing is charged.` 9px gris. Esquina foto: `↻ View back` (subrayado, mono 8px) y `DESIGNED IN PORT MIRAGE` (derecha, mono 8px).
- Apertura: fade+scale .96->1, 300 ms ease-out, backdrop blur. Cierre con ✕ (círculo 28px, arriba dcha) t≈19,8 s.

Estado D: Stashed (t 20–22,5 s; f_0600–f_0675)
- Tras ADD TO STASH: banda central oscura translúcida (#1e0e2b .75, de ancho completo, alto ~165px, y 180–348) con texto script neón "Stashed" (blanco, glow rosa, ~70px), debajo `+$128` verde 26px bold con glow y `STASHED · WANTED LEVEL RISING` mono 8px. Entra con scale .8->1 + fade, 350 ms (overshoot), permanece ~2 s, sale con fade 300 ms.
- HUD: contador pasa de `$00000000` a `$00000128` (animación de contador ~800 ms), 1.ª estrella se llena (★ blanca), badge STASH `1`, pulso.
- Tras banner: BACK TO RACK / retorno al riel completo (t 22,5–23,5 s) con camisa turquesa sacada ligeramente; luego scroll al siguiente.

### 5.4 02 TRY THE LOOK. (t 24,0–38,3 s; f_0720–f_1150)
```
| 02 TRY THE LOOK.        (foto calle neón con 6 modelos)  | LOOK 05 / 06 (rosa)      |
| Six suspects, styled head to toe. Click the one in front |  THE INSIDE WOMAN        |
| to isolate the look, then tap a pin.                     |  Already on the payroll  |
|   modelos de pie (3 al frente + 2 fantasma translúcidos)  |  IN THIS LOOK            |
|   anillo elíptico rosa/teal en el suelo + reflejos       |  [thumb]1 FROM THE RACK Bail Bond Varsity $240 (+) |
|                                                          |  [thumb]2 STYLED WITH Night Biker Shorts $46 (+)|
| CLICK TO ISOLATE · DRAG TO SPIN THE LINEUP               |  [thumb]3 STYLED WITH Lagoon Court Sneakers $132 (+)|
| (←) 01 THE GETAWAY 02 THE DRIVER 03 THE LOOKOUT 04 SWAMP KING 05 THE INSIDE WOMAN 06 THE CLOSER (⏸) (→) | COMPLETE THE LOOK / All three pieces, bundled  $418 tachado $376 |
|                                                          | [ADD FULL LOOK TO STASH →] |
```
- Fondo: calle de Miami Art Deco de noche, neón rosa/teal/violeta, palmeras, suelo mojado reflectante. Modelos (fotos recortadas, AI) de cuerpo entero: (1) The Getaway, (2) The Driver, (3) The Lookout (joven con jersey 06 y bermudas denim, gorro bucket crema), (4) Swamp King (señor mayor de barba blanca, camisa camo, pantalón cargo, botas blancas, caña de pescar y gafas verdes), (5) The Inside Woman (mujer con varsity verde, shorts negros, deportivas, maletín plateado), (6) The Closer (mujer de rosa/blanco, semitransparente al fondo).
- Layout: izquierda escena 74 % (x 0–706 de 960), panel derecho crema #fdeedb 26 % (x 706–960) con altura total desde y=42 hasta abajo; título sobre la escena (x 28, y 60–130). Panel entra deslizando desde la derecha (t 24,0–24,6 s, translateX 100%->0, 500 ms ease-out) y el contenido de la sección hace parallax: la escena sube desde abajo.
- Carrusel/rotación: los modelos se disponen en rueda 3D (ring) con perspectiva; el modelo frontal está nítido y con contorno brillante, los demás atenuados/transparentes (opacity .35, scale .85). Auto-rotación: cada ~1 s en t 25–29 s cambia el frontal (Swamp King -> Inside Woman -> Driver -> Lookout), panel derecho se actualiza (nombre condensado 28px, subtítulo, 3 filas) con crossfade ~250 ms. Anillo elíptico en el suelo (borde gradiente rosa-teal, 1.5px) gira. Progreso: barra inferior de 6 segmentos con etiquetas mono 8px (`01 THE GETAWAY`... `06 THE CLOSER`), activo con segmento de color relleno (degradado rosa/ámbar), botones `←` `→` circulares (36px) y pausa `⏸` (t 30.0: auto-play activo).
- Panel: etiqueta `LOOK 05 / 06` (rosa mono 8px), nombre `THE INSIDE WOMAN` condensada 30px #14041e, tagline gris 11px; `IN THIS LOOK` mono 8px; 3 filas con miniatura 54x54 (cuadrado redondeado 4px, fondo #e9dccb) con insignia numerada negra circular 1/2/3, etiqueta `FROM THE RACK` / `STYLED WITH` mono 7px gris, nombre condensada 15px, precio mono 10px, botón `+` circular 26px borde; separadores 1px #e5d6c3. Bloque total: `COMPLETE THE LOOK` condensada 14px, `All three pieces, bundled` 9px; precio `$376` condensada 24px negro, tachado `$418` gris pequeño arriba; CTA `ADD FULL LOOK TO STASH →` degradado naranja->violeta, 215x32.
- Datos de los 6 looks vistos:
  - 03 THE LOOKOUT "Eyes on the corner": Cash Run Jersey $84 (FROM THE RACK), Wanted Tee $58 (FROM THE RACK), Cream Bucket Hat $38 (STYLED WITH). Total $162 (tachado $180).
  - 04 SWAMP KING "Owns the boat, the dock, the alibi": Swamp Runner Shirt $96 (FROM THE RACK), Faded Trucker Cap $34 (STYLED WITH), White Deck Boots $58 (STYLED WITH).
  - 05 THE INSIDE WOMAN "Already on the payroll": Bail Bond Varsity $240, Night Biker Shorts $46, Lagoon Court Sneakers $132. Total $376 (tachado $418).
  - 02 THE DRIVER y 01 THE GETAWAY, 06 THE CLOSER: no se leen con claridad (en f_0780 se ve THE DRIVER con 3 prendas: chaqueta denim claro, pantalón/gorra...; totales aproximados $367... ver frames). Inventar coherentes.
- Pasada del cursor en t 25–26 s: el modelo recibe contorno cian/rosa.

Estado E: isolate (t 30,5–37,5 s; f_0915–f_1125)
- Click en el modelo frontal (Lookout): los demás desaparecen (fade 400 ms) y el fondo se desenfoca (blur 14px, oscuro) mostrando solo el modelo ampliado (x1.35, centrado en x≈350/706). Título cambia a `LOOK 03` (ámbar) + `THE LOOKOUT` condensada 30px blanca, subtexto "Number six, phone in hand, sees you before you see him." ; botón `✕` circular (x 674,y 75) para salir.
- Pines numerados (círculos 22px blanco/crema con número, pulso/ring expandiéndose) sobre cada prenda: 1 (jersey, rosa), 2 (camiseta bajo, lado izq), 3 (gorro). Aparecen escalonados ~100 ms t 31.
- Tocar pin: popover crema (#fdeedb, radio 10px, 165x95) con miniatura 42px, nombre `CASH RUN JERSEY` condensada 12px, precio `$84`, botón oscuro `View piece` (pill #1e0e2b, texto crema 9px; luego en pin 3: `Add to stash +`). Aparece con scale .9->1, 180 ms. La fila correspondiente del panel se resalta con fondo rosa claro degradado (t 33–34.5).
- Hit `+` de cada fila: añade a stash: botón pasa a círculo verde con `✓` (#86e0a0 fondo, t 35.5–36). Cada añadido sube contador ($00000128 -> $00000290 por look secured: +$162), estrellas 1->4 (★★★★☆), badge STASH 4.
- Banner "Look secured" (t 35,5–37,5 s; f_1095): banda como "Stashed" con script neón "Look secured" ~90px, `+$162`, `STASHED · WANTED LEVEL RISING`. Dura ~2 s. Mientras, el pin 2 se queda gris.
- Salida a t 37,7 s: vuelve a vista lineup, scroll hacia 03.

### 5.5 03 THE BRIEF + CTA final + footer (t 38,3–42 s; f_1150–f_1260)
```
| 03 THE BRIEF   (03 contorno rosa)
| Everything you need to know before the drop.
| [01 MADE IN SMALL RUNS][02 AIRBRUSHED BY HAND][03 SHIPS SAME DAY][04 FREE RETURNS, NO QUESTIONS]
|            círculo sol grande (retro sunset) con 4 franjas horizontales
|               NO WITNESSES.
|               Only fits. (script neón, rotada -8deg)
|        GET THE NEXT DROP BEFORE IT HITS THE STREET
|        [you@hideout.com          ][GET ON THE LIST]
|        Demo form. Nothing is sent.
| ---------------------------------------------------
| Sunburn STATE SUPPLY CO.   PORT MIRAGE · EST. 2026   ALL CHARACTERS AND PLACES ARE FICTIONAL.
```
- Fondo: degradado vertical #371343 -> #51184b (más rosa al fondo). Círculo "sol" diámetro ~600/960 centrado (cx 480), degradado vertical ocre #a0713e/#733b3e (arriba) -> rosa #a0305f (abajo), parcialmente tapado por franjas horizontales oscuras tipo Outrun que se ensanchan hacia abajo (4 franjas rosa-malva #782c52, alto 22px, bordes decrecientes, espacios = fondo). El sol sube/aparece con scroll (t 38.3–40.5 s: el círculo asciende desde abajo y escala).
- Título "THE BRIEF" condensada 42px crema; subtítulo 12px.
- 4 tarjetas en fila (x 48–912, y 190–308, ancho ~207, gap 12px), fondo rgba(24,12,36,.45), borde 1px rgba(255,255,255,.12), radio 4px, número 01–04 rosa mono 8px, título condensada 16px crema, cuerpo 11px gris claro. Textos: 
  1. "MADE IN SMALL RUNS" — "Every piece is cut in batches of two hundred. When the rack is empty, it stays empty."
  2. "AIRBRUSHED BY HAND" — "The denim back panels are painted one at a time on the boardwalk. No two sunsets match."
  3. "SHIPS SAME DAY" — "Order before 4 pm and it leaves the shop before sunset. Tracking arrives by text."
  4. "FREE RETURNS, NO QUESTIONS" — "Thirty days, prepaid label. We don't ask where it has been. We never do."
- "NO WITNESSES." condensada 92px crema #ffeee9; "Only fits." script blanco con glow neón rosa, ~110px, inclinada -8deg, solapando las franjas. Eyebrow "GET THE NEXT DROP BEFORE IT HITS THE STREET" mono 9px, bold, tracking .15em, centro. Form: input pill 250x32 (fondo #2a0f35, borde rosado .4, placeholder `you@hideout.com`) + botón `GET ON THE LIST` pill degradado 118x32; nota `Demo form. Nothing is sent.` 9px.
- Footer: línea superior 1px blanca .12; izq logo pequeño script `Sunburn` + `STATE SUPPLY CO.` mono 9px; centro `PORT MIRAGE · EST. 2026`; dcha `ALL CHARACTERS AND PLACES ARE FICTIONAL.`. Texto mono 8px tracking .12em, crema 70 %.
- Con la entrada: tarjetas con fade+rise stagger 80 ms; headline y script con fade-in (neón enciende con parpadeo ~200 ms).

## 6. Resumen de efectos y timeline
| t (s) | evento |
|---|---|
| 0–3,5 | Hero estático (neón con glow; posible parallax) |
| 3,5–5,5 | Scroll suave a Rack; cinta marquee inclinada cruza |
| 5,5–8,5 | Hover recorre prendas; etiqueta de precio sigue al cursor |
| 8,5–9,0 | Click denim: focus (blur fondo, zoom, flechas, UI) |
| 11,5–13,2 | Drag: gira 180deg mostrando aerógrafo; toggle BACK |
| 14,2–15 | Siguiente (camisa flamencos); etiquetas de color |
| 16–17,3 | Cambia color a LAGOON |
| 17,7–19,8 | Modal de producto |
| 20–22,5 | Add to stash: banner "Stashed", contador +$128, estrella, badge 1 |
| 22,5–24 | Vuelve al rack y scroll a Lineup |
| 24–30 | Lineup auto-rota 6 looks cada ~1,2 s; panel crossfade |
| 30,5–31 | Click en Lookout: isolate, pines |
| 32–35 | Popover pin 1/2/3 |
| 35–37,5 | Add full look: checks, "Look secured +$162", contador $290, 4 estrellas |
| 37,7–40,5 | Scroll a Brief; sol sube; tarjetas |
| 40,5–42 | CTA final y footer, estático |

Easing general: cubic-bezier(.2,.8,.2,1) (salida suave) para movimientos, 250–700 ms. Contador numérico: tween ~800 ms con dígitos "rodando" (easeOutCubic). Neón: `text-shadow: 0 0 6px #fff, 0 0 18px #ff3c8e, 0 0 40px #ff3c8e, 0 0 80px #b02fff`.

## 7. Canvas / SVG / CSS (qué dibujar)
- Se puede dibujar: logo, radar (SVG/canvas con barrido), cinta marquee, estrellas, contador, botones, keycaps, etiquetas colgantes, riel y ganchos (SVG), sol Outrun con franjas (SVG/CSS), neón (CSS), anillo del suelo (CSS/canvas ellipse), pines, popovers, modal, paneles.
- Requiere imágenes (fotos AI): ver lista.

## 8. Imágenes necesarias
| id | uso | descripción | proporción | prioridad |
|---|---|---|---|---|
| hero-bg | hero | atardecer rosa-naranja, bahía, skyline Miami, calzada-puente, Ferrari Testarossa cabrio rojo a la derecha con conductor de gafas, vista 3/4 frontal | 16:10 | alta |
| rack-bg | rack | boutique retro Miami, ventanal con palmeras, pared coral con neón "Sunburn Supply", planta, suelo brillante | 16:10 | alta |
| item-1..7 | rack | recortes PNG transparentes en vista frontal y espalda: camisa rosa flamencos (1), varsity verde/crema (2), camiseta negra "Wanted Tee" (3), camisa camo "Swamp Runner" (4), cortavientos multicolor rosa/naranja/violeta (5), jersey "Cash Run" blanco 06 violeta (6), chaqueta denim claro con espalda aerografiada "Ride or Die" (7) | 3:4 | alta |
| shirt-colorways | rack/modal | camisa Getaway Silk en rosa, turquesa (lagoon), naranja (sunset) | 1:1 | alta |
| modal-shirt | modal | camisa turquesa palmas blancas y flamencos sobre fondo melocotón-rosa | 1:1.1 | media |
| lineup-bg | lineup | calle neón Art Deco de noche, palmeras, suelo mojado | 16:10 | alta |
| model-1..6 | lineup | modelos de cuerpo entero recortados (descripciones en 5.4) | 1:3 | alta |
| look-thumbs | lineup | miniaturas de prendas: varsity, shorts negros, sneakers, camisa camo, gorra trucker, botas blancas, jersey, tee, bucket hat (cara) | 1:1 | media |
| noise/grain | global | opcional | - | baja |

## 9. Responsive
El video no muestra móvil. Propuesta: <=720px: nav central colapsa en hamburguesa (panel completo a pantalla con los 3 links); HUD queda con $ y STASH; hero apila texto sobre foto, "Sunburn" ~64px; MISSION card debajo; rack: riel horizontal scrollable con snap (swipe), prenda activa centrada; modal en columna (foto arriba 45vh); lineup: panel de look se convierte en bottom sheet (45vh) y escena arriba, progreso en puntos; brief: tarjetas 1 col (2x2 en tablet); sol escala a 140vw.

## 10. Supuestos y dudas
- Fuentes exactas no confirmables; Anton + Yellowtail + Space Mono + Hanken Grotesk como mejor aproximación.
- Hex del rosa y de teal estimados (antialias en video comprimido).
- No se ve hover de botones, radar animado, estados de teclado, ni el contenido completo de looks 01, 02, 06.
- Mecánica 3D de la percha (probable CSS 3D/three.js o PNG con perspectiva) inferida; el giro "front/back" es un flip 3D de dos imágenes.
- Timings estimados a 30 fps con error ±150 ms.
