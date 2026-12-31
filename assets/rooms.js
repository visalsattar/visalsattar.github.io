/* IDS demo as a small office: one room per step. A room's lights turn on when the traffic reaches it.
   The rooms only read the on, hit and miss classes that play() sets. */
(() => {
const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)"), $ = s => document.querySelector(s);
const P = {
  wall: ["#cddcd3", "#33465a"], wallS: ["#c0d2c8", "#2d3f52"], trim: ["#f4f3ea", "#5b6f80"], trimS: ["#dcdfd3", "#475a6b"], floor: ["#c79a6b", "#584a4f"], floorS: ["#b98a5c", "#4d4147"],
  wood: ["#9a6a45", "#5d4543"], woodL: ["#b5835a", "#74564f"], woodD: ["#7a5136", "#453437"], metal: ["#5a6a74", "#45545f"], metalL: ["#84959e", "#66788a"], dark: ["#2a343c", "#18212b"],
  leaf: ["#4e9360", "#3a7a60"], leafL: ["#73b378", "#549272"], pot: ["#c97b57", "#8a5a50"], red: ["#d2513f", "#e0705f"], yellow: ["#ecc158", "#d6b058"], blue: ["#5d8fc4", "#5a88bb"], paper: ["#fbf8ee", "#c3ccd0"],
  cat: ["#ffffff", "#dfe5ea"], catS: ["#d5dbdf", "#a9b4bf"], ink: ["#27313a", "#141b24"], pink: ["#eda3a0", "#cc8c90"],
};
const bg = "#10212b", line = "#1c3947", ok = "#5cc3a0", ok2 = "#3b8f7b", bad = "#f0705c";
let X, W, H, G, c;   // the room being drawn: context, size, floor line, centre
const night = () => root.dataset.theme === "dark" ? 1 : 0;
const r = (x, y, w, h, k) => { X.fillStyle = P[k] ? P[k][night()] : k; X.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const table = (x, w, h = 11) => { r(x, G + 4 - h, w, 2, "woodL"); r(x + 1, G + 6 - h, w - 2, 1, "woodD"); r(x + 2, G + 7 - h, 2, h - 3, "wood"); r(x + w - 4, G + 7 - h, 2, h - 3, "wood"); };

const ART = {
  // a laptop with an aerial: packets drop in from the network
  "n-cap": (t, s) => {
    table(c - 25, 42); r(c - 20, G - 24, 24, 16, "dark"); r(c - 18, G - 22, 20, 12, bg); r(c - 23, G - 8, 30, 1, "metalL");
    for (let i = 0; i < 6; i++) r(c - 17 + i * 3, G - 11 - (s.on ? 2 + (Math.floor(t * 6) + i * 5) % 7 : 2), 2, s.on ? 2 + (Math.floor(t * 6) + i * 5) % 7 : 2, i % 2 ? ok : ok2);
    r(c + 10, G - 9, 5, 2, "metal"); r(c + 12, G - 30, 1, 21, "metalL"); r(c + 9, G - 30, 7, 1, "metalL"); r(c + 10, G - 26, 5, 1, "metalL"); r(c + 12, G - 32, 1, 2, s.on && t % 1 < .5 ? "yellow" : "red");
    if (s.on) for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1; r(c - 16 + i * 5, 3 + u * (G - 30), 3, 3, i % 2 ? "blue" : "yellow"); }
  },
  // a cabinet with exactly 78 small drawers, one for each flow feature
  "n-feat": (t, s) => {
    r(c - 22, G - 30, 44, 34, "woodD"); r(c - 21, G - 29, 42, 32, "wood"); const lit = s.on ? Math.min(78, Math.floor((t - s.since) * 130)) : 0;
    for (let i = 0; i < 78; i++) { const x = c - 19 + i % 13 * 3, y = G - 26 + Math.floor(i / 13) * 5; r(x, y, 2, 4, i < lit ? (i * 7 + Math.floor(t * 2)) % 9 ? ok : "yellow" : "woodL"); }
  },
  // a row of small trees: the Random Forest
  "n-rf": (t, s) => {
    [[-24, 17], [-9, 24], [7, 20], [21, 15]].forEach(([x, h], i) => { const q = c + x, b = G + 3; r(q - 4, b - 5, 9, 6, "pot"); r(q - 5, b - 6, 11, 2, "pot"); r(q, b - h + 5, 1, h - 10, "woodD");
      const sway = s.on && !s.miss ? Math.round(Math.sin(t * 2 + i)) : 0; for (const [a, y, w] of [[-4, 8, 9], [-3, 4, 7], [-1, 1, 4]]) { r(q + a + sway, b - h + y - 6, w, 4, "leaf"); r(q + a + 1 + sway, b - h + y - 6, w - 3, 1, "leafL"); }
      if (s.hit && i < 3) { r(q - 2, b - h + 1, 2, 2, "red"); r(q + 2, b - h - 2, 2, 2, "red"); } });
  },
  // squeeze the signal small, then rebuild it: the Autoencoder
  "n-ae": (t, s) => {
    table(c - 26, 52, 8); [20, 14, 7, 14, 20].forEach((h, i) => { const x = c - 21 + i * 10; r(x, G - 6 - h, 4, h, "metalL"); r(x + 3, G - 6 - h, 1, h, "metal"); });
    for (let i = 0; i < 42; i++) { const u = Math.abs(i - 21) / 21; const y = Math.sin(i * .9 + t * 5) * (1 + u * 5); r(c - 21 + i, G - 13 + (s.on ? y : 0), 1, 1, s.on && !s.miss ? "blue" : "metal"); }
  },
  // a gauge that counts connections per second: the rate rule
  "n-rule": (t, s) => {
    const y = G - 5; r(c - 10, G - 4, 20, 7, "wood"); r(c - 12, G + 2, 24, 2, "woodD");
    for (let a = 0; a <= 24; a++) { const q = Math.PI * a / 24; for (const R of [19, 18, 17]) r(c - Math.cos(q) * R, y - Math.sin(q) * R, 1.4, 1.4, a > 17 ? "red" : a > 11 ? "yellow" : "leaf"); }
    const v = s.v = s.v + ((s.hit ? .9 : s.on ? .3 : .06) - s.v) * (reduce.matches ? 1 : .3), q = Math.PI * (v + (s.hit && !reduce.matches ? Math.sin(t * 14) * .015 : 0)); for (let k = 0; k < 15; k++) r(c - Math.cos(q) * k, y - Math.sin(q) * k, 1.4, 1.4, "ink"); r(c - 2, y - 2, 4, 4, "metal");
  },
  // the dashboard, with the cat on duty
  "n-dash": (t, s) => {
    const al = s.on; table(c - 27, 54); r(c - 25, G - 32, 36, 22, "dark"); r(c - 23, G - 30, 32, 18, bg); r(c - 9, G - 10, 5, 3, "metal"); r(c - 21, G - 28, 11, 1, "#a9d9cb"); r(c + 1, G - 28, 6, 3, al ? bad : ok2); r(c - 21, G - 22, 28, 1, line);
    for (let i = 0; i < 14; i++) { const h = al && i > 8 && i < 12 ? 9 + (Math.floor(t * 4) + i) % 3 : 2 + (Math.floor(t * 3) + i * 5) % 4; r(c - 21 + i * 2, G - 13 - h, 1, h, al && i > 8 && i < 12 ? bad : i % 2 ? ok : ok2); }
    const x = c + 14, y = G - 19; r(x + 1, y, 1, 2, "cat"); r(x + 6, y, 1, 2, "cat"); r(x, y + 2, 8, 5, "cat"); r(x + 1, y + 7, 7, 5, "cat"); r(x + 6, y + 8, 2, 4, "catS"); const shut = t % 4 < .15; r(x + 1, y + 4, 1, shut ? 1 : 2, "ink"); r(x + 5, y + 4, 1, shut ? 1 : 2, "ink"); r(x + 3, y + 5, 1, 1, "pink"); r(x + 8, y + (al && t % .6 < .3 ? 6 : 8), 1, 4, "cat");
  },
};

const rooms = [...document.querySelectorAll(".node canvas")].map(cv => ({ cv, X: cv.getContext("2d"), node: cv.closest(".node"), light: 0, v: .06, since: 0 }));
function size() {
  for (const o of rooms) { const b = o.cv.getBoundingClientRect(), D = devicePixelRatio || 1; if (!b.width) continue; const k = Math.max(1, Math.floor(Math.min(b.width * D / 56, b.height * D / 40))); o.cv.width = Math.ceil(b.width * D / k); o.cv.height = Math.ceil(b.height * D / k); }
  draw(0);
}
let clock = 0;
function draw(dt) {
  clock += dt;
  for (const o of rooms) {
    ({ X } = o); W = o.cv.width; H = o.cv.height; G = H - 9; c = Math.floor(W / 2); const k = o.node.classList;
    if (k.contains("on") && !o.on) o.since = reduce.matches ? clock - 9 : clock; o.on = k.contains("on"); o.hit = k.contains("hit"); o.miss = k.contains("miss");
    r(0, 0, W, G, "wall"); for (let x = c % 10 - 10; x < W; x += 10) r(x, 0, 5, G, "wallS"); r(0, G - 3, W, 3, "trim"); r(0, G - 1, W, 1, "trimS"); r(0, G, W, H - G, "floor"); r(0, G, W, 1, "floorS"); r(0, G + 5, W, 1, "floorS");
    ART[o.node.id](clock, o);
    const to = o.on ? o.miss ? .55 : 1 : 0; o.light = reduce.matches ? to : o.light + Math.max(-dt * 4, Math.min(dt * 4, to - o.light));
    X.globalAlpha = .42 * (1 - o.light); r(0, 0, W, H, "#0f1a26"); X.globalAlpha = 1;
  }
}
let raf = 0, last = 0, seen = true;
function frame(now) { raf = 0; const dt = (now - last) / 1000; if (dt > 1 / 14) { last = now; draw(Math.min(.12, dt)); } go(); }
function go() { if (!raf && seen && !document.hidden && !reduce.matches) raf = requestAnimationFrame(frame); }
const wake = () => { draw(0); go(); };
new ResizeObserver(size).observe($(".pipe")); new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe($(".pipe"));
document.addEventListener("visibilitychange", go); reduce.addEventListener("change", wake);
new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); if (reduce.matches) new MutationObserver(() => draw(0)).observe($(".pipe"), { subtree: true, attributes: true, attributeFilter: ["class"] });
size(); go();

