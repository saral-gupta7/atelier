"use strict"
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
const { t: THEMES, c: CUES } = window.NOZ
const still = matchMedia("(prefers-reduced-motion:reduce)").matches
const root = document.documentElement
if (still) root.classList.add("still")
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t
const ease = t => t * t * (3 - 2 * t), part = (p, a, b) => clamp((p - a) / (b - a))
let ink = { strong: "#f4f5ee", warm: "#ffd08a", ground: "#0c0e14" }

// The mark on a square 100 wide: the sun, then three bars of its light.
const R = 27, BASE = 45.3, BARS = [[52, 74], [66, 50], [80, 25]], THICK = 8.6
const TOP = BASE - R - 2.3, LOW = 88.6

function size(c) {
  const k = Math.min(devicePixelRatio || 1, 2), r = c.getBoundingClientRect(), w = Math.round(r.width * k), h = Math.round(r.height * k)
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
  const x = c.getContext("2d")
  x.setTransform(k, 0, 0, k, 0, 0)
  x.clearRect(0, 0, r.width, r.height)
  return [x, r.width, r.height]
}

/* The rise: the mark is cut out of a picture, and closes up into the whole of it. */
const PICS = [["red-fuji", .62, .42, "#d98a6e"], ["great-wave", .4, .4, "#e2c9a0"], ["storm-below", .55, .42, "#c5503a"], ["full-moon", .36, .3, "#7fb3b8"], ["among-reeds", .8, .3, "#5f93b8"], ["plum-garden", .5, .16, "#d6524c"]]
  .map(([n, fx, fy, glow]) => ({ n, fx, fy, glow, img: null }))
const load = p => { if (!p.img) { p.img = new Image(); p.img.src = `/art/${p.n}.webp` } return p.img.complete && p.img.naturalWidth }
const WAVE = PICS[1]
load(PICS[0]); load(WAVE)

const hold = $(".hold"), rise = $(".rise"), sun = $(".sun"), lead = $(".lead"), stage = $(".stage"), frame = $(".frame"), glow = $(".glow"), next = $(".next")
let pic = 0, up = still ? 1 : 0, way = 1, since = 0, pour = still ? 1 : 0, first = true
let mx = 0, my = 0, stir = 0, seen = true

const seat = { x: 104 / 1200, y: 55 / 780, w: 991.5 / 1200, h: 678 / 780 } // where the Great Wave is in the first frame

function strip(x, l, t, w, h, top, low) { x.beginPath(); x.roundRect(l, t, Math.max(0, w), Math.max(0, h), [top, top, low, low]) }

