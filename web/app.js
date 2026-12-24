"use strict"
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
const { t: THEMES, c: CUES, k: MODES, crop: CROP } = window.ATELIER
const still = matchMedia("(prefers-reduced-motion:reduce)").matches
const root = document.documentElement
if (still) root.classList.add("still")
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t
const part = (p, a, b) => clamp((p - a) / (b - a))
const smooth = t => t * t * (3 - 2 * t), glide = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 4
const chance = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
let mx = 0, my = 0, px = 0, py = 0 // the pointer, from -1 to 1, and a slower one that follows it
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1 } }, { passive: true })

/* The shot. A scatter of prints gathers into a folder, one of them fills the screen,
   is cropped, filtered, and ends beside two others. Everything is a function of `q`. */
const shot = $(".shot"), hold = $(".hold", shot), lead = $(".lead"), wave = $(".wave"), box = $(".box"), names = $(".names"), label = $(".label"), cap = $(".cap")
const looks = $$(".look"), panes = $$(".pane"), BANDS = $$("span", names)
const WAVE = -1, WIDE = 2400 / 1599
const prints = $$(".print").map((el, i) => ({ i, el, ar: el.width / el.height })), big = { i: WAVE, el: wave, ar: WIDE }
const all = [...prints, big]
// Which print, where from the middle, how big, how near.
const LAND = [[0, -.405, -.29, .175, 1], [WAVE, .405, .0, .2, 1.25], [1, -.235, -.385, .125, .8], [8, .245, -.375, .13, .9], [3, -.435, .045, .15, .85], [4, -.315, .365, .165, 1.15], [9, .4, -.33, .15, .8], [2, .275, .37, .135, 1.05], [20, -.155, .46, .12, .75], [10, .42, .335, .16, .95], [5, -.49, .36, .12, .7], [14, .1, -.475, .1, .6], [6, .1, .475, .14, .7], [7, -.075, -.47, .1, .55], [16, .53, .17, .1, .5], [12, -.535, -.12, .1, .5]]
const PORT = [[0, -.3, -.33, .2, 1], [8, .1, -.36, .165, 1.1], [WAVE, .4, -.245, .2, 1.2], [3, .44, -.42, .17, .8], [14, -.13, -.235, .1, .6], [1, -.5, -.2, .14, .7], [2, -.37, .37, .17, 1.1], [4, .04, .4, .19, 1], [20, .42, .35, .16, .9], [9, .3, .49, .17, .8], [10, -.14, .5, .15, .7]]
let W = 0, H = 0, cover = 1, seat, q = 0, born = still ? 9 : 0, ready = still, live = true

