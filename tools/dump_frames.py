"""Vuelca fotogramas a resolucion completa del mp4 a PNG.
Uso: python -I dump_frames.py <video> <outdir> frame1 frame2 ...   (indices a 30 fps)"""
import sys
import cv2
from pathlib import Path

video, outdir = sys.argv[1], Path(sys.argv[2])
outdir.mkdir(parents=True, exist_ok=True)
cap = cv2.VideoCapture(video)
print("size", cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(cv2.CAP_PROP_FRAME_HEIGHT), "fps", cap.get(cv2.CAP_PROP_FPS), "n", cap.get(cv2.CAP_PROP_FRAME_COUNT))
for a in sys.argv[3:]:
    n = int(a)
    cap.set(cv2.CAP_PROP_POS_FRAMES, n)
    ok, frame = cap.read()
    if not ok:
        print("fail", n)
        continue
    cv2.imwrite(str(outdir / f"f{n:04d}.png"), frame)
    print("ok", n, frame.shape)
