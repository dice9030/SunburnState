"""Camisas flamencos (rosa, lagoon, sunset): mascara por tono HSV + componente del punto.
Lienzo 600x800, prenda colgando del centro superior."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from scipy import ndimage
from common import read_frames, save_webp, OUT

CW, CH, BW, BH, TOP = 600, 800, 560, 760, 22
PT = (576, 330)


def hue_mask(fr, kind):
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    H, S, V = (hsv[..., i].astype(int) for i in range(3))
    if kind == "pink":
        m = ((H >= 150) | (H <= 4)) & (S > 110) & (V > 120)
    else:  # teal
        m = (H >= 80) & (H <= 100) & (S > 70) & (V > 90)
    m = m.astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    lab, _ = ndimage.label(m)
    comp = lab == lab[PT[1], PT[0]]
    comp = ndimage.binary_fill_holes(comp)
    comp = cv2.morphologyEx(comp.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return comp.astype(np.uint8) * 255


def to_canvas(src_bgr, alpha, out_name):
    rgba = cv2.cvtColor(src_bgr, cv2.COLOR_BGR2BGRA)
    rgba[..., 3] = alpha
    ys, xs = np.where(alpha > 20)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crop = rgba[y0:y1, x0:x1]
    h, w = crop.shape[:2]
    k = min(BW / w, BH / h)
    crop = cv2.resize(crop, (max(1, round(w * k)), max(1, round(h * k))), interpolation=cv2.INTER_LANCZOS4)
    canvas = np.zeros((CH, CW, 4), np.uint8)
    ch, cw = crop.shape[:2]
    ox = (CW - cw) // 2
    canvas[TOP:TOP + ch, ox:ox + cw] = crop
    save_webp(canvas, OUT / out_name, 86)


F = read_frames([450, 525])
pink_fr = F[450]
a_pink = hue_mask(pink_fr, "pink")
to_canvas(pink_fr, a_pink, "item-1.webp")
hsv = cv2.cvtColor(pink_fr, cv2.COLOR_BGR2HSV).astype(np.int32)
hsv[..., 0] = (hsv[..., 0] + 24) % 180
sunset = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
to_canvas(sunset, a_pink, "item-1-sunset.webp")
lag_fr = F[525]
to_canvas(lag_fr, hue_mask(lag_fr, "teal"), "item-1-lagoon.webp")
