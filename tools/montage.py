"""Hace una cuadricula de fotogramas con etiqueta de nº de frame. Uso: montage.py out.png cols w h f1 f2 ..."""
import sys, cv2, numpy as np
out, cols, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
frames = sys.argv[5:]
tiles = []
for f in frames:
    im = cv2.imread(f"work/f{int(f):04d}.png")
    im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
    cv2.putText(im, f"{int(f)}", (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
    tiles.append(im)
while len(tiles) % cols:
    tiles.append(np.zeros_like(tiles[0]))
rows = [np.hstack(tiles[i:i+cols]) for i in range(0, len(tiles), cols)]
cv2.imwrite(out, np.vstack(rows))
print(out)
