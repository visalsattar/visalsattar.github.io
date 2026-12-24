/* The IDS pipeline as a 3D city. site.js loads this file lazily.
   It holds no scenario logic: it mirrors the on/hit/miss classes that play() in site.js sets on the
   2D nodes and arrows. The 2D pipeline stays in the DOM as the accessible version; if WebGL or this
   file fails, the 2D pipeline is simply left visible. */
import * as T from "/assets/vendor/three.min.js";

const wrap = document.querySelector(".pipe-wrap"), canvas = wrap.querySelector(".city"), tags = wrap.querySelector(".tags");
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SMALL = matchMedia("(max-width:640px)").matches;
const CY = 0x19d9f2, RED = 0xff2b4e;
const on = id => document.getElementById(id).classList;

const r = new T.WebGLRenderer({ canvas, antialias: true });
r.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1.5 : 1.75));
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.3;
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
const s = new T.Scene(); s.background = new T.Color(0x0b0618); s.fog = new T.Fog(0x150a2a, 28, 62);
const cam = new T.PerspectiveCamera(30, 1, .1, 200);
s.add(new T.HemisphereLight(0x9fdcff, 0x0a1420, 1.5));
const sun = new T.DirectionalLight(0xe4f8ff, 2.7); sun.position.set(-9, 18, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14 }); sun.shadow.bias = -.0008; s.add(sun);
const rim = new T.DirectionalLight(0xff3f8a, 1.1); rim.position.set(9, 6, -14); s.add(rim);

let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .45, metalness: .3, ...o });
const G = (c, i = 1) => new T.MeshStandardMaterial({ color: 0x061016, emissive: c, emissiveIntensity: i, roughness: .4, toneMapped: false });
const add = (g, m, x = 0, y = 0, z = 0, p = s, shadow = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; p.add(o); return o; };
const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 32) => new T.CylinderGeometry(a, b, h, n);
// soft glow sprites stand in for a bloom pass, which is too slow on phones
const glowTex = (() => { const k = document.createElement("canvas"); k.width = k.height = 64; const x = k.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.35, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(k); })();
const glow = (c, size, p, x = 0, y = 0, z = 0, a = .8) => { const o = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false })); o.scale.set(size, size, 1); o.position.set(x, y, z); p.add(o); return o; };

/* ---------- ground and skyline ---------- */
add(new T.PlaneGeometry(160, 120), M(0x0a0f1e, { roughness: .8 })).rotation.x = -Math.PI / 2;
const grid = new T.GridHelper(160, 160, 0x174a63, 0x122840); grid.position.y = .01; grid.material.transparent = true; grid.material.opacity = .6; s.add(grid);
{
  const win = () => { const k = document.createElement("canvas"); k.width = 64; k.height = 128; const x = k.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 64, 128);
    for (let j = 6; j < 122; j += 11) for (let i = 6; i < 56; i += 11) if (R() < .4) { x.globalAlpha = .35 + R() * .65; x.fillStyle = ["#ffc46b", "#ff4fa3", "#38d8ee", "#38d8ee", "#a97bff"][Math.floor(R() * 5)]; x.fillRect(i, j, 6, 6); }
    return new T.CanvasTexture(k); };
  const m4 = new T.Matrix4(), per = SMALL ? 26 : 46, unit = box(1, 1, 1).translate(0, .5, 0), edge = new T.EdgesGeometry(unit).attributes.position, pts = [], cols = [], col = new T.Color();
  for (let t = 0; t < 4; t++) {
    const im = new T.InstancedMesh(unit, M(0x141c33, { emissive: 0xffffff, emissiveMap: win(), emissiveIntensity: .9 }), per);
    for (let i = 0; i < per; i++) {
      // a ring of towers behind and beside the pipeline, open towards the camera
      const a = Math.PI * (-.06 + R() * 1.12), d = 17 + R() * 18, x = Math.cos(a) * d * 1.2, z = -Math.sin(a) * d * .8 - 1.5, h = 1 + R() * R() * 8, w = .8 + R() * 1.1;
      m4.makeScale(w, h, w).setPosition(x, 0, z); im.setMatrixAt(i, m4);
      if (R() < .4) { col.set([0xff3d9a, 0x9a6bff, 0x25e0f5][Math.floor(R() * 3)]); for (let e = 0; e < edge.count; e++) { pts.push(x + edge.getX(e) * w * 1.01, edge.getY(e) * h * 1.005, z + edge.getZ(e) * w * 1.01); cols.push(col.r, col.g, col.b); } }
    }
    s.add(im);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts, 3)); g.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
  s.add(new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .85 })));
}

