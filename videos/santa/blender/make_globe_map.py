"""ちきゅうぎの いろ（globe_color.png）と りくちの かたち（globe_mask.png）を world.json から かく。

つかいかた: uv run --with pillow python blender/make_globe_map.py
world.json は Natural Earth 110m（パブリックドメイン。world-atlas 経由）の 陸地・フィンランド・日本。
"""

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).parent
W, H = 4096, 2048


def unwrap(ring):
    """日付変更線を またぐ ところで 経度が とばない ように つなぐ"""
    out = [list(ring[0])]
    for x, y in ring[1:]:
        while x - out[-1][0] > 180:
            x -= 360
        while x - out[-1][0] < -180:
            x += 360
        out.append([x, y])
    return out


def draw(polys, value=255):
    im = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    for rings in polys:
        for i, ring in enumerate(rings):
            pts = unwrap(ring)
            if abs(pts[-1][0] - pts[0][0]) > 300:  # 南極は ぐるっと 1しゅう する
                pts += [[pts[-1][0], -90], [pts[0][0], -90]]
            for off in (-360, 0, 360):
                d.polygon([((x + off + 180) / 360 * W, (90 - y) / 180 * H) for x, y in pts], fill=0 if i else value)
    return im


def main():
    world = json.loads((HERE / "world.json").read_text())
    land = draw(world["land"]).filter(ImageFilter.GaussianBlur(5)).point(lambda v: 255 if v > 118 else 0)
    fin = draw(world["Finland"]).filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 118 else 0)
    jpn = draw(world["Japan"]).filter(ImageFilter.GaussianBlur(4)).point(lambda v: 255 if v > 90 else 0)
    green = Image.new("RGB", (W, H), "#7fb562")
    white = Image.new("RGB", (W, H), "#f3f7ff")
    lat = Image.new("L", (1, H))
    for y in range(H):
        la = 90 - y / H * 180
        lat.putpixel((0, y), int(255 * max(0, min(1, (la - 52) / 12, 1) if la > 0 else (-la - 60) / 6)))
    ground = Image.composite(white, green, lat.resize((W, H)))
    img = Image.new("RGB", (W, H), "#2f78b8")
    img.paste(ground, mask=land)
    img.paste(Image.new("RGB", (W, H), "#ff8fb6"), mask=jpn)
    img.save(HERE / "globe_color.png")
    # R: りくち、G: フィンランド、B: にほん
    land = Image.composite(Image.new("L", (W, H), 255), land, jpn)
    Image.merge("RGB", [land.filter(ImageFilter.GaussianBlur(3)), fin.filter(ImageFilter.GaussianBlur(2)), jpn]).save(HERE / "globe_mask.png")


if __name__ == "__main__":
    main()
