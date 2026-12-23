// When each key is pressed in each film, in seconds.
const CUES = {"look":[[1.0,"l"],[2.32,"l"],[3.64,"l"],[4.96,"+"],[5.33,"+"],[5.69,"+"],[6.06,"+"],[6.43,"+"],[6.8,"l"],[7.12,"l"],[7.44,"l"],[7.76,"j"],[8.08,"j"],[8.4,"j"],[8.72,"j"],[9.84,"0"]],"looks":[[0.8,"e"],[1.82,"l"],[2.46,"l"],[3.1,"l"],[3.74,"l"],[4.38,"l"],[5.02,"l"],[5.66,"l"],[6.3,"l"],[6.93,"l"],[7.58,"h"],[8.2,"h"],[8.82,"h"],[9.83,"Enter"],[11.45,"u"]],"marks":[[0.5,"A"],[3.17,"Esc"],[3.59,"i"],[7.03,"Esc"]],"area":[[0.5,"v"],[3.43,"x"],[5.23,"v"],[7.94,"c"]],"splits":[[0.8,":vs"],[2.54,"Enter"],[3.56,":sp"],[5.46,"Enter"],[6.68,"^W h"],[7.74,"^W >"],[8.27,"^W >"],[8.81,"^W >"],[9.34,"^W >"],[10.37,"^W ="]],"save":[[0.6,"Space"],[2.71,"Enter"],[3.73,"f"],[4.96,":w"],[7.31,"Enter"]],"app":[[1.3,"e"],[2.2,"l"],[2.75,"l"],[3.3,"l"],[3.85,"l"],[4.4,"l"],[4.95,"Enter"],[5.95,"u"],[6.75,"a"],[7.45,"j"],[7.75,"j"],[8.05,"l"],[9.73,"j"],[10.03,"j"],[10.33,"l"],[13.16,"Esc"],[13.96,":vs"],[15.29,"Enter"]]};
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

for (const fig of document.querySelectorAll("[data-film]")) {
  const film = fig.querySelector(".film"), v = film.querySelector("video"), b = film.querySelector("button"), now = fig.querySelector(".now"), cues = CUES[fig.dataset.film];
  let held = still, near = false, last = -1;
  const show = () => { film.classList.toggle("still", held); b.setAttribute("aria-label", held ? "Play" : "Pause"); };
  const run = () => { if (near && !held) v.play().catch(() => { held = true; show(); }); else v.pause(); };
  b.addEventListener("click", () => { held = !held; show(); run(); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; run(); }, { threshold: .35 }).observe(film);
  // The key under the film, lit as it is pressed there.
  const tick = () => {
    const i = cues.findLastIndex(c => c[0] <= v.currentTime + .03);
    if (i !== last) { last = i; if (i >= 0) now.textContent = cues[i][1]; }
    now.classList.toggle("on", i >= 0 && v.currentTime - cues[i][0] < .45);
    if (!v.paused) requestAnimationFrame(tick);
  };
  v.addEventListener("play", tick);
  show();
}

for (const b of document.querySelectorAll(".copy")) b.addEventListener("click", async () => {
  const s = b.querySelector("span");
  try { await navigator.clipboard.writeText(b.dataset.copy); s.textContent = "Copied"; }
  catch { getSelection().selectAllChildren(b.querySelector("code")); s.textContent = "Selected"; }
  setTimeout(() => { s.textContent = "Copy"; }, 1600);
});
