"""Acabado de las imágenes IA de Sunburn State (prendas, modelos, fondos, miniaturas).

Uso: .venv-img/Scripts/python -I sunburn/tools/ai_finish.py <dir_ai> <dir_salida>

- Recorte con rembg (isnet-general-use) + borrado de cuello de maniquí (polígonos) +
  se queda con el componente conectado mayor.
- Borde: defringe (difusión del color interior) + contracción suave de alfa.
- Prendas: lienzo 600x800, cuelga del centro superior (top a 40 px), ancho máx 540 / alto máx 740.
- Modelos: lienzo 500x1200, pies en y=1170, alto máx 1150.
- Fondos: recorte 16:10 + Lanczos a 1920x1200 + unsharp suave.
- Colorways de la camisa (lagoon / sunset) por rotación de tono solo en los píxeles rosados.
- Foto del modal: camisa lagoon sobre fondo melocotón->rosa con sombra suave.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove
from scipy.ndimage import binary_closing, binary_fill_holes, gaussian_filter, label

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)
session = new_session("isnet-general-use")

CLOSE = {"item-6": 22}  # radio (px de origen) del cierre morfológico: rellena muescas del recorte

NECK = {  # polígonos (coords del PNG 864x1152) a borrar: cuello del maniquí
    "item-7": [[(0, 0), (864, 0), (864, 170), (0, 170)],
               [(328, 168), (508, 168), (492, 192), (432, 254), (348, 192)]],
}


def save(im: Image.Image, name: str, q: int = 88):
    im.save(dst / f"{name}.webp", quality=q, alpha_quality=95, method=6)


def cutout(path: Path, key: str, fill: bool = False) -> Image.Image:
    im = Image.open(path).convert("RGB")
    out = remove(im, session=session, post_process_mask=True)
    a = np.asarray(out.getchannel("A")).copy()
    if key in NECK:
        m = Image.new("L", im.size, 0)
        d = ImageDraw.Draw(m)
        for poly in NECK[key]:
            d.polygon(poly, fill=255)
        a[np.asarray(m) > 0] = 0
    lab, n = label(a > 40)
    if n > 1:
        sizes = np.bincount(lab.ravel())[1:]
        keep = 1 + int(np.argmax(sizes))
        big = sizes.max()
        for i, s in enumerate(sizes, 1):  # conserva piezas grandes (p. ej. maletín, brazos)
            if s < big * 0.04:
                a[lab == i] = 0
    if key in CLOSE:  # cierra muescas finas (tela blanca sobre gris) sin tapar concavidades grandes
        r = CLOSE[key]
        yy, xx = np.ogrid[-r:r + 1, -r:r + 1]
        disk = xx * xx + yy * yy <= r * r
        solid = a > 128
        closed = binary_closing(np.pad(solid, r + 2), structure=disk)[r + 2:-(r + 2), r + 2:-(r + 2)]
        a[closed & ~solid] = 255
    if fill:  # prendas: rellena agujeros del tejido claro (malla blanca sobre gris)
        a[binary_fill_holes(a > 128)] = 255
    rgba = np.dstack([np.asarray(im), a])
    return defringe(Image.fromarray(rgba, "RGBA"))


def defringe(im: Image.Image) -> Image.Image:
    rgba = np.asarray(im).astype(np.float32)
    rgb, a = rgba[..., :3], rgba[..., 3]
    core = (a >= 250).astype(np.float32)
    core = np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))).astype(np.float32) / 255
    acc = np.zeros_like(rgb)
    w = np.zeros_like(a)
    for r in (2, 4, 8):
        br = np.stack([gaussian_filter(rgb[..., c] * core, r) for c in range(3)], -1)
        bw = gaussian_filter(core, r)
        take = (w < 1e-3) & (bw > 1e-3)
        acc[take] = br[take] / bw[take, None]
        w[take] = 1
    edge = (a > 0) & (a < 250) & (w > 0)
    rgb[edge] = acc[edge]
    a2 = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.MinFilter(3))).astype(np.float32)
    a = np.minimum(a, a2 * 0.5 + a * 0.5)
    a = gaussian_filter(a, 0.5)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 255)]).astype(np.uint8), "RGBA")


def fit(im: Image.Image, mw: int, mh: int) -> Image.Image:
    im = im.crop(im.getchannel("A").getbbox())
    k = min(mw / im.width, mh / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if k > 1:
        r, g, b, a = im.split()
        rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
        im = Image.merge("RGBA", (*rgb.split(), a))
    return im


def garment(key: str) -> Image.Image:
    im = fit(cutout(src / f"{key}.png", key, fill=True), 540, 740)
    c = Image.new("RGBA", (600, 800), (0, 0, 0, 0))
    c.alpha_composite(im, ((600 - im.width) // 2, 40))
    save(c, key)
    print(key, im.size)
    return c


def model(key: str) -> Image.Image:
    im = fit(cutout(src / f"{key}.png", key), 480, 1150)
    c = Image.new("RGBA", (500, 1200), (0, 0, 0, 0))
    c.alpha_composite(im, ((500 - im.width) // 2, 1170 - im.height))
    save(c, key)
    print(key, im.size)
    return c


def background(key: str, out: str):
    im = Image.open(src / f"{key}.png").convert("RGB")
    tw = round(im.height * 1.6)  # 16:10
    x0 = (im.width - tw) // 2 if key != "hero" else im.width - tw  # hero: conserva el coche (derecha)
    im = im.crop((max(0, x0), 0, max(0, x0) + tw, im.height))
    im = im.resize((1920, 1200), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.0, 55, 3))
    im.save(dst / f"{out}.webp", quality=86, method=6)
    print(out, im.size)


def recolor(base: Image.Image, hue_deg: float, sat: float, name: str) -> Image.Image:
    hsv = np.asarray(base.convert("RGB").convert("HSV")).astype(np.float32)
    a = np.asarray(base.getchannel("A"))
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    pink = (s > 50) & ((h > 200) | (h < 20))  # rosa/magenta del estampado
    h[pink] = (h[pink] + hue_deg / 360 * 255) % 255
    s[pink] = np.clip(s[pink] * sat, 0, 255)
    out = Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")
    out.putalpha(Image.fromarray(a))
    save(out, name)
    return out


def modal(shirt: Image.Image):
    W, H = 800, 900
    y = np.linspace(0, 1, H)[:, None]
    top, bot = np.array([0xF6, 0xC9, 0xA8]), np.array([0xE3, 0x8E, 0x9C])
    bg = (top * (1 - y) + bot * y)[:, None, :].repeat(W, 1).reshape(H, W, 3)
    bg = Image.fromarray(bg.astype(np.uint8)).convert("RGBA")
    s = shirt.crop(shirt.getchannel("A").getbbox())
    k = 640 / s.width
    s = s.resize((640, round(s.height * k)), Image.LANCZOS)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sa = s.getchannel("A").point(lambda p: p * 0.35)
    shadow = Image.new("RGBA", s.size, (90, 30, 40, 255))
    shadow.putalpha(sa)
    sh.alpha_composite(shadow, ((W - s.width) // 2 + 10, (H - s.height) // 2 + 24))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    bg.alpha_composite(sh)
    bg.alpha_composite(s, ((W - s.width) // 2, (H - s.height) // 2))
    bg.convert("RGB").save(dst / "modal-shirt.webp", quality=88, method=6)


def thumb(img: Image.Image, box, name: str):
    """box en coordenadas del lienzo; miniatura 160x160 sobre fondo #e9dccb."""
    c = img.crop(box)
    c = c.crop(c.getchannel("A").getbbox() or (0, 0, c.width, c.height))
    k = 136 / max(c.width, c.height)
    c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
    t = Image.new("RGBA", (160, 160), (0xE9, 0xDC, 0xCB, 255))
    t.alpha_composite(c, ((160 - c.width) // 2, (160 - c.height) // 2))
    t.convert("RGB").save(dst / f"thumb-{name}.webp", quality=86, method=6)


if __name__ == "__main__":
    for k, o in (("hero", "hero-bg"), ("rack", "rack-bg"), ("lineup", "lineup-bg")):
        background(k, o)
    items = {k: garment(k) for k in [f"item-{i}" for i in range(1, 8)] + ["item-7-back"]}
    lagoon = recolor(items["item-1"], -150, 1.1, "item-1-lagoon")
    recolor(items["item-1"], 46, 1.4, "item-1-sunset")
    modal(lagoon)
    models = {k: model(k) for k in [f"model-{i}" for i in range(1, 7)]}
    # miniaturas de prendas del rack
    for k, slug in (("item-1", "getaway-silk-shirt"), ("item-2", "bail-bond-varsity"), ("item-3", "wanted-tee"),
                    ("item-4", "swamp-runner-shirt"), ("item-5", "causeway-track-jacket"),
                    ("item-6", "cash-run-jersey"), ("item-7", "ride-or-die-denim")):
        thumb(items[k], (0, 0, 600, 800), slug)
    print("ok")
