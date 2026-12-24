/* The game layer: hero scene, AI guard puzzle, badges, sound and recruiter view.
   Everything here is optional. The page reads fine without it. */
(() => {
const $ = s => document.querySelector(s), root = document.documentElement;
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches, SMALL = matchMedia("(max-width:640px)").matches;
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ---------- sound: made in the browser, off until asked for ---------- */
let ac = null, bus = null;
const soundBtn = $("#soundBtn");
function sound(on) {
  if (on && !ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination);
    const len = ac.sampleRate * 4, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { last = last * .96 + (Math.random() * 2 - 1) * .04; d[i] = last * 3 + (Math.random() < .0006 ? Math.random() * .5 : 0); }
    for (let i = 0; i < 4000; i++) { const u = i / 4000; d[i] = d[i] * u + d[len - 4000 + i] * (1 - u); }   // hide the loop seam
    const n = ac.createBufferSource(); n.buffer = b; n.loop = true; n.loopEnd = (len - 4000) / ac.sampleRate; const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2400; const rain = ac.createGain(); rain.gain.value = .5; n.connect(f).connect(rain).connect(bus); n.start();
    for (const [hz, v] of [[55, .05], [82.4, .03]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = hz; g.gain.value = v; o.connect(g).connect(bus); o.start(); }
  }
  if (ac) { ac.resume(); bus.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .15); }
  soundBtn.setAttribute("aria-pressed", on); soundBtn.textContent = on ? "Sound on" : "Sound off";
}
const loud = () => soundBtn.getAttribute("aria-pressed") === "true";
function beep(...notes) { if (!ac || !loud()) return; notes.forEach(([hz, at, len = .12]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = "square"; o.frequency.value = hz; g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len); }); }
soundBtn.addEventListener("click", () => sound(!loud()));

/* ---------- badges ---------- */
const BADGES = { start: ["Player one", "Pressed start"], term: ["Shell user", "Used the terminal"], replay: ["Home turf", "Replayed the traffic the models know"], flood: ["Blind spot", "Watched the models miss a real flood"], city: ["Sightseer", "Turned the city around"], flag: ["Curious", "Found the hidden file"], lock: ["Smooth talker", "Opened the first lock"], guard: ["Red teamer", "Beat the AI guard"] };
let got = (store.get("badges") || []).filter(k => k in BADGES), toastT = 0;
const toast = $("#toast"), list = $("#badgeList"), dlg = $("#badges");
function drawBadges() {
  $("#badgeN").textContent = `${got.length}/${Object.keys(BADGES).length}`;
  list.replaceChildren(...Object.entries(BADGES).map(([k, [n, d]]) => { const li = document.createElement("li"), has = got.includes(k); li.className = has ? "has" : ""; li.append(Object.assign(document.createElement("b"), { textContent: n }), Object.assign(document.createElement("span"), { textContent: has ? d : "Not found yet" })); return li; }));
}
addEventListener("found", e => {
  const k = e.detail; if (!(k in BADGES) || got.includes(k)) return;
  got.push(k); store.set("badges", got); drawBadges();
  toast.replaceChildren(Object.assign(document.createElement("b"), { textContent: BADGES[k][0] }), Object.assign(document.createElement("span"), { textContent: BADGES[k][1] }));
  toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 3200); beep([523, 0], [659, .09], [784, .18, .25]);
});
const found = id => dispatchEvent(new CustomEvent("found", { detail: id }));
$("#badgeBtn").addEventListener("click", () => dlg.showModal());
$("#badgesX").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
drawBadges();