/* the two tests: same steps and words as the live site */
const SCEN = {
  replay: [
    ["n-cap a1", "[capture] replaying CIC's raw Friday pcap through the live pipeline"],
    ["n-feat a2", "[features] rebuilding 78 flow features from packet headers and timing"],
    ["n-rf:hit", "[rf] DDoS flows match the training data: flagged", "hit"],
    ["n-ae:on", "[ae] scoring anomalies alongside the forest"],
    ["n-rule:on", "[rule] connection rate checked, no extra alert needed"],
    ["a3 n-dash", "[dash] alerts pushed with GeoIP and AbuseIPDB enrichment"],
    ["", "[result] recall 99.4% at 100% precision", "ok"],
    ["", "[note] first run was 52% recall; three extractor bugs fixed", "w"],
  ],
  flood: [
    ["n-cap a1", "[capture] my phone floods the laptop over the LAN"],
    ["n-feat a2", "[features] flows extracted, but they look nothing like CICIDS2017"],
    ["n-rf:miss", "[rf] no match to known patterns: no alert", "w"],
    ["n-ae:miss", "[ae] anomaly score below threshold: no alert", "w"],
    ["n-rule:hit", "[rule] connection rate spikes: ALERT within 1 second", "hit"],
    ["a3 n-dash", "[dash] alert reaches the dashboard"],
    ["", "[lesson] ML missed it. A model-independent rule caught it.", "ok"],
  ],
};
const log = $("#log"), btns = { replay: $("#runReplay"), flood: $("#runFlood") }; let timer = 0;
function play(key) {   // a new click may stop a running test at any point: the lines and lights turn back from where they are
  clearTimeout(timer); document.querySelectorAll(".node,.arrow").forEach(e => e.classList.remove("on", "hit", "miss")); for (const k in btns) btns[k].setAttribute("aria-pressed", k === key);
  log.replaceChildren(); $("#idsStatus").textContent = ""; let i = 0; const steps = SCEN[key];
  const step = () => {
    const [ids, text, cls] = steps[i]; ids.split(" ").filter(Boolean).forEach(a => { const [id, st] = a.split(":"); $("#" + id).classList.add("on", ...(st && st !== "on" ? [st] : [])); });
    log.append(Object.assign(document.createElement("div"), { textContent: text, className: cls || "" })); log.scrollTop = log.scrollHeight;
    if (++i < steps.length) reduce.matches ? step() : timer = setTimeout(step, 650); else $("#idsStatus").textContent = steps.filter(s => !s[0]).map(s => s[1]).join(" ");
  }; step();
}
for (const k in btns) btns[k].addEventListener("click", () => play(k));
})();
