#!/usr/bin/env bash
# Builds noz for macOS: dist/noz-macos-arm64.dmg.
#   scripts/mac.sh [version]
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:-$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' app/main.blood)}"
export MACOSX_DEPLOYMENT_TARGET=15.0
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p dist

blood build nozapp.main -o "$work/noz"

app="$work/dmg/noz.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/fonts"
cp "$work/noz" "$app/Contents/MacOS/noz"
strip -x "$app/Contents/MacOS/noz"
cp assets/noz.icns "$app/Contents/Resources/noz.icns"
cp assets/fonts/* "$app/Contents/Resources/fonts/"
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
  <key>CFBundleDisplayName</key><string>noz</string>
  <key>CFBundleExecutable</key><string>noz</string>
  <key>CFBundleIconFile</key><string>noz</string>
  <key>CFBundleIdentifier</key><string>xyz.srlgpta.noz</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
  <key>CFBundleName</key><string>noz</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.photography</string>
  <key>LSEnvironment</key><dict><key>MallocLargeCache</key><string>0</string></dict>
  <key>LSMinimumSystemVersion</key><string>15.0</string>
  <key>NSDesktopFolderUsageDescription</key><string>noz looks here for folders with pictures in them.</string>
  <key>NSDocumentsFolderUsageDescription</key><string>noz looks here for folders with pictures in them.</string>
  <key>NSDownloadsFolderUsageDescription</key><string>noz looks here for folders with pictures in them.</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
plutil -lint -s "$app/Contents/Info.plist"
codesign --force --sign "${SIGN_ID:--}" "$app"
codesign --verify --deep --strict "$app"
ln -s /Applications "$work/dmg/Applications"
hdiutil create -quiet -ov -volname noz -srcfolder "$work/dmg" -format UDZO dist/noz-macos-arm64.dmg
command ls -l dist
