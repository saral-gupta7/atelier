#!/usr/bin/env bash
# Builds noz for the Linux it runs on: dist/noz-linux-<arch>.tar.gz, with its graphics library beside it.
# Meant for a clean Ubuntu 22.04, as root:
#   docker run --rm -v "$PWD:/src" -w /src ubuntu:22.04 scripts/linux.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export DEBIAN_FRONTEND=noninteractive BLOOD_CPU="${BLOOD_CPU:-generic}"
case "$(uname -m)" in
  x86_64) arch=x64 rust=x86_64 ;;
  aarch64) arch=arm64 rust=aarch64 ;;
  *) echo "no build for $(uname -m)" >&2; exit 1 ;;
esac

apt-get update -qq
apt-get install -y -qq curl ca-certificates gnupg unzip patchelf pkg-config git \
  libwayland-dev libfreetype-dev libharfbuzz-dev libfontconfig-dev libxkbcommon-dev libxcb1-dev libxcb-randr0-dev \
  mesa-vulkan-drivers libvulkan1 fonts-dejavu-core >/dev/null
curl -fsSL https://apt.llvm.org/llvm-snapshot.gpg.key | gpg --batch --yes --dearmor -o /usr/share/keyrings/llvm.gpg
echo "deb [signed-by=/usr/share/keyrings/llvm.gpg] http://apt.llvm.org/$(. /etc/os-release; echo "$VERSION_CODENAME")/ llvm-toolchain-$(. /etc/os-release; echo "$VERSION_CODENAME")-19 main" > /etc/apt/sources.list.d/llvm.list
apt-get update -qq
apt-get install -y -qq clang-19 lld-19 llvm-19 >/dev/null
for t in clang lld ld.lld llvm-ar; do ln -sf "/usr/bin/$t-19" "/usr/local/bin/$t"; done

curl -fsSL -o /tmp/wgpu.zip "https://github.com/gfx-rs/wgpu-native/releases/download/${WGPU:-v29.0.1.1}/wgpu-linux-$rust-release.zip"
unzip -qo /tmp/wgpu.zip -d /usr/local
ldconfig

if ! command -v blood >/dev/null; then
  curl -fsSL -o /tmp/blood.sh https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
  sh /tmp/blood.sh --version 0.0.19
  export PATH="$HOME/.blood/bin:$PATH"
fi

work="$(mktemp -d)"
mkdir -p dist
blood pkg fetch
blood test core

# Blood 0.0.19 switches inline assembly off for fetched packages, and its own `ui` needs a little of
# it on Linux. Built inside Blood's repository, `ui` is a neighbour instead and compiles.
[ -d /tmp/blood-src ] || git -c advice.detachedHead=false clone -q --depth 1 --branch v0.0.19 https://github.com/anomalyco/blood /tmp/blood-src
for m in core app; do
  rm -rf "/tmp/blood-src/apps/noz-$m"
  cp -r "$m" "/tmp/blood-src/apps/noz-$m"
  sed -i -E 's/, source: \.Blood//; s/, allow_callbacks: \[[^]]*\]//' "/tmp/blood-src/apps/noz-$m/package.blood"
done
echo 'Workspace { members: ["std", "pkg/**", "apps/noz-core", "apps/noz-app"] }' > /tmp/blood-src/workspace.blood
(cd /tmp/blood-src && blood build nozapp.main -o "$work/noz")

app="$work/noz-linux-$arch"
mkdir -p "$app/bin" "$app/lib" "$app/share/noz/fonts" "$app/share/applications" "$app/share/icons/hicolor/512x512/apps"
install -m755 "$work/noz" "$app/bin/noz"
llvm-strip-19 "$app/bin/noz"
cp /usr/local/lib/libwgpu_native.so "$app/lib/"
patchelf --set-rpath '$ORIGIN/../lib' "$app/bin/noz"
cp assets/icon.png "$app/share/icons/hicolor/512x512/apps/noz.png"
cp assets/noz.desktop "$app/share/applications/"
cp assets/fonts/* "$app/share/noz/fonts/"
mkdir -p "$app/share/noz/art/small"
cp assets/art/*.jpg "$app/share/noz/art/"
cp assets/art/small/*.jpg "$app/share/noz/art/small/"
cp LICENSE README.md "$app/"
tar -C "$work" -czf "dist/noz-linux-$arch.tar.gz" "noz-linux-$arch"

# Draw one frame without a screen, so a build that cannot start never ships.
"$app/bin/noz" --shot /tmp/shot.png assets/icon.png
test -s /tmp/shot.png
ldd "$app/bin/noz" | grep "not found" && exit 1
ls -l dist
