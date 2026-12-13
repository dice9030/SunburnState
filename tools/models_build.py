"""Modelos de cuerpo entero: recorte rembg por componente, lienzo 500x1200, pies en y=1170."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove
from common import read_frames, save_webp, OUT, WORK

session = new_session("isnet-general-use")
W, H, FEET, TOP = 500, 1200, 1170, 80

# nombre, fotograma, rango de cx (px del fotograma 1152x720)
SPEC = [
    ("model-1", 870, (40, 270)),     # The Getaway (camiseta blanca, pantalon oscuro)
    ("model-2", 810, (230, 470)),    # The Driver (chaqueta denim)
    ("model-3", 900, (250, 480)),    # The Lookout (vista normal, jersey 06)
    ("model-4", 735, (330, 530)),    # Swamp King
    ("model-5", 765, (560, 760)),    # The Inside Woman
    ("model-6", 810, (40, 230)),     # The Closer (blusa rosa)
]
frames = read_frames(sorted({s[1] for s in SPEC}))
for name, fn, (xa, xb) in SPEC:
    frame = frames[fn]
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    a = np.array(remove(Image.fromarray(rgb), session=session, only_mask=True, post_process_mask=True))
    m = (a > 110).astype(np.uint8)
    labels, n = ndimage.label(m)
    best, best_area = None, 0
    for lab in range(1, n + 1):
        ys, xs = np.where(labels == lab)
        if len(xs) < 2000:
            continue
        cx = xs.mean()
        if xa <= cx <= xb and (ys.max() - ys.min()) > 200 and len(xs) > best_area:
            best, best_area = lab, len(xs)
    if best is None:
        print(name, "NO COMPONENTE"); continue
    keep = ndimage.binary_fill_holes(labels == best)
    alpha = np.where(keep, a, 0).astype(np.uint8)
    rgba = cv2.cvtColor(frame, cv2.COLOR_BGR2BGRA)
    rgba[..., 3] = alpha
    ys, xs = np.where(alpha > 20)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crop = rgba[y0:y1, x0:x1]
    h, w = crop.shape[:2]
    s = (FEET - TOP) / h
    if w * s > W - 10:
        s = (W - 10) / w
    crop = cv2.resize(crop, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_LANCZOS4)
    ch, cw = crop.shape[:2]
    canvas = np.zeros((H, W, 4), np.uint8)
    ox = (W - cw) // 2
    canvas[FEET - ch:FEET, ox:ox + cw] = crop
    save_webp(canvas, OUT / f"{name}.webp", 88)
    print(name, "src", (x0, y0, x1, y1), "scale", round(s, 2), "area", best_area)
