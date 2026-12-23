"""Draws the noz pictures into assets/: the app icon as svg, png and icns, and the bare mark as svg.

An eye comes up like the sun, behind a wave. Needs a Mac with Google Chrome, which draws the svg.
The mark is the same one `core/show.blood` draws on the welcome screen.
"""
import math, subprocess, tempfile
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CORAL, INK, LIGHT = "#ff7a59", "#11132e", "#fff6e6"

SHADES = """<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset=".06" stop-color="#16245f"/><stop offset=".3" stop-color="#46509e"/><stop offset=".5" stop-color="#c47c94"/><stop offset=".68" stop-color="#ffbd8c"/><stop offset=".8" stop-color="#ffdcae"/></linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f63"/><stop offset="1" stop-color="#fb5a3c"/></linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#254c97"/><stop offset="1" stop-color="#101d4d"/></linearGradient>"""
WAVE = "M-10 1034V655C80 430 240 272 452 250L320 420C360 590 560 760 1034 782V1034Z"
FOAM = "M-10 640C80 420 236 258 470 236C438 262 424 288 430 322C405 304 384 314 377 340C396 344 408 362 405 388C382 370 361 380 356 404C371 412 379 430 374 452C360 446 352 450 349 462C376 590 580 738 1034 764V794C560 774 330 640 300 478C284 470 278 452 286 434C270 420 272 398 290 388C284 370 296 350 318 346C200 396 84 520 -10 724Z"
WATER = "M150 1040C130 820 160 640 236 510M262 1040C226 900 222 740 262 590M392 1040C330 930 304 830 306 700M560 1040C450 970 390 890 366 800M770 1040C640 1000 540 940 480 872"


def icon(mac: bool, small: bool = False) -> str:
    """The icon. A Mac wants room around the tile; a small one goes without the lines in the water."""
    tile = '<rect width="1024" height="1024" rx="236"/>'
    place = ' transform="translate(100 100) scale(.8047)"' if mac else ""
    water = "" if small else f'\n      <path d="{WATER}" fill="none" stroke="#5b93cc" stroke-width="24" stroke-linecap="round"/>'
    heavy = f' stroke="{LIGHT}" stroke-width="24"' if small else ""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    {SHADES}
    <clipPath id="tile">{tile}</clipPath>
  </defs>
  <g{place}>
    <g clip-path="url(#tile)">
      <rect width="1024" height="1024" fill="url(#sky)"/>
      <circle cx="590" cy="500" r="268" fill="url(#sun)"/>
      <circle cx="626" cy="452" r="112" fill="{INK}"/>
      <circle cx="668" cy="410" r="34" fill="{LIGHT}"/>
      <path d="{WAVE}" fill="url(#sea)"/>{water}
      <path d="{FOAM}" fill="{LIGHT}"{heavy}/>
    </g>
  </g>
</svg>
"""


def swell(x: float) -> float: return 80 - 8 * math.sin((x - 5) / 90 * math.tau)


def mark() -> str:
    """The eye over a swell, in one colour: 100 wide, from 11 down to 93."""
    line = " ".join(f"{x:g} {swell(x):.2f}" for x in range(5, 96, 3))
    rim = [(50 - 39 * math.cos(t), 51 - 39 * math.sin(t)) for t in (i / 60 * math.pi for i in range(61))]
    low = [(x, min(51 + (51 - y), swell(x) - 10.5)) for x, y in reversed(rim)]
    sun = " ".join(f"{x:.2f} {y:.2f}" for x, y in rim + low)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 9 100 86">
  <path fill="{CORAL}" d="M{sun}Z"/>
  <circle cx="54.500" cy="43.500" r="16" fill="{INK}"/>
  <circle cx="60.500" cy="37.500" r="5" fill="{LIGHT}"/>
  <path d="M{line}" fill="none" stroke="{CORAL}" stroke-width="9.500" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"""


def draw(svg: str, size: int, to: Path) -> None:
    side = max(size, 600)  # Chrome has no smaller window, so small ones are cut from the middle of it.
    with tempfile.TemporaryDirectory() as t:
        page, full = Path(t) / "icon.html", Path(t) / "full.png"
        page.write_text(f"<style>body{{margin:{(side - size) // 2}px}}svg{{display:block;width:{size}px;height:{size}px}}</style>{svg}")
        subprocess.run([CHROME, "--headless", "--hide-scrollbars", "--force-device-scale-factor=1", "--default-background-color=00000000",
                        f"--user-data-dir={t}/chrome", f"--window-size={side},{side}", f"--screenshot={full}", page.as_uri()], check=True, capture_output=True)
        subprocess.run(["sips", "-c", str(size), str(size), full, "--out", to], check=True, capture_output=True)


OUT.mkdir(exist_ok=True)
(OUT / "icon.svg").write_text(icon(False))
(OUT / "mark.svg").write_text(mark())
draw(icon(False), 512, OUT / "icon.png")
with tempfile.TemporaryDirectory() as t:
    box = Path(t) / "noz.iconset"
    box.mkdir()
    for s in (16, 32, 128, 256, 512):
        draw(icon(True, s < 48), s, box / f"icon_{s}x{s}.png")
        draw(icon(True, s < 24), s * 2, box / f"icon_{s}x{s}@2x.png")
    subprocess.run(["iconutil", "-c", "icns", box, "-o", OUT / "noz.icns"], check=True)