function lay() {
  W = hold.clientWidth; H = hold.clientHeight
  const tall = W < H * .8, unit = Math.sqrt(W * H), GAP = tall ? 8 : 12
  // The folder: rows of one height, wider than the screen, with the Wave in the middle of the middle one.
  let rh = H * (tall ? .17 : .27), rows
  for (; ; rh *= 1.06) {
    const n = tall ? 7 : 5, rest = [...prints], need = W * 1.12
    rows = Array.from({ length: n }, () => ({ l: [], w: 0 }))
    const mid = rows[n >> 1], half = (need - rh * WIDE) / 2
    for (const side of [-1, 1]) { let w = 0; while (w < half && rest.length) { const p = rest.shift(); side < 0 ? mid.l.unshift(p) : mid.l.push(p); w += p.ar * rh + GAP } if (side < 0) mid.l.push(big) }
    for (const r of rows) if (r !== mid) while (r.w < need && rest.length) { const p = rest.pop(); r.l.push(p); r.w += p.ar * rh + GAP }
    if (rows.every(r => r === mid || r.w >= need)) { rows.spare = rest; break }
    if (rh > H) break
  }
  rows.forEach((r, k) => {
    const y = H / 2 + (k - (rows.length >> 1)) * (rh + GAP); let x = 0
    for (const p of r.l) { p.w = p.ar * rh; p.h = rh; p.wx = x + p.w / 2; p.wy = y; p.way = k === rows.length >> 1 ? 0 : k % 2 ? 1 : -1; x += p.w + GAP }
    const mid = r.l.includes(big) ? big.wx : (x - GAP) / 2
    for (const p of r.l) p.wx += W / 2 - mid
  })
  ;(rows.spare || []).forEach((p, k) => { p.w = p.ar * rh; p.h = rh; p.wx = W / 2 + (k % 2 ? 1 : -1) * W * 1.2; p.wy = H / 2; p.way = 0 })
  const at = new Map((tall ? PORT : LAND).map(c => [c[0], c]))
  let far = 0
  for (const p of all) {
    const c = at.get(p.i)
    if (c) { p.cx = W / 2 + c[1] * W; p.cy = H / 2 + c[2] * H * (tall && H < 740 ? 1.2 : 1); p.cw = c[3] * unit * (tall ? (H < 740 ? .9 : 1.08) : 1.12 * clamp(W / 1360, .8, 1)) * Math.sqrt(p.ar); p.z = c[4] }
    else { const a = far++ * 2.4; p.cx = W / 2 + Math.cos(a) * W * .85; p.cy = H / 2 + Math.sin(a) * H * .85; p.cw = .12 * unit; p.z = .7 }
    p.wait = chance(p.i + 3)
    if (p !== big) { p.el.style.width = p.w + "px"; p.el.style.height = p.h + "px"; p.el.style.zIndex = Math.round(p.z * 10) }
  }
  cover = Math.max(W, H * WIDE) * 1.02
  wave.style.width = cover + "px"; wave.style.height = cover / WIDE + "px"
  // Where the picture sits once it is out of the folder, whole, cropped, and beside the others.
  const mw = W * (tall ? .9 : .8), mh = H * (tall ? .5 : .64), cy = H * (tall ? .45 : .475)
  const [l, t, cw, ch] = CROP, car = cw / ch * WIDE
  const w1 = Math.min(mw, mh * WIDE), v = Math.min(mw, mh * car)
  seat = { l, t, cw, ch, cy, w1, v, vh: v / car, w2: v / cw }
  const g = tall ? 8 : 12, a = 651 / 1000
  if (tall) {
    const w = W * .9, h = w / car, hw = (w - g) / 2, hh = Math.min(hw / a, H * .74 - h), top = H * .46 - (h + g + hh) / 2
    seat.p = [[(W - w) / 2, top, w, h], [(W - w) / 2, top + h + g, hw, hh], [(W - w) / 2 + hw + g, top + h + g, hw, hh]]
  } else {
    const h = Math.min(H * .66, (W * .9 - 2 * g) / (car + 2 * a)), w = h * car, all = w + 2 * h * a + 2 * g, x = (W - all) / 2, top = H * .475 - h / 2
    seat.p = [[x, top, w, h], [x + w + g, top, h * a, h], [x + w + 2 * g + h * a, top, h * a, h]]
  }
  panes.forEach((p, i) => { const r = seat.p[i + 1]; p.style.width = r[2] + "px"; p.style.height = r[3] + "px" })
  names.style.cssText = `left:${(W - v) / 2}px;top:${cy + seat.vh / 2 + 14}px;width:${v}px`
}

const CAPS = [[.72, "Space", "See the whole folder at once"], [1.55, "+", "Go right up to one"], [2.35], [3.2, "v", "Select a part, and crop to it"], [4.38, "t", "Try on a filter"], [5.55, "⌘D", "Put pictures side by side"]]
let capped = -1
const show = (el, on) => { const v = on ? "visible" : "hidden"; if (el.seen !== v) el.style.visibility = el.seen = v }

