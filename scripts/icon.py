"""Draws the noz mark into assets/: the app icon as png and icns, and the bare mark as svg.

Needs Pillow. The shapes are the same ones `core/show.blood` draws on the welcome screen.
"""
import subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "assets"
CORAL, INK, LIGHT = "#ff7a59", "#0f0f11", "#f5f2ec"

MARK = f'''<path fill="{CORAL}" d="M13.94 72A38 38 0 1 1 86.06 72Z"/>
  <circle cx="58" cy="49" r="15" fill="{INK}"/>
  <circle cx="63.5" cy="43.5" r="4.6" fill="{LIGHT}"/>
  <rect y="77" width="100" height="8" rx="4" fill="{CORAL}"/>'''


def art(size: int, inset: float, corner: float) -> Image.Image:
    k = 4
    n = size * k
    im = Image.new("RGBA", (n, n))
    d = ImageDraw.Draw(im)
    a, b = n * inset, n * (1 - inset)
    d.rounded_rectangle((a, a, b, b), (b - a) * corner, INK)
    u = (b - a) * 0.0064
    x0, y0 = n / 2 - 50 * u, n / 2 - 53.5 * u
    at = lambda x, y: (x0 + x * u, y0 + y * u)
    eye = Image.new("RGBA", (n, n))
    e = ImageDraw.Draw(eye)
    disc = lambda x, y, r, c: e.ellipse((*at(x - r, y - r), *at(x + r, y + r)), c)
    disc(50, 60, 38, CORAL)
    disc(58, 49, 15, INK)
    disc(63.5, 43.5, 4.6, LIGHT)
    e.rectangle((0, at(0, 72)[1], n, n), (0, 0, 0, 0))
    im.alpha_composite(eye)
    d.rounded_rectangle((*at(0, 77), *at(100, 85)), 4 * u, CORAL)
    return im.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
mac, flat = art(1024, 0.098, 0.2237), art(1024, 0.0, 0.2)
flat.resize((512, 512), Image.LANCZOS).save(OUT / "icon.png")
with tempfile.TemporaryDirectory() as t:
    box = Path(t) / "noz.iconset"
    box.mkdir()
    for s in (16, 32, 128, 256, 512):
        mac.resize((s, s), Image.LANCZOS).save(box / f"icon_{s}x{s}.png")
        mac.resize((s * 2, s * 2), Image.LANCZOS).save(box / f"icon_{s}x{s}@2x.png")
    subprocess.run(["iconutil", "-c", "icns", box, "-o", OUT / "noz.icns"], check=True)
(OUT / "mark.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 100 67">\n  {MARK}\n</svg>\n')
(OUT / "icon.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 156 156">\n  <rect width="156" height="156" rx="31" fill="{INK}"/>\n'
    f'  <g transform="translate(28 24.5)">\n  {MARK}\n  </g>\n</svg>\n')
