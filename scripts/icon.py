"""Draws the noz pictures into assets/: the app icon as svg, png and icns, and the bare mark as svg.

A sun going down, with its light on the water. Needs a Mac with Google Chrome, which draws the svg.
The mark is the same one `core/show.blood` draws on the start screen.
"""
import subprocess, tempfile
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SUN, LIGHT, GROUND = "#ffb27a", "#eceeea", "#151716"

# On a square 100 wide: the sun's flat side, then each bar's top and width.
BARS = [(52, 74), (66, 50), (80, 25)]


def marks() -> str:
    bars = "".join(f'<rect x="{50 - w / 2:g}" y="{y}" width="{w}" height="8.600" rx="4.300" fill="{LIGHT}"/>' for y, w in BARS)
    return f'<path d="M23 43A27 27 0 0 1 77 43A2.300 2.300 0 0 1 74.700 45.300H25.300A2.300 2.300 0 0 1 23 43Z" fill="{SUN}"/>{bars}'


def icon(mac: bool) -> str:
    """The icon. A Mac wants room around the tile."""
    place = ' transform="translate(100 100) scale(.8047)"' if mac else ""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <g{place}>
    <rect width="1024" height="1024" rx="231" fill="{GROUND}"/>
    <rect x="3" y="3" width="1018" height="1018" rx="228" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="6"/>
    <g transform="translate(512 508) scale(7.400) translate(-50 -52.300)">{marks()}</g>
  </g>
</svg>
"""


def mark() -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 12 80 80">{marks()}</svg>
"""


def draw(svg: str, small: int, to: Path) -> None:
    size = small * 4  # Drawn large and then shrunk, for smooth edges.
    side = max(size, 600)  # Chrome has no smaller window, so small ones are cut from the middle of it.
    with tempfile.TemporaryDirectory() as t:
        page, full = Path(t) / "icon.html", Path(t) / "full.png"
        page.write_text(f"<style>body{{margin:{(side - size) // 2}px}}svg{{display:block;width:{size}px;height:{size}px}}</style>{svg}")
        subprocess.run([CHROME, "--headless", "--hide-scrollbars", "--force-device-scale-factor=1", "--default-background-color=00000000",
                        f"--user-data-dir={t}/chrome", f"--window-size={side},{side}", f"--screenshot={full}", page.as_uri()], check=True, capture_output=True)
        subprocess.run(["sips", "-c", str(size), str(size), full], check=True, capture_output=True)
        subprocess.run(["sips", "-z", str(small), str(small), full, "--out", to], check=True, capture_output=True)


OUT.mkdir(exist_ok=True)
(OUT / "icon.svg").write_text(icon(False))
(OUT / "mark.svg").write_text(mark())
draw(icon(False), 512, OUT / "icon.png")
with tempfile.TemporaryDirectory() as t:
    box = Path(t) / "noz.iconset"
    box.mkdir()
    for s in (16, 32, 128, 256, 512):
        draw(icon(True), s, box / f"icon_{s}x{s}.png")
        draw(icon(True), s * 2, box / f"icon_{s}x{s}@2x.png")
    subprocess.run(["iconutil", "-c", "icns", box, "-o", OUT / "noz.icns"], check=True)