function drawRise(now, dt) {
  const [x, W, H] = size(sun)
  const far = rise.offsetHeight - innerHeight
  const p = still ? 0 : clamp(scrollY / (far * .92))
  const go = ease(part(p, .06, .62))
  // The sun goes down and comes up again with another picture.
  if (!still) {
    if (p > .02 && pic !== 1 && way === 1 && up > .99) { way = -1 }
    since += dt
    if (p < .02 && way === 1 && up === 1 && since > 5.2) way = -1
    up = clamp(up + way * dt * (p > .02 ? 4 : way > 0 ? .85 : 1.3))
    if (up === 0 && way < 0) { pic = p > .02 ? 1 : (pic + 1) % PICS.length; load(PICS[(pic + 1) % PICS.length]); if (load(PICS[pic]) || p < .02) way = 1; since = 0; glow.style.setProperty("--glow", PICS[pic].glow) }
    if (up > .98 && load(PICS[pic])) pour = clamp(pour + dt * (since > .9 || !first || p > .02 ? 1.4 : 0))
    if (pour === 1) first = false
  } else pour = load(PICS[pic]) ? 1 : 0
  const u = ease(up), P = PICS[pic], im = P.img
  const s = next.offsetWidth / 74 , ox = W / 2 - 50 * s, oy = next.offsetTop - TOP * s * .9
  const f = frame.getBoundingClientRect(), hb = hold.getBoundingClientRect()
  const end = { x: f.left - hb.left + seat.x * f.width, y: f.top - hb.top + seat.y * f.height, w: seat.w * f.width, h: seat.h * f.height }
  // Where the picture lies: behind the mark at first, then in its place in the window.
  const box = { x: ox + 13 * s, y: oy + TOP * s, w: 74 * s, h: (LOW - TOP) * s }
  let at = box
  if (im && im.naturalWidth) {
    const k = Math.max(box.w / im.naturalWidth, box.h / im.naturalHeight) * 1.04, w = im.naturalWidth * k, h = im.naturalHeight * k
    at = { x: box.x - (w - box.w) * P.fx, y: box.y - (h - box.h) * P.fy, w, h }
    if (P === WAVE) at = { x: mix(at.x, end.x, go), y: mix(at.y, end.y, go), w: mix(at.w, end.w, go), h: mix(at.h, end.h, go) }
  }
  const fade = 1 - part(p, .74, .8)
  x.globalAlpha = fade
  const fills = (cut, tint) => {
    x.save(); cut(); x.clip()
    if (pour < 1) { x.fillStyle = tint; x.fillRect(0, 0, W, H) }
    if (im && im.naturalWidth && pour > 0) { x.globalAlpha = fade * pour; x.drawImage(im, at.x, at.y, at.w, at.h); x.globalAlpha = fade }
    x.restore()
  }
  const cuts = [0, .4, .6, .8, 1], calm = 1 - go
  // The sun, above its horizon.
  const horizon = oy + BASE * s, drop = (1 - u) * (R + 3) * s
  x.save()
  x.beginPath(); x.rect(0, 0, W, mix(horizon, end.y + cuts[1] * end.h + .6, go)); x.clip()
  fills(() => strip(x, mix(ox + (50 - R) * s, end.x, go), mix(oy + TOP * s + drop, end.y, go), mix(2 * R * s, end.w, go), mix((BASE - TOP) * s, cuts[1] * end.h + .6, go), mix(R * s, 0, go), mix(2.3 * s, 0, go)), ink.warm)
  x.restore()
  // Its light on the water, which moves a little, and more when it is touched.
  const cx = ox + 50 * s
  BARS.forEach(([y, w], i) => {
    const near = Math.exp(-(((my - (oy + (y + 4) * s)) / (16 * s)) ** 2)) * stir
    const sway = (Math.sin(now / 900 + i * 1.3) * .5 * s + Math.sin(now / 130 + i) * near * 3.2 * s + clamp((mx - cx) / (40 * s), -1, 1) * near * 3 * s) * calm * (still ? 0 : 1)
    const wide = w * s * (1 - .62 * (1 - u) * (1 - i * .12)) * (1 + (still ? 0 : Math.sin(now / 1100 + i * 2) * .018 + near * .05 * Math.sin(now / 170 + i)))
    const big = mix(wide, end.w, go), tall = mix(THICK * s, (cuts[i + 2] - cuts[i + 1]) * end.h + .6, go)
    const left = mix(cx + sway - wide / 2, end.x, go), top = mix(oy + y * s, end.y + cuts[i + 1] * end.h, go)
    const c = mix(THICK * s / 2, 0, go)
    fills(() => strip(x, left, top, big, tall, c, c), ink.strong)
  })
  if (still) return
  lead.style.opacity = 1 - part(p, .03, .2); lead.style.transform = `translateY(${-part(p, 0, .3) * 60}px)`
  lead.style.pointerEvents = p > .12 ? "none" : ""; lead.inert = p > .2; next.style.visibility = p > .05 ? "hidden" : ""
  glow.style.opacity = .9 * (1 - part(p, .1, .5))
  stage.style.opacity = part(p, .56, .74); stage.classList.toggle("on", p > .56); stage.inert = p < .7
  if (p >= .8 !== film.on) film.show(p >= .8)
}
next.addEventListener("click", () => { if (still) { pic = (pic + 1) % PICS.length; load(PICS[pic]) ? 0 : PICS[pic].img.onload = () => drawRise(0, 0); drawRise(0, 0) } else if (way > 0) { first = false; pour = 1; way = -1 } })
hold.addEventListener("pointermove", e => { stir = clamp(stir + Math.hypot(e.movementX, e.movementY) / 160); const r = hold.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top })