function draw(now) {
  const Z = Math.pow(cover / big.w, glide(part(q, 1.32, 2.2)))
  const wall = q < 2.2, rock = still ? 0 : 1 - part(q, .1, .7)
  for (const p of all) {
    // From one pile in the middle to the scatter, then into rows.
    const b = still ? 1 : out(part(born, .05 + p.wait * .22, 1.05 + p.wait * .5)), t = glide(part(q, .08 + p.wait * .22, .72 + p.wait * .22))
    const bob = Math.sin(now / 1900 + p.i * 2.1) * 5 * p.z * rock
    let x = mix(W / 2 + (p.wait - .5) * 60, p.cx, b) - px * 26 * p.z * rock, y = mix(H / 2 + (chance(p.i + 40) - .5) * 40, p.cy, b) - py * 18 * p.z * rock + bob - q * H * .3 * p.z * (1 - t)
    let w = p.cw * mix(.72, 1, b), turn = (p.wait - .5) * 34 * (1 - b)
    x = mix(x, p.wx + p.way * (q - 1.1) * W * .06, t); y = mix(y, p.wy, t); w = mix(w, p.w, t)
    if (Z > 1) { x = W / 2 + (x - W / 2) * Z; y = H / 2 + (y - H / 2) * Z; w *= Z }
    p.x = x; p.y = y; p.now = w
    if (p === big) continue
    const h = w / p.ar, on = wall && ready && x + w / 2 > -40 && x - w / 2 < W + 40 && y + h / 2 > -40 && y - h / 2 < H + 40
    show(p.el, on)
    if (on) p.el.style.transform = `translate3d(${x - w / 2}px,${y - h / 2}px,0) rotate(${turn}deg) scale(${w / p.w})`
  }
  // The Wave.
  const s = seat, back = glide(part(q, 2.78, 3.32)), cut = glide(part(q, 3.4, 3.92)), done = smooth(part(q, 3.96, 4.36)), split = glide(part(q, 5.55, 6.15))
  let { x, y, now: w } = big
  if (back) { x = mix(x, W / 2, back); y = mix(y, s.cy, back); w = Math.exp(mix(Math.log(w), Math.log(s.w1), back)) }
  if (done) { x = mix(x, W / 2 + (.5 - s.l - s.cw / 2) * s.w2, done); w = mix(w, s.w2, done); y = mix(y, s.cy + (.5 - s.t - s.ch / 2) * s.w2 / WIDE, done) }
  if (split) { const [a, b, c, d] = s.p[0], k = c / s.cw; x = mix(x, a + c / 2 + (.5 - s.l - s.cw / 2) * k, split); y = mix(y, b + d / 2 + (.5 - s.t - s.ch / 2) * k / WIDE, split); w = mix(w, k, split) }
  const h = w / WIDE, k = w / cover, L = x - w / 2, T = y - h / 2
  const c = [s.t * cut, (1 - s.l - s.cw) * cut, (1 - s.t - s.ch) * cut, s.l * cut]
  show(wave, ready)
  wave.style.transform = `translate3d(${L}px,${T}px,0) scale(${k})`
  wave.style.zIndex = q > .3 ? 20 : 12
  const round = mix(q < 1.32 ? 6 : 6 * (1 - part(q, 1.32, 2)), 10, back) / k
  wave.style.clipPath = done ? `inset(${c.map(v => v * 100 + "%").join(" ")} round ${round}px)` : `inset(0 round ${round}px)`
  const boxed = q > 3.2 && done < 1
  show(box, boxed)
  if (boxed) {
    box.style.width = w * (1 - c[1] - c[3]) + "px"; box.style.height = h * (1 - c[0] - c[2]) + "px"
    box.style.transform = `translate3d(${L + c[3] * w}px,${T + c[0] * h}px,0)`; box.style.opacity = part(q, 3.2, 3.36) * (done ? 1 - part(done, .1, .7) : 1)
    box.style.setProperty("--veil", done ? 0 : .74 * part(q, 3.36, 3.6))
  }
  // Each filter slides in from the right and stops a fifth further along than the last.
  let some = 0
  looks.forEach((el, i) => {
    const go = glide(part(q, 4.42 + i * .13, 4.95 + i * .13)) * (1 - glide(part(q, 5.42 + (3 - i) * .05, 5.72 + (3 - i) * .05))), from = mix(1, (i + 1) / 5, go)
    show(el, go > 0); if (go > 0) el.style.clipPath = `inset(0 0 0 ${from * 100}%)`
    BANDS[i + 1].style.opacity = part(go, .7, 1); some = Math.max(some, go)
  })
  BANDS[0].style.opacity = part(some, .3, .8); names.style.opacity = some > 0 ? 1 : 0
  panes.forEach((el, i) => {
    const go = out(part(q, 5.68 + i * .12, 6.25 + i * .12)), r = s.p[i + 1]; show(el, go > 0)
    if (go > 0) { el.style.transform = `translate3d(${r[0] + (1 - go) * W * .5}px,${r[1]}px,0)`; el.style.opacity = part(go, 0, .4); el.firstChild.style.transform = `scale(${1.18 - go * .18})` }
  })
  if (still) return
  // Words.
  const say = part(q, .1, .42)
  lead.style.opacity = 1 - say; lead.style.transform = `translate3d(0,${-q * H * .22}px,0) scale(${1 - say * .05})`; lead.inert = say > .8; lead.style.visibility = say === 1 ? "hidden" : ""
  label.classList.toggle("on", q > 2.12 && q < 2.84)
  let n = -1; while (n + 1 < CAPS.length && q >= CAPS[n + 1][0]) n++
  if (n !== capped) {
    capped = n; const c = CAPS[n]
    cap.classList.toggle("on", !!(c && c[1]))
    if (c && c[1]) { $("kbd", cap).textContent = c[1]; $("span", cap).textContent = c[2]; cap.classList.remove("hit"); void cap.offsetWidth; cap.classList.add("hit") }
  }
  if (q > .5 && looks[0].dataset.src) $$("[data-src]", hold).forEach(i => { i.src = i.dataset.src; delete i.dataset.src })
}

