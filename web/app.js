const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The hole in the blocks wanders over the wave by itself until somebody takes it.
const hero = $(".hero"), print = $(".print"), open = $(".open");
let taken = false, seen = true, at = { x: .6, y: .62 }, to = { ...at };
const put = () => { print.style.setProperty("--x", at.x * 100 + "%"); print.style.setProperty("--y", at.y * 100 + "%"); };
hero.addEventListener("pointermove", e => {
  const b = print.getBoundingClientRect();
  if (e.clientY < b.top) return;
  taken = true;
  to = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height };
  if (still) { at = to; put(); }
});
hero.addEventListener("pointerleave", () => { taken = false; });
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was && !still) requestAnimationFrame(roam); }).observe(hero);
function roam(t) {
  if (!seen) return;
  if (!taken) { const a = t / 4200; to = { x: .4 + .27 * Math.sin(a), y: .63 + .13 * Math.sin(a * 1.7 + .6) }; }
  const k = taken ? .22 : .035;
  at.x += (to.x - at.x) * k; at.y += (to.y - at.y) * k;
  put();
  requestAnimationFrame(roam);
}
put();
if (!still) requestAnimationFrame(roam);
open.addEventListener("click", () => {
  const whole = hero.classList.toggle("whole");
  hero.classList.toggle("shut", !whole);
  if (!whole) setTimeout(() => hero.classList.remove("shut"), 650);
  open.setAttribute("aria-pressed", whole);
  open.textContent = whole ? "Back to blocks" : "Show the whole print";
});

for (const b of $$(".copy")) b.addEventListener("click", async () => {
  const s = $("span", b);
  try { await navigator.clipboard.writeText(b.dataset.copy); s.textContent = "Copied"; }
  catch { const r = document.createRange(); r.selectNodeContents($("code", b)); getSelection().removeAllRanges(); getSelection().addRange(r); s.textContent = "Selected"; }
  setTimeout(() => { s.textContent = "Copy"; }, 1600);
});

// A small copy of noz: enough of the keys to get the feel of it.
const PICS = [["great-wave", 1300, 889, "The Great Wave off Kanagawa, by Hokusai"], ["red-fuji", 1300, 872, "Fine Wind, Clear Morning, by Hokusai"], ["plum-garden", 865, 1300, "Plum Garden at Kameido, by Hiroshige"]];
const LOOKS = [["g", "greyscale"], ["i", "invert"], ["s", "sepia"], ["n", "noir"], ["f", "fade"], ["v", "vivid"], ["d", "dusk"], ["o", "forest"], ["b", "blueprint"], ["r", "solar"], ["p", "poster"], ["k", "ink"], ["t", "heat"], ["c", "candy"]];
const box = $(".noz"), pic = $("[data-pic]"), strip = $(".strip"), view = $(".view");
const fresh = () => ({ turn: 0, fx: 1, fy: 1, blur: 0, seen: 100, look: "" });
const docs = PICS.map(() => ({ now: fresh(), past: [], next: [] }));
let doc = 0, mode = "NORMAL", say = "Click here, then press r", count = "", last = null, before = "";
const src = (d, look) => `/try/${PICS[d][0]}${look ? "-" + look : ""}.webp`;

