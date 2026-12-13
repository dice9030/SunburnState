"""Relleno de regiones: interpolacion vertical por columnas + suavizado (para fondos lisos)."""
import cv2
import numpy as np


def vfill(img, mask):
    """img HxWx3 uint8, mask HxW (>0 = rellenar). Interpola entre el pixel conocido de arriba y el de abajo."""
    h, w = mask.shape
    known = mask == 0
    ys = np.repeat(np.arange(h)[:, None], w, axis=1)
    xs = np.repeat(np.arange(w)[None, :], h, axis=0)
    last = np.maximum.accumulate(np.where(known, ys, -1), axis=0)
    nxt = np.minimum.accumulate(np.where(known, ys, 10 ** 6)[::-1], axis=0)[::-1]
    v_lo = img[np.clip(last, 0, h - 1), xs].astype(np.float32)
    v_hi = img[np.clip(nxt, 0, h - 1), xs].astype(np.float32)
    span = np.maximum(nxt - last, 1)
    t = ((ys - last) / span)[..., None]
    ok_lo = (last >= 0)[..., None]
    ok_hi = (nxt < h)[..., None]
    val = np.where(ok_lo & ok_hi, v_lo * (1 - t) + v_hi * t, np.where(ok_lo, v_lo, v_hi))
    out = img.astype(np.float32).copy()
    m = mask > 0
    out[m] = val[m]
    smooth = cv2.GaussianBlur(out, (0, 0), sigmaX=6, sigmaY=1.2)
    out = np.where(m[..., None], smooth, out)
    return np.clip(out, 0, 255).astype(np.uint8)