/* The films: one player, and a key for each. */
const film = {
  on: false, held: false, name: "crop", term: false, a: 0, cue: -1,
  v: $$("video", frame), tabs: $$("[role=tab]"), now: $(".now"),
  file() { return this.name + (this.term ? "-t" : "") },
  put(from = 0) {
    const old = this.v[this.a], v = this.v[this.a = 1 - this.a], f = this.file()
    v.poster = `/film/${f}.webp`; v.src = `/film/${f}.mp4`; v.load(); this.cue = -1
    v.classList.add("on"); old.classList.remove("on"); setTimeout(() => old.pause(), 350)
    frame.classList.toggle("term", this.term)
    if (this.on && !this.held) v.play().catch(() => {})
  },
  show(on) { this.on = on; const v = this.v[this.a]; if (!on) return v.pause(); if (!v.src) this.put(); else if (!this.held) v.play().catch(() => {}) },
  pick(n) {
    this.name = n; this.held = still
    this.tabs.forEach(b => { const me = b.dataset.film === n; b.ariaSelected = me; b.tabIndex = me ? 0 : -1; b.style.setProperty("--done", 0); if (me) { const s = $(".say"); $("h2", s).textContent = $("span", b).textContent; $("p", s).textContent = b.dataset.say; s.classList.remove("swap"); void s.offsetWidth; s.classList.add("swap"); frame.setAttribute("aria-labelledby", b.id); const row = b.parentNode; row.scrollTo({ left: b.offsetLeft - row.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" }) } })
    this.put()
  },
  tick() {
    const v = this.v[this.a]; if (!v.duration || v.paused) return
    const t = v.currentTime, c = CUES[this.file()]; let i = -1; while (i + 1 < c.length && c[i + 1][0] <= t) i++
    if (i !== this.cue) { this.cue = i; if (i >= 0 && t - c[i][0] < .4 && c[i][1] !== "drag" && c[i][1] !== "click") { this.now.textContent = c[i][1]; this.now.classList.remove("hit"); void this.now.offsetWidth; this.now.classList.add("hit"); clearTimeout(this.off); this.off = setTimeout(() => this.now.classList.remove("hit"), 650) } }
    $(`[data-film=${this.name}]`).style.setProperty("--done", t / v.duration)
  }
}
film.v[0].classList.add("on")
film.v.forEach((v, i) => v.addEventListener("ended", () => { if (i !== film.a) return; const k = film.tabs.findIndex(b => b.dataset.film === film.name); film.pick(film.tabs[(k + 1) % film.tabs.length].dataset.film) }))
film.tabs.forEach((b, i) => { b.addEventListener("click", () => { film.pick(b.dataset.film); if (still) film.play1() }); b.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = film.tabs[(i + d + film.tabs.length) % film.tabs.length]; n.focus(); film.pick(n.dataset.film) }) })
film.play1 = () => { film.on = true; film.held = false; if (!film.v[film.a].src) film.put(); film.v[film.a].play().catch(() => {}) }
const pause = $(".pause")
pause.addEventListener("click", () => { const v = film.v[film.a]; if (v.paused) film.play1(); else { film.held = true; v.pause() } pause.ariaLabel = v.paused || film.held ? "Play the film" : "Pause the film" })
$$(".pick button").forEach(b => b.addEventListener("click", () => {
  film.term = b.dataset.in === "t"; $$(".pick button").forEach(o => o.ariaPressed = o === b)
  $$("[role=tab] kbd").forEach(k => k.textContent = film.term ? k.dataset.t : k.dataset.w); film.put()
}))

/* A small noz to try. */
const desk = $(".desk"), shown = $(".mat img"), caps = $(".caps"), what = $(".what")
const TRY = ["dancing-fox", "red-fuji", "lake-misaka", "night-snow", "hakone", "full-moon"]
const LOOKS = [["none", "none"], ["greyscale", "grayscale(1)"], ["sepia", "sepia(.85)"], ["invert", "invert(1)"], ["noir", "grayscale(1) contrast(1.7)"], ["vivid", "saturate(1.9) contrast(1.08)"], ["fade", "contrast(.72) brightness(1.15) saturate(.7)"]]
let one = { i: 0, look: 0, turn: 0, flip: 1, zoom: 1 }, back = []
const KEYS = [["h", "previous"], ["l", "next"], ["e", "filter"], ["r", "turn"], ["f", "flip"], ["+", "closer"], ["-", "further"], ["u", "undo"]]
caps.innerHTML = KEYS.map(([k, d]) => `<button type="button" data-k="${k}"><kbd>${k}</kbd>${d}</button>`).join("")
function lay(say) {
  const box = $(".mat"), aside = one.turn % 180 !== 0 ? Math.min(1, (box.clientHeight - 52) / shown.clientWidth || 1, (box.clientWidth - 52) / shown.clientHeight || 1) : 1
  shown.style.transform = `scale(${one.zoom * aside}) scaleX(${one.flip}) rotate(${one.turn}deg)`; shown.style.filter = LOOKS[one.look][1]
  $(".file").textContent = TRY[one.i] + ".jpg"; what.textContent = say || ""
}
function swap() { shown.style.opacity = 0; const im = new Image(); im.src = `/art/${TRY[one.i]}.webp`; im.decode().catch(() => {}).then(() => { shown.src = im.src; shown.alt = "A print, " + TRY[one.i].replace("-", " "); shown.style.opacity = 1; requestAnimationFrame(() => lay(what.textContent)) }) }
function press(k) {
  const was = { ...one }; let say
  if (k === "h" || k === "l") { one = { i: (one.i + (k === "l" ? 1 : TRY.length - 1)) % TRY.length, look: 0, turn: 0, flip: 1, zoom: 1 }; back = []; swap(); say = `${one.i + 1} / ${TRY.length}` }
  else if (k === "e") { one.look = (one.look + 1) % LOOKS.length; say = "Filter: " + LOOKS[one.look][0] }
  else if (k === "r") { one.turn += 90; say = "Turned right" }
  else if (k === "f") { one.flip *= -1; say = "Flipped" }
  else if (k === "+" || k === "=") { k = "+"; one.zoom = Math.min(4, one.zoom * 1.25); say = Math.round(one.zoom * 100) + "%" }
  else if (k === "-") { one.zoom = Math.max(.4, one.zoom / 1.25); say = Math.round(one.zoom * 100) + "%" }
  else if (k === "0") { one.zoom = 1; say = "All of it" }
  else if (k === "u") { if (back.length) { one = back.pop(); say = "Undone" } else say = "Nothing to undo" }
  else return false
  if (!"hlu".includes(k)) back.push(was)
  lay(say)
  const b = $(`[data-k="${k}"]`, caps); if (b) { b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 140) }
  return true
}
caps.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) press(b.dataset.k) })
let trying = false
new IntersectionObserver(([e]) => { if (e.isIntersecting && !shown.src) swap(); trying = e.intersectionRatio > .55; desk.classList.toggle("live", trying) }, { threshold: [0, .56] }).observe(desk)
addEventListener("keydown", e => { if (!trying || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (press(e.key)) e.preventDefault() })
lay("1 / 6")

/* Themes: the page wears the one you pick, spreading from where you picked it. */
function wear(i) {
  const [, , ground, panel, strong, text, muted, accent, warm] = THEMES[i], s = root.style
  Object.entries({ ground, panel, strong, text, muted, accent, warm }).forEach(([k, v]) => s.setProperty("--" + k, v))
  ink = { strong, warm, ground }; $("meta[name=theme-color]").content = ground
  $$("[data-theme]").forEach((b, k) => b.ariaPressed = k === i)
  if (still) drawRise(0, 0), drawWater(0)
}
$$("[data-theme]").forEach((b, i) => b.addEventListener("click", e => {
  if (still || !document.startViewTransition) return wear(i)
  const r = b.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2
  document.startViewTransition(() => wear(i)).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 650, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {})
}))