function draw() {
  const [name, w, h, alt] = PICS[doc], e = docs[doc].now, side = Math.abs(e.turn / 90) % 2 === 1;
  const vw = view.clientWidth, vh = view.clientHeight, fit = Math.min(vw / w, vh / h, 1);
  const big = side ? Math.min(vw / h, vh / w, 1) / fit : 1;
  if (!pic.src.endsWith(src(doc, e.look))) pic.src = src(doc, e.look);
  pic.width = w; pic.height = h; pic.alt = alt;
  pic.style.transform = `rotate(${e.turn}deg) scale(${e.fx * big}, ${e.fy * big})`;
  pic.style.filter = e.blur ? `blur(${e.blur * .35}px)` : "";
  pic.style.opacity = e.seen / 100;
  const did = [e.look, e.turn % 360 && "turned", (e.fx < 0 || e.fy < 0) && "flipped", e.blur && `blur ${e.blur}`, e.seen < 100 && `opacity ${e.seen}`].filter(Boolean);
  $("[data-name]").textContent = name + ".jpg";
  $("[data-dot]").hidden = !did.length;
  $("[data-count]").textContent = `${doc + 1} / ${PICS.length}`;
  const m = $("[data-mode]"); m.textContent = mode; m.classList.toggle("on", mode !== "NORMAL");
  $("[data-say]").textContent = say || (mode === "FILTER" ? "h l try  ·  Enter keep  ·  x none" : did.join("  ·  ") || "r turn  ·  f flip  ·  b blur  ·  e filters");
  $("[data-size]").textContent = side ? `${h} × ${w}` : `${w} × ${h}`;
  strip.hidden = mode !== "FILTER";
  if (mode === "FILTER") for (const b of $$("button", strip)) {
    const on = b.dataset.look === e.look; b.setAttribute("aria-pressed", on);
    if (on) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + 46, behavior: still ? "auto" : "smooth" });
  }
}
function change(f) {
  const d = docs[doc]; d.past.push(d.now); d.next = []; d.now = { ...d.now }; f(d.now); last = f;
}
function wear(look) { docs[doc].now = { ...docs[doc].now, look }; }
function filters() {
  mode = "FILTER"; before = docs[doc].now;
  strip.replaceChildren(...LOOKS.map(([k, l]) => {
    const b = document.createElement("button"); b.type = "button"; b.tabIndex = -1; b.dataset.look = l;
    const i = new Image(92, 58); i.src = src(doc, l); i.alt = ""; b.append(i, `${k} ${l}`);
    b.onclick = e => { e.stopPropagation(); wear(l); keep(); draw(); };
    return b;
  }));
  if (!before.look) wear("greyscale");
}
function keep() {
  const look = docs[doc].now.look; docs[doc].now = before; mode = "NORMAL";
  if (look !== before.look) change(e => { e.look = look; });
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function press(k) {
  say = "";
  if (mode === "FILTER") {
    const i = LOOKS.findIndex(l => l[1] === docs[doc].now.look), n = LOOKS.length;
    if (k === "l" || k === "ArrowRight") wear(LOOKS[(i + 1) % n][1]);
    else if (k === "h" || k === "ArrowLeft") wear(LOOKS[(i - 1 + n) % n][1]);
    else if (k === "Enter" || k === " ") keep();
    else if (k === "Escape" || k === "e") { docs[doc].now = before; mode = "NORMAL"; }
    else if (k === "x") { wear(""); keep(); }
    else { const l = LOOKS.find(l => l[0] === k); if (!l) return false; wear(l[1]); keep(); }
    draw(); return true;
  }
  if (/^[1-9]$/.test(k) || (k === "0" && count)) { count += k; say = count; draw(); return true; }
  const n = clamp(+count || 1, 1, 100), d = docs[doc]; count = "";
  const step = +n > 1 ? n : 10;
  const go = by => { doc = (doc + by * n % PICS.length + PICS.length) % PICS.length; };
  switch (k) {
    case "h": case "ArrowLeft": case "N": go(-1); break;
    case "l": case "ArrowRight": case "n": go(1); break;
    case "r": change(e => { e.turn += 90 * n; }); break;
    case "R": change(e => { e.turn -= 90 * n; }); break;
    // A flip is across the screen, so a picture on its side flips its other way.
    case "f": change(e => { e.turn / 90 % 2 ? e.fy *= -1 : e.fx *= -1; }); break;
    case "F": change(e => { e.turn / 90 % 2 ? e.fx *= -1 : e.fy *= -1; }); break;
    case "b": change(e => { e.blur = clamp(e.blur + step, 0, 100); }); break;
    case "B": change(e => { e.blur = clamp(e.blur - step, 0, 100); }); break;
    case "o": change(e => { e.seen = clamp(e.seen - step, 0, 100); }); break;
    case "O": change(e => { e.seen = clamp(e.seen + step, 0, 100); }); break;
    case ".": if (last) change(last); break;
    case "u": if (d.past.length) { d.next.push(d.now); d.now = d.past.pop(); } else say = "Nothing to undo"; break;
    case "^r": if (d.next.length) { d.past.push(d.now); d.now = d.next.pop(); } else say = "Nothing to redo"; break;
    case "e": filters(); break;
    case ":": case "i": case "p": case "A": case "v": case "a": say = "That one is in the real noz"; break;
    default: draw(); return false;
  }
  draw(); return true;
}
box.addEventListener("keydown", e => {
  if (e.metaKey || e.altKey || e.key === "Tab") return;
  const k = e.ctrlKey ? (e.key === "r" ? "^r" : "") : e.key;
  if (!k || k.length > 2 && !/^(Arrow(Left|Right)|Enter|Escape)$/.test(k)) return;
  if (press(k)) e.preventDefault();
  const b = $(`.caps [data-k="${CSS.escape(k)}"]`);
  if (b) { b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 160); }
});
box.addEventListener("focus", () => { if (say.startsWith("Click")) { say = ""; draw(); } });
for (const b of $$(".caps button")) b.addEventListener("click", () => press(b.dataset.k));
addEventListener("resize", draw);
draw();

// Tabs, for the tour and for the systems.
function tabs(list, pick) {
  const all = $$("[role=tab]", list);
  const choose = t => { for (const x of all) { x.setAttribute("aria-selected", x === t); x.tabIndex = x === t ? 0 : -1; } pick(t); };
  for (const t of all) t.addEventListener("click", () => choose(t));
  list.addEventListener("keydown", e => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const t = all[(all.indexOf(document.activeElement) + by + all.length) % all.length];
    t.focus(); choose(t);
  });
  return choose;
}
const shot = $("#shot"), img = $("img", shot);
tabs($(".tabs"), async t => {
  const next = new Image(); next.src = `/shots/${t.dataset.shot}.webp`;
  shot.classList.add("wait"); shot.setAttribute("aria-labelledby", t.id);
  await Promise.all([next.decode().catch(() => {}), new Promise(r => setTimeout(r, still ? 0 : 170))]);
  if (t.getAttribute("aria-selected") !== "true") return;
  img.src = next.src; img.alt = t.dataset.alt; shot.classList.remove("wait");
});
const os = tabs($(".pick"), t => { for (const h of $$(".how")) h.hidden = h.dataset.for !== t.dataset.os; });
const ua = navigator.userAgent, mine = /Linux/.test(ua) && !/Android/.test(ua) ? "linux" : "mac";
os($(`.pick [data-os=${mine}]`));
