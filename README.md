<img src="assets/icon.svg" width="84" alt="" />

# noz

A small, quick picture viewer and editor for macOS and Linux. Written entirely in [Blood](https://github.com/anomalyco/blood).

![Three prints open side by side](assets/window.webp)

## Install

- **Mac**, Apple silicon, macOS 15: [noz.dmg](https://noz.srlgpta.xyz/noz.dmg). It isn't signed with an Apple certificate, so the first time, allow it under System Settings, Privacy & Security.
- **Linux**, x64 and arm64: unpack `noz-linux-<arch>.tar.gz` from [Releases](https://github.com/saral-gupta7/noz/releases) and start `bin/noz`. It needs a Vulkan driver.

## Use

| Keys | |
|---|---|
| `h` `l`, `gg` `G` | previous and next, first and last |
| `Tab`, then `c` | see them all, as tiles or as a list with a preview |
| `Space` or `⌘K`, `gf` or `⌘O` | find a picture, open another folder |
| `+` `-` `0`, `z1` | zoom, fit, actual size |
| `c` | crop, with corners and sides to pull |
| `v` | choose an area; `Enter` opens it beside the picture |
| `a`, `e` | fifteen sliders, forty-four filters |
| `i` `A` `s` `p` | words, arrow, frame, pen |
| `⌘D` `⇧⌘D`, or `^W v` `^W s` | split; `H J K L` moves between panes |
| `w` | save, keeping the original, so `u` still brings it back |
| `W`, `:w name.png` | save a copy |
| `u` `^R` `.` `qa` `@a` | undo, redo, repeat, macros |
| `gq` or `⌘.` | nothing but the picture |

`?` lists the rest. Commands in `~/.config/noz/nozrc` run at the start, one a line, such as `theme paper`.

## Build

You need Blood 0.0.19.

```sh
blood pkg fetch
blood test
blood build nozapp.main -o noz
```

`scripts/mac.sh` and `scripts/linux.sh` make what is under Releases. On Linux the app has to be built inside Blood's own repository for now; `scripts/linux.sh` does that and says why.

- `core/` is everything that isn't a screen: pictures, edits, marks, splits and the Vim keys
- `app/` draws it in a window
- `web/` is [noz.srlgpta.xyz](https://noz.srlgpta.xyz)

## Licence

MIT. The typefaces are [Geist](https://vercel.com/font) and [Newsreader](https://github.com/productiontype/Newsreader), under the SIL Open Font License; the licences are in [assets/fonts](assets/fonts).
