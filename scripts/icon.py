"""Draws the Atelier pictures into assets/: the app icon as svg, png and icns, and the bare mark as svg.

A small fan of pictures, the front one with a sun. Needs a Mac with Google Chrome, which draws the svg.
The mark is the same one `core/show.blood` draws on the start screen.
"""
import subprocess, tempfile
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SUN, LEFT, RIGHT = "#ff5a33", "#ffb8a4", "#ffd6ca"


def card(turn: int, tint: str) -> str:
    """One picture. They all turn around a point below them, like cards in a hand."""
    return f'<rect x="-135" y="-185" width="270" height="350" rx="62" fill="{tint}" transform="rotate({turn} 0 438)"/>'


def fan(front: str = "#fff", soft: str = "") -> str:
    return f'<g{soft}>{card(-17, LEFT)}</g><g{soft}>{card(17, RIGHT)}</g><g{soft}>{card(0, front)}</g><circle cy="-46" r="54" fill="{SUN}"/>'


def icon(mac: bool) -> str:
    """The icon. A Mac wants room around the tile."""
    place = ' transform="translate(100 100) scale(.8047)"' if mac else ""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6c47"/><stop offset="1" stop-color="#f4431c"/></linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dy="13" stdDeviation="17" flood-color="#7a1500" flood-opacity=".34"/></filter>
  </defs>
  <g{place}>
    <rect width="1024" height="1024" rx="231" fill="url(#tile)"/>
    <g transform="translate(512 515) scale(1.32)">{fan(soft=' filter="url(#soft)"')}</g>
  </g>
</svg>
"""


def mark() -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -300 600 600">{card(-17, LEFT)}{card(17, "#ff8d70")}<rect x="-135" y="-185" width="270" height="350" rx="62" fill="{SUN}"/><circle cy="-46" r="54" fill="#fff"/></svg>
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
    box = Path(t) / "atelier.iconset"
    box.mkdir()
    for s in (16, 32, 128, 256, 512):
        draw(icon(True), s, box / f"icon_{s}x{s}.png")
        draw(icon(True), s * 2, box / f"icon_{s}x{s}@2x.png")
    subprocess.run(["iconutil", "-c", "icns", box, "-o", OUT / "atelier.icns"], check=True)