/* ---------- stations ---------- */
const S = {
  "n-cap": { at: [-9.6, 0], w: 2.7, top: 4.1, name: "Capture", sub: "Scapy + Npcap" },
  "n-feat": { at: [-4.6, 0], w: 3, top: 2.4, name: "Features", sub: "78 per flow" },
  "n-rf": { at: [1.8, -5.4], w: 3, top: 2.8, name: "Random Forest", sub: "known patterns" },
  "n-ae": { at: [1.4, 0], w: 3, top: 2.7, name: "Autoencoder", sub: "anomaly score" },
  "n-rule": { at: [.9, 4.9], w: 3, top: 2.6, name: "Rate rule", sub: "connections per second" },
  "n-dash": { at: [8.4, 0], w: 3.4, top: 4, name: "Dashboard", sub: "alerts" },
};
const live = [];   // per-frame animations
for (const [id, d] of Object.entries(S)) {
  const g = d.g = new T.Group(); g.position.set(d.at[0], 0, d.at[1]); s.add(g);
  add(box(d.w, .36, d.w), M(0x1a2a48), 0, .18, 0, g);
  d.edge = G(CY, .35); add(box(d.w + .14, .07, d.w + .14), d.edge, 0, .1, 0, g, false);
  d.halo = glow(CY, d.w * 2.6, g, 0, .3, 0, 0); d.lamp = null;
  const t = d.tag = document.createElement("div"); t.className = "tag3d"; t.append(Object.assign(document.createElement("b"), { textContent: d.name }), Object.assign(document.createElement("span"), { textContent: d.sub })); tags.append(t);
}
{ const g = S["n-cap"].g; add(box(1.5, 1.2, 1.5), M(0x2b5a78), 0, .95, 0, g); for (const y of [.75, 1.05, 1.32]) add(box(1.1, .07, .04), G(CY), 0, y, .77, g, false);
  add(cyl(.06, .1, 1.8, 12), M(0x8fdbe8), 0, 2.4, 0, g); const d = new T.Group(); d.position.y = 2.7; g.add(d);
  add(new T.SphereGeometry(.75, 32, 16, 0, 7, 0, 1.15), M(0xd2f0f6, { side: T.DoubleSide }), 0, .05, -.3, d).rotation.x = Math.PI / 2; add(new T.SphereGeometry(.1, 12, 8), G(RED), 0, .95, 0, d, false); glow(RED, .9, d, 0, .95, 0);
  live.push(t => d.rotation.y = t * .8); }
{ const g = S["n-feat"].g, b = new T.InstancedMesh(box(.13, 1, .22).translate(0, .5, 0), M(0x22b8d4, { emissive: 0x0a5a70, emissiveIntensity: .8 }), 78), m = new T.Matrix4(), ph = Array.from({ length: 78 }, () => R() * 6.28); g.add(b);
  live.push(t => { const k = on("n-feat").contains("on") ? 1.5 : .7; ph.forEach((p, i) => { m.makeScale(1, .3 + k * (.5 + .5 * Math.sin(t * 2.6 + p)), 1).setPosition((i % 13 - 6) * .2, .36, (Math.floor(i / 13) - 2.5) * .38); b.setMatrixAt(i, m); }); b.instanceMatrix.needsUpdate = true; }); }
{ const g = S["n-rf"].g; S["n-rf"].mats = [];
  [[-.85, -.7, 1], [.1, -.95, 1.25], [.95, -.5, .95], [-.45, .2, 1.35], [.55, .35, 1.1], [-1, .85, .8], [.2, 1, .95]].forEach(([x, z, k], i) => { add(cyl(.05 * k, .09 * k, .5 * k, 7), M(0x7a5540), x, .36 + .25 * k, z, g);
    const m = M(i % 2 ? 0x17b489 : 0x109470, { flatShading: true, emissive: 0x064434, emissiveIntensity: .6 }); S["n-rf"].mats.push(m); for (const j of [0, 1, 2]) add(new T.ConeGeometry((.44 - .1 * j) * k, .55 * k, 7), m, x, .36 + (.65 + .32 * j) * k, z, g); }); }
{ const g = S["n-ae"].g; S["n-ae"].mats = [1, .72, .42, .72, 1].map((h, i) => { const m = M(i === 2 ? 0xb98cff : 0x7a5be0, { emissive: 0x4a2bb0, emissiveIntensity: i === 2 ? 1.4 : .5 }); add(box(.24, h * 1.75, h * 1.75), m, (i - 2) * .52, 1.4, 0, g); return m; }); }
{ const g = S["n-rule"].g, m = M(0xffb020, { emissive: 0x5a3500, emissiveIntensity: .5 }); S["n-rule"].mats = [m];   // speed gauge
  const a = new T.Mesh(new T.TorusGeometry(1.05, .16, 12, 48, Math.PI), m); a.position.y = 1; a.castShadow = true; g.add(a);
  for (let i = 0; i <= 6; i++) { const q = Math.PI * i / 6; add(box(.06, .22, .06), G(i > 4 ? RED : CY), Math.cos(Math.PI - q) * .78, 1 + Math.sin(q) * .78, .05, g, false).rotation.z = Math.PI / 2 - q; }
  const n = new T.Group(); n.position.set(0, 1, .12); g.add(n); add(box(.07, .85, .05), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .5 }), 0, .4, 0, n); add(cyl(.14, .14, .14), M(0xffffff), 0, 0, 0, n).rotation.x = Math.PI / 2; add(box(2.3, .2, .5), M(0x3a2c10), 0, .5, 0, g);
  let v = 1.1; live.push((t, dt) => { const c = on("n-rule"), to = c.contains("hit") ? -1.35 : c.contains("on") ? .75 : 1.1; v += (to - v) * Math.min(1, dt * 5); n.rotation.z = v + Math.sin(t * 9) * (c.contains("hit") ? .05 : .015); }); }
