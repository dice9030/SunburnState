"""modal-shirt: mitad izquierda del modal (t=18,5 s) ampliada a 800x900, sin textos superpuestos."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from common import read_frames, rect_mask, save_webp, OUT
from fill import vfill

f = read_frames([555])[555]
x0, y0, x1, y1 = 150, 68, 597, 652
crop = f[y0:y1, x0:x1].copy()
m = rect_mask(f.shape, [(158, 630, 224, 651), (430, 630, 586, 651)], grow=2)  # textos "View back" y "Designed in"
clean = vfill(f, m)[y0:y1, x0:x1]
h, w = clean.shape[:2]
s = 900 / h
big = cv2.resize(clean, (round(w * s), 900), interpolation=cv2.INTER_LANCZOS4)
pad = (800 - big.shape[1]) // 2
out = cv2.copyMakeBorder(big, 0, 0, pad, 800 - big.shape[1] - pad, cv2.BORDER_REPLICATE)
save_webp(out, OUT / "modal-shirt.webp", 88)