/* The film: it plays by itself without a sound, and from the start with it. */
const screen_ = $(".screen"), movie = $("video", screen_), seek = $(".bar input"), mute = $(".mute"), go = $(".go")
let movieHeld = still
const loadMovie = () => { if (!movie.src) movie.src = "/film/atelier.mp4?v=4" }
const toggle = () => { loadMovie(); movieHeld = !movie.paused; movieHeld ? movie.pause() : movie.play().catch(() => {}) }
$(".loud").addEventListener("click", () => { loadMovie(); movieHeld = false; movie.muted = false; movie.currentTime = 0; screen_.classList.add("heard"); movie.play().catch(() => {}); go.focus({ preventScroll: true }) })
movie.addEventListener("click", () => screen_.classList.contains("heard") ? toggle() : $(".loud").click())
go.addEventListener("click", toggle)
mute.addEventListener("click", () => movie.muted = !movie.muted)
$(".full").addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : screen_.requestFullscreen ? screen_.requestFullscreen() : movie.webkitEnterFullscreen?.())
seek.addEventListener("input", () => { movie.currentTime = +seek.value })
for (const n of ["play", "pause", "volumechange"]) movie.addEventListener(n, () => { screen_.classList.toggle("rest", movie.paused); go.ariaLabel = movie.paused ? "Play" : "Pause"; mute.classList.toggle("off", movie.muted); mute.ariaLabel = movie.muted ? "Sound on" : "Sound off" })
movie.addEventListener("timeupdate", () => { seek.value = movie.currentTime; seek.style.setProperty("--at", movie.currentTime / (movie.duration || 53.7) * 100 + "%") })
movie.addEventListener("ended", () => { movie.muted = true; screen_.classList.remove("heard"); movieHeld = true })
new IntersectionObserver(([e]) => { if (e.isIntersecting && !movieHeld) { loadMovie(); movie.play().catch(() => {}) } else if (!e.isIntersecting) movie.pause() }, { threshold: .3 }).observe(screen_)

/* What it does: each film plays while it can be seen, and the key that is pressed in it is pressed on it. */
const reels = $$(".reel").map(el => ({ el, v: $("video", el), cap: $(".hitcap", el), cues: CUES[el.dataset.reel], cue: -1, last: 0 }))
const seen = new IntersectionObserver(l => l.forEach(e => { const r = reels.find(r => r.el === e.target); r.on = e.isIntersecting; if (r.on) { if (!r.v.src) r.v.src = `/film/${r.el.dataset.reel}.mp4`; if (!still) r.v.play().catch(() => {}) } else r.v.pause() }), { threshold: .25 })
reels.forEach(r => { seen.observe(r.el); if (still) r.v.controls = true })
const kinds = $$(".kinds b")
function caps_() {
  for (const r of reels) {
    if (!r.on || r.v.paused) continue
    const t = r.v.currentTime, c = r.cues; let i = -1; while (i + 1 < c.length && c[i + 1][0] <= t) i++
    if (i !== r.cue) { r.cue = i; if (i >= 0) { r.cap.textContent = c[i][1]; r.cap.classList.add("on"); r.cap.classList.remove("hit"); void r.cap.offsetWidth; r.cap.classList.add("hit") } }
    if (i < 0 || t - c[i][0] > .9) r.cap.classList.remove("on")
    if (r.el.dataset.reel === "export") { const n = Math.max(0, c.filter(x => x[1] === "l" && x[0] <= t && x[0] < 2.6).length - 1); if (r.kind !== n) { r.kind = n; kinds.forEach((b, k) => b.classList.toggle("lit", k === n)) } }
  }
}
const fox = $(".fox"), GROUND = ["#ff2d78", "#ffd400", "#00d5a0", "#ff8a1f", "#9a8cff"]
let hops = 0
fox.addEventListener("click", () => { hops++; fox.closest(".cut").style.setProperty("--g", GROUND[hops % GROUND.length]); fox.style.setProperty("--f", hops % 2 ? -1 : 1); fox.classList.remove("hop"); void fox.offsetWidth; fox.classList.add("hop") })

