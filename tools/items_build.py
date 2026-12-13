"""Prendas del rack: recortes con rembg (apertura morfologica para separar riel y vecinos),
lienzo 600x800, prenda colgando del centro superior."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove
from common import read_frames, save_webp, OUT

session = new_session("isnet-general-use")
CW, CH, BW, BH, TOP = 600, 800, 560, 760, 22


def alpha_of(frame_bgr):
    rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
    return np.array(remove(Image.fromarray(rgb), session=session, only_mask=True, post_process_mask=True))


def pick(alpha, point, x_range=None, y_min=0, open_r=7):
    m = (alpha > 110).astype(np.uint8)
    if x_range:
        m[:, :x_range[0]] = 0
        m[:, x_range[1]:] = 0
    m[:y_min] = 0
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (open_r * 2 + 1, open_r * 2 + 1))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k)
    labels, n = ndimage.label(m)
    lab = labels[point[1], point[0]]
    if lab == 0:
        cands = []
        for i in range(1, n + 1):
            ys, xs = np.where(labels == i)
            d = np.min(np.hypot(xs - point[0], ys - point[1]))
            if d < 150:
                cands.append((len(xs), i))
        if not cands:
            raise SystemExit(f"sin componente cerca de {point}")
        lab = max(cands)[1]
    keep = ndimage.binary_fill_holes(labels == lab)
    keep = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 0.8)
    return np.where(keep > 0.5, alpha, 0).astype(np.uint8)


def to_canvas(frame_bgr, alpha, out_name, rgb_override=None):
    src = rgb_override if rgb_override is not None else frame_bgr
    rgba = cv2.cvtColor(src, cv2.COLOR_BGR2BGRA)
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


def hue_shift(frame_bgr, shift):
    hsv = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2HSV).astype(np.int32)
    hsv[..., 0] = (hsv[..., 0] + shift) % 180
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


# (salida, fotograma, punto dentro de la prenda, rango x opcional, y_min)
JOBS = [
    ("item-1.webp", 450, (576, 330), None, 0),
    ("item-1-lagoon.webp", 525, (576, 330), None, 0),
    ("item-7.webp", 300, (564, 300), None, 0),
    ("item-7-back.webp", 390, (564, 300), None, 0),
    ("item-2.webp", 180, (392, 330), (318, 470), 186),
    ("item-3.webp", 210, (510, 240), (400, 620), 0),
    ("item-4.webp", 216, (508, 280), (420, 620), 0),
    ("item-5.webp", 228, (740, 280), (650, 820), 0),
    ("item-6.webp", 240, (848, 320), (800, 900), 0),
]
frames = read_frames(sorted({j[1] for j in JOBS}))
for out_name, fn, pt, xr, ymin in JOBS:
    fr = frames[fn]
    a = pick(alpha_of(fr), pt, xr, ymin)
    to_canvas(fr, a, out_name)
    if out_name == "item-1.webp":
        sunset = hue_shift(fr, 24)
        to_canvas(fr, a, "item-1-sunset.webp", rgb_override=sunset)
