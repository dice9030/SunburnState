"""item-7-back: silueta del denim frontal (t=10 s, misma posicion en la vista de enfoque) + textura del reverso (t=13 s)."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import cv2
import numpy as np
from common import read_frames
from items_color import to_canvas
from items_denim import denim_mask

F = read_frames([300, 390])
m_front = denim_mask(F[300])
ys, xs = np.where(m_front > 0)
print("front bbox", xs.min(), xs.max(), ys.min(), ys.max())
alpha = m_front.copy()
alpha = cv2.erode(alpha, np.ones((5, 5), np.uint8))  # quita halo del frente
to_canvas(F[390], alpha, "item-7-back.webp")
