#!/usr/bin/env bash
# Opens pictures of every kind with the finished app, without a window. Tests run on a build of their own, so a fault
# in how the app itself was compiled only shows here.
#   scripts/smoke.sh [Atelier.app or the .dmg]
set -uo pipefail
cd "$(dirname "$0")/.."
what="${1:-dist/atelier-macos-arm64.dmg}"
work="$(mktemp -d)"
trap 'hdiutil detach -quiet "$work/dmg" 2>/dev/null; rm -rf "$work"' EXIT
if [[ "$what" == *.dmg ]]; then
  mkdir "$work/dmg"
  hdiutil attach -quiet -nobrowse -readonly -mountpoint "$work/dmg" "$what" || exit 1
  what="$work/dmg/Atelier.app"
fi
app="$what/Contents/MacOS/atelier"
export XDG_STATE_HOME="$work/state" XDG_CONFIG_HOME="$work/config"

p="$work/pictures"
mkdir -p "$p"
from="$(ls assets/art/*.jpg | head -1)"
sips -z 800 1200 "$from" --out "$p/small.jpg" >/dev/null
sips -z 4000 6000 "$from" --out "$p/large.jpg" >/dev/null
for k in png tiff heic pdf; do sips -s format "$k" "$p/small.jpg" --out "$p/a.$k" >/dev/null; done
cat > "$p/drawing.svg" <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="#246"/><circle cx="150" cy="100" r="60" fill="#fc6"/></svg>
SVG
cp "$p/drawing.svg" "$p/another.svg"

bad=0
# No picture takes longer than this, on any machine.
try() {
  local name="$1"; shift
  rm -f "$work/shot.png"
  perl -e 'alarm 30; exec @ARGV' "$app" "$@" --shot "$work/shot.png" >"$work/said" 2>&1
  local code=$?
  if [ $code -eq 0 ] && [ -s "$work/shot.png" ]; then echo "ok    $name"; else echo "FAIL  $name ($code)"; head -12 "$work/said"; bad=1; fi
}

"$app" --version || exit 1
for f in "$p"/*; do try "open ${f##*/}" "$f"; done
for f in small.jpg a.heic a.tiff drawing.svg; do try "what $f is" "$p/$f" --keys i; done
try "all of them as tiles" "$p" --keys ' '
try "all of them as a list" "$p" --keys ' c'
try "two side by side" "$p/small.jpg" "$p/drawing.svg" --keys ' a~'
try "cut out" "$p/small.jpg" --keys 'Tcut~'
try "hide what is private" "$p/small.jpg" --keys 'Thide~'
try "flatten a page" "$p/small.jpg" --keys 'Tpage~'
try "export" "$p/a.heic" --keys 'gx'
exit $bad
