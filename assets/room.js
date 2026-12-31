/* The room at the top of the page: a pixel art scene drawn in code, so day and night share one drawing.
   Everything is a function of time, which lets it stop, resume or show a still at any moment. */
(() => {
const cv = document.querySelector("#room"); if (!cv) return;
const X = cv.getContext("2d"), root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* every colour is a [day, night] pair */
const P = {
  sky1: ["#7fb6dc", "#14203f"], sky2: ["#a3cde6", "#1d2d55"], sky3: ["#c8e2ec", "#2c3f6b"], sky4: ["#e9f1e6", "#435480"],
  orb: ["#fff3c4", "#f1f3e2"], orb2: ["#ffe08a", "#c9d0d2"], cloud: ["#ffffff", "#34456f"], star: ["#a3cde6", "#dfe7ff"],
  far: ["#9dbccb", "#1b2949"], near: ["#7499ac", "#121c36"], nearS: ["#668a9e", "#0e162c"], glass: ["#8fb0c0", "#1f2d50"], glassN: ["#a9c6d2", "#18233f"],
  lit: ["#f3efc9", "#ffd98a"],
  wall: ["#cddcd3", "#33465a"], wallS: ["#c0d2c8", "#2d3f52"], trim: ["#f4f3ea", "#5b6f80"], trimS: ["#dcdfd3", "#475a6b"],
  floor: ["#c79a6b", "#584a4f"], floorS: ["#b98a5c", "#4d4147"], floorL: ["#d4aa7c", "#62535a"],
  rug: ["#4f8c78", "#2c5653"], rugL: ["#6ba48f", "#386661"], rugD: ["#417864", "#244846"],
  wood: ["#9a6a45", "#5d4543"], woodL: ["#b5835a", "#74564f"], woodD: ["#7a5136", "#453437"],
  metal: ["#5a6a74", "#3a4855"], metalL: ["#84959e", "#546472"], dark: ["#2a343c", "#18212b"],
  paper: ["#fbf8ee", "#a9b3b8"], paperS: ["#e3dfd0", "#8a959c"], red: ["#d9614f", "#c65a50"], yellow: ["#ecc158", "#c9a550"], blue: ["#5d8fc4", "#4d78a8"],
  leaf: ["#4e9360", "#2f6350"], leafL: ["#73b378", "#447d62"], pot: ["#c97b57", "#8a5a50"],
  hair: ["#2b2422", "#1b181d"], hairL: ["#463936", "#2c272e"], skin: ["#d9a273", "#b98866"], skinS: ["#bf8559", "#99694f"],
  hood: ["#2f8064", "#2f7f68"], hoodS: ["#23644e", "#215f50"], hoodL: ["#439b7c", "#439a80"], jean: ["#3f5370", "#2f3f59"], jeanS: ["#324360", "#25334a"], shoe: ["#f0ece0", "#a5adb4"],
  cat: ["#ffffff", "#dfe5ea"], catS: ["#d5dbdf", "#a9b4bf"], pink: ["#eda3a0", "#cc8c90"], ink: ["#27313a", "#141b24"],
};
const SCREEN = { bg: "#10212b", line: "#1c3947", bar: "#5cc3a0", bar2: "#3b8f7b", bad: "#f0705c", text: "#a9d9cb" };   // a screen looks the same by day and by night
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pairs = Object.entries(P).map(([k, v]) => [k, hex(v[0]), hex(v[1])]);
let C = {}, night = 0;
const mix = n => { for (const [k, a, b] of pairs) C[k] = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * n))})`; };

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
  const oy = 10; for (let j = -6; j <= 6; j++) { const c = Math.round(Math.sqrt(42 - j * j)); r(18 - c, oy + j, c * 2, 1, "orb"); }
  if (night > .5) { r(15, oy - 3, 3, 2, "orb2"); r(20, oy + 1, 2, 2, "orb2"); r(16, oy + 3, 2, 1, "orb2"); }
}
function city(t) {
  const { x, y, w, h } = win; X.drawImage(sky, x, y); g = X; X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip();
  if (night > .3) for (let i = 0; i < 16; i++) if (Math.sin(t * .8 + i * 2) > -.6) r(x + hash(i) * w, y + hash(i, 2) * h * .5, 1, 1, "star");
  for (const [k, cy, v] of [[0, 9, .9], [40, 17, .6], [75, 6, .75]]) { const q = x + (k + t * v) % (w + 30) - 24; r(q + 3, y + cy, 12, 2, "cloud"); r(q, y + cy + 2, 20, 3, "cloud"); }
  for (let i = 0, q = -3; q < w; i++) { const bw = 7 + Math.floor(hash(i, 4) * 7), bh = Math.round(h * (.3 + hash(i, 5) * .3)); r(x + q, y + h - bh, bw, bh, "far"); q += bw; }
  for (let i = 0, q = -5; q < w; i++) {
    const bw = 11 + Math.floor(hash(i, 7) * 8), bh = Math.round(h * (.18 + hash(i, 8) * .34)), top = y + h - bh; r(x + q, top, bw, bh, "near"); r(x + q + bw - 2, top, 2, bh, "nearS"); if (hash(i, 9) > .6) r(x + q + 4, top - 4, 1, 4, "near");
    // each light has its own bedtime, so the city keeps changing
    for (let a = 2; a < bw - 3; a += 3) for (let b = 3; b < bh; b += 4) { const s = hash(i * 31 + a, b), on = (s * 90 + t) % 90 < 52 * night; r(x + q + a, top + b, 1, 2, on ? "lit" : "glass"); }
    q += bw;
  }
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
function cat(x, foot, dir, pose, t) {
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
  g = X; city(t); X.drawImage(back, 0, 0); g = X;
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
}

/* ---------- size, theme, clock ---------- */
const themeNow = () => root.dataset.theme === "dark" ? 1 : 0;
let clock = 3, last = 0, raf = 0, seen = true, acc = 1;
function paint() { mix(night); paintSky(); paintBack(); draw(clock); }
function size() {
  const box = cv.getBoundingClientRect(), D = devicePixelRatio || 1; if (!box.width || !box.height) return;
  const s = Math.max(1, Math.floor(Math.min(box.width * D / 168, box.height * D / 116)));   // whole device pixels, so every square is the same size
  W = cv.width = Math.ceil(box.width * D / s); H = cv.height = Math.ceil(box.height * D / s);
  ox = Math.floor((W - 168) / 2); G = H - clamp(Math.round(H * .24), 28, 46);
  const h = clamp(G - 34 - 14, 44, 74); win = { x: ox + 14, w: 78, h, y: G - 34 - h };
  paint();
}
function frame(now) {
  raf = 0; const dt = Math.min(.1, (now - last) / 1000); last = now; clock += dt; acc += dt;
  const to = themeNow(); if (night !== to) { const n = night + Math.sign(to - night) * dt / .3; night = to ? Math.min(1, n) : Math.max(0, n); paint(); }
  else if (acc > 1 / 14) { acc = 0; draw(clock); }   // 14 pictures a second: enough for pixel art, light on a cheap phone
  go();
}
function go() { if (!raf && seen && !document.hidden && !reduce.matches) raf = requestAnimationFrame(frame); }
const wake = () => { last = performance.now(); if (reduce.matches && W) { night = themeNow(); paint(); } go(); };
night = themeNow(); size(); wake();
new ResizeObserver(size).observe(cv);
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(cv);
document.addEventListener("visibilitychange", wake); reduce.addEventListener("change", wake);
new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
window.roomAt = t => { clock = t; draw(t); };   // lets a test or a picture export ask for one exact moment
})();