/* The long sentence fills in as it passes. */
const says = $(".says"), words = $$(".w", says)
let told = -1
function tell() {
  const r = says.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return
  const p = clamp((innerHeight * .86 - r.top) / (r.height * .72 + innerHeight * .3)); if (Math.abs(p - told) < .0005) return
  told = p
  words.forEach((w, i) => { const t = clamp(p * (words.length + 5) - i, 0, 5) / 5; if (w.t === t) return; w.t = t; w.style.setProperty("--o", w.src ? t : mix(.2, 1, t)); if (w.src) { const o = out(t); w.style.setProperty("--k", mix(.3, 1, o)); w.style.setProperty("--t", mix(-24, i % 2 ? 4 : -4, o) + "deg") } })
}

/* A small Atelier to try. */
const desk = $(".desk"), shown = $(".mat img"), caps = $(".caps"), what = $(".what")
const TRY = [["13", "fuji-express"], ["balloons", "balloons-at-dawn"], ["17", "kingfisher"], ["20", "golden-gate"], ["3", "flamingo"], ["9", "great-wave"]]
const LOOKS = [["none", "none"], ["greyscale", "grayscale(1)"], ["sepia", "sepia(.85)"], ["invert", "invert(1)"], ["noir", "grayscale(1) contrast(1.7)"], ["vivid", "saturate(1.9) contrast(1.08)"], ["fade", "contrast(.72) brightness(1.15) saturate(.7)"]]
const KEYS = [["h", "previous"], ["l", "next"], ["t", "filter"], ["r", "turn"], ["f", "flip"], ["+", "closer"], ["-", "further"], ["u", "undo"], ["U", "take it off"]]
let one = { i: 1, look: 0, turn: 0, flip: 1, zoom: 1 }, past = []
caps.innerHTML = KEYS.map(([k, d]) => `<button type="button" data-k="${k}"><kbd>${k}</kbd>${d}</button>`).join("")
function pose(say) {
  const m = $(".mat"), aside = one.turn % 180 !== 0 ? Math.min(1, m.clientHeight * .94 / shown.clientWidth || 1, m.clientWidth * .86 / shown.clientHeight || 1) : 1
  shown.style.transform = `scale(${one.zoom * aside}) scaleX(${one.flip}) rotate(${one.turn}deg)`; shown.style.filter = LOOKS[one.look][1]
  $(".file").textContent = TRY[one.i][1] + ".jpg"; what.textContent = say || ""
}
function change() { shown.style.opacity = 0; const im = new Image(); im.src = `/art/${TRY[one.i][0]}.webp?v=3`; im.decode().catch(() => {}).then(() => { shown.src = im.src; shown.alt = "A picture, " + TRY[one.i][1].replaceAll("-", " "); shown.style.opacity = 1; requestAnimationFrame(() => pose(what.textContent)) }) }
function press(k) {
  const was = { ...one }; let say
  if (k === "h" || k === "l") { one = { i: (one.i + (k === "l" ? 1 : TRY.length - 1)) % TRY.length, look: 0, turn: 0, flip: 1, zoom: 1 }; past = []; change(); say = `${one.i + 1} / ${TRY.length}` }
  else if (k === "t") { one.look = (one.look + 1) % LOOKS.length; say = "Filter: " + LOOKS[one.look][0] }
  else if (k === "r") { one.turn += 90; say = "Turned right" }
  else if (k === "f") { one.flip *= -1; say = "Flipped" }
  else if (k === "+" || k === "=") { k = "+"; one.zoom = Math.min(4, one.zoom * 1.25); say = Math.round(one.zoom * 100) + "%" }
  else if (k === "-") { one.zoom = Math.max(.4, one.zoom / 1.25); say = Math.round(one.zoom * 100) + "%" }
  else if (k === "0") { one.zoom = 1; say = "All of it" }
  else if (k === "u") { if (past.length) { one = past.pop(); say = "Undone" } else say = "Nothing to undo" }
  else if (k === "U") { one = { ...one, look: 0, turn: 0, flip: 1, zoom: 1 }; say = "As it was" }
  else return false
  if (!"hlu".includes(k)) past.push(was)
  pose(say)
  const b = $(`[data-k="${k}"]`, caps); if (b) { b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 140) }
  return true
}
caps.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) press(b.dataset.k) })
let trying = false
new IntersectionObserver(([e]) => { if (e.isIntersecting && !shown.src) change(); trying = e.intersectionRatio > .55 }, { threshold: [0, .56] }).observe(desk)
addEventListener("keydown", e => { if (!trying || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (press(e.key)) e.preventDefault() })
pose("2 / 6")

/* Themes: a row of cards, and the one you are on stands up and says its name. */
const moods = $$(".row button"), which = $(".which"), mood0 = which.textContent
moods.forEach((b, i) => { const m = i - (moods.length - 1) / 2; b.style.setProperty("--a", m * 1.3 + "deg"); b.style.setProperty("--y", m * m * .9 + "px") })
function mood(b) {
  if (moods.now === b) return
  moods.now = b; moods.forEach(x => x.ariaPressed = x === b)
  if (b) { const [name, of] = THEMES[b.dataset.theme]; which.textContent = of ? `${name}, after ${of}.` : `${name}, its own.` } else which.textContent = mood0
  which.classList.remove("new"); void which.offsetWidth; which.classList.add("new")
}
moods.forEach(b => { b.addEventListener("pointerenter", () => mood(b)); b.addEventListener("focus", () => mood(b)); b.addEventListener("click", () => mood(b)) })
$(".row").addEventListener("pointerleave", () => mood(null))

/* The keyboard: say what you are doing, and each key says what it does. It plays by itself until you touch it. */
const board = $(".board"), keycaps = $$("button", board), told_ = $(".does-what"), segs = $$(".seg button"), slide = $(".seg i")
let mode = "Looking", touched = 0, boardOn = false, demo = 0
const labelOf = k => { const v = MODES[mode][k]; return Array.isArray(v) ? v : [mode === "With ⌘" ? "⌘" + k.toUpperCase() : k, v] }
function strike(k, quick) {
  const b = keycaps.find(x => x.dataset.k === k); if (!b || !MODES[mode][k]) return
  const [cap, does] = labelOf(k); $("kbd", told_).textContent = cap; $("span", told_).textContent = does
  told_.classList.remove("new"); void told_.offsetWidth; told_.classList.add("new")
  keycaps.forEach(x => x.classList.toggle("on", x === b)); clearTimeout(strike.t); strike.t = setTimeout(() => b.classList.remove("on"), quick ? 180 : 650)
}
function setMode(m) {
  mode = m; segs.forEach(s => { const me = s.textContent === m; s.ariaChecked = me; s.tabIndex = me ? 0 : -1; if (me) { slide.style.setProperty("--x", s.offsetLeft + "px"); slide.style.setProperty("--w", s.offsetWidth + "px"); const p = s.parentNode; if (p.scrollWidth > p.clientWidth) p.scrollTo({ left: s.offsetLeft - 40, behavior: "smooth" }) } })
  keycaps.forEach((b, i) => { const on = !!MODES[m][b.dataset.k]; b.style.transitionDelay = i * 6 + "ms"; b.classList.toggle("live", on); b.tabIndex = on ? 0 : -1; b.disabled = !on; b.firstChild.textContent = on && Array.isArray(MODES[m][b.dataset.k]) ? MODES[m][b.dataset.k][0] : b.dataset.k; b.ariaLabel = on ? labelOf(b.dataset.k).join(", ") : null })
  setTimeout(() => keycaps.forEach(b => b.style.transitionDelay = ""), 400)
  demo = 0; strike(Object.keys(MODES[m])[0])
}
segs.forEach((s, i) => { s.addEventListener("click", () => { touched = performance.now(); setMode(s.textContent) }); s.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = segs[(i + d + segs.length) % segs.length]; n.focus(); touched = performance.now(); setMode(n.textContent) }) })
keycaps.forEach(b => { b.addEventListener("click", () => { touched = performance.now(); strike(b.dataset.k, true) }); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && MODES[mode][b.dataset.k]) { touched = performance.now(); strike(b.dataset.k, true) } }) })
new IntersectionObserver(([e]) => boardOn = e.intersectionRatio > .6, { threshold: [0, .61] }).observe($(".deskpad"))
addEventListener("keydown", e => {
  if (!boardOn || trying || e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.closest?.(".card, input")) return
  const k = e.key === "Enter" ? "↵" : e.key === " " ? "Space" : e.key.toLowerCase(); if (k === "Space" || k === "↵" && e.target.closest?.("button, a")) return
  if (MODES[mode][k]) { touched = performance.now(); strike(k, true) }
})
if (!still) setInterval(() => { if (boardOn && performance.now() - touched > 6000 && !document.hidden) { const l = Object.keys(MODES[mode]); demo = (demo + 1) % l.length; strike(l[demo]) } }, 1500)