/* The end: the sun goes down behind the word, and the word lies on the water in bars. */
const foot = $("footer"), water = $(".water"), word = document.createElement("canvas")
let fx = -1, fy = -1, fs = 0
foot.addEventListener("pointermove", e => { fs = clamp(fs + Math.hypot(e.movementX, e.movementY) / 200); const r = foot.getBoundingClientRect(); fx = e.clientX - r.left; fy = e.clientY - r.top })
function drawWater(now) {
  const [x, W, H] = size(water), r = foot.getBoundingClientRect()
  const p = still ? 1 : clamp((innerHeight - r.top) / r.height)
  const line = H * .7, em = Math.min(W * .4, H * .52), k = water.width / W
  // The word and the sun are drawn once, above the water, and used again below it.
  word.width = water.width; word.height = Math.ceil(line * k)
  const c = word.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0)
  const rad = em * .56, cy = line + rad - ease(part(p, .35, 1)) * rad * .86 - rad * .16
  c.fillStyle = ink.warm; c.beginPath(); c.arc(W / 2, cy, rad, 0, 7); c.fill()
  c.fillStyle = ink.strong; c.font = `400 ${em}px Newsreader, Georgia, serif`; c.textAlign = "center"; c.letterSpacing = `${-em * .03}px`; c.fillText("noz", W / 2, line - 4)
  x.drawImage(word, 0, 0, W, word.height / k)
  const n = 9, gap = 5, tall = (H - line) / n
  for (let i = 0; i < n; i++) {
    const h = tall - gap - i * .6, y = line + gap + i * tall, t = (y - line) / (H - line)
    const near = fy < 0 ? 0 : Math.exp(-(((fy - y) / 60) ** 2)) * fs
    const dx = still ? 0 : Math.sin(now / 800 + i * .9) * (2 + i * 1.6) + Math.sin(now / 120 + i) * near * 16
    const from = line - (y - line + h) * 1.5
    x.save(); x.globalAlpha = .62 * (1 - t) ** 1.3 + .05
    x.beginPath(); x.rect(0, y, W, h); x.clip()
    x.translate(dx, 0); x.scale(1, -1)
    x.drawImage(word, 0, Math.max(0, from * k), word.width, h * 1.5 * k, 0, -(y + h), W, h)
    x.restore()
  }
}

