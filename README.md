<img src="assets/icon.svg" width="84" alt="" />

# Atelier

A small, quick picture viewer and editor for macOS, with Vim's keys for those who like them and buttons for those who don't. Written entirely in [Blood](https://github.com/anomalyco/blood).

![Three prints side by side](assets/window.webp)

## Install

- **Mac**, Apple silicon, macOS 15: [atelier.dmg](https://noz.srlgpta.xyz/atelier.dmg), still called noz inside until the next release. It isn't signed with an Apple certificate, so the first time, allow it under System Settings, Privacy & Security.
- **Linux** isn't part of this release yet. `scripts/linux.sh` builds it from source, and needs a Vulkan driver to run.

## Looking, and editing

Atelier opens to look. Turn a picture, flip it, try a filter, move the sliders: all of it is only a way of looking, and is gone once you go back to all the pictures. `e` starts to edit, with what you see as the beginning; there you can also crop, draw, write and save. `e` again ends it.

| Looking | |
|---|---|
| `h` `l`, `gg` `G` | previous and next, first and last |
| `+` `-` `0`, pinch, `⌘` and scroll | zoom |
| `Space`, `q` | all pictures and back; close this split, or go to all pictures |
| `r` `f`, `a` | turn, flip; light and colour |
| `t` | filters: go through them, `Enter` keeps one, `t` or `Esc` leaves the picture as it was |
| `y` or `⌘C` | copy the picture as it looks |
| `U`, `gU` | take everything off this one, off all of them |
| `gw` | put it on the desktop |
| `i` | what the file is, with its colours |
| `⌘D` `⇧⌘D`, `H J K L` | split right, split below, go between them |
| `⌘.` | nothing but the picture |

| More, all of it under `T` | |
|---|---|
| `gx` | export as JPEG, PNG, HEIC, WebP, TIFF or AVIF, smaller, or no heavier than you say; the panel shows how large the file will be |
| `gy` `gp` | copy the edits of one picture, paste them on others |
| `\|` | before and after, with a line to pull |
| `gb` | cut out what the picture is of |
| `gh` | find faces, e-mail addresses, card and phone numbers, and hide them |
| `gd` | lay a photographed page flat |
| `gc` `gm` | the colour of a pixel; a ruler |
| `go` `gl` | stand a picture on a background; several on one sheet |
| `⌃⌥4` | a screenshot, from any program, ready for arrows and words |

| Editing (`e`) | |
|---|---|
| `h` `l`, `Enter` | go along the tools, open one |
| `j` `k`, then `h` `l` | choose a row in a tool, change it |
| `c` `v` | crop; select a part to crop, copy, blur or hide, `Space` takes all of it |
| `p` `A` `s` `i` | pen, arrow, frame, words |
| `w`, `W` | save, keeping the original so that `u` still brings it back; save a copy |

| All pictures (`Space`) | |
|---|---|
| `Enter`, `m` | open one; choose several, which open side by side |
| `+` `-` | larger and smaller tiles |
| `0` | one at a time, filling the window |
| `c`, `O` | tiles, a list, or a list with all the details; sort |
| `/` | search by name, or by `blue`, `tall`, `2024`, `canon`, `>5mb`, `kept` |
| `T`, `w` | rename, turn, filter or join all those chosen into a PDF; save them |
| `gs`, then `k` `x` `1`–`5` | go through a folder: keep, reject, or give stars |
| `gn` | find pictures that are nearly the same, side by side with the sharpest marked |
| `⇧⌘H` | here, from anywhere |

Atelier opens JPEG, PNG, WebP, GIF, BMP, QOI and PPM by itself, and HEIC, AVIF, TIFF, SVG and camera RAW with what macOS has for them. Finding faces, words, pages and what a picture is of is macOS's own too, and happens on your Mac: no picture is sent anywhere.

`⌘N` opens a folder, `⌘K` finds a picture, `⌘T` has the themes, one of Atelier's own and 27 places out of stories, each with a painting, and `⌘,` the settings. `?` lists every key. Commands in `~/.config/atelier/atelierrc` run at the start, one a line, such as `theme arrakis`.

## Build

You need Blood 0.0.19.

```sh
blood pkg fetch
blood test
blood build atelierapp.main -o atelier
```

`scripts/mac.sh` makes what is under Releases. On Linux the app has to be built inside Blood's own repository for now; `scripts/linux.sh` does that and says why.

- `core/` is everything that isn't a window: pictures, edits, marks, splits and the keys
- `sight/` asks macOS for what it knows about pictures
- `app/` draws it
- `assets/art/` has the paintings of the themes
- `web/` is [noz.srlgpta.xyz](https://noz.srlgpta.xyz)

## Licence

MIT. The typefaces are [Geist](https://vercel.com/font) and [Newsreader](https://github.com/productiontype/Newsreader), under the SIL Open Font License; the licences are in [assets/fonts](assets/fonts).
