/* Every pixel art scene on the page, drawn in code, so day and night share one drawing: first the room at the
   top, then the small scenes for the sections.
   Everything is a function of time, which lets it stop, resume or show a still at any moment. */
(() => {
const cv = document.querySelector("#room"); if (!cv && !document.querySelector("canvas[data-scene]")) return;   // a writeup has a small scene but no room
const X = cv?.getContext("2d"), root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* every colour is a [day, night] pair */
const P = {
  sky1: ["#7fb6dc", "#14203f"], sky2: ["#a3cde6", "#1d2d55"], sky3: ["#c8e2ec", "#2c3f6b"], sky4: ["#e9f1e6", "#435480"],
  orb: ["#fff3c4", "#f1f3e2"], orb2: ["#ffe08a", "#c9d0d2"], cloud: ["#ffffff", "#34456f"], star: ["#a3cde6", "#dfe7ff"],
  far: ["#9dbccb", "#1b2949"], near: ["#7499ac", "#121c36"], nearS: ["#668a9e", "#0e162c"], glass: ["#8fb0c0", "#1f2d50"], glassN: ["#a9c6d2", "#18233f"],
  lit: ["#f3efc9", "#ffd98a"],
  wall: ["#cddcd3", "#1c2422"], wallS: ["#c0d2c8", "#181f1d"], trim: ["#f4f3ea", "#5c6966"], trimS: ["#dcdfd3", "#46524f"],
  floor: ["#c79a6b", "#584a4f"], floorS: ["#b98a5c", "#4d4147"], floorL: ["#d4aa7c", "#62535a"],
  rug: ["#4f8c78", "#2c5653"], rugL: ["#6ba48f", "#386661"], rugD: ["#417864", "#244846"],
  wood: ["#9a6a45", "#5d4543"], woodL: ["#b5835a", "#74564f"], woodD: ["#7a5136", "#453437"],
  metal: ["#5a6a74", "#3a4855"], metalL: ["#84959e", "#546472"], dark: ["#2a343c", "#18212b"],
  paper: ["#fbf8ee", "#a9b3b8"], paperS: ["#e3dfd0", "#8a959c"], red: ["#d9614f", "#c65a50"], yellow: ["#ecc158", "#c9a550"], blue: ["#5d8fc4", "#4d78a8"],
  leaf: ["#4e9360", "#2f6350"], leafL: ["#73b378", "#447d62"], pot: ["#c97b57", "#8a5a50"],
  hair: ["#2b2422", "#1b181d"], hairL: ["#463936", "#2c272e"], skin: ["#d9a273", "#b98866"], skinS: ["#bf8559", "#99694f"],
  hood: ["#2f8064", "#2f7f68"], hoodS: ["#23644e", "#215f50"], hoodL: ["#439b7c", "#439a80"], jean: ["#3f5370", "#2f3f59"], jeanS: ["#324360", "#25334a"], shoe: ["#f0ece0", "#a5adb4"],
  cat: ["#ffffff", "#dfe5ea"], catS: ["#d5dbdf", "#a9b4bf"], pink: ["#eda3a0", "#cc8c90"], ink: ["#27313a", "#141b24"],
  sea1: ["#9fd3d8", "#1d3f57"], sea2: ["#7fbfcb", "#193750"], sea3: ["#63a9bb", "#152f47"], sea4: ["#4c93a9", "#12283d"], sand: ["#dcc596", "#5a5a58"], sandS: ["#c9b080", "#4b4c4d"],
};
// the small scenes have no lamp, so their nights are a little brighter
const BRIGHT = { dark: "#3b4a50", hair: "#332c33", hairL: "#4a4048", metal: "#4f5f6b", metalL: "#7a8c9d", paper: "#c3ccd0", red: "#e0705f", yellow: "#d6b058", blue: "#5a88bb", leaf: "#3a7a60", leafL: "#549272" };
const SCREEN = { bg: "#10212b", line: "#1c3947", bar: "#5cc3a0", bar2: "#3b8f7b", bad: "#f0705c", text: "#a9d9cb" };   // a screen looks the same by day and by night
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pairs = Object.entries(P).map(([k, v]) => [k, hex(v[0]), hex(v[1])]);
let C = {}, CS = {}, night = 0;
const mix = n => { const tone = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * n))})`; for (const [k, a, b] of pairs) { C[k] = tone(a, b); CS[k] = BRIGHT[k] ? tone(a, hex(BRIGHT[k])) : C[k]; } };

const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const ease = u => u * u * (3 - 2 * u), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let W = 0, H = 0, ox = 0, G = 0, win, back, g = X;
const r = (x, y, w, h, c) => { g.fillStyle = C[c] || c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const art = (rows, x, y, map, flip) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = map[row[flip ? row.length - 1 - i : i]]; if (c) r(x + i, y + j, 1, 1, c); } });

/* ---------- things that only change with the theme ---------- */
function paintBack() {
  back = Object.assign(document.createElement("canvas"), { width: W, height: H }); g = back.getContext("2d");
  r(0, 0, W, G, "wall"); for (let x = ox % 12 - 12; x < W; x += 12) r(x, 0, 6, G, "wallS");
  r(0, G - 16, W, 1, "trimS"); r(0, G - 15, W, 11, "trim"); for (let x = ox % 18 - 18; x < W; x += 18) r(x, G - 13, 1, 8, "trimS");
  r(0, G - 4, W, 4, "trimS");
  r(0, G, W, H - G, "floor"); for (let y = G, j = 0; y < H; y += 6, j++) { r(0, y, W, 1, "floorS"); r(0, y + 1, W, 1, j ? "floor" : "floorL"); for (let x = (j * 23) % 41 - 41; x < W; x += 41) r(x, y, 1, 6, "floorS"); }
  // lamp light on the wall and floor: three soft steps with dotted edges, painted before the furniture
  if (night > 0) { const lx = ox + 155, ly = G - 22; g.fillStyle = "#ffcf85"; g.globalAlpha = .075 * night;
    for (const R of [50, 35, 21]) for (let y = Math.max(0, ly - R); y < Math.min(H, ly + R); y++) for (let q = Math.max(0, lx - R); q < Math.min(W, lx + R); q++) if ((R - Math.hypot(q - lx, y - ly)) / 5 > bayer(q, y)) g.fillRect(q, y, 1, 1);
    g.globalAlpha = 1; }
  // light from the window falls on the floor
  g.globalAlpha = .3 - night * .16; for (let j = 0; j < 22; j++) for (const k of [0, 1]) r(win.x + 4 + k * (win.w / 2) + j, G + 1 + j, win.w / 2 - 8, 1, "sky4"); g.globalAlpha = 1;
  // rug
  const ry = G + 11; for (let j = 0; j < 15; j++) { const e = Math.abs(j - 7), c = Math.round(Math.sqrt(1 - (e / 8) ** 2) * 42); r(ox + 62 - c, ry + j, c * 2, 1, e > 5 ? "rugD" : e === 4 ? "rugL" : "rug"); }
  // window frame around a clear hole
  const { x, y, w, h } = win; r(x - 4, y - 4, w + 8, h + 8, "trimS"); r(x - 3, y - 3, w + 6, h + 6, "trim"); g.clearRect(x, y, w, h);
  r(x + w / 2 - 1, y, 3, h, "trim"); r(x + w / 2 + 1, y, 1, h, "trimS"); r(x, y + Math.round(h * .34), w, 2, "trim"); r(x - 7, y + h + 3, w + 14, 3, "trim"); r(x - 7, y + h + 6, w + 14, 1, "trimS");
  // plant on the sill
  r(x + 4, y + h - 4, 8, 7, "pot"); r(x + 3, y + h - 5, 10, 2, "pot"); art(["..l...L..", ".lL.l.lL.", "..ll.Lll.", "...lLll..", "....ll..."], x + 3, y + h - 10, { l: "leaf", L: "leafL" });
  // notice board over the desk
  const bx = ox + 110, by = win.y + 1; r(bx, by, 46, 27, "woodD"); r(bx + 1, by + 1, 44, 25, "woodL"); r(bx + 5, by + 4, 11, 9, "paper"); r(bx + 7, by + 7, 7, 1, "paperS"); r(bx + 7, by + 9, 5, 1, "paperS"); r(bx + 20, by + 5, 9, 9, "yellow"); r(bx + 33, by + 4, 8, 11, "paper"); r(bx + 35, by + 7, 4, 1, "blue"); r(bx + 35, by + 9, 4, 1, "blue"); r(bx + 35, by + 11, 2, 1, "blue"); r(bx + 9, by + 16, 9, 7, "blue"); r(bx + 24, by + 17, 11, 6, "paper"); r(bx + 26, by + 19, 7, 1, "red");
  for (const [a, b] of [[10, 4], [24, 5], [37, 4], [13, 16], [29, 17]]) r(bx + a, by + b, 1, 1, "red");
  // tea cabinet
  const t = ox + 2; r(t, G - 7, 26, 3, "woodL"); r(t + 1, G - 4, 24, 11, "wood"); r(t + 12, G - 3, 1, 9, "woodD"); r(t + 9, G, 2, 1, "yellow"); r(t + 14, G, 2, 1, "yellow"); r(t + 1, G + 7, 3, 2, "woodD"); r(t + 22, G + 7, 3, 2, "woodD");
  r(t + 5, G - 16, 9, 9, "metalL"); r(t + 5, G - 9, 9, 2, "metal"); r(t + 8, G - 18, 3, 2, "metal"); r(t + 14, G - 14, 3, 2, "metalL"); r(t + 2, G - 15, 2, 6, "dark"); r(t + 3, G - 16, 2, 1, "dark"); r(t + 3, G - 9, 2, 1, "dark");
  r(t + 19, G - 12, 5, 5, "red"); r(t + 19, G - 12, 5, 1, "paper");
  // wide screens show more of the room
  if (ox > 26) { const s = ox - 24; r(s - 22, G - 60, 34, 68, "woodD"); r(s - 20, G - 58, 30, 64, "wood"); for (let k = 0; k < 4; k++) { const y0 = G - 56 + k * 16; r(s - 19, y0, 28, 13, "woodD"); for (let i = 0; i < 8; i++) { const h2 = 8 + Math.floor(hash(k, i) * 4); if (hash(i, k + 9) > .18) r(s - 18 + i * 3, y0 + 13 - h2, 3 - (i % 3 === 2), h2, ["red", "blue", "yellow", "rugL", "paper"][Math.floor(hash(i + 3, k) * 5)]); } }
    const p = W - ox + 14; r(p - 6, G - 4, 13, 13, "pot"); r(p - 7, G - 6, 15, 3, "pot"); for (const [a, h2] of [[-7, 20], [-3, 29], [1, 34], [5, 26], [8, 17]]) { r(p + Math.round(a / 2), G - 6 - h2 * .6, 1, Math.round(h2 * .6), "leaf"); r(p + a - 3, G - 8 - h2, 7, 5, "leaf"); r(p + a - 2, G - 10 - h2, 5, 3, "leafL"); } }
  // desk
  const d = ox + 98; r(d, G - 7, 66, 3, "woodL"); r(d, G - 5, 66, 1, "wood"); r(d + 2, G - 4, 3, 13, "woodD"); r(d + 42, G - 4, 22, 13, "wood"); r(d + 43, G - 3, 20, 5, "woodL"); r(d + 43, G + 3, 20, 5, "woodL"); r(d + 51, G - 1, 4, 1, "woodD"); r(d + 51, G + 5, 4, 1, "woodD");
  r(d + 30, G - 11, 6, 4, "metal"); r(d + 25, G - 8, 16, 1, "metalL"); r(d + 14, G - 38, 38, 27, "dark"); r(d + 14, G - 12, 38, 1, "metal"); r(d + 5, G - 8, 9, 1, "metalL");
  r(d + 57, G - 24, 1, 16, "metal"); r(d + 54, G - 8, 7, 1, "metal"); r(d + 52, G - 28, 11, 5, "yellow"); r(d + 54, G - 30, 7, 2, "yellow"); r(d + 54, G - 23, 7, 1, "lit");
}

/* ---------- the view from the window ---------- */
const dither = (x0, x1, y, h, c) => { for (let j = 0; j < h; j++) for (let x = x0; x < x1; x++) if ((j + 1) / (h + 1) > bayer(x, y + j)) r(x, y + j, 1, 1, c); };
let sky;
function paintSky() {
  sky = Object.assign(document.createElement("canvas"), { width: win.w, height: win.h }); g = sky.getContext("2d"); const b = win.h / 4.4;
  ["sky1", "sky2", "sky3", "sky4"].forEach((c, i) => { r(0, Math.round(i * b), win.w, win.h, c); if (i) dither(0, win.w, Math.round(i * b) - 4, 4, c); });
  const oy = 10, thin = night > .5 && SEASON.today.event?.moon; for (let j = -6; j <= 6; j++) { const c = Math.round(Math.sqrt(42 - j * j)); r(18 - c, oy + j, thin && Math.abs(j) < 6 ? c + 4 - Math.round(Math.sqrt(30 - j * j)) : c * 2, 1, "orb"); }   // a new moon on the days that start with one
  if (night > .5 && !thin) { r(15, oy - 3, 3, 2, "orb2"); r(20, oy + 1, 2, 2, "orb2"); r(16, oy + 3, 2, 1, "orb2"); }
}
let birds = -9;
// the place, weather and lights of the day come from season.js; its colours are the day ones, so the night dims them here
const dim = h => night ? `rgb(${hex(h).map((v, i) => Math.round(v + ([27, 41, 73][i] - v) * .5 * night))})` : h, box = (x, y, w, h, c, a = 1) => { g.globalAlpha = a; r(win.x + x, win.y + y, Math.round(w), Math.round(h), c); g.globalAlpha = 1; };
function city(t) {
  const { x, y, w, h } = win; X.drawImage(sky, x, y); g = X; X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip();
  if (night > .3) for (let i = 0; i < 16; i++) if (Math.sin(t * .8 + i * 2) > -.6) r(x + hash(i) * w, y + hash(i, 2) * h * .5, 1, 1, "star");
  for (const [k, cy, v] of [[0, 9, .9], [40, 17, .6], [75, 6, .75]]) { const q = x + (k + t * v) % (w + 30) - 24; r(q + 3, y + cy, 12, 2, "cloud"); r(q, y + cy + 2, 20, 3, "cloud"); }
  for (let i = 0, q = -3; q < w; i++) { const bw = 7 + Math.floor(hash(i, 4) * 7), bh = Math.round(h * (.3 + hash(i, 5) * .3)); r(x + q, y + h - bh, bw, bh, "far"); q += bw; }
  for (let i = 0, q = -5; q < w; i++) {
    const bw = 11 + Math.floor(hash(i, 7) * 8), bh = Math.round(h * (.18 + hash(i, 8) * .34)), top = y + h - bh; r(x + q, top, bw, bh, "near"); r(x + q + bw - 2, top, 2, bh, "nearS"); if (SEASON.today.weather === "w") r(x + q, top, bw, 1, "cloud"); if (hash(i, 9) > .6) r(x + q + 4, top - 4, 1, 4, "near");
    // each light has its own bedtime, so the city keeps changing
    for (let a = 2; a < bw - 3; a += 3) for (let b = 3; b < bh; b += 4) { const s = hash(i * 31 + a, b), on = (s * 90 + t) % 90 < 52 * night; r(x + q + a, top + b, 1, 2, on ? "lit" : "glass"); }
    q += bw;
  }
  SEASON.landmark((a, b, c, d, e) => box(a, b, c, d, dim(e)), -1, h);
  // the wide block on the right keeps a fixed window pattern
  const bx = x + 45, by = y + h - 21; r(bx, by, 28, 21, "near"); r(bx + 26, by, 2, 21, "nearS"); r(bx + 20, by - 3, 1, 3, "near");
  [83, 60, 51, 86].forEach((row, j) => { for (let k = 0; k < 8; k++) r(bx + 2 + k * 3, by + 3 + j * 4, 1, 2, row >> (7 - k) & 1 ? (night > .5 ? "lit" : "glassN") : "glass"); });
  SEASON.lights(box, w - 33, h - 21, 28, t, night, 21); SEASON.flag(box, w - 29, h - 21, t); SEASON.air(box, w, h, t, night);
  const u = (t - birds) / 5; if (u < 1) for (const [a, b] of [[0, 0], [-7, 4], [-8, -4], [-15, 7], [-16, -7]]) { const q = x + a + u * (w + 24), f = Math.floor(t * 6 + a) % 2; r(q, y + 24 + b - u * 8, 2, 1, "ink"); r(q - 2, y + 24 + b - u * 8 - f, 2, 1, "ink"); r(q + 2, y + 24 + b - u * 8 - f, 2, 1, "ink"); }
  X.restore();
}

/* ---------- the person ---------- */
function person(x, foot, dir, o) {
  const f = (a, y, w, h, c) => r(dir > 0 ? x + a : x + 16 - a - w, foot + y, w, h, c), b = o.bob || 0;
  if (o.sit) { f(1, -8, 12, 2, "metal"); f(6, -6, 2, 5, "metal"); f(1, -1, 12, 1, "metal"); f(-2, -21, 2, 13, "metal"); f(4, -12, 11, 4, "jean"); f(12, -9, 4, 7, "jeanS"); f(12, -2, 5, 2, "shoe"); }
  else { const s = o.step; f(3 + [0, 3, 0, -2][s], -12, 4, 10, "jeanS"); f(3 + [0, 3, 0, -2][s], -2, 5, 2, "shoe"); f(8 + [0, -3, 0, 2][s], -12, 4, 10, "jean"); f(8 + [0, -3, 0, 2][s], -2, 5, 2, "shoe"); }
  f(2, -24 + b, 12, 13 - b, "hood"); f(2, -24 + b, 3, 13 - b, "hoodS"); f(5, -12, 9, 1, "hoodS"); f(1, -25 + b, 8, 3, "hoodS"); f(11, -21 + b, 1, 3, "shoe");
  // head
  f(2, -39 + b, 11, 2, "hair"); f(1, -37 + b, 14, 5, "hair"); f(5, -38 + b, 6, 1, "hairL"); f(1, -32 + b, 4, 5, "hair"); f(5, -33 + b, 10, 8, "skin"); f(5, -33 + b, 2, 2, "hair"); f(12, -33 + b, 3, 1, "hair"); f(4, -30 + b, 2, 3, "skinS"); f(6, -26 + b, 8, 1, "skinS");
  if (o.blink) { f(9, -29 + b, 2, 1, "skinS"); f(13, -29 + b, 1, 1, "skinS"); } else { f(9, -30 + b, 2, 2, "ink"); f(13, -30 + b, 1, 2, "ink"); } f(11, -27 + b, 2, 1, "skinS");
  // arm, and the cup when it is in the hand
  if (o.type !== undefined) { f(6, -21, 4, 6, "hoodL"); f(8, -18, 8, 3, "hoodL"); f(16, -18 + o.type, 3, 2, "skin"); f(13, -17 + (1 - o.type), 3, 2, "skinS"); }
  else if (o.cup !== undefined) { const u = Math.round(o.cup * 6); f(6, -21 + b, 4, 6, "hoodL"); f(8, -17 - u + b, 6, 3, "hoodL"); f(14, -17 - u + b, 2, 3, "skin"); f(15, -20 - u + b, 5, 5, "red"); f(15, -20 - u + b, 5, 1, "paper"); }
  else { const s = [0, 2, 0, -2][o.step]; f(6 + s / 2, -21 + b, 4, 6, "hoodL"); f(6 + s, -16 + b, 4, 3, "hoodL"); f(6 + s, -13 + b, 4, 2, "skin"); }
}

/* ---------- the cat ---------- */
const CAT = { w: "cat", s: "catS", p: "pink", k: "ink" };
const SIT = ["..........w...w.", "..........ww.ww.", "..........wpwpw.", ".........wwwwwww", ".........wkwwkww", ".........wwwpwww", "..........wwwww.", ".......wwwwwww..", "......wwwwwwww..", ".....wwwwwwwww..", ".....wwwwwwwww..", ".....swwwwwsww..", ".....swwwwwsww..", ".....sswwwwsww..", "......sswww.ww.."];
const WALK = ["............w...w.", "............ww.ww.", "............wpwpw.", "...........wwwwwww", "...........wkwwkww", "...wwwwwwwwwwwpwww", "..wwwwwwwwwwwwwww.", "..wwwwwwwwwwww....", "..swwwwwwwwwws....", "..sssswwwwsss....."];
const NAP = [".............w..w..", ".....wwwwww..wwwww.", "...wwwwwwwwwwwwwwww", "..wwwwwwwwwwwkkwkkw", ".wwwwwwwwwwwwwwpwww", ".swwwwwwwwwwwwwwww.", ".sswwwwwwwwwwwwsss.", "..sssssssssssssss.."];
// where the pointer is, in the squares of the picture under it. A cat looks at it, and when it is close the cat wakes up, hops and shows a heart
let hand = null, here = null; const GLOW = 26;
const point = (el, w, h) => { here = null; if (!hand || hand.el !== el || hand.until < performance.now()) return; const b = el.getBoundingClientRect(); here = { x: (hand.cx - b.left) / b.width * w, y: (hand.cy - b.top) / b.height * h }; };
const glow = Object.assign(document.createElement("canvas"), { width: GLOW * 2, height: GLOW * 2 });
{ const q = glow.getContext("2d"); q.fillStyle = "#ffe9a8"; for (const R of [GLOW, 18, 10]) { q.globalAlpha = .16; for (let y = 0; y < GLOW * 2; y++) for (let x = 0; x < GLOW * 2; x++) if ((R - Math.hypot(x - GLOW, y - GLOW)) / 4 > bayer(x, y)) q.fillRect(x, y, 1, 1); } }
const shine = () => { if (here) g.drawImage(glow, Math.round(here.x) - GLOW, Math.round(here.y) - GLOW); };
function cat(x, foot, dir, pose, t) {
  if (here) {
    const mid = x + 8, near = hand.touch || Math.abs(here.x - mid) < 16 && Math.abs(here.y - foot + 8) < 14; if (!near) hand.near = 0; else if (!hand.near) hand.near = t;
    if (pose === "sit" || near && pose === "nap") { pose = "sit"; dir = here.x < mid ? -1 : 1; }
    if (near) { const u = t - hand.near, y = Math.round(foot - 24 - Math.min(4, u * 6)); art([".h.h.", "hhhhh", ".hhh.", "..h.."], Math.round(mid) - 2, y, { h: "red" }); if (u < .7) foot -= Math.round(Math.abs(Math.sin(u * 9)) * 3); }
  }
  const fl = dir < 0;
  if (pose === "nap") { const up = Math.sin(t * 1.6) > .3 ? 1 : 0; art(NAP, x, foot - 8, CAT, fl); if (up) r(x + 6, foot - 8, 6, 1, "cat"); const z = t % 3; r(x + (fl ? -1 : 19) + z, foot - 12 - z * 3, 3, 1, "cat"); r(x + (fl ? 0 : 20) + z, foot - 11 - z * 3, 1, 1, "cat"); r(x + (fl ? -1 : 19) + z, foot - 10 - z * 3, 3, 1, "cat"); return; }
  const m = t % 4.3 < .16 ? { ...CAT, k: "catS" } : CAT, q = (a, y, w, h, c) => r(fl ? x + (pose === "sit" ? 16 : 18) - a - w : x + a, foot + y, w, h, c);
  if (pose === "sit") { const s = Math.floor(t * 1.4) % 4; art(SIT, x, foot - 15, m, fl); q(2, -2, 5, 2, "cat"); q(0, [-5, -6, -7, -6][s], 2, [4, 5, 6, 5][s], "cat"); q(0, [-5, -6, -7, -6][s], 2, 1, "catS"); return; }
  const s = Math.floor(t * 6) % 4; art(WALK, x, foot - 13 + (s % 2), m, fl);
  [[3, 0], [6, 2], [10, 1], [12, 3]].forEach(([a, k]) => { const st = (s + k) % 4; q(a + (st === 1 ? 1 : st === 3 ? -1 : 0), -4, 2, st === 2 ? 3 : 4, k % 2 ? "catS" : "cat"); }); q(1, -11, 2, 5, "cat"); q(0, -14 + (s % 2), 2, 4, "cat");
}

/* ---------- one minute in the room ---------- */
const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function draw(t) {
  point(cv, W, H); g = X; city(t); X.drawImage(back, 0, 0); g = X;
  const d = ox + 98, T = t % 64, foot = G + 9;
  // the computer watches the traffic; now and then it finds something
  const sx = d + 16, sy = G - 36, bad = t % 17 > 13; r(sx, sy, 34, 23, SCREEN.bg); r(sx + 2, sy + 2, 12, 1, SCREEN.text); for (const y of [7, 12, 17]) r(sx + 2, sy + y, 30, 1, SCREEN.line);
  const step = Math.floor(t * 3); for (let i = 0; i < 15; i++) { const k = step + i, hot = bad && i > 10 && i < 14, h = hot ? 13 + (k & 1) : 3 + Math.floor(hash(k) * 7); r(sx + 2 + i * 2, sy + 21 - h, 1, h, hot ? SCREEN.bad : i % 2 ? SCREEN.bar : SCREEN.bar2); }
  r(sx + 27, sy + 2, 5, 3, bad ? SCREEN.bad : SCREEN.bar); r(d + 50, G - 13, 1, 1, bad ? SCREEN.bad : SCREEN.bar);
  // steam from the kettle
  for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; X.globalAlpha = .7 * (1 - u); r(ox + 18 + Math.sin(t * 2 + i * 2) * 1.5, G - 17 - u * 10, 1, 2, "trim"); } X.globalAlpha = 1;
  // person: types, walks over for tea, drinks it at the window, walks back
  const seat = d - 16, tea = ox + 27, blink = t % 3.7 < .14, bob = Math.floor(t * 1.2) % 2; let me;
  const wk = Math.floor(t * 7) % 4;
  if (T < 24 || T >= 49) me = [seat, 1, { sit: 1, type: T % 6 > 4.6 ? 0 : Math.floor(t * 8) % 2, blink }];
  else if (T < 29) me = [seat + (tea - seat) * at(T, 24.3, 29), -1, { step: wk, bob: wk % 2, blink }];
  else if (T < 31) me = [tea, -1, { step: 0, cup: .1, blink }];
  else if (T < 44) { const u = (T - 31) % 4.2; me = [tea + 6, 1, { step: 0, cup: u > 2 ? Math.sin(Math.PI * at(u, 2, 4.2)) * .999 : 0, blink: blink || u > 2.6 && u < 3.6, bob: u > 2 ? 0 : bob }]; }
  else me = [tea + 6 + (seat - tea - 6) * at(T, 44, 49), 1, { step: wk, cup: .1, bob: wk % 2, blink }];
  if (T < 24 || T >= 49 || T < 29) { r(d + 2, G - 12, 5, 5, "red"); r(d + 2, G - 12, 5, 1, "paper"); }
  person(me[0], foot, me[1], me[2]);
  // the desk leg belongs in front of the knees
  if (me[2].sit) { r(d + 2, G - 4, 3, 13, "woodD"); r(d, G - 7, 16, 3, "woodL"); r(d, G - 5, 16, 1, "wood"); r(d + 5, G - 8, 9, 1, "metalL"); r(d + 5 + (me[2].type ? 2 : 5), G - 9, 3, 1, "skin"); }
  // cat
  const cf = G + 21, a = ox + 42, b = ox + 72;
  if (T < 10) cat(b, cf, 1, "sit", t); else if (T < 15) cat(b + (a - b) * at(T, 10, 15), cf, -1, "walk", t); else if (T < 38) cat(a, cf, T > 24 && T < 33 ? -1 : 1, "sit", t); else if (T < 43) cat(a + (b - a) * at(T, 38, 43), cf, 1, "walk", t); else cat(b, cf, 1, "nap", t);
  shine();
}

/* ---------- a small scene for each section ----------
   bg paints what only changes with size and theme, fg paints what moves. The drawings never carry information
   that is not also in the text next to them. */
const rooms = [];
{
let W = 0, H = 0, F = 0, c = 0;   // size, floor line and centre of the scene being drawn
const indoor = () => { r(0, 0, W, F, "wall"); for (let x = c % 10 - 10; x < W; x += 10) r(x, 0, 5, F, "wallS"); r(0, F - 3, W, 3, "trim"); r(0, F - 1, W, 1, "trimS"); r(0, F, W, H - F, "floor"); r(0, F, W, 1, "floorS"); r(0, F + 5, W, 1, "floorS"); };
const table = (x, w, h = 11) => { r(x, F + 4 - h, w, 2, "woodL"); r(x + 1, F + 6 - h, w - 2, 1, "woodD"); r(x + 2, F + 7 - h, 2, h - 3, "wood"); r(x + w - 4, F + 7 - h, 2, h - 3, "wood"); };
const bands = (names, h) => { const b = h / names.length; names.forEach((n, i) => { r(0, Math.round(i * b), W, H, n); if (i) dither(0, W, Math.round(i * b) - 4, 4, n); }); };
const orb = (x, y) => { for (let j = -6; j <= 6; j++) { const q = Math.round(Math.sqrt(42 - j * j)); r(x - q, y + j, q * 2, 1, "orb"); } if (night > .5) { r(x - 3, y - 3, 3, 2, "orb2"); r(x + 2, y + 1, 2, 2, "orb2"); } };
const stars = (h, t) => { if (night > .4) for (let i = 0; i < W / 9; i++) if (Math.sin(t * .8 + i * 2) > -.6) r(hash(i) * W, hash(i, 2) * h, 1, 1, "star"); };
const clouds = (t, h) => { for (const [k, y, v] of [[10, .16, 1.1], [90, .34, .7], [170, .1, .9]]) { const x = (k + t * v) % (W + 30) - 24; r(x + 3, h * y, 12, 2, "cloud"); r(x, h * y + 2, 20, 3, "cloud"); } };
const letter = (x, y, bad) => { r(x, y, 13, 9, "paper"); r(x, y + 8, 13, 1, "paperS"); for (let i = 0; i < 6; i++) { r(x + i, y + i * .7, 1, 1, "metal"); r(x + 12 - i, y + i * .7, 1, 1, "metal"); } r(x + 6, y + 4, 1, 1, bad ? "red" : "metal"); };
const corners = (x, y, w, h, k) => { for (const [a, b] of [[x, y], [x + w - 4, y], [x, y + h - 1], [x + w - 4, y + h - 1]]) r(a, b, 4, 1, k); for (const [a, b] of [[x, y], [x + w - 1, y], [x, y + h - 4], [x + w - 1, y + h - 4]]) r(a, b, 1, 4, k); };
const { bg: SB, line: SL, bar: OK, bar2: OK2, bad: BAD, text: ST } = SCREEN;
const hill = x => Math.round(F - 6 - x / W * H * .3 - Math.sin(x / W * 9 + 1) * 3);

// big letters for a board or a screen: each digit is one row of three squares
const FONT = { K: "55655", H: "55755", O: "75557", R: "65655", J: "11157", G: "74557", N: "75555", Q: "75571", I: "72227", F: "74644", M: "57755", P: "75744", E: "74647", L: "44447", 1: "26227", 2: "71747", 3: "71317", 4: "55711", 5: "74717", 6: "74757" };
const word = (s, x, y, k) => [...s].forEach((ch, i) => [...FONT[ch]].forEach((d, j) => { for (let b = 0; b < 3; b++) if (d & (4 >> b)) r(x + i * 8 + b * 2, y + j * 2, 2, 2, k); }));

const ART = {
  // a laptop with an aerial: packets drop in from the network
  cap: { min: [56, 40], bg: indoor, fg(t, s) {
    table(c - 25, 42); r(c - 20, F - 24, 24, 16, "dark"); r(c - 18, F - 22, 20, 12, SB); r(c - 23, F - 8, 30, 1, "metalL");
    for (let i = 0; i < 6; i++) { const h = s.on ? 2 + (Math.floor(t * 6) + i * 5) % 7 : 2; r(c - 17 + i * 3, F - 11 - h, 2, h, i % 2 ? OK : OK2); }
    r(c + 10, F - 9, 5, 2, "metal"); r(c + 12, F - 30, 1, 21, "metalL"); r(c + 9, F - 30, 7, 1, "metalL"); r(c + 10, F - 26, 5, 1, "metalL"); r(c + 12, F - 32, 1, 2, s.on && t % 1 < .5 ? "yellow" : "red");
    if (s.on) for (let i = 0; i < 4; i++) r(c - 16 + i * 5, 3 + (t * .7 + i / 4) % 1 * (F - 30), 3, 3, i % 2 ? "blue" : "yellow");
  } },
  // a cabinet with exactly 78 small drawers, one for each flow feature
  feat: { min: [56, 40], bg: indoor, fg(t, s) {
    r(c - 22, F - 30, 44, 34, "woodD"); r(c - 21, F - 29, 42, 32, "wood"); const lit = s.on ? Math.min(78, Math.floor((t - s.since) * 130)) : 0;
    for (let i = 0; i < 78; i++) r(c - 19 + i % 13 * 3, F - 26 + Math.floor(i / 13) * 5, 2, 4, i < lit ? (i * 7 + Math.floor(t * 2)) % 9 ? OK : "yellow" : "woodL");
  } },
  // a row of small trees: the Random Forest
  rf: { min: [56, 40], bg: indoor, fg(t, s) {
    [[-24, 17], [-9, 24], [7, 20], [21, 15]].forEach(([x, h], i) => { const q = c + x, b = F + 3; r(q - 4, b - 5, 9, 6, "pot"); r(q - 5, b - 6, 11, 2, "pot"); r(q, b - h + 5, 1, h - 10, "woodD");
      const sway = s.on && !s.miss ? Math.round(Math.sin(t * 2 + i)) : 0; for (const [a, y, w] of [[-4, 8, 9], [-3, 4, 7], [-1, 1, 4]]) { r(q + a + sway, b - h + y - 6, w, 4, "leaf"); r(q + a + 1 + sway, b - h + y - 6, w - 3, 1, "leafL"); }
      if (s.hit && i < 3) { r(q - 2, b - h + 1, 2, 2, "red"); r(q + 2, b - h - 2, 2, 2, "red"); } });
  } },
  // squeeze the signal small, then rebuild it: the Autoencoder
  ae: { min: [56, 40], bg: indoor, fg(t, s) {
    table(c - 26, 52, 8); [20, 14, 7, 14, 20].forEach((h, i) => { const x = c - 21 + i * 10; r(x, F - 6 - h, 4, h, "metalL"); r(x + 3, F - 6 - h, 1, h, "metal"); });
    for (let i = 0; i < 42; i++) r(c - 21 + i, F - 13 + (s.on ? Math.sin(i * .9 + t * 5) * (1 + Math.abs(i - 21) / 21 * 5) : 0), 1, 1, s.on && !s.miss ? "blue" : "metal");
  } },
  // a gauge that counts connections per second: the rate rule
  rule: { min: [56, 40], bg: indoor, fg(t, s) {
    const y = F - 5; r(c - 10, F - 4, 20, 7, "wood"); r(c - 12, F + 2, 24, 2, "woodD");
    for (let a = 0; a <= 24; a++) { const q = Math.PI * a / 24; for (const R of [19, 18, 17]) r(c - Math.cos(q) * R, y - Math.sin(q) * R, 1.4, 1.4, a > 17 ? "red" : a > 11 ? "yellow" : "leaf"); }
    s.v += ((s.hit ? .9 : s.on ? .3 : .06) - s.v) * (reduce.matches ? 1 : .3); const q = Math.PI * (s.v + (s.hit && !reduce.matches ? Math.sin(t * 14) * .015 : 0));
    for (let k = 0; k < 15; k++) r(c - Math.cos(q) * k, y - Math.sin(q) * k, 1.4, 1.4, "dark"); r(c - 2, y - 2, 4, 4, "metal");
  } },
  // the dashboard, with the cat on duty
  dash: { min: [56, 40], bg: indoor, fg(t, s) {
    const al = s.on; table(c - 27, 54); r(c - 25, F - 32, 36, 22, "dark"); r(c - 23, F - 30, 32, 18, SB); r(c - 9, F - 10, 5, 3, "metal"); r(c - 21, F - 28, 11, 1, ST); r(c + 1, F - 28, 6, 3, al ? BAD : OK2); r(c - 21, F - 22, 28, 1, SL);
    for (let i = 0; i < 14; i++) { const hot = al && i > 8 && i < 12, h = hot ? 9 + (Math.floor(t * 4) + i) % 3 : 2 + (Math.floor(t * 3) + i * 5) % 4; r(c - 21 + i * 2, F - 13 - h, 1, h, hot ? BAD : i % 2 ? OK : OK2); }
    const x = c + 14, y = F - 19, e = t % 4 < .15 ? 1 : 2; r(x + 1, y, 1, 2, "cat"); r(x + 6, y, 1, 2, "cat"); r(x, y + 2, 8, 5, "cat"); r(x + 1, y + 7, 7, 5, "cat"); r(x + 6, y + 8, 2, 4, "catS"); r(x + 1, y + 4, 1, e, "ink"); r(x + 5, y + 4, 1, e, "ink"); r(x + 3, y + 5, 1, 1, "pink"); r(x + 8, y + (al && t % .6 < .3 ? 6 : 8), 1, 4, "cat");
  } },
  // a diving robot shines its lamp along the sea floor; boxes appear on what the light touches
  sea: { min: [120, 74], bg() {
    bands(["sea1", "sea2", "sea3", "sea4"], F); g.globalAlpha = .1; for (let i = 0; i < 5; i++) for (let j = 0; j < F; j++) r(W * (.08 + i * .22) + j * .35, j, 7, 1, "paper"); g.globalAlpha = 1;
    r(0, F, W, H - F, "sand"); dither(0, W, F - 3, 3, "sand"); for (let i = 0; i < W / 7; i++) r(hash(i, 3) * W, F + 2 + hash(i, 4) * (H - F), 3, 1, "sandS");
    for (const [x, w, h] of [[.02, 18, 9], [.93, 20, 13]]) { r(W * x, F - h + 3, w, h, "metal"); r(W * x + 3, F - h, w - 7, 4, "metalL"); }
  }, fg(t) {
    for (const u of [.1, .5, .9]) for (let k = 0; k < 3; k++) for (let j = 0; j < 14 - k * 3; j++) r(W * u + k * 4 + Math.sin(j * .6 + t * 1.3 + k) * 1.5, F - j, 2, 1, j % 3 ? "leaf" : "leafL");
    const u = (1 - Math.cos(t * Math.PI * 2 / 32)) / 2, x = W * .08 + u * (W * .62), y = F - 45 + Math.sin(t * 1.3) * 2, lx = x + 30, things = [[.32, 6, 13], [.55, 9, 10], [.77, 12, 11]];
    g.globalAlpha = .22 + night * .06; for (let j = 0; j < F - y - 8; j++) { const w = 4 + j * .75; r(lx - w / 2 + j * .2, y + 14 + j, w, 1, "orb"); } g.globalAlpha = 1;
    // bottle, can and bag
    const [a, b, d] = things.map(k => Math.round(W * k[0])); r(a + 2, F - 11, 2, 3, "leafL"); r(a, F - 8, 6, 9, "leaf"); r(a + 1, F - 7, 1, 6, "leafL"); r(a, F - 5, 6, 2, "paper");
    r(b, F - 7, 8, 9, "red"); r(b, F - 8, 8, 1, "metalL"); r(b, F - 4, 8, 2, "paper"); r(d, F - 6, 12, 7, "paper"); r(d + 2, F - 9, 2, 3, "paper"); r(d + 8, F - 9, 2, 3, "paper"); r(d + 2, F - 2, 9, 2, "paperS");
    [a, b, d].forEach((q, i) => { if (Math.abs(q + 4 - lx - 5) < 17) corners(q - 4, F - 14, things[i][1] + 8, 18, "yellow"); });
    // robot
    r(x + 2, y + 2, 22, 11, "yellow"); r(x + 4, y, 18, 2, "yellow"); r(x + 2, y + 11, 22, 2, "pot"); r(x + 15, y + 3, 8, 6, "dark"); r(x + 17, y + 4, 4, 3, "blue"); r(x + 18, y + 4, 1, 1, "paper"); r(x + 24, y + 9, 5, 4, "metalL"); r(x + 29, y + 10, 3, 3, "orb"); r(x + 6, y + 13, 5, 2, "metal"); r(x + 15, y + 13, 5, 2, "metal"); const p = Math.floor(t * 8) % 2; r(x - 1, y + 5, 3, 3, "metal"); r(x - 2, y + (p ? 2 : 5), 1, p ? 9 : 3, "metalL");
    for (let i = 0; i < 4; i++) { const v = (t * .4 + i / 4) % 1; r(x + 1 + Math.sin(t * 2 + i) * 2, y - 2 - v * y, 2, 2, "sky4"); }
    const fx = W - (t * 6 + 20) % (W + 30) + 10, fy = H * .24 + Math.sin(t) * 2; r(fx, fy, 9, 5, "pot"); r(fx + 1, fy - 1, 5, 1, "pot"); r(fx + 9, fy + 1, 2, 3, "pot"); r(fx + 11, fy, 1, 5, "pot"); r(fx + 1, fy + 1, 1, 1, "ink");
  } },
  // the academy: a board in two scripts with a mind that lights up, a quiz on the laptop and a lock beside it
  school: { min: [120, 74], bg() {
    indoor(); r(c - 40, F - 58, 80, 38, "woodD"); r(c - 38, F - 56, 76, 34, "rugD"); r(c - 38, F - 56, 76, 1, "rug"); r(c - 36, F - 21, 72, 2, "woodL"); r(c - 28, F - 22, 5, 1, "paper"); r(c - 21, F - 22, 4, 1, "yellow");
    const big = (rows, x, y) => rows.forEach((row, j) => [...row].forEach((v, i) => { if (v === "#") r(x + i * 2, y + j * 2, 2, 2, "paper"); }));
    big(["#####", "...#.", "..#..", ".#...", "#####"], c - 32, F - 46); big([".#...", ".....", "...##", "....#", "....#", "...#.", "###.."], c + 22, F - 48);
    table(c - 28, 64, 9); r(c - 9, F - 20, 22, 15, "dark"); r(c - 7, F - 18, 18, 11, SB); r(c - 11, F - 5, 26, 1, "metalL");
    r(c - 24, F - 7, 12, 3, "red"); r(c - 23, F - 10, 11, 3, "blue"); r(c - 24, F - 13, 11, 3, "yellow"); for (const y of [6, 9, 12]) r(c - 21, F - y, 7, 1, "paper"); r(c + 18, F - 9, 5, 5, "red"); r(c + 23, F - 8, 1, 3, "red");
    for (const s of [-1, 1]) { const x = c + s * 57; if (x < 12 || x > W - 12) continue; r(x - 9, F - 44, 18, 48, "woodD"); r(x - 8, F - 43, 16, 46, "wood"); for (let k = 0; k < 3; k++) { r(x - 7, F - 41 + k * 15, 14, 12, "woodD"); for (let i = 0; i < 5; i++) { const h = 7 + Math.floor(hash(k + s, i) * 4); r(x - 7 + i * 3, F - 29 + k * 15 - h, 2, h, ["red", "blue", "yellow", "rugL", "paper"][Math.floor(hash(i + s, k + 5) * 5)]); } } }
  }, fg(t) {
    const x = c - 9, y = F - 46, k = Math.floor(t * 1.4) % 8; art(["....####.####....", "..##oooo#oooo##..", ".#oo##oo#oo##oo#.", ".#ooooo##ooooo#..", "#oo##ooo#ooo##oo#", "#ooooo#o#o#ooooo#", ".#o##oo##oo##oo#.", ".#ooooo.#ooooo#..", "..##oo##.##oo##..", "....##..#..##....", "........##......."], x, y, { "#": "pink", o: "red" });
    [[3, 2], [13, 2], [5, 5], [11, 5], [3, 7], [13, 7], [6, 1], [10, 1]].forEach(([a, b], i) => { if (i === k || i === (k + 3) % 8) r(x + a, y + b, 2, 2, "yellow"); });
    const n = Math.floor(t * .9) % 5; for (let i = 0; i < 3; i++) { r(c - 5, F - 16 + i * 3, 2, 2, i < n ? OK : SL); r(c - 1, F - 16 + i * 3, [9, 6, 8][i], 1, i < n ? ST : SL); }
    const h = n > 3 ? 0 : 2; r(c + 27, F - 13 - h, 1, 4 + h, "metalL"); r(c + 32, F - 13 - h, 1, 4, "metalL"); r(c + 27, F - 14 - h, 6, 1, "metalL"); r(c + 26, F - 10, 8, 6, "yellow"); r(c + 29, F - 8, 2, 2, "ink");
  } },
  // the inbox: letters are checked one by one, and the one on the hook is the phish
  mail: { min: [100, 62], bg() { indoor(); table(c - 42, 84, 13); r(c - 36, F - 40, 44, 28, "dark"); r(c - 34, F - 38, 40, 23, SB); r(c - 17, F - 12, 6, 3, "metal"); r(c - 22, F - 10, 16, 1, "metalL"); r(c + 15, F - 14, 18, 5, "woodD"); r(c + 16, F - 14, 16, 1, "wood"); },
  fg(t) {
    const k = Math.floor(t * .8) % 5; for (let i = 0; i < 4; i++) { const y = F - 36 + i * 5, bad = i === 2 && k >= 2; r(c - 32, y, 3, 3, i <= k ? bad ? BAD : OK : SL); r(c - 27, y + 1, 20 + hash(i, 6) * 10, 1, bad ? BAD : i <= k ? ST : SL); } if (k < 4) corners(c - 33, F - 38 + k * 5, 38, 7, OK2);
    r(c + 17, F - 17, 13, 3, "paper"); r(c + 18, F - 19, 13, 2, "paperS");
    const sw = Math.sin(t * 1.2) * 3; for (let j = 0; j < F - 38; j++) r(c + 23 + sw * j / (F - 38), j, 1, 1, "metalL"); const x = c + 17 + sw, y = F - 39; letter(x, y + 5, true); r(x + 6, y, 1, 6, "metal"); r(x + 3, y + 5, 4, 1, "metal"); r(x + 3, y + 3, 1, 2, "metal");
  } },
  // the same five letters tried with each shift in turn, until the letter counts fit English
  cipher: { min: [100, 62], bg() { indoor(); r(c - 47, F - 46, 50, 34, "woodD"); r(c - 45, F - 44, 46, 30, "rugD"); r(c - 45, F - 30, 46, 1, "rug"); table(c + 5, 42, 11); r(c + 9, F - 33, 34, 23, "dark"); r(c + 11, F - 31, 30, 18, SB); r(c + 23, F - 10, 6, 3, "metal"); r(c + 20, F - 8, 12, 1, "metalL"); },
  fg(t) { t %= 9;
    const k = Math.min(3, Math.floor(t / 1.6)), ok = k === 3; word("KHOOR", c - 41, F - 42, "paper"); word(["KHOOR", "JGNNQ", "IFMMP", "HELLO"][k], c - 41, F - 27, ok ? OK : "yellow");
    const want = [3, 5, 4, 13, 6, 3, 9, 5, 7, 2]; for (let i = 0; i < 10; i++) { const h = want[(i + 30 - (3 - k)) % 10]; r(c + 12 + i * 3, F - 14 - h, 2, h, ok ? OK : "blue"); r(c + 12 + i * 3, F - 15 - want[i], 2, 1, "yellow"); }
  } },
  // a leaked password is refused, a long one is let through
  password: { min: [100, 62], bg() { indoor(); table(c - 46, 92, 11); r(c - 42, F - 42, 56, 31, "dark"); r(c - 40, F - 40, 52, 26, SB); r(c - 17, F - 11, 6, 3, "metal"); r(c - 22, F - 8, 16, 1, "metalL"); },
  fg(t) { t %= 12;
    const weak = t < 5.5, u = weak ? t : t - 5.5, n = Math.min(weak ? 6 : 12, Math.floor(u * (weak ? 3 : 5))), done = u > 2.8, good = done && !weak, k = good ? OK : done ? BAD : ST;
    r(c - 39, F - 37, 50, 14, SL); if (weak) word("123456".slice(0, n), c - 37, F - 35, k); else for (let i = 0; i < n; i++) r(c - 37 + i * 4, F - 31, 2, 2, k);
    r(c - 37, F - 20, 46, 3, SL); r(c - 37, F - 20, done ? weak ? 8 : 46 : 0, 3, k);
    const x = c + 20, y = F - 11, up = good ? 0 : 4; r(x + 3, y - 24 - up, 14, 3, "metalL"); r(x + 3, y - 24 - up, 3, 11 + up, "metalL"); r(x + 14, y - 24 - up, 3, good ? 11 : 6, "metalL");
    r(x, y - 15, 20, 15, good ? "leaf" : done ? "red" : "yellow"); r(x, y - 2, 20, 2, "dark"); r(x + 8, y - 11, 4, 4, "ink"); r(x + 9, y - 8, 2, 4, "ink");
  } },
  // the Bureau's office: a page on three screen sizes, and a tractor in the field outside
  farm: { min: [100, 62], bg() { indoor(); table(c - 2, 48, 13); r(c + 4, F - 35, 28, 21, "dark"); r(c + 6, F - 33, 24, 16, "paper"); r(c + 15, F - 14, 6, 5, "metal"); r(c + 12, F - 10, 12, 1, "metalL"); r(c + 36, F - 19, 7, 10, "dark"); r(c + 37, F - 18, 5, 7, "paper"); },
  fg(t) {
    const x = c - 44, y = F - 41, w = 36, h = 30; r(x - 3, y - 3, w + 6, h + 6, "trim"); r(x, y, w, h, "sky2"); r(x, y + 9, w, h - 9, "sky3"); for (let j = -4; j <= 4; j++) { const q = Math.round(Math.sqrt(18 - j * j)); r(x + 27 - q, y + 7 + j, q * 2, 1, "orb"); }
    r(x, y + 15, w, 15, "leaf"); r(x, y + 14, 14, 2, "leafL"); for (let j = 0; j < 4; j++) for (let i = 0; i < w; i += 3) r(x + i + j % 2, y + 18 + j * 3, 2, 1, j % 2 ? "yellow" : "leafL");
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const q = x - 16 + t * 3 % (w + 30); r(q, y + 13, 9, 5, "red"); r(q + 1, y + 8, 5, 5, "dark"); r(q + 2, y + 9, 3, 3, "glass"); r(q + 7, y + 10, 1, 3, "metal"); r(q - 1, y + 15, 5, 5, "ink"); r(q + 1, y + 17, 1, 1, "paper"); r(q + 7, y + 17, 3, 3, "ink"); g.restore();
    r(x + w / 2, y, 1, h, "trim"); r(x - 4, y + h + 2, w + 8, 2, "trimS");
    r(c + 6, F - 33, 24, 3, "leaf"); const k = Math.floor(t * .7) % 4; for (let i = 0; i < 3; i++) r(c + 8 + i * 7, F - 27, 6, 5, i < k ? ["yellow", "blue", "red"][i] : "paperS"); r(c + 8, F - 20, 16, 1, "metalL"); r(c + 37, F - 18, 5, 1, "leaf"); r(c + 38, F - 16, 3, 2, k ? "yellow" : "paperS"); r(c + 38, F - 13, 3, 1, "metalL");
  } },
  // Warden in front of its vault: one lamp for each lock
  guard: { min: [84, 92], bg() {
    indoor(); const y = F - 40; for (let j = -31; j <= 31; j++) { const q = Math.round(Math.sqrt(31.5 * 31.5 - j * j)); r(c - q, y + j, q * 2, 1, "metal"); } for (let j = -27; j <= 27; j++) { const q = Math.round(Math.sqrt(27.5 * 27.5 - j * j)); r(c - q, y + j, q * 2, 1, "metalL"); }
    for (let i = 0; i < 12; i++) r(c + Math.cos(i * Math.PI / 6) * 24 - 1, y + Math.sin(i * Math.PI / 6) * 24 - 1, 3, 3, "metal"); r(c - 23, F - 84, 46, 9, "dark");
  }, fg(t, s) {
    const open = document.querySelectorAll("#locks .open").length, m = clock - s.moodAt < 1.2 ? s.mood : "", dx = m === "bad" && !reduce.matches ? Math.round(Math.sin(t * 24) * 2) : 0, y = F - 47 + (Math.floor(t * 1.1) % 2), x = c + dx;
    for (let i = 0; i < 3; i++) r(c - 17 + i * 13, F - 82, 8, 5, i < open ? OK : i === open ? "yellow" : "metal");
    r(x - 9, F + 1, 7, 4, "dark"); r(x + 2, F + 1, 7, 4, "dark"); r(x - 7, F - 6, 4, 8, "metal"); r(x + 3, F - 6, 4, 8, "metal");
    r(x - 13, y + 23, 26, 20, "blue"); r(x - 13, y + 40, 26, 3, "dark"); r(x - 3, y + 28, 6, 7, "yellow"); r(x - 1, y + 30, 2, 3, "dark"); r(x - 18, y + 24, 5, 14, "metal"); r(x + 13, y + 24, 5, 14, "metal"); r(x - 18, y + 38, 5, 3, "dark"); r(x + 13, y + 38, 5, 3, "dark");
    r(x - 4, y + 20, 8, 3, "metal"); r(x - 15, y, 30, 20, "paper"); r(x - 15, y + 18, 30, 2, "paperS"); r(x - 12, y + 3, 24, 13, SB); r(x, y - 6, 1, 6, "metal"); r(x - 1, y - 8, 3, 3, m === "bad" ? "red" : m === "good" ? "leafL" : "yellow");
    const look = m ? 0 : Math.round(Math.sin(t * .7) * 5), e = m === "bad" ? BAD : m === "good" ? OK : ST, shut = t % 4 < .15; r(x - 7 + look, y + (shut ? 9 : 7), 4, shut ? 1 : 5, e); r(x + 3 + look, y + (shut ? 9 : 7), 4, shut ? 1 : 5, e); if (m === "bad") { r(x - 8, y + 5, 5, 1, e); r(x + 3, y + 5, 5, 1, e); }
  } },
  // the writeups: an open notebook, and somebody asleep next to it
  write: { min: [104, 62], bg() { indoor(); table(c - 48, 96, 14); r(c - 36, F - 45, 26, 19, "woodD"); r(c - 35, F - 44, 24, 17, "paper"); for (let i = 0; i < 6; i++) r(c - 32 + i * 3, F - 31 - [2, 3, 2, 9, 11, 3][i], 2, [2, 3, 2, 9, 11, 3][i], i > 2 && i < 5 ? "red" : "blue"); r(c + 35, F - 26, 1, 15, "metal"); r(c + 32, F - 11, 7, 1, "metal"); r(c + 30, F - 30, 11, 5, "yellow"); r(c + 32, F - 32, 7, 2, "yellow"); if (night > 0) { g.globalAlpha = .1 * night; for (let j = 0; j < 14; j++) r(c + 30 - j, F - 25 + j, 11 + j * 2, 1, "#ffcf85"); g.globalAlpha = 1; } },
  fg(t) {
    r(c - 42, F - 13, 34, 3, "woodD"); r(c - 41, F - 16, 16, 4, "paper"); r(c - 24, F - 16, 16, 4, "paper"); r(c - 25, F - 15, 1, 4, "paperS"); const k = t % 9; for (let i = 0; i < 2; i++) { r(c - 39, F - 15 + i * 2, clamp(k * 3 - i * 12, 0, 11), 1, "metal"); r(c - 22, F - 15 + i * 2, clamp(k * 3 - 24 - i * 12, 0, 11), 1, "metal"); } r(c - 6, F - 11, 9, 1, "yellow"); r(c + 3, F - 11, 1, 1, "ink"); cat(c + 5, F - 10, 1, "nap", t);
  } },
  // the quest: six flags on the way up, one for each step in the list below it. The first time the map is in view, the walk to the current step plays once. The step comes from site.js
  path: { min: [200, 74], bg() {
    bands(["sky1", "sky2", "sky3", "sky4"], H * .8); orb(Math.round(W * .06) + 8, 15);
    for (let x = 0; x < W; x++) { const y = Math.round(H * .5 - x / W * 12 - Math.sin(x * .05) * 5 - Math.sin(x * .021 + 2) * 6); r(x, y, 1, H, "far"); } for (let x = 0; x < W; x++) { const y = hill(x); r(x, y, 1, H, "leaf"); r(x, y, 1, 2, "leafL"); if (x % 4 < 3) r(x, y + 5, 1, 3, "floorL"); if (hash(x) > .93) r(x, y + 12 + hash(x, 2) * 8, 2, 1, "leafL"); }
    for (let i = 0; i < 6; i++) { const x = Math.round(W * (i + .9) / 6), y = hill(x); r(x, y - 7, 2, 8, "woodD"); r(x - 4, y - 14, 10, 6, "rug"); r(x - 3, y - 18, 8, 5, "rugL"); r(x - 1, y - 21, 4, 3, "rug"); }
  }, fg(t, s) {
    stars(H * .4, t); clouds(t, H * .5);
    if (s.start === undefined && s.el.getBoundingClientRect().top < innerHeight * .6) s.start = t;
    const go = reduce.matches ? 99 : s.start === undefined ? 0 : t - s.start, u = clamp((go - .4) / (1 + step * 1.5), 0, 1), now = step - 1, end = Math.round(W * Math.min(now, 5) / 6) + 21, x = Math.round(-18 + (end + 18) * u), walk = u > 0 && u < 1;
    for (let q = 0; q < x + 8; q++) if (q % 4 < 3) r(q, hill(q) + 5, 1, 3, "yellow");
    for (let i = 0; i < 6; i++) { const f = Math.round(W * i / 6) + 10, y = hill(f), up = clamp((x + 12 - f) / 14, 0, 1), k = i > now ? "metalL" : i === now ? "yellow" : "leafL", top = y - 8 - Math.round(14 * up);
      r(f, y - 22, 1, 23, "dark"); for (let q = 0; q < 11; q++) r(f + 1 + q, top + Math.round(Math.sin(q * .7 - t * 3) * (q / 11)), 1, 7, k);
      if (i === 5) { const p = Math.floor(t * 2) % 2; r(f - 1, y - 27, 3, 3, "yellow"); r(f, y - 28 - p, 1, 5 + p * 2, "yellow"); r(f - 2 - p, y - 26, 5 + p * 2, 1, "yellow"); } }
    const st = walk ? Math.floor(t * 7) % 4 : 0; person(x, hill(x + 8) + 4, 1, { step: st, bob: walk ? st % 2 : Math.floor(t * 1.2) % 2, blink: t % 3.7 < .14 }); cat(x - 32, hill(x - 24) + 5, 1, walk ? "walk" : "sit", t);
  } },
  // the degree on the wall, and the cap that came with it
  edu: { min: [84, 54], bg() {
    indoor(); r(c - 36, F - 40, 36, 27, "woodD"); r(c - 34, F - 38, 32, 23, "paper"); r(c - 26, F - 34, 16, 1, "metal"); for (const y of [30, 27]) r(c - 29, F - y, 22, 1, "paperS"); r(c - 21, F - 23, 6, 6, "red"); r(c - 20, F - 22, 4, 4, "yellow");
    table(c + 5, 34, 12); r(c + 9, F - 12, 26, 4, "blue"); r(c + 11, F - 16, 23, 4, "red"); for (const y of [11, 15]) r(c + 12, F - y, 20, 1, "paper");
    r(c + 14, F - 21, 17, 5, "dark"); r(c + 9, F - 24, 27, 3, "dark"); r(c + 15, F - 26, 15, 2, "dark"); r(c + 22, F - 25, 2, 1, "yellow");
  }, fg(t) { const q = Math.round(Math.sin(t * 1.6)); r(c + 34, F - 23, 1, 4, "yellow"); r(c + 34 + q, F - 19, 1, 3, "yellow"); r(c + 33 + q, F - 16, 3, 2, "yellow"); } },
  // the certificate I have, and the book for the exam that is still ahead
  cert: { min: [84, 43], bg() {
    indoor(); r(c - 37, F - 32, 36, 25, "metal"); r(c - 35, F - 30, 32, 21, "paper"); r(c - 27, F - 27, 16, 1, "blue"); for (const y of [24, 21]) r(c - 31, F - y, 24, 1, "paperS"); for (let i = 0; i < 4; i++) r(c - 27 + i * 4, F - 16, 3, 3, ["blue", "red", "yellow", "leaf"][i]); table(c + 5, 34, 10);
  }, fg(t, s) {
    if (s.hot) for (let i = 0; i < 4; i++) { const p = Math.floor(t * 5 + i * 2) % 4; if (p < 2) { const [a, b] = [[-39, 34], [0, 31], [-40, 10], [0, 8]][i]; r(c + a - p, F - b, 1 + p * 2, 1, "yellow"); r(c + a, F - b - p, 1, 1 + p * 2, "yellow"); } }
    r(c + 9, F - 8, 26, 2, "red"); r(c + 10, F - 12, 12, 4, "paper"); r(c + 22, F - 12, 12, 4, "paper"); r(c + 22, F - 12, 1, 4, "paperS"); for (const y of [11, 9]) { r(c + 12, F - y, 8, 1, "metalL"); r(c + 24, F - y, 8, 1, "metalL"); }
    const u = t % 6; if (u < .7) r(c + 28 - u * 17, F - 14 - Math.sin(u / .7 * Math.PI) * 4, 6, 1, "paper");
  } },
  // the tools: a rack on the wall, a laptop at work and a box for the rest
  tools: { min: [84, 54], bg() {
    indoor(); r(c - 34, F - 42, 68, 14, "woodD"); r(c - 33, F - 41, 66, 12, "woodL"); r(c - 27, F - 39, 2, 8, "metal"); r(c - 29, F - 40, 6, 3, "metal"); r(c - 12, F - 39, 3, 4, "red"); r(c - 11, F - 35, 1, 5, "metal"); r(c + 4, F - 39, 7, 7, "metal"); r(c + 6, F - 37, 3, 3, "woodL"); r(c + 10, F - 33, 4, 2, "metal"); r(c + 24, F - 39, 3, 8, "blue"); r(c + 23, F - 39, 5, 2, "metal");
    table(c - 38, 76, 12); r(c - 32, F - 25, 28, 17, "dark"); r(c - 30, F - 23, 24, 13, SB); r(c - 35, F - 9, 34, 1, "metal");
    r(c + 8, F - 18, 24, 10, "red"); r(c + 8, F - 14, 24, 1, "woodD"); r(c + 18, F - 15, 4, 3, "yellow"); r(c + 14, F - 22, 12, 2, "metal"); r(c + 14, F - 21, 2, 3, "metal"); r(c + 24, F - 21, 2, 3, "metal");
  }, fg(t) { const k = t % 7; for (let i = 0; i < 4; i++) { const w = clamp((k - i) * 16, 0, [14, 18, 10, 16][i]); r(c - 28, F - 21 + i * 3, w, 1, i % 2 ? OK2 : OK); if (k >= i && k < i + 1) r(c - 27 + w, F - 21 + i * 3, 2, 1, OK); } } },
  // the letter box: post arrives, and the cat keeps an eye on it
  post: { min: [110, 78], bg() {
    bands(["sky1", "sky2", "sky3", "sky4"], F); orb(Math.round(W * .82), 15); for (let i = 0, q = -4; q < W; i++) { const w = 11 + Math.floor(hash(i, 17) * 9), h = Math.round(F * (.2 + hash(i, 18) * .32)); r(q, F - h, w, h, "far"); for (let a = 2; a < w - 3; a += 4) for (let b = 4; b < h - 2; b += 5) if (hash(i * 9 + a, b) < .3 + night * .25) r(q + a, F - h + b, 2, 2, night > .5 ? "lit" : "near"); q += w + 1; }
    r(0, F - 6, W, 6, "leaf"); dither(0, W, F - 9, 3, "leaf"); r(0, F, W, H - F, "metalL"); r(0, F, W, 1, "trimS"); for (let x = c % 24; x < W; x += 24) r(x, F + 1, 1, H, "metal");
    const x = c - 30; r(x, F - 44, 2, 49, "dark"); r(x - 3, F - 50, 8, 7, "lit"); r(x - 4, F - 52, 10, 2, "dark"); r(x - 3, F + 3, 8, 2, "dark"); r(c + 2, F - 6, 4, 11, "woodD"); if (night > 0) { g.globalAlpha = .11 * night; for (const R of [24, 15]) for (let j = -R; j < R; j++) { const q = Math.round(Math.sqrt(R * R - j * j)); r(x + 1 - q, F - 46 + j, q * 2, 1, "lit"); } g.globalAlpha = 1; }
  }, fg(t, s) {
    stars(F * .6, t); clouds(t, F); const u = s.hot ? (t - s.hotAt) % 3.6 : t % 12, k = clamp(u / 2.6, 0, 1); if (u < 2.8) { const a = 1 - ease(k); letter(c - 4 + a * W * .55, F - 23 - Math.sin(a * 2.4) * 22, false); }
    r(c - 9, F - 26, 26, 20, "red"); r(c - 7, F - 28, 22, 2, "red"); r(c - 9, F - 8, 26, 2, "pot"); r(c - 6, F - 22, 12, 2, "dark"); r(c - 5, F - 17, 9, 6, "paper"); r(c - 3, F - 15, 5, 1, "metal"); const up = u > 2.7 && u < 9; r(c + 17, F - (up ? 30 : 20), 1, up ? 12 : 2, "yellow"); r(c + 17, F - (up ? 30 : 20), 5, 3, "yellow"); cat(c + 25, F + 5, -1, "sit", t);
  } },
  // the detection system in one picture: traffic runs from the server to the gate, and the gate stops the bad packets
  ids: { min: [120, 56], bg() { indoor(); r(c - 54, F - 34, 20, 38, "dark"); for (let i = 0; i < 5; i++) r(c - 52, F - 32 + i * 7, 16, 5, "metal"); table(c + 26, 32, 10); r(c + 29, F - 27, 26, 18, "dark"); r(c + 31, F - 25, 22, 14, SB); r(c + 39, F - 9, 6, 3, "metal"); r(c - 34, F - 11, 62, 2, "metal"); },
  fg(t, s) {
    for (let i = 0; i < 5; i++) { r(c - 40, F - 30 + i * 7, 2, 1, Math.sin(t * 5 + i * 2) > 0 ? OK : OK2); r(c - 50, F - 30 + i * 7, 7, 1, "metalL"); }
    let hit = false; const v = s.hot ? .5 : .28; for (let i = 0; i < 6; i++) { const n = t * v + i / 6, u = n % 1, bad = (Math.floor(n) * 6 + i) % 4 === 1, x = c - 34 + u * 58; if (bad && x > c - 2) { if (u < .72) { hit = true; r(x - (x - c + 2) * 2, F - 14 - (u - .55) * 60, 3, 3, "red"); } } else r(x, F - 14, 3, 3, bad ? "red" : i % 2 ? "blue" : "leafL"); }
    r(c - 2, F - 30, 12, 9, hit ? "red" : "leaf"); r(c - 1, F - 21, 10, 4, hit ? "red" : "leaf"); r(c + 1, F - 17, 6, 3, hit ? "red" : "leaf"); r(c + 3, F - 28, 2, 8, "paper"); r(c, F - 25, 8, 2, "paper"); r(c + 3, F - 14, 2, 18, "dark");
    for (let i = 0; i < 9; i++) { const h = hit && i > 5 ? 9 : 2 + (Math.floor(t * 3) + i * 5) % 5; r(c + 33 + i * 2, F - 12 - h, 1, h, hit && i > 5 ? BAD : i % 2 ? OK : OK2); }
  } },
  // the CV: a page that writes itself
  cv: { min: [64, 46], bg() { indoor(); table(c - 28, 56, 8); }, fg(t, s) {
    const k = s.hot ? 9 : t % 9, y = F - 38 - (s.hot ? Math.round(Math.abs(Math.sin((t - s.hotAt) * 5)) * 2) : 0); r(c - 13, y, 26, 34, "paperS"); r(c - 14, y, 26, 33, "paper"); r(c - 11, y + 3, 7, 7, "blue"); r(c - 9, y + 4, 3, 3, "skin"); r(c - 9, y + 4, 3, 1, "hair"); r(c - 10, y + 7, 5, 3, "hood"); r(c - 2, y + 4, 11, 2, "ink"); r(c - 2, y + 8, 8, 1, "metalL");
    for (let i = 0; i < 6; i++) r(c - 11, y + 13 + i * 3, clamp((k - i * .8) * 22, 0, [20, 17, 19, 12, 18, 14][i]), 1, i % 3 ? "metalL" : "leaf");
    r(c + 17, F - 9, 6, 5, "red"); r(c + 23, F - 8, 1, 3, "red"); r(c + 17, F - 9, 6, 1, "paper");
  } },
  // the short version for recruiters: a checklist that ticks itself off, and me saying hello
  hire: { min: [64, 46], bg() { indoor(); r(c + 2, F - 40, 25, 33, "woodD"); r(c + 4, F - 37, 21, 28, "paper"); r(c + 10, F - 42, 9, 4, "metal"); }, fg(t, s) {
    const k = s.hot ? 4 : Math.floor(t * .9) % 7; for (let i = 0; i < 4; i++) { const y = F - 33 + i * 6; r(c + 6, y, 4, 4, i < k ? "leaf" : "paperS"); if (i < k) { r(c + 7, y + 2, 1, 1, "paper"); r(c + 8, y + 1, 1, 1, "paper"); } r(c + 12, y + 1, [11, 8, 10, 7][i], 1, "metal"); }
    person(c - 24, F + 4, 1, { step: 0, cup: s.hot ? .6 : 0, bob: Math.floor(t * 1.2) % 2, blink: t % 3.7 < .14 });
  } },
  // the work: me at the desk, with the detection system on the screen. It finds something now and then, and when you point at it
  work: { min: [64, 46], bg() { indoor(); table(c - 14, 45, 16); r(c - 11, F - 13, 9, 1, "metalL"); r(c + 12, F - 15, 7, 3, "metal"); r(c, F - 37, 31, 22, "dark"); r(c + 2, F - 35, 27, 18, SB); r(c + 4, F - 33, 10, 1, ST); for (const y of [29, 24, 19]) r(c + 4, F - y, 23, 1, SL); }, fg(t, s) {
    const bad = s.hot || t % 9 > 6, n = Math.floor(t * 3);
    for (let i = 0; i < 12; i++) { const hit = bad && i > 7 && i < 11, h = hit ? 10 + (n + i) % 3 : 2 + Math.floor(hash(n + i) * 6); r(c + 4 + i * 2, F - 18 - h, 1, h, hit ? BAD : i % 2 ? OK : OK2); } r(c + 23, F - 34, 4, 2, bad ? BAD : OK);
    person(c - 30, F + 4, 1, { sit: 1, type: !s.hot && t % 6 > 4.6 ? 0 : Math.floor(t * 8) % 2, blink: t % 3.7 < .14 });
  } },
  // writeup 1: three machines push a flood through the firewall, and the web server cannot keep up
  flood: { min: [116, 80], bg() {
    indoor(); for (const y of [54, 34, 14]) { r(c - 57, F - y + 12, 26, 2, "woodL"); r(c - 57, F - y + 14, 26, 1, "woodD"); r(c - 53, F - y, 18, 11, "dark"); r(c - 55, F - y + 11, 22, 1, "metalL"); }
    for (const [a, b] of [[F - 62, F - 30], [F - 18, F + 3]]) for (let y = a, j = 0; y < b; y += 4, j++) { r(c - 15, y, 13, 4, "red"); r(c - 15, y + 3, 13, 1, "woodD"); r(c - 15 + (j % 2 ? 3 : 8), y, 1, 3, "woodD"); }
    r(c - 17, F - 64, 17, 3, "metal"); r(c - 16, F - 31, 15, 2, "metal"); r(c - 16, F - 18, 15, 2, "metal");
  }, fg(t) {
    for (const [i, y] of [54, 34, 14].entries()) { r(c - 51, F - y + 2, 14, 7, SB); for (let k = 0; k < 3; k++) r(c - 50, F - y + 3 + k * 2, 3 + (Math.floor(t * 5) + k * 3 + i) % 8, 1, BAD); }
    for (let i = 0; i < 42; i++) { const u = (t * .55 + hash(i, 61)) % 1, from = F - [48, 28, 8][i % 3], gate = F - 27 + hash(i, 62) * 6; let x, y; if (u < .4) { x = c - 34 + u / .4 * 20; y = from + (gate - from) * ease(u / .4); } else { x = c - 14 + (u - .4) / .6 * 40; y = gate + Math.sin(i) * (u - .4) * 9; } r(x, y, 3, 2, i % 5 ? "red" : "yellow"); }
    const q = Math.floor(t * 9) % 2, x = c + 27 + q; r(x, F - 56, 28, 60, "dark"); r(x + 1, F - 55, 26, 58, "metal"); r(x + 3, F - 52, 22, 15, SB);
    for (let i = 0; i < 10; i++) { const h = i < 3 ? 2 : Math.min(12, 7 + (Math.floor(t * 6) + i * 5) % 6); r(x + 4 + i * 2, F - 38 - h, 1, h, i < 3 ? OK : BAD); }
    for (let j = 0; j < 5; j++) { const y = F - 33 + j * 7; r(x + 3, y, 22, 5, "dark"); r(x + 5, y + 2, 9, 1, "metalL"); r(x + 19, y + 2, 2, 1, (Math.floor(t * 8) + j) % 3 ? BAD : "yellow"); r(x + 22, y + 2, 2, 1, (Math.floor(t * 6) + j) % 2 ? BAD : "dark"); }
    for (let i = 0; i < 4; i++) { const u = (t * .45 + i / 4) % 1; g.globalAlpha = .6 * (1 - u); r(x + 6 + i * 5 + Math.sin(t * 2 + i) * 2, F - 58 - u * 12, 2, 2, "metalL"); } g.globalAlpha = 1;
  } },
  // writeup 2: nobody is at the desk, but the computer calls the same server on a timer, three tries each time, and never gets in
  beacon: { min: [116, 80], bg() {
    indoor(); table(c - 57, 40, 15); r(c - 43, F - 14, 6, 3, "metal"); r(c - 47, F - 11, 14, 1, "metalL"); r(c - 53, F - 36, 28, 22, "dark"); r(c - 51, F - 34, 24, 17, SB);
    r(c - 13, F - 14, 2, 12, "metal"); r(c - 24, F - 3, 13, 2, "metal"); r(c - 19, F - 1, 2, 4, "metal"); r(c - 23, F + 3, 10, 1, "metal");
    for (let j = -7; j <= 7; j++) { const w = Math.round(Math.sqrt(56 - j * j)); r(c - 39 - w, F - 54 + j, w * 2 + 1, 1, "dark"); } for (let j = -6; j <= 6; j++) { const w = Math.round(Math.sqrt(41 - j * j)); r(c - 39 - w, F - 54 + j, w * 2 + 1, 1, "paper"); }
    for (const [a, b] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) r(c - 39 + a, F - 54 + b, 1, 1, "ink");
    r(c - 20, F - 64, 42, 20, "woodD"); r(c - 19, F - 63, 40, 18, "paper"); r(c - 16, F - 49, 34, 1, "metalL");
    r(c + 30, F - 48, 26, 52, "dark"); r(c + 31, F - 47, 24, 50, "metal"); for (let j = 0; j < 3; j++) { r(c + 33, F - 44 + j * 6, 20, 4, "dark"); r(c + 35, F - 43 + j * 6, 8, 1, "metalL"); } r(c + 33, F - 24, 20, 24, "dark");
    r(c + 39, F - 20, 8, 2, "metalL"); r(c + 38, F - 18, 2, 5, "metalL"); r(c + 46, F - 18, 2, 5, "metalL"); r(c + 36, F - 13, 14, 10, "yellow"); r(c + 42, F - 10, 2, 4, "ink");
  }, fg(t) {
    const T = 5, k = t % T, n = Math.floor(t / T), a = k / T * Math.PI * 2 - Math.PI / 2; for (let i = 0; i < 6; i++) r(c - 39 + Math.cos(a) * i, F - 54 + Math.sin(a) * i, 1, 1, i ? "red" : "ink");
    for (let i = 0; i < 5; i++) r(c - 15 + i * 7, F - 58, 2, 9, i < n % 5 + 1 ? "red" : "paperS");
    for (let i = 0; i < 4; i++) r(c - 49, F - 32 + i * 4, [12, 7, 15, 9][i], 1, i === n % 4 && k < 1.2 ? BAD : OK2);
    for (let i = 0; i < 3; i++) { const u = (k - i * .4) / 2.2; if (u > 0 && u < 1) { const go = u < .55, v = go ? u / .55 : 1 - (u - .55) / .45; r(c - 24 + v * 51, F - 27, 4, 3, go ? "blue" : "red"); } }
    const hit = k > 1 && k < 2.3; for (let j = 0; j < 3; j++) { r(c + 47, F - 43 + j * 6, 2, 1, hit ? BAD : OK2); r(c + 50, F - 43 + j * 6, 2, 1, hit && Math.floor(t * 8) % 2 ? BAD : "dark"); }
    cat(c + 1, F + 7, 1, "nap", t);
  } },
  // the small picture on the recruiter page
  me: { min: [56, 56], bg: indoor, fg(t) { person(c - 18, F + 5, 1, { step: 0, cup: 0, bob: Math.floor(t * 1.2) % 2, blink: t % 3.7 < .14 }); cat(c + 7, F + 6, -1, "sit", t); } },
};

for (const el of document.querySelectorAll("canvas[data-scene]")) rooms.push({ el, X: el.getContext("2d"), art: ART[el.dataset.scene], node: el.closest(".node"), link: el.closest("a"), light: 0, v: .06, since: 0, moodAt: -9, mood: "", seen: false });
rooms.size = o => { const b = o.el.getBoundingClientRect(), D = devicePixelRatio || 1, [w, h] = o.art.min; if (!b.width || !b.height) return void (o.W = 0); const k = Math.max(1, Math.floor(Math.min(b.width * D / w, b.height * D / h))); o.W = o.el.width = Math.ceil(b.width * D / k); o.H = o.el.height = Math.ceil(b.height * D / k); o.bg = null; };
rooms.draw = (o, dt) => {
  if (!o.W) return; const keep = C; C = CS; W = o.W; H = o.H; F = H - (o.node ? 9 : Math.round(clamp(H * .14, 9, 16))); c = Math.floor(W / 2);
  if (!o.bg || o.bgNight !== night) { o.bg = Object.assign(document.createElement("canvas"), { width: W, height: H }); g = o.bg.getContext("2d"); o.art.bg(); o.bgNight = night; }
  g = o.X; g.drawImage(o.bg, 0, 0);
  if (o.node) { const k = o.node.classList; if (k.contains("on") && !o.on) o.since = reduce.matches ? clock - 9 : clock; o.on = k.contains("on"); o.hit = k.contains("hit"); o.miss = k.contains("miss"); }
  if (o.link) { const h = o.link.matches(":hover, :focus-visible"); if (h && !o.hot) o.hotAt = clock; o.hot = h && !reduce.matches; }
  point(o.el, W, H); o.art.fg(clock, o); shine();
  if (o.node) { const to = o.on ? o.miss ? .55 : 1 : 0; o.light = reduce.matches ? to : o.light + clamp(to - o.light, -dt * 4, dt * 4); g.globalAlpha = .42 * (1 - o.light); r(0, 0, W, H, "#0f1a26"); g.globalAlpha = 1; }
  C = keep;
};
addEventListener("quest", () => { rooms.find(o => o.art === ART.path).start = undefined; if (reduce.matches) still(); wake(); });   // a new step: walk again
document.querySelector(".guard")?.addEventListener("mood", e => { const o = rooms.find(o => o.art === ART.guard); o.mood = e.detail; o.moodAt = clock; wake(); if (reduce.matches) setTimeout(() => { o.mood = ""; wake(); }, 1200); });
}

/* ---------- size, theme, clock ---------- */
const themeNow = () => root.dataset.theme === "dark" ? 1 : 0, FRAME = 1 / 14;   // 14 pictures a second: enough for pixel art, light on a cheap phone
let clock = 3, last = 0, raf = 0, seen = !!cv, acc = 0;
function paint() { mix(night); if (W) { paintSky(); paintBack(); draw(clock); } }
function size() {
  if (!cv) return paint();
  const box = cv.getBoundingClientRect(), D = devicePixelRatio || 1; if (!box.width || !box.height) return void (W = 0);
  const s = Math.max(1, Math.floor(Math.min(box.width * D / 168, box.height * D / 116)));   // whole device pixels, so every square is the same size
  W = cv.width = Math.ceil(box.width * D / s); H = cv.height = Math.ceil(box.height * D / s);
  ox = Math.floor((W - 168) / 2); G = H - clamp(Math.round(H * .24), 28, 46);
  const h = clamp(G - 34 - 14, 44, 74); win = { x: ox + 14, w: 78, h, y: G - 34 - h };
  // the button over the window follows the drawing
  const b = document.querySelector("#windowBtn"), k = s / D; if (b) Object.assign(b.style, { left: win.x * k + "px", top: win.y * k + "px", width: win.w * k + "px", height: win.h * k + "px" });
  paint();
}
function frame(now) {
  raf = 0; const dt = Math.min(.1, (now - last) / 1000); last = now; clock += dt; acc += dt;
  if (acc >= FRAME) {
    const to = themeNow(), step = acc; acc = 0;
    if (night !== to) { night = to ? Math.min(1, night + step / .3) : Math.max(0, night - step / .3); paint(); } else if (seen && W) draw(clock);
    for (const o of rooms) if (o.seen) rooms.draw(o, step);
  }
  go();
}
function go() { if (!raf && !document.hidden && !reduce.matches && (seen || rooms.some(o => o.seen))) raf = requestAnimationFrame(frame); }
const still = () => { night = themeNow(); paint(); for (const o of rooms) rooms.draw(o, 0); };
const wake = () => { last = performance.now(); if (reduce.matches) still(); go(); };
night = themeNow(); size(); rooms.forEach(rooms.size); still(); wake();
if (cv) new ResizeObserver(size).observe(cv);
{
  const ro = new ResizeObserver(es => es.forEach(e => { const o = rooms.find(o => o.el === e.target); rooms.size(o); rooms.draw(o, 0); }));
  const io = new IntersectionObserver(es => { for (const e of es) if (e.target === cv) seen = e.isIntersecting; else rooms.find(o => o.el === e.target).seen = e.isIntersecting; wake(); });
  if (cv) io.observe(cv); for (const o of rooms) { ro.observe(o.el); io.observe(o.el); }
}
document.addEventListener("visibilitychange", wake); reduce.addEventListener("change", wake);
new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
if (document.querySelector(".pipe")) new MutationObserver(() => { if (reduce.matches) still(); }).observe(document.querySelector(".pipe"), { subtree: true, attributes: true, attributeFilter: ["class"] });
for (const type of ["pointermove", "pointerdown"]) addEventListener(type, e => {
  const box = !reduce.matches && e.target.closest?.("canvas,.view,.pic"), el = box && (box.matches("canvas") ? box : box.querySelector("canvas")), touch = e.pointerType !== "mouse"; if (touch && type === "pointermove") return;
  hand = el ? { el, cx: e.clientX, cy: e.clientY, touch, near: hand?.el === el && !touch ? hand.near : 0, until: touch ? performance.now() + 2500 : Infinity } : null;
}, { passive: true });
document.documentElement.addEventListener("pointerleave", () => { if (hand && !hand.touch) hand = null; });
// outside the pictures the same light follows the mouse, so it is easy to find. Links, buttons and tags fill up instead: light over them makes the words hard to read
glow.className = "glow"; glow.setAttribute("aria-hidden", "true"); document.body.append(glow);
addEventListener("pointermove", e => {
  const on = e.pointerType === "mouse" && !reduce.matches && !hand && !e.target.closest?.("a,button,:is(.stack,.b-chips) span"); glow.classList.toggle("on", on);
  if (on) glow.style.transform = `translate(${Math.round(e.clientX / 3) * 3 - GLOW * 3}px,${Math.round(e.clientY / 3) * 3 - GLOW * 3}px)`;
}, { passive: true });
document.documentElement.addEventListener("pointerleave", () => glow.classList.remove("on"));
window.roomAt = t => { clock = t; still(); };   // lets a test or a picture export ask for one exact moment
if (!cv) return;
// look out of the window: a flock of birds goes by
document.querySelector("#windowBtn").title = "Today: " + SEASON.today.words; cv.setAttribute("aria-label", cv.getAttribute("aria-label") + ". Today it shows " + SEASON.today.words);
document.querySelector("#windowBtn").addEventListener("click", () => {
  birds = reduce.matches ? clock - 2.5 : clock; if (reduce.matches) { still(); setTimeout(() => { birds = -9; still(); }, 3000); } dispatchEvent(new CustomEvent("found", { detail: "city" }));
});
// three quick taps on the room open the window page. The window itself is a button with its own job, so it does not count
const room = cv.parentElement; let taps = 0, tapped = 0;
const tap = e => {
  if (!e.isPrimary || e.target.closest("#windowBtn") || room.classList.contains("opening")) return;   // more taps while it opens would start the load again
  taps = e.timeStamp - tapped < 1200 ? taps + 1 : 1; tapped = e.timeStamp;
  if (taps === 1) fetch("/window/").catch(() => {});   // gets the page ready, so the third tap opens it faster
  if (taps === 3) { room.classList.add("opening"); location.href = "/window/"; }
};
room.addEventListener("pointerup", tap);   // not click: phones drop some clicks when taps are fast
addEventListener("pageshow", () => { taps = 0; room.classList.remove("opening"); });   // Back can bring this page back as it was
})();