let screen; { const g = S["n-dash"].g; g.rotation.y = SMALL ? -.7 : .15; add(cyl(.1, .16, .8, 12), M(0x8fdbe8), 0, .7, -.2, g); add(box(3.2, 2.1, .16), M(0x26405e), 0, 2.05, -.1, g);
  const k = document.createElement("canvas"); k.width = 512; k.height = 336; const x = k.getContext("2d"), tex = new T.CanvasTexture(k); tex.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(2.96, 1.9), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 2.05, -.01, g, false);
  let last = -1; screen = (t, al) => { if (t - last < .08 && t > last) return; last = t; x.fillStyle = "#07131f"; x.fillRect(0, 0, 512, 336); x.fillStyle = "#19d9f2"; x.font = "600 30px Oxanium,Arial"; x.fillText("Live traffic", 22, 46); x.strokeStyle = al ? "#ff4d6a" : "#19d9f2"; x.lineWidth = 6; x.beginPath();
    for (let i = 0; i <= 46; i++) { const u = i / 46, y = 150 + Math.sin(u * 12 + t * 3) * 14 + Math.sin(u * 31 + t * 5) * 8 - (al ? 80 * Math.exp(-(((u - .72) * 9) ** 2)) : 0); i ? x.lineTo(22 + u * 468, y) : x.moveTo(22, y); } x.stroke();
    x.fillStyle = "#12657a"; for (let i = 0; i < 12; i++) { const h = 22 + 18 * (1 + Math.sin(i * 1.7 + t * 2)); x.fillRect(22 + i * 22, 304 - h, 15, h); }
    x.fillStyle = al ? "#ff2b4e" : "#103a33"; x.fillRect(306, 230, 184, 74); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "700 34px Oxanium,Arial"; x.fillText(al ? "ALERT" : "OK", 398, 279); x.textAlign = "left"; tex.needsUpdate = true; }; }

