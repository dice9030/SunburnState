"""Miniaturas 160x160 de las filas del panel crema (lineup), recortadas del fotograma."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from common import read_frames, save_webp, OUT
from fill import vfill

# (slug, fotograma, fila 1/2/3)
# fotograma -> (slugs por fila, rangos y de cada fila) segun la posicion real del panel
ROWS = {
    735: (["swamp-runner-shirt", "faded-trucker-cap", "white-deck-boots"], [(342, 408), (432, 500), (522, 590)]),   # Swamp King
    765: (["bail-bond-varsity", "night-biker-shorts", "lagoon-court-sneakers"], [(205, 272), (296, 364), (386, 453)]),  # The Inside Woman
    810: (["ride-or-die-denim", "gold-aviators", "night-cargo-pants"], [(205, 272), (296, 364), (386, 453)]),        # The Driver
    870: (["cash-run-jersey", "wanted-tee", "cream-bucket-hat"], [(205, 272), (296, 364), (386, 453)]),              # The Lookout
}
X0, X1 = 868, 942
frames = read_frames(list(ROWS))
for fn, (slugs, rows_y) in ROWS.items():
    f = frames[fn]
    for slug, (y0, y1) in zip(slugs, rows_y):
        crop = f[y0:y1, X0:X1].copy()
        h, w = crop.shape[:2]
        side = max(h, w)
        sq = np.zeros((side, side, 3), np.uint8)
        sq[:] = crop[0, 0]
        oy, ox = (side - h) // 2, (side - w) // 2
        sq[oy:oy + h, ox:ox + w] = crop
        out = cv2.resize(sq, (160, 160), interpolation=cv2.INTER_LANCZOS4)
        save_webp(out, OUT / f"thumb-{slug}.webp", 88)
