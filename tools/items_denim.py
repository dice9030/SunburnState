"""Denim (item-7 frente y espalda): mascara por tono azul + componente del punto. Lienzo 600x800."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from scipy import ndimage
from common import read_frames, OUT
from items_color import to_canvas, PT

def denim_mask(fr):
    hsv = cv2.cvtColor(fr, cv2.COLOR_BGR2HSV)
    H, S, V = (hsv[..., i].astype(int) for i in range(3))
    m = ((H >= 88) & (H <= 118) & (S > 22) & (V > 110)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    lab, _ = ndimage.label(m)
    comp = lab == lab[PT[1], PT[0]]
    comp = ndimage.binary_fill_holes(comp)
    return comp.astype(np.uint8) * 255

F = read_frames([300, 390])
to_canvas(F[300], denim_mask(F[300]), "item-7.webp")
to_canvas(F[390], denim_mask(F[390]), "item-7-back.webp")