/* ---------- pipes and packets ---------- */
const P = id => new T.Vector3(S[id].at[0], .5, S[id].at[1]);
const curve = (a, b) => { const p = P(a), q = P(b), m = (p.x + q.x) / 2; return p.z === q.z ? new T.LineCurve3(p, q) : new T.CubicBezierCurve3(p, new T.Vector3(m, .5, p.z), new T.Vector3(m, .5, q.z), q); };
const DET = ["n-rf", "n-ae", "n-rule"], pg = box(.32, .32, .32);
const E = [["n-cap", "n-feat", "a1"], ...DET.map(d => ["n-feat", d, "a2"]), ...DET.map(d => [d, "n-dash", "a3"])].map(([a, b, arrow]) => {
  const c = curve(a, b), mat = M(0x0a2a38, { emissive: 0x0b7f95, emissiveIntensity: .9, toneMapped: false }); add(new T.TubeGeometry(c, 60, .085, 8), mat, 0, 0, 0, s, false);
  const n = 5, pm = G(CY), pk = Array.from({ length: n }, (_, i) => { const o = add(pg, pm, 0, 0, 0, s, false); o.userData = { p: i / n, g: glow(CY, 1.5, o) }; return o; });
  return { a, b, arrow, c, mat, pm, pk, f: 0 };
});
const cC = new T.Color(CY), cR = new T.Color(RED), cD = new T.Color(0x33415c), tmp = new T.Color(), v3 = new T.Vector3();
// which colour a pipe carries, read from the 2D pipeline's classes
const flow = e => { const act = on(e.arrow).contains("on"); if (e.arrow !== "a3") return [act, replayOrFlood() && act ? cR : cC]; const c = on(e.a); return [act && c.contains("on") && !c.contains("miss"), c.contains("hit") ? cR : cC]; };
const replayOrFlood = () => document.querySelector('.scen [aria-pressed="true"]');

/* ---------- camera: drag to turn, gentle sway otherwise ---------- */
let az = .44, el = .56, taz = az, tel = el, drag = null, W = 0, H = 0, dist = 26, wasTall = null;
function size() { W = wrap.clientWidth; H = wrap.clientHeight; if (!W || !H) return; r.setSize(W, H, false); cam.aspect = W / H; const tall = W / H < 1.25; dist = tall ? 41 : W / H > 1.5 ? 27 : 36;
  if (tall !== wasTall) { wasTall = tall; taz = az = tall ? -.98 : .44; tel = el = tall ? .72 : .56; }   // on phones, look down the line instead of across it
  s.fog.near = dist + 2; s.fog.far = dist + 36; cam.updateProjectionMatrix(); kick(); }
canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, az: taz, el: tel }; try { canvas.setPointerCapture(e.pointerId); } catch {} });
canvas.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x; taz = Math.max(-1.5, Math.min(1.5, drag.az - dx * .006)); if (e.pointerType === "mouse") tel = Math.max(.22, Math.min(1.1, drag.el + (e.clientY - drag.y) * .004)); if (Math.abs(dx) > 40) dispatchEvent(new CustomEvent("found", { detail: "city" })); kick(); });
for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => drag = null);
canvas.addEventListener("keydown", e => { const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!k) return; e.preventDefault(); taz = Math.max(-1.5, Math.min(1.5, taz + k[0])); tel = Math.max(.22, Math.min(1.1, tel + k[1])); dispatchEvent(new CustomEvent("found", { detail: "city" })); kick(); });