/* Questions: one open at a time in each column. */
$$(".card").forEach(c => $("button", c).addEventListener("click", () => { const was = c.classList.contains("open"); $$(".card", c.parentNode).forEach(x => { const on = x === c && !was; x.classList.toggle("open", on); $("button", x).ariaExpanded = on; $(".ans", x).inert = !on }) }))
const answer = () => { const c = location.hash === "#atl" && $("#atl"); if (c && !c.classList.contains("open")) $("button", c).click() }
answer(); addEventListener("hashchange", answer); $(".news").addEventListener("click", () => setTimeout(answer))

/* The end: the pictures close up into the icon. */
const foot = $("footer"), fhold = $(".hold", foot), deck = $(".deck"), end = $(".end")
const DECK = [0, 10, 3, 14, 6, 2, 4, 9, 8, 20, 12, 1, 7, 26, 16] // the last three are the ones that stay
const NEST = [[-17, "#ffb8a4"], [17, "#ffd6ca"], [0, "#fff"]]
let e = 0, wet = false, wide = 0, deal = 0, cards, tile
{
  tile = document.createElement("i"); tile.className = "tile"; deck.append(tile)
  cards = DECK.map((_, k) => { const el = document.createElement("i"), n = k - DECK.length + 3; let flat; if (n >= 0) { flat = document.createElement("span"); flat.className = "flat"; flat.style.background = NEST[n][1]; if (n === 2) flat.innerHTML = '<b class="sun"></b>'; el.append(flat) } deck.append(el); return { el, flat, n } })
  new IntersectionObserver(([x], o) => { if (x.isIntersecting) { cards.forEach((c, k) => c.el.style.backgroundImage = `url(/art/${DECK[k]}.webp?v=3)`); o.disconnect() } }, { rootMargin: "100%" }).observe(foot)
}
function close(now) {
  const W = fhold.clientWidth, H = fhold.clientHeight, tall = W < 641, T = Math.min(H * .36, W * .5, 400), cx = W / 2, cy = H * (tall ? .24 : .3)
  const p = still ? 1 : clamp(e - Math.sin(Math.PI * clamp(deal)) * .62)
  const u = T / 1024 * 1.32, cw = 270 * u, ch = 350 * u, arm = 448 * u, oy = cy + 3 * u + 438 * u // the point the cards turn around
  const fan = glide(part(p, .1, .5)), shut = glide(part(p, .5, .82)), flat = smooth(part(p, .74, .92)), base = out(part(p, .68, .96))
  tile.style.cssText = `width:${T}px;height:${T}px;border-radius:${T * .2256}px;transform:translate(${cx - T / 2}px,${cy - T / 2}px) scale(${mix(.3, 1, base)});opacity:${part(base, 0, .3)}`
  const N = cards.length, grow = mix(tall ? 1.05 : 1.5, 1, shut)
  cards.forEach(({ el, flat: f, n }, k) => {
    const a0 = k / N * 6.283 + .5, sx = cx + Math.cos(a0) * W * (.3 + .16 * chance(k)), sy = H * .5 + Math.sin(a0) * H * (.34 + .1 * chance(k + 9)) + Math.sin(now / 1700 + k) * 5 * (1 - fan) * (still ? 0 : 1)
    const spread = (k / (N - 1) - .5) * (tall ? 74 : 96), last = n >= 0 ? NEST[n][0] * (1 + wide * .55) : (k % 2 ? 9 : -9)
    const ang = mix(mix((chance(k + 5) - .5) * 24, spread, fan), last, shut), rad = ang * Math.PI / 180
    const reach = mix(arm * (tall ? 1.7 : 2.4), arm + (n === 2 ? wide * 14 * u : 0), shut), piv = mix(cy + arm * (tall ? 1.7 : 2.3), oy, shut)
    const x = mix(sx - px * 14 * (1 - fan), cx + Math.sin(rad) * reach, fan), y = mix(sy - py * 10 * (1 - fan), piv - Math.cos(rad) * reach, fan)
    const s = mix(mix(.75, 1.25, chance(k + 2)) * (tall ? 1 : 1.5), grow, fan)
    el.style.cssText = `background-image:${el.style.backgroundImage};width:${cw}px;height:${ch}px;border-radius:${mix(8 / s, 62 * u, shut)}px;transform:translate(${x - cw / 2}px,${y - ch / 2}px) rotate(${ang}deg) scale(${s});opacity:${n < 0 ? 1 - part(shut, .8, 1) : 1}`
    if (f) { f.style.opacity = flat; if (n === 2) f.firstChild.style.scale = out(part(p, .84, 1)) }
  })
  const t = still ? 1 : out(part(e, .6, .86)); end.style.opacity = t; end.style.transform = `translateY(${(1 - t) * 50}px)`; end.inert = t < .5
}
deck.addEventListener("click", () => { if (!still && e > .9 && !deal) deal = .001 })
let over = false
const near = ev => { const T = tile.getBoundingClientRect(); over = ev.clientX > T.left && ev.clientX < T.right && ev.clientY > T.top && ev.clientY < T.bottom }
foot.addEventListener("pointermove", near, { passive: true })