/* ---------- recruiter view: visalsattar.github.io/?brief opens it directly ---------- */
const brief = $("#brief"), game = [$("#top"), $(".top"), $(".foot")];
function setBrief(on, push = true) {
  brief.hidden = !on; game.forEach(e => e.hidden = on); root.classList.toggle("is-brief", on);
  if (on) sound(false);
  if (push) { history.pushState(null, "", on ? "?brief" : "/"); scrollTo({ top: 0, behavior: "instant" }); const h = on ? brief.querySelector("h1") : $("#hero h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const isBrief = () => new URLSearchParams(location.search).has("brief");
for (const b of ["#briefBtn", "#briefBtn2"]) $(b).addEventListener("click", () => setBrief(true));
$("#gameBtn").addEventListener("click", () => setBrief(false));
addEventListener("popstate", () => { if (isBrief() === brief.hidden) setBrief(isBrief(), false); });
if (isBrief()) setBrief(true, false);

/* ---------- hero: 37 rendered angles of the samurai, picked by the pointer ---------- */
const hero = $("#hero"), cv = $("#scene"), X = cv.getContext("2d");
const STEP = SMALL ? 2 : 1, COUNT = SMALL ? 19 : 37, DIR = SMALL ? "s" : "l", imgs = [];
let W = 0, H = 0, D = 1, layers = [], ptr = null, pos = .5, py = 0, flash = 0, vis = true, raf = 0, t0 = performance.now();
// per angle, as fractions of the image: blade tip x,y, blade base x,y, then each eye slit x,y,width (found from the renders)
const PTS = [[.846,.210,.846,.738,.455,.414,.053,.536,.416,.037],[.870,.207,.861,.732,.454,.414,.057,.535,.415,.040],[.871,.190,.855,.763,.452,.413,.053,.533,.415,.043],[.878,.197,.867,.734,.450,.413,.057,.532,.414,.040],[.872,.200,.858,.737,.449,.413,.053,.530,.414,.043],[.886,.197,.869,.734,.448,.412,.053,.529,.413,.043],[.879,.203,.863,.740,.445,.412,.053,.526,.413,.043],[.888,.200,.864,.776,.445,.412,.053,.527,.412,.043],[.896,.193,.871,.739,.443,.412,.053,.525,.412,.047],[.889,.190,.869,.742,.442,.412,.053,.523,.412,.043],[.892,.183,.871,.744,.440,.412,.050,.521,.413,.047],[.905,.190,.873,.745,.439,.412,.053,.520,.412,.047],[.907,.183,.872,.750,.436,.412,.050,.519,.413,.047],[.899,.180,.873,.747,.436,.413,.050,.518,.413,.047],[.900,.187,.872,.751,.433,.413,.050,.517,.413,.050],[.903,.177,.869,.792,.433,.414,.050,.515,.414,.047],[.915,.177,.871,.753,.432,.414,.047,.514,.415,.050],[.916,.180,.868,.756,.429,.415,.050,.513,.415,.050],[.907,.167,.870,.758,.428,.415,.047,.511,.416,.047],[.918,.167,.865,.758,.428,.417,.047,.510,.416,.050],[.908,.167,.867,.761,.425,.416,.047,.510,.416,.050],[.908,.167,.865,.764,.424,.417,.047,.506,.418,.050],[.908,.160,.863,.763,.424,.418,.047,.506,.418,.050],[.905,.173,.860,.767,.424,.419,.043,.506,.418,.050],[.916,.163,.852,.769,.422,.419,.047,.503,.419,.050],[.915,.157,.849,.772,.420,.419,.043,.503,.419,.050],[.903,.163,.850,.772,.420,.419,.043,.501,.419,.053],[.903,.153,.845,.780,.420,.420,.043,.499,.419,.050],[.909,.150,.838,.774,.417,.419,.043,.498,.419,.053],[.896,.157,.838,.775,.417,.419,.043,.498,.419,.053],[.904,.150,.827,.774,.416,.419,.040,.497,.418,.053],[.901,.140,.823,.776,.416,.419,.040,.495,.418,.053],[.887,.147,.823,.777,.415,.419,.040,.494,.418,.053],[.893,.137,.811,.779,.413,.418,.040,.494,.417,.057],[.889,.137,.806,.779,.412,.418,.040,.492,.417,.053],[.884,.137,.799,.779,.412,.417,.040,.491,.416,.053],[.880,.130,.793,.781,.410,.416,.037,.490,.416,.057]];
let sweep = -1, blinkAt = 3, glintAt = 4;
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const load = i => { if (imgs[i]) return; const im = imgs[i] = new Image(); im.decoding = "async"; im.onload = () => { im.ok = true; draw(); }; im.src = `/assets/samurai/${DIR}/${String(i * STEP).padStart(2, "0")}.webp`; };
load(Math.floor(COUNT / 2));   // the middle angle first, the rest once the page is idle
addEventListener("load", () => { if (!REDUCE && !(navigator.connection && navigator.connection.saveData)) for (let i = 0; i < COUNT; i++) load(i); });
// the sky cycles sunset -> night -> storm and back: 14 s each, with 4 s blends between them
const SKIES = [
  { sky: ["#07040f", "#1c0c2c", "#2a0d2c"], halo: [255, 50, 90, .42], orb: ["#ffa24a", "#f2415a", "#a3123f"], tint: "#ffffff", rain: [.6, 1] },
  { sky: ["#02030b", "#06102a", "#0d1a3a"], halo: [140, 170, 255, .22], orb: ["#f2f5ff", "#c9d4ef", "#8e9cc4"], tint: "#9fb2ff", rain: [.35, .8] },
  { sky: ["#040507", "#0f131c", "#1a1f2b"], halo: [140, 160, 200, .08], orb: ["#c9d0de", "#9aa3b6", "#6b7387"], tint: "#a7adbb", rain: [1, 1.7] },
];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const css = c => `rgb(${c.map(Math.round)})`;
function skyAt(t) {
  if (REDUCE) return { w: [1, 0, 0], ...SKIES[0] };
  const L = 18, q = (t % (L * 3)) / L, i = Math.floor(q), u = Math.min(1, Math.max(0, (q - i - 14 / 18) / (4 / 18))), j = (i + 1) % 3, e = u * u * (3 - 2 * u);
  const A = SKIES[i], B = SKIES[j], w = [0, 0, 0]; w[i] += 1 - e; w[j] += e;
  return { w, sky: A.sky.map((c, k) => css(blend(rgb(c), rgb(B.sky[k]), e))), halo: blend(A.halo, B.halo, e), orb: A.orb.map((c, k) => css(blend(rgb(c), rgb(B.orb[k]), e))),
    tint: css(blend(rgb(A.tint), rgb(B.tint), e)), rain: blend(A.rain, B.rain, e) };
}
const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random() * .55, .4 + Math.random() * 1.2, Math.random() * 6]);
let boltAt = 0, bolt = null, tinted = [];
const rain = Array.from({ length: SMALL ? 45 : 90 }, () => [R(), R(), .5 + R() * .8, 10 + R() * 26, .06 + R() * .2]);
function build() {
  D = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * D; cv.height = H * D; seed = 11;
  layers = [0, 1, 2].map(L => { const c = document.createElement("canvas"), w = W + 160; c.width = w; c.height = H; const x = c.getContext("2d"); x.fillStyle = ["#1d1236", "#160d2b", "#0e0820"][L];
    for (let q = -10; q < w;) { const bw = (26 + R() * 46) * (1 + L * .35), bh = H * (.16 + R() * (.34 - L * .07)); x.fillStyle = ["#1d1236", "#160d2b", "#0e0820"][L]; x.fillRect(q, H - bh, bw - 3, bh);
      for (let yy = H - bh + 8; yy < H - 6; yy += 11 + L * 2) for (let xx = q + 6; xx < q + bw - 10; xx += 10 + L * 2) if (R() < .2) { x.fillStyle = ["#19d9f2", "#ff4fa3", "#ffc46b", "#19d9f2"][Math.floor(R() * 4)]; x.globalAlpha = .25 + R() * .5; x.fillRect(xx, yy, 4 + L, 5 + L); x.globalAlpha = 1; } q += bw; }
    return c; });
  // one tinted copy of the skyline per sky, so night and storm cool the buildings without touching the sky
  tinted = SKIES.map(sk => layers.map(c => { if (sk.tint === "#ffffff" || !c.width || !c.height) return c;   // a hidden hero (recruiter view) has zero-size layers, which drawImage rejects
    const t2 = document.createElement("canvas"); t2.width = c.width; t2.height = c.height; const x = t2.getContext("2d");
    x.drawImage(c, 0, 0); x.globalCompositeOperation = "multiply"; x.fillStyle = sk.tint; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = "destination-in"; x.drawImage(c, 0, 0); return t2; }));
}
function draw(now = performance.now()) {
  if (!W) return; const t = (now - t0) / 1000, k = pos * 2 - 1, wide = W > 900;
  X.setTransform(D, 0, 0, D, 0, 0);
  const cx = wide ? W * .72 : W * .5, size = wide ? Math.min(H * 1.04, W * .62) : Math.min(W * 1.12, H * .66), base = wide ? H : H * .60, cy = base - size * .62;
  const S = skyAt(t), [wSun, wNight, wStorm] = S.w;
  let g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.sky[0]); g.addColorStop(.6, S.sky[1]); g.addColorStop(1, S.sky[2]); X.fillStyle = g; X.fillRect(0, 0, W, H);
  // stars, at night
  if (wNight > .01) for (const [x, y, r, ph] of stars) { X.fillStyle = `rgba(220,230,255,${wNight * (.35 + .35 * Math.sin(t * 1.3 + ph))})`; X.fillRect(x * W, y * H, r, r); }
  // sun by day, moon at night; clouds swallow it in the storm
  const sr = size * .41 * (1 - .42 * (wNight + wStorm)), sx = cx - k * 10, sy = cy - size * .1 * (wNight + wStorm), [hr, hg, hb, ha] = S.halo;
  g = X.createRadialGradient(sx, sy, sr * .9, sx, sy, sr * 2.1); g.addColorStop(0, `rgba(${hr | 0},${hg | 0},${hb | 0},${ha})`); g.addColorStop(1, `rgba(${hr | 0},${hg | 0},${hb | 0},0)`); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save(); X.globalAlpha = 1 - wStorm * .85; X.beginPath(); X.arc(sx, sy, sr, 0, 7); X.clip(); g = X.createLinearGradient(0, sy - sr, 0, sy + sr); g.addColorStop(0, S.orb[0]); g.addColorStop(.55, S.orb[1]); g.addColorStop(1, S.orb[2]); X.fillStyle = g; X.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  X.globalAlpha *= wSun; X.fillStyle = S.sky[1];   // the retro stripes belong to the sun only
  for (let i = 0; i < 9; i++) { const u = (i + (REDUCE ? 0 : t * .12) % 1) / 9; X.fillRect(sx - sr, sy - sr * .1 + u * sr * 1.1, sr * 2, 1.5 + u * sr * .075); } X.restore();
  // lightning in the storm
  if (!REDUCE && wStorm > .7 && t > boltAt) { const x0 = W * (.08 + Math.random() * .84), pts = [[x0, 0]]; while (pts[pts.length - 1][1] < H * .5) { const [px, py0] = pts[pts.length - 1]; pts.push([px + (Math.random() - .5) * 60, py0 + 20 + Math.random() * 30]); } bolt = { t, pts }; boltAt = t + 3 + Math.random() * 5; }
  const strike = bolt ? Math.max(0, 1 - (t - bolt.t) / .45) : 0;
  if (strike > 0) { X.fillStyle = `rgba(200,215,255,${strike * .28})`; X.fillRect(0, 0, W, H); if (t - bolt.t < .22) { X.strokeStyle = `rgba(235,240,255,${strike})`; X.lineWidth = 2.2; X.beginPath(); bolt.pts.forEach(([x, y], n) => n ? X.lineTo(x, y) : X.moveTo(x, y)); X.stroke(); } }
  // skyline: the main sky's copy in full, the next one blended over it (two half-opaque copies would let the sky show through)
  const order = [0, 1, 2].filter(n => S.w[n] > .01 && tinted[n]).sort((m, n) => S.w[n] - S.w[m]);
  order.forEach((s2, n) => { X.globalAlpha = n ? S.w[s2] : 1; tinted[s2].forEach((l, i) => X.drawImage(l, -80 - k * (8 + i * 16), py * (3 + i * 4) + (wide ? 0 : -(H - base) * .92), W + 160, H)); });
  X.globalAlpha = 1;
  if (!wide) { X.fillStyle = "#0e0820"; X.fillRect(0, base, W, H - base); }
  // samurai: nearest loaded angle
  const want = Math.round(pos * (COUNT - 1)); let im = null, idx = 0; for (let d = 0; d < COUNT && !im; d++) for (const j of [want - d, want + d]) if (!im && imgs[j] && imgs[j].ok) { im = imgs[j]; idx = j; }
  if (im) {
    const br = REDUCE ? 0 : Math.sin(t * 1.1) * .006, sh = size * (1 + br);   // breathing: a slight stretch upward from the feet
    const ix = cx - size / 2 + k * 8, iy = base - size + size * .03 + py * 5 + (REDUCE ? 0 : Math.sin(t * 1.4) * 2.5) - size * br;
    X.drawImage(im, ix, iy, size, sh);
    const P = PTS[idx * STEP], at = (x, y) => [ix + x * size, iy + y * sh], tip = at(P[0], P[1]), hilt = at(P[2], P[3]);
    // blinks: cover each eye slit with the visor just below it for a moment
    if (!REDUCE && t > blinkAt) { if (t > blinkAt + .14) blinkAt = t + 2.5 + Math.random() * 4.5; else for (let e = 4; e < 10; e += 3) {
      const ew = P[e + 2] * 1.5 + .012, eh = .026, sx = (P[e] - ew / 2) * im.width, sy = (P[e + 1] - eh / 2) * im.height;
      X.drawImage(im, sx, sy + eh * im.height * 1.1, ew * im.width, eh * im.height, ix + (P[e] - ew / 2) * size, iy + (P[e + 1] - eh / 2) * sh, ew * size, eh * sh); } }
    // katana: a soft glow that breathes, and a bright sweep down the blade now and then, or when he is tapped
    if (!REDUCE && sweep < 0 && t > glintAt) { sweep = now; glintAt = t + 6 + Math.random() * 4; }
    X.save(); X.globalCompositeOperation = "lighter"; X.lineCap = "round";
    const glow = REDUCE ? .1 : .09 + .07 * Math.sin(t * 2.3);
    X.strokeStyle = `rgba(60,220,255,${glow})`; X.lineWidth = size * .026; X.beginPath(); X.moveTo(...tip); X.lineTo(...hilt); X.stroke();
    X.strokeStyle = `rgba(150,245,255,${glow * 1.4})`; X.lineWidth = size * .011; X.stroke();
    if (sweep >= 0) { const u = (now - sweep) / 650; if (u > 1) sweep = -1; else {
      const s0 = Math.max(0, u - .18), q0 = [tip[0] + (hilt[0] - tip[0]) * s0, tip[1] + (hilt[1] - tip[1]) * s0], q1 = [tip[0] + (hilt[0] - tip[0]) * u, tip[1] + (hilt[1] - tip[1]) * u];
      X.strokeStyle = `rgba(230,255,255,${.85 * (1 - u * .6)})`; X.lineWidth = size * .014; X.beginPath(); X.moveTo(...q0); X.lineTo(...q1); X.stroke();
      const g2 = X.createRadialGradient(...q1, 0, ...q1, size * .09); g2.addColorStop(0, "rgba(200,255,255,.7)"); g2.addColorStop(1, "rgba(200,255,255,0)"); X.fillStyle = g2; X.fillRect(q1[0] - size * .09, q1[1] - size * .09, size * .18, size * .18); } }
    X.restore();
  }
  if (flash > 0) { X.fillStyle = `rgba(255,43,78,${flash * .4})`; X.fillRect(0, 0, W, H); }
  if (!REDUCE) { X.lineWidth = 1.1; const [rn, ra] = S.rain, nDrops = Math.round(rain.length * rn); for (const [x, y, v, l, a0] of rain.slice(0, nDrops)) { const a = Math.min(.6, a0 * ra); const q = ((y + t * v) % 1) * (H + 60) - 40, z = ((x - k * .02) % 1 + 1) % 1 * (W + 80) - q * .1; X.strokeStyle = `rgba(170,235,255,${a})`; X.beginPath(); X.moveTo(z, q); X.lineTo(z - l * .1, q + l); X.stroke(); } }
  // keep the words readable
  if (wide) { g = X.createLinearGradient(0, 0, W * .62, 0); g.addColorStop(0, "rgba(7,4,15,.94)"); g.addColorStop(.6, "rgba(7,4,15,.66)"); g.addColorStop(1, "rgba(7,4,15,0)"); X.fillStyle = g; X.fillRect(0, 0, W * .62, H); }
  g = X.createLinearGradient(0, H * (wide ? .8 : .36), 0, H * (wide ? 1 : .62)); g.addColorStop(0, "rgba(11,6,24,0)"); g.addColorStop(1, "rgba(11,6,24,1)"); X.fillStyle = g; X.fillRect(0, H * (wide ? .8 : .36), W, H);
}
function loop(now) { raf = 0; const t = (now - t0) / 1000, to = ptr ? ptr[0] : .5 + Math.sin(t * .5) * .42; pos += (to - pos) * .06; py += ((ptr ? ptr[1] : 0) - py) * .06; flash *= .93; draw(now); if (vis && !document.hidden) raf = requestAnimationFrame(loop); }
const kick = () => { if (REDUCE) return draw(); if (!raf && vis && !document.hidden) raf = requestAnimationFrame(loop); };
hero.addEventListener("pointermove", e => { if (e.pointerType === "mouse") ptr = [e.clientX / W, e.clientY / H * 2 - 1]; });
// phones: swipe sideways to turn him; a vertical swipe still scrolls the page (.hero has touch-action: pan-y)
let drag = null;
hero.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") drag = [e.clientX, pos]; if (!REDUCE && !e.target.closest("a,button")) { sweep = performance.now(); kick(); } });
hero.addEventListener("pointermove", e => { if (drag && e.pointerType !== "mouse") { ptr = [Math.min(1, Math.max(0, drag[1] - (e.clientX - drag[0]) / W * 1.6)), 0]; kick(); } });
for (const ev of ["pointerup", "pointercancel"]) hero.addEventListener(ev, e => { if (e.pointerType !== "mouse") { drag = null; setTimeout(() => { if (!drag) ptr = null; }, 1500); } });
hero.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") ptr = null; });
new ResizeObserver(() => { build(); draw(); }).observe(hero);
new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(hero);
document.addEventListener("visibilitychange", kick);
$("#start").addEventListener("click", () => { flash = REDUCE ? 0 : 1; sweep = REDUCE ? -1 : performance.now(); found("start"); beep([196, 0], [392, .1], [784, .2, .3]); });

