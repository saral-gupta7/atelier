#!/usr/bin/env bash
# Builds Atelier for macOS: dist/atelier-macos-arm64.dmg.
#   scripts/mac.sh [version]
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:-$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' app/main.blood)}"
export MACOSX_DEPLOYMENT_TARGET=15.0
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p dist

blood build atelierapp.main -o "$work/atelier"

app="$work/dmg/Atelier.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/fonts"
cp "$work/atelier" "$app/Contents/MacOS/atelier"
strip -x "$app/Contents/MacOS/atelier"
cp assets/atelier.icns "$app/Contents/Resources/atelier.icns"
cp assets/fonts/* "$app/Contents/Resources/fonts/"
install -m 755 assets/atl "$app/Contents/Resources/atl"
mkdir -p "$app/Contents/Resources/art/small"
cp assets/art/*.jpg "$app/Contents/Resources/art/"
cp assets/art/small/*.jpg "$app/Contents/Resources/art/small/"
cp LICENSE "$app/Contents/Resources/"
cat > "$app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key><string>en</string>
  <key>CFBundleDisplayName</key><string>Atelier</string>
  <key>CFBundleExecutable</key><string>atelier</string>
  <key>CFBundleIconFile</key><string>atelier</string>
  <key>CFBundleIdentifier</key><string>xyz.srlgpta.atelier</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
  <key>CFBundleName</key><string>Atelier</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.photography</string>
  <key>LSEnvironment</key><dict><key>MallocLargeCache</key><string>0</string></dict>
  <key>LSMinimumSystemVersion</key><string>15.0</string>
  <key>NSDesktopFolderUsageDescription</key><string>Atelier looks here for folders with pictures in them.</string>
  <key>NSDocumentsFolderUsageDescription</key><string>Atelier looks here for folders with pictures in them.</string>
  <key>NSDownloadsFolderUsageDescription</key><string>Atelier looks here for folders with pictures in them.</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
plutil -lint -s "$app/Contents/Info.plist"
# Without a certificate a signature stands for one build only, and the Mac would ask about folders and the screen anew
# after every update. This says that all of them are the same app.
codesign --force --sign "${SIGN_ID:--}" -r='designated => identifier "xyz.srlgpta.atelier"' "$app"
codesign --verify --deep --strict "$app"
ln -s /Applications "$work/dmg/Applications"
hdiutil create -quiet -ov -volname Atelier -srcfolder "$work/dmg" -format UDZO dist/atelier-macos-arm64.dmg
command ls -l dist