/* Small things. */
const arrive = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); arrive.unobserve(x.target) } }), { rootMargin: "0px 0px -12% 0px" })
$$(".does h2, .panel, .desk, .moods h2, .row, .deskpad, .ask h2, .cards").forEach(x => { x.classList.add("rise"); arrive.observe(x) })

const measure = () => { lay(); setMode(mode); told = -1; if (still) { draw(0); close(0) } }
measure(); addEventListener("resize", measure)
new IntersectionObserver(([x]) => live = x.isIntersecting).observe(shot)
new IntersectionObserver(([x]) => wet = x.isIntersecting).observe(foot)
if (!still) {
  // The pile bursts once the prints in the scatter are ready, or after a moment.
  const first = [...(W < H * .8 ? PORT : LAND)].map(c => c[0] === WAVE ? $("img", wave) : prints[c[0]].el)
  Promise.race([Promise.all(first.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 1500))]).then(() => ready = true)
  let last = performance.now(), start = true
  requestAnimationFrame(function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000), k = 1 - Math.exp(-dt * 10); last = now
    px += (mx - px) * k * .35; py += (my - py) * k * .35
    if (live) {
      const to = Math.max(0, scrollY - shot.offsetTop) / ((shot.offsetHeight - H) / 6.6); q = start ? to : Math.abs(to - q) < .0004 ? to : q + (to - q) * k; start = false
      if (ready) born = q > .3 ? 9 : born + dt
      draw(now)
    }
    caps_(); tell()
    if (!screen_.classList.contains("heard")) { const r = screen_.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) screen_.style.setProperty("--s", mix(.86, 1, out(part(innerHeight - r.top, 0, innerHeight * .75)))) }
    if (wet) {
      const r = foot.getBoundingClientRect(), to = clamp((innerHeight * .45 - r.top) / (r.height - innerHeight * .55)); e += (to - e) * k; if (Math.abs(to - e) < .0004) e = to
      wide += ((over && e > .95 ? 1 : 0) - wide) * k * .8; if (deal) { deal += dt / 1.9; if (deal >= 1) deal = 0 }
      close(now)
    }
    requestAnimationFrame(loop)
  })
}
