<img src="assets/icon.svg" width="84" alt="" />

# Atelier

A small, quick picture viewer and editor for macOS, with Vim's keys for those who like them and buttons for those who don't. Written entirely in [Blood](https://github.com/anomalyco/blood).

![Three prints side by side](assets/window.webp)

## Install

- **Mac**, Apple silicon, macOS 15: [atelier.dmg](https://atelier.srlgpta.xyz/atelier.dmg). It isn't signed with an Apple certificate, so the first time, allow it under System Settings, Privacy & Security.
- **Linux** isn't part of this release yet. `scripts/linux.sh` builds it from source, and needs a Vulkan driver to run.

## Looking, and editing

Atelier opens to look. Turn a picture, flip it, try a filter, move the sliders: all of it is only a way of looking, and is gone once you go back to all the pictures. `e` starts to edit, with what you see as the beginning; there you can also crop, draw, write and save. `e` again ends it.

| Looking | |
|---|---|
| `h` `l` | previous and next |
| `+` `-` `0`, pinch, `⌘` and scroll | zoom |
| `Space`, `q` | all pictures and back; close this split, or go to all pictures |
| `r` `f`, `a` | turn, flip; light and colour |
| `t` | filters: go through them, `Enter` keeps one, `t` or `Esc` leaves the picture as it was |
| `y` or `⌘C` | copy the picture as it looks |
| `\` | before and after, with a line to pull |
| `gy` `gp` | copy the edits of one picture, paste them on others |
| `gw` | put it on the desktop |
| `⌘D` `⇧⌘D`, `H J K L` | split right, split below, go between them |
| `⇧⌘↩` | the split you are in over the whole window, and back |
| `⌘.` | nothing but the picture |

| Editing (`e`) | |
|---|---|
| `v` | select a part: rectangle, rounded, ellipse, arch, triangle, polygon, star or lasso, each with handles for its own geometry |
| then `c` `y` `o` `⌫` | crop to it, copy it, open it beside, erase it |
| then `r` | take every edit off inside it, and leave the rest |
| then `b` `x` `n`, `s` `g` `f` `d` | blur, squares, grey; outline, highlight, fill, spotlight |
| `v` `c` | crop, before anything is selected |
| `p` `A` `s` `i` | pen, arrow, frame, words |
| `w` or `⌘S` | save, keeping the original so that `u` still brings it back |
| `gx` or `⇧⌘S` | export as JPEG, PNG, HEIC, WebP, TIFF, AVIF or PDF, smaller, or no heavier than you say; the panel shows how large the file will be |

| All pictures (`Space`) | |
|---|---|
| `Enter`, `m` | open one; choose several, which open side by side |
| `c`, `O` | tiles, or a list with all the details; sort |
| `/` | search by name, or by `png`, `blue`, `tall`, `2024`, `canon`, `>5mb` |
| `T` | rename, turn, filter or export all those chosen, or join them into a PDF |
| `⇧⌘H` | here, from anywhere |

`T` also cuts out what a picture is of, finds faces, e-mail addresses, card and phone numbers and hides them, lays a photographed page flat, reads the colour of a pixel, measures, stands a picture on a background, and puts several on one sheet. `⌃⌥4` takes a screenshot from any program; macOS asks once whether Atelier may.

Atelier opens JPEG, PNG, WebP, GIF, BMP, QOI and PPM by itself, and HEIC, AVIF, TIFF, SVG and camera RAW with what macOS has for them. Finding faces, words, pages and what a picture is of is macOS's own too, and happens on your Mac: no picture is sent anywhere.

`⌘N` opens a folder, `⌘T` has the themes, one of Atelier's own and 27 places out of stories, each with a painting, and `⌘,` the settings. `?` lists every key. Commands in `~/.config/atelier/atelierrc` run at the start, one a line, such as `theme arrakis`.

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
- `web/` is [atelier.srlgpta.xyz](https://atelier.srlgpta.xyz)

## Licence

MIT. The typefaces are [Geist](https://vercel.com/font) and [Newsreader](https://github.com/productiontype/Newsreader), under the SIL Open Font License; the licences are in [assets/fonts](assets/fonts).

The pictures on the site and in its film aren't ours, and aren't under MIT. They come from [Wikimedia Commons](https://commons.wikimedia.org): photographs under Creative Commons Attribution licences by Marinelson Almeida, Vyacheslav Argenberg, Paolo Costa Baldi, Thomas Bresson, George Chernilevsky, Diliff, ESO, Jorge Franganillo, Joaquim Alves Gaspar, Jean-Pol Grandmont, Michael Gäbler, Thomas Heins, Julian Herzog, David Kernan, Alexis Lours, Christian Mehlführer, Andy Morffew, Murdockcrc, Poconaco, Ram Samudrala, Vald0506, William Warby, Wwelles14, and photographs, paintings and prints that are free of rights. They are cropped, and some are recoloured or cut out. Every picture, licence and link is under Credits on the site. The film's music is by Michael Ramir C., from [Mixkit](https://mixkit.co/free-stock-music/), under Mixkit's own licence.
