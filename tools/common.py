"""Utilidades compartidas: lectura de fotogramas del mp4 y guardado WebP."""
import cv2
import numpy as np
from pathlib import Path
from PIL import Image

VIDEO = "D:/Users/ASUS/Documents/DESARROLLO/DOCKER/web/video/sunburn-state.mp4"
OUT = Path("D:/Users/ASUS/Documents/DESARROLLO/DOCKER/web/sunburn/assets/img")
WORK = Path(__file__).resolve().parent / "work"


def read_frames(indices):
    cap = cv2.VideoCapture(VIDEO)
    res = {}
    for n in indices:
        cap.set(cv2.CAP_PROP_POS_FRAMES, n)
        ok, f = cap.read()
        if ok:
            res[n] = f
    cap.release()
    return res


def rect_mask(shape, rects, grow=3):
    m = np.zeros(shape[:2], np.uint8)
    for x0, y0, x1, y1 in rects:
        m[y0:y1, x0:x1] = 255
    if grow:
        k = np.ones((grow * 2 + 1, grow * 2 + 1), np.uint8)
        m = cv2.dilate(m, k)
    return m


def save_webp(bgr_or_rgba, path, quality=86):
    if bgr_or_rgba.shape[2] == 4:
        rgba = cv2.cvtColor(bgr_or_rgba, cv2.COLOR_BGRA2RGBA)
        img = Image.fromarray(rgba, "RGBA")
    else:
        rgb = cv2.cvtColor(bgr_or_rgba, cv2.COLOR_BGR2RGB)
        img = Image.fromarray(rgb, "RGB")
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6)
    print(path.name, img.size, path.stat().st_size // 1024, "KB")


def upscale_to(bgr, w, h):
    out = cv2.resize(bgr, (w, h), interpolation=cv2.INTER_LANCZOS4)
    blur = cv2.GaussianBlur(out, (0, 0), 1.2)
    return cv2.addWeighted(out, 1.35, blur, -0.35, 0)
