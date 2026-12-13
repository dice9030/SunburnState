"""Fondos provisionales: hero-bg, rack-bg, lineup-bg."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import sys
import cv2
import numpy as np
from common import read_frames, rect_mask, save_webp, upscale_to, OUT, WORK
from fill import vfill

which = sys.argv[1:] or ["hero", "rack", "lineup"]

if "hero" in which:
    f = read_frames([30])[30]
    rects = [
        (0, 0, 1152, 48), (25, 128, 548, 300), (50, 300, 445, 492),
        (50, 565, 185, 705), (540, 645, 605, 668), (835, 590, 1112, 697), (0, 690, 1152, 720),
    ]
    m = rect_mask(f.shape, rects, grow=3)
    inp = vfill(f, m)
    save_webp(upscale_to(inp, 1920, 1200), OUT / "hero-bg.webp", 86)

if "rack" in which:
    f = read_frames([180])[180]
    rects = [
        (0, 0, 1152, 48), (40, 60, 300, 122), (95, 122, 410, 164), (160, 92, 345, 124),
        (110, 165, 1010, 528), (55, 163, 1090, 192), (55, 163, 82, 645), (1058, 163, 1088, 645),
        (28, 585, 112, 645), (1030, 585, 1120, 645), (400, 668, 752, 698), (930, 655, 1110, 705),
    ]
    m = rect_mask(f.shape, rects, grow=3)
    inp = vfill(f, m)
    save_webp(upscale_to(inp, 1920, 1200), OUT / "rack-bg.webp", 86)

if "lineup" in which:
    from rembg import new_session, remove
    from PIL import Image
    session = new_session("isnet-general-use")
    idx = list(range(735, 931, 9))
    frames = read_frames(idx)
    keys = sorted(frames)
    masks, imgs = [], []
    for k in keys:
        rgb = cv2.cvtColor(frames[k], cv2.COLOR_BGR2RGB)
        a = np.array(remove(Image.fromarray(rgb), session=session, only_mask=True, post_process_mask=True))
        a = (a > 100).astype(np.uint8) * 255
        a = cv2.dilate(a, np.ones((9, 9), np.uint8))
        masks.append(a)
        imgs.append(frames[k])
        print("mask", k, int((a > 0).mean() * 100), "%")
    base = imgs[0].copy()
    filled = np.zeros(base.shape[:2], np.uint8)
    # relleno temporal: cada pixel toma la mediana de los fotogramas donde no hay modelo
    stackI = np.stack(imgs).astype(np.float32)
    stackM = np.stack(masks) > 0
    cnt = (~stackM).sum(0)
    summed = np.where(stackM[..., None], 0, stackI).sum(0)
    avg = summed / np.maximum(cnt, 1)[..., None]
    out = np.where((cnt > 0)[..., None], avg, np.median(stackI, axis=0)).astype(np.uint8)
    # restos: pixeles con modelo en todos los fotogramas
    never = cnt == 0
    never_mask = never.astype(np.uint8) * 255
    # zona sin panel (x>848) y textos
    crop_full = out[:, :848].copy()
    rects = [(20, 195, 420, 300), (0, 680, 848, 720)]  # titulo/subtitulo y barra inferior
    m_text = rect_mask(crop_full.shape, rects, grow=3)
    m_never = never_mask[:, :848]
    m_all = np.maximum(m_text, m_never)
    crop_full = vfill(crop_full, m_all)
    crop = crop_full[190:720, 0:848]
    save_webp(upscale_to(crop, 1920, 1200), OUT / "lineup-bg.webp", 86)
    cv2.imwrite(str(WORK / "lineup_out.png"), crop)
    print("never-clean px %:", round(never.mean() * 100, 2))