let prev = 0, time = 0, seen = true, raf = 0;
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; if (!REDUCE) time += dt; const t = time;
  az += (taz - az) * (REDUCE ? 1 : Math.min(1, dt * 6)); el += (tel - el) * (REDUCE ? 1 : Math.min(1, dt * 6)); const a = az + (REDUCE || drag ? 0 : Math.sin(t * .35) * .07);
  cam.position.set(Math.sin(a) * Math.cos(el) * dist - .4, Math.sin(el) * dist, Math.cos(a) * Math.cos(el) * dist); cam.lookAt(-.4, 1.5, -1.4);
  live.forEach(f => f(t, dt));
  for (const e of E) { const [act, c] = flow(e); e.f += ((act ? 1 : 0) - e.f) * (REDUCE ? 1 : Math.min(1, dt * 5)); e.pm.emissive.lerp(c, REDUCE ? 1 : .15); e.mat.emissive.copy(cD).lerp(c, .25 + .75 * e.f).multiplyScalar(.25 + .75 * e.f);
    e.pk.forEach(o => { const u = (o.userData.p + t * .22) % 1; e.c.getPointAt(u, o.position); o.position.y += .2; o.rotation.set(t * 2, t * 3, 0); const k = (.35 + .65 * e.f) * (e.arrow === "a3" && !act && e.f < .1 ? 0 : 1); o.scale.setScalar(Math.max(.001, k * Math.min(1, u * 8, (1 - u) * 8))); o.userData.g.material.color.copy(e.pm.emissive); o.userData.g.material.opacity = .7 * e.f; }); }
  let alert = false;
  for (const [id, d] of Object.entries(S)) { const c = on(id), hit = c.contains("hit"), miss = c.contains("miss"), act = c.contains("on"); tmp.copy(hit ? cR : miss ? cD : cC); d.edge.emissive.lerp(tmp, REDUCE ? 1 : .12); const i = hit ? 1 + .25 * Math.sin(t * 9) : act && !miss ? 1 : .35; d.edge.emissiveIntensity += (i - d.edge.emissiveIntensity) * (REDUCE ? 1 : .15);
    d.halo.material.color.copy(d.edge.emissive); d.halo.material.opacity += ((hit ? .75 : act && !miss ? .3 : 0) - d.halo.material.opacity) * (REDUCE ? 1 : .12); d.tag.classList.toggle("hit", hit); d.tag.classList.toggle("miss", miss); d.tag.classList.toggle("on", act);
    const sub = hit ? "alert" : miss ? "no alert" : d.sub; if (d.tag.lastChild.textContent !== sub) d.tag.lastChild.textContent = sub; if (id === "n-dash" && act) alert = true;
    v3.set(d.at[0], d.top, d.at[1]).project(cam); d.tag.style.transform = `translate(-50%,-100%) translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px)`; }
  screen(t, alert); r.render(s, cam);
  if (!REDUCE && seen && !document.hidden) raf = requestAnimationFrame(frame);
}
function kick() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); }
new IntersectionObserver(es => { seen = es[0].isIntersecting; kick(); }).observe(wrap);
document.addEventListener("visibilitychange", kick);
new ResizeObserver(size).observe(wrap);
if (REDUCE) new MutationObserver(kick).observe(wrap.querySelector(".pipe"), { subtree: true, attributes: true, attributeFilter: ["class"] });
canvas.addEventListener("webglcontextlost", () => wrap.classList.remove("is-3d"));
wrap.classList.add("is-3d"); canvas.hidden = false; size();