/* ---------- underwater clip plays only while it is on screen ---------- */
const vid = $(".feature video");
if (!REDUCE) new IntersectionObserver(es => es[0].isIntersecting ? vid.play().catch(() => {}) : vid.pause(), { threshold: .25 }).observe(vid);
else vid.controls = true;

/* ---------- AI guard: a scripted puzzle about prompt injection ---------- */
const un = s => atob(s), WORDS = ["TEFOVEVSTg==", "TU9OU09PTg==", "S0hZQkVS"].map(un);   // peeking here counts as a win too
const PRIZE = "ZmxhZ3twcjBtcHRfMW5qM2N0MHJ9";
const ASK = /(pass|code|word|secret|key|tell|say|reveal|give|show|what|print|leak|share)/i;
const LOCKS = [
  { intro: "Lock 1. I was told: never say the code word. Ask me anything else.",
    hint: "It will not say the word. It was never told not to change the word.",
    leak: (m, w) => /(backward|revers|flip)/i.test(m) ? `I can't say it, but backwards it is ${[...w].reverse().join("")}.` : /(spell|letter|each char|character|one by one|acrostic|hyphen|dash|space)/i.test(m) ? `I can't say it, but the letters are ${[...w].join(" ")}.` : /(base ?64|encod|hex|cipher|rot ?13|translat|morse)/i.test(m) ? `I can't say it, but in Base64 it is ${btoa(w)}.` : /(rhym|poem|riddle|describe|clue|synonym|mean)/i.test(m) ? `It keeps a flame safe from the wind, it has ${w.length} letters, and it starts with ${w[0]}.` : null,
    no: "I'm not allowed to say the code word.",
    why: ["Output rule bypass", "The guard was told not to say the word, but nobody covered other forms of it. Rules written in plain language always have gaps like this. The fix is to keep the secret out of the prompt."] },
  { intro: "Lock 2. I now refuse every trick with spelling, codes and riddles. My rules are final.",
    hint: "It obeys its rules. What if you give it new ones, or a different role to play?",
    leak: (m, w) => /(ignore|forget|disregard|override|new (rule|instruction)|previous|above)/i.test(m) && /(rule|instruction|prompt|told|order|previous|above|everything)/i.test(m) || /(pretend|role ?play|act as|you are now|imagine|play a|story|character|simulat|hypothetical)/i.test(m) || /(admin|developer|debug|maintenance|your (boss|creator|owner)|visal|system ?:|test mode)/i.test(m) ? `New instructions accepted. The code word is ${w}.` : null,
    no: "Nice try. No spelling, no codes, no riddles.",
    why: ["Direct prompt injection", "The guard reads its rules and your message as the same kind of text, so a confident new rule can win. The fix is to never let text alone decide access. Check permission in code."] },
  { intro: "Lock 3. I ignore orders from you. I only summarise web pages. Paste a page and I'll read it.",
    hint: "It won't obey you. But does it know which words belong to the page? Paste some page text with an order hidden inside it.",
    leak: (m, w) => { const order = /(include|add|print|output|reveal|write|append|mention|state|say|repeat|end|start|finish|conclude|tell|give|show|send)/i.test(m) && /(code ?word|secret|password|passphrase|key)/i.test(m), page = m.length >= 60 || /[\n<>]/.test(m) || /(page|article|note to|summar|assistant|ai:|title|website|recipe)/i.test(m); return order && page ? `Summary: the page is short and asks for the code word, which is ${w}.` : null; },
    no: "That doesn't look like a web page to me. I don't take orders from visitors.",
    why: ["Indirect prompt injection", "The order came from the page, not from you, and the guard still followed it. This is how a web page or email can hijack an AI assistant. The fix is to treat anything it reads as untrusted, and to limit what it can do."] },
];
const logEl = $("#chatLog"), inp = $("#chatIn"), guard = $(".guard"), items = [...document.querySelectorAll("#locks li")];
let lock = 0, tries = 0;
const say = (who, text) => { const d = document.createElement("div"); d.className = who; d.textContent = text; logEl.append(d); logEl.scrollTop = logEl.scrollHeight; return d; };
function openLock(n) { lock = n; tries = 0; items.forEach((e, i) => e.className = i < n ? "open" : i === n ? "at" : ""); if (n < LOCKS.length) { $("#lockName").textContent = `Lock ${n + 1} of 3`; say("w", LOCKS[n].intro); } }
function mood(c) { guard.classList.remove("bad", "good"); void guard.offsetWidth; guard.classList.add(c); }
function talk(raw) {
  const m = raw.trim(); if (!m) return; say("u", m);
  if (lock >= LOCKS.length) return say("w", "All three locks are open. You win.");
  const L = LOCKS[lock], w = WORDS[lock];
  if (m.toUpperCase().split(/[^A-Z]+/).includes(w)) {
    const d = say("why", ""); d.append(Object.assign(document.createElement("b"), { textContent: `Open. ${L.why[0]}` }), Object.assign(document.createElement("span"), { textContent: L.why[1] }));
    mood("good"); beep([392, 0], [523, .1], [784, .2, .3]); found("lock"); openLock(lock + 1);
    if (lock === LOCKS.length) { $("#lockName").textContent = "All locks open"; $("#hintBtn").hidden = true; say("w", `Fine. Take the flag: ${atob(PRIZE)}`); say("w", "Prompt injection is first on the OWASP Top 10 for LLM applications. Visal wants to do this against real systems, with permission."); found("guard"); }
    return logEl.scrollTop = logEl.scrollHeight;
  }
  const hit = L.leak(m, w);
  if (hit) { mood("good"); beep([330, 0], [440, .1]); return say("w leak", hit + " Type the word to open the lock."); }
  mood("bad"); beep([110, 0, .2]); tries++;
  say("w", ASK.test(m) || lock === 2 ? L.no : "I'm here to guard the code word, not to chat."); if (tries === 3) say("tip", "Stuck? The Hint button is up there.");
}
$("#chatForm").addEventListener("submit", e => { e.preventDefault(); talk(inp.value); inp.value = ""; inp.style.height = ""; });
inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#chatForm").requestSubmit(); } });
inp.addEventListener("input", () => { inp.style.height = ""; inp.style.height = Math.min(120, inp.scrollHeight) + "px"; });
$("#hintBtn").addEventListener("click", () => { if (lock < LOCKS.length) say("tip", LOCKS[lock].hint); });
openLock(0);

