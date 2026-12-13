"""Miniaturas 160x160 de las prendas "styled" del lineup, recortadas de los modelos IA (model-N.webp).
Fondo #e9dccb, la prenda ocupa ~136 px del lado mayor. Uso: .venv-img/Scripts/python.exe sunburn/tools/thumbs_styled.py
Salida: sunburn/app/public/img/ y sunburn/assets/img/ (thumb-<slug>.webp)."""
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "app" / "public" / "img"
OUTS = [ROOT / "app" / "public" / "img", ROOT / "assets" / "img"]
BG = (0xE9, 0xDC, 0xCB)
FIT = 136

# slug -> (modelo, caja en px del modelo 500x1200: x0, y0, x1, y1)
CROPS = {
    "frayed-denim-shorts":    (1, (206, 566, 462, 696)),
    "pearl-hoop-earrings":    (1, (256, 106, 418, 188)),
    "gold-aviators":          (2, (150, 69, 256, 119)),
    "night-cargo-pants":      (2, (94, 556, 431, 1140)),
    "cream-bucket-hat":       (3, (175, 19, 325, 119)),
    "faded-trucker-cap":      (4, (195, 19, 312, 76)),
    "white-deck-boots":       (4, (150, 1036, 400, 1170)),
    "night-biker-shorts":     (5, (150, 588, 406, 738)),
    "lagoon-court-sneakers":  (5, (38, 1022, 394, 1170)),
    "white-pleated-trousers": (6, (81, 481, 419, 1058)),
    "rose-gold-cuff":         (6, (112, 500, 242, 630)),
}

models = {}
for slug, (m, box) in CROPS.items():
    if m not in models:
        models[m] = Image.open(SRC / f"model-{m}.webp").convert("RGBA")
    crop = models[m].crop(box)
    # soften only the sides where the crop cuts through the body/hair (opaque border)
    w, h = crop.size
    f = max(4, round(min(w, h) * 0.12))
    a = crop.getchannel("A")
    side = lambda bx: sum(a.crop(bx).histogram()[i] * i for i in range(256)) / (255 * max(1, (bx[2] - bx[0]) * (bx[3] - bx[1]))) > 0.15
    cut = {"l": side((0, 0, 2, h)), "r": side((w - 2, 0, w, h)), "t": side((0, 0, w, 2)), "b": side((0, h - 2, w, h))}
    mask = Image.new("L", (w, h), 255)
    px = mask.load()
    for y in range(h):
        for x in range(w):
            v = 1.0
            if cut["l"]: v = min(v, x / f)
            if cut["r"]: v = min(v, (w - 1 - x) / f)
            if cut["t"]: v = min(v, y / f)
            if cut["b"]: v = min(v, (h - 1 - y) / f)
            px[x, y] = round(255 * max(0.0, min(1.0, v)))
    crop.putalpha(ImageChops.multiply(a, mask))
    w, h = crop.size
    k = FIT / max(w, h)
    crop = crop.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    tile = Image.new("RGBA", (160, 160), BG + (255,))
    tile.alpha_composite(crop, ((160 - crop.width) // 2, (160 - crop.height) // 2))
    for out in OUTS:
        tile.convert("RGB").save(out / f"thumb-{slug}.webp", "WEBP", quality=88, method=6)
    print("ok", slug, crop.size)