/* Small things. */
const say = $("[role=status]")
$$(".copy").forEach(b => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.classList.add("ok"); say.textContent = "Copied"; setTimeout(() => { b.classList.remove("ok"); say.textContent = "" }, 1600) } catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents($("code", b)); s.removeAllRanges(); s.addRange(r) } }))
const os = o => $$("[data-app]").forEach(a => { $(".mac", a).hidden = o === "linux"; $(".linux", a).hidden = o !== "linux" })
$$("[data-os]").forEach(b => b.addEventListener("click", () => { const a = b.closest("[data-app]"); os(b.dataset.os); $(b.dataset.os === "linux" ? ".copy" : ".get", a).focus() }))
if (/Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent)) os("linux")

let last = 0, wet = false
new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(rise)
new IntersectionObserver(([e]) => { wet = e.isIntersecting; if (still && wet) drawWater(0) }).observe(foot)
glow.style.setProperty("--glow", PICS[0].glow)
if (still) { const all = () => { drawRise(0, 0); drawWater(0) }; PICS[0].img.addEventListener("load", all); addEventListener("resize", all); document.fonts.ready.then(all); film.held = true; setInterval(() => film.tick(), 100) }
else requestAnimationFrame(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now
  stir *= .965; fs *= .97
  if (seen) { drawRise(now, dt); film.tick() } else if (film.on) film.show(false)
  if (wet) drawWater(now)
  requestAnimationFrame(loop)
})