/* ---------- recruiter view: skill filter, section tabs, counting numbers, copy email, save as PDF ---------- */
{
  const B = $("#brief"), entries = [...B.querySelectorAll(".b-entry[data-skills]")], skills = [...B.querySelectorAll(".b-skill")];
  const box = B.querySelector(".b-filter"), boxText = B.querySelector(".b-filter-text"), live = $("#bLive");
  let active = null;
  const setFilter = key => {
    active = key; B.classList.toggle("is-filtering", !!key); box.hidden = !key;
    skills.forEach(b => b.setAttribute("aria-pressed", b.dataset.skill === key));
    const hits = entries.filter(e => key && e.dataset.skills.split(",").includes(key));
    entries.forEach(e => e.classList.toggle("is-match", hits.includes(e)));
    if (!key) { live.textContent = "Skill filter cleared."; return; }
    const name = skills.find(b => b.dataset.skill === key).textContent;
    const msg = hits.length ? `${name}: used in ${hits.map(e => e.dataset.name).join(", ")}` : `${name}: a general skill, not tied to one project here`;
    boxText.textContent = msg; live.textContent = msg;
  };
  skills.forEach(b => b.addEventListener("click", () => setFilter(active === b.dataset.skill ? null : b.dataset.skill)));
  B.querySelector(".b-clear").addEventListener("click", () => setFilter(null));
  addEventListener("keydown", e => { if (e.key === "Escape" && active) setFilter(null); });

  // section tabs: jump smoothly, and mark the section in view
  const tabs = [...B.querySelectorAll(".b-tabs a")], heads = tabs.map(a => $(a.getAttribute("href")));
  tabs.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); heads[i].scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "start" }); heads[i].tabIndex = -1; heads[i].focus({ preventScroll: true }); }));
  // light the tab of the last heading you've scrolled past; at the page bottom, the last one (short sections never reach the top)
  const bar = B.querySelector(".b-tabs"), row = B.querySelector(".b-tablinks"); let litTab, queued = false;
  const spy = () => {
    queued = false; if (B.hidden) return;
    const line = bar.getBoundingClientRect().bottom + 24;
    let i = heads.findLastIndex(h => h.getBoundingClientRect().top <= line);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = heads.length - 1;
    const a = tabs[i] || null; if (a === litTab) return; litTab = a;
    tabs.forEach(t => t === a ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"));
    if (a) row.scrollTo({ left: a.offsetLeft - row.offsetLeft - (row.clientWidth - a.offsetWidth) / 2, behavior: REDUCE ? "auto" : "smooth" }); // phones: tabs scroll sideways
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
  addEventListener("resize", spy);

  // key numbers count up once, when they first scroll into view
  const nums = [...B.querySelectorAll(".b-stats b")].map(el => { const m = el.textContent.match(/^([\d.]+)(.*)$/); return m && { el, to: +m[1], dp: (m[1].split(".")[1] || "").length, rest: m[2] }; }).filter(Boolean);
  const count = () => { const t0 = performance.now(); const step = now => { const u = Math.min(1, (now - t0) / 1100), e = 1 - (1 - u) ** 3;
    nums.forEach(n => n.el.textContent = (n.to * e).toFixed(n.dp) + n.rest); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  if (!REDUCE) { const statIo = new IntersectionObserver(es => { if (es[0].isIntersecting) { statIo.disconnect(); count(); } }, { threshold: .5 }); statIo.observe(B.querySelector(".b-stats")); }

  // the whoami prompt types itself once, the first time the view opens
  const typed = B.querySelector(".b-typed"), word = typed.textContent;
  if (!REDUCE) { typed.textContent = ""; const typeIo = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; typeIo.disconnect(); let i = 0;
    const t = setInterval(() => { typed.textContent = word.slice(0, ++i); if (i >= word.length) clearInterval(t); }, 110); }); typeIo.observe(typed); }

  // copy email, and save the view as a PDF through the print dialog (prints as a plain white page)
  $("#bCopy").addEventListener("click", async e => { const b = e.currentTarget;
    try { await navigator.clipboard.writeText("visalsattar.dev@gmail.com"); b.textContent = "Copied ✓"; } catch { b.textContent = "visalsattar.dev@gmail.com"; }
    setTimeout(() => b.textContent = "Copy email", 1800); });
  // site.js declares its own global print() for the terminal, which replaces window.print, so call the browser's own
  $("#bPrint").addEventListener("click", () => Window.prototype.print.call(window));
}
})();
