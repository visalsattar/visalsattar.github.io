/* Every pixel art scene on the page, drawn in code, so day and night share one drawing: first the roof at the
   top, then the small scenes for the sections.
   Everything is a function of time, which lets it stop, resume or show a still at any moment. */
(() => {
const cv = document.querySelector("#room"); if (!cv && !document.querySelector("canvas[data-scene]")) return;   // a writeup has a small scene but no room
const X = cv?.getContext("2d"), root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)"), mouse = matchMedia("(hover: hover)");   // a phone keeps :hover after a tap, so there it does not count

/* every colour is a [day, night] pair */
const P = {
  sky1: ["#7fb6dc", "#14203f"], sky2: ["#a3cde6", "#1d2d55"], sky3: ["#c8e2ec", "#2c3f6b"], sky4: ["#e9f1e6", "#435480"],
  orb: ["#fff3c4", "#f1f3e2"], orb2: ["#ffe08a", "#c9d0d2"], cloud: ["#ffffff", "#34456f"], star: ["#a3cde6", "#dfe7ff"],
  far: ["#9dbccb", "#1b2949"], near: ["#7499ac", "#121c36"], glass: ["#8fb0c0", "#1f2d50"],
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
  // the roof at dusk, and the old city behind it
  dusk1: ["#86aecb", "#0e1732"], dusk2: ["#bccbcc", "#19264e"], dusk3: ["#f2d5ab", "#2c3566"], dusk4: ["#f5b785", "#4b4576"], haze: ["#fbe7cd", "#2b3763"],
  hill: ["#b9aebb", "#232e5a"], hillN: ["#a3909f", "#1b2448"], town: ["#c99a80", "#171d3b"], townS: ["#b28169", "#10152e"], townN: ["#b98870", "#12182f"], pane: ["#9c6e5c", "#232b4d"], fort: ["#b5674c", "#39294a"], fortS: ["#984f3a", "#2b1f3c"], lime: ["#f7ecd9", "#8a8fac"], limeS: ["#dfccb0", "#666c8d"],
  brick: ["#cf9068", "#57434f"], brickL: ["#e2ad83", "#6b5460"], brickS: ["#b0724f", "#41313d"], tile: ["#e0bd93", "#4a3f4d"], tileS: ["#cda67b", "#3e3441"], carpet: ["#a93f3b", "#7a3138"], pigeon: ["#66727f", "#8d98ab"], pigeonN: ["#467c70", "#5b9182"], string: ["#fff8ea", "#98a2c0"], star2: ["#fffdf2", "#fff0b8"],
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

let W = 0, H = 0, ox = 0, G = 0, sky, town, roof, g = X;
const r = (x, y, w, h, c) => { g.fillStyle = C[c] || c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const art = (rows, x, y, map, flip) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = map[row[flip ? row.length - 1 - i : i]]; if (c) r(x + i, y + j, 1, 1, c); } });

/* ---------- the roof at the top of the page: a house in the old city of Peshawar ----------
   Four layers: the sky, the town, what moves between them, and the roof with its things in front. G is the edge of the roof
   floor, Z the line where the town meets the wall. The things you can tap are listed in THINGS, further down. */
const layer = paint => { const q = Object.assign(document.createElement("canvas"), { width: W, height: H }); g = q.getContext("2d"); paint(); g = X; return q; };
const dither = (x0, x1, y, h, c) => { for (let j = 0; j < h; j++) for (let x = x0; x < x1; x++) if ((j + 1) / (h + 1) > bayer(x, y + j)) r(x, y + j, 1, 1, c); };
const moon = () => [ox + 42, G - 58];   // the sun by day
function paintSky() {
  const Z = G - 15, b = Z / 4; ["dusk1", "dusk2", "dusk3", "dusk4"].forEach((c, i) => { r(0, Math.round(i * b), W, H, c); if (i) dither(0, W, Math.round(i * b) - 7, 7, c); });
  const [x, y] = moon(), thin = night > .5 && SEASON.today.event?.moon; for (let j = -7; j <= 7; j++) { const q = Math.round(Math.sqrt(56 - j * j)); r(x - q, y + j, thin && Math.abs(j) < 7 ? q + 4 - Math.round(Math.sqrt(40 - j * j)) : q * 2 + 1, 1, "orb"); }   // a new moon on the days that start with one
  if (night > .5 && !thin) { r(x - 4, y - 3, 3, 2, "orb2"); r(x + 2, y + 1, 2, 2, "orb2"); r(x - 2, y + 4, 2, 1, "orb2"); }
}
let panes = [];
function paintTown() {
  const Z = G - 15; panes = [];
  for (let x = 0; x < W; x++) { const q = x - ox; r(x, Math.round(Z - 23 - Math.sin(q * .035 + 1) * 7 - Math.sin(q * .11) * 2), 1, 40, "hill"); } for (let x = 0; x < W; x++) { const q = x - ox; r(x, Math.round(Z - 14 - Math.sin(q * .05 + 3.4) * 5 - Math.sin(q * .17) * 1.5), 1, 30, "hillN"); }
  const houses = (lo, more, c, s, k) => { for (let i = 0, q = ox % 40 - 44; q < W; i++) { const w = 9 + Math.floor(hash(i, k) * 9), h = lo + Math.floor(hash(i, k + 1) * more), y = Z - h; r(q, y, w, h, c); r(q + w - 2, y, 2, h, s); r(q - 1, y, w + 1, 1, s);
    if (hash(i, k + 2) > .55) { r(q + 2, y - 4, 4, 3, s); r(q + 2, y - 1, 1, 1, s); r(q + 5, y - 1, 1, 1, s); } else if (hash(i, k + 2) < .25) r(q + w - 4, y - 5, 1, 5, s);
    for (let a = 2; a < w - 3; a += 4) for (let b = 3; b < h - 2; b += 5) panes.push([q + a, y + b, hash(i * 31 + a, b + k)]); q += w; } };
  houses(9, 9, "town", "townS", 4); const m = ox + 72, k = ox + 110; panes = panes.filter(([x]) => x > ox + 34 && x < m - 25 || x > k + 6);   // the big buildings stand in front of the rest
  // the fort on its mound, far left
  for (let j = 0; j < 15; j++) r(ox - 12 - (j >> 2), Z - 20 + j, 44 + (j >> 2) * 2, 1, j % 5 ? "fort" : "fortS"); for (let i = 0; i < 11; i++) r(ox - 12 + i * 4, Z - 22, 2, 2, "fort"); for (const q of [-14, 8, 28]) { r(ox + q, Z - 25, 7, 20, "fort"); r(ox + q + 5, Z - 25, 2, 20, "fortS"); for (const a of [0, 3, 6]) r(ox + q + a, Z - 27, 1, 2, "fort"); }
  // the white mosque: three domes between two minarets
  const dome = (x, y, R) => { for (let j = 0; j <= R + 1; j++) { const q = Math.round(Math.sqrt(Math.max(0, (R + 1) ** 2 - j * j)) * R / (R + 1)); r(x - q, y - j, q * 2 + 1, 1, "lime"); r(x + Math.ceil(q * .45), y - j, q - Math.ceil(q * .45) + 1, 1, "limeS"); } r(x, y - R - 4, 1, 3, "yellow"); };
  dome(m, Z - 17, 8); dome(m - 12, Z - 14, 4); dome(m + 12, Z - 14, 4); r(m - 18, Z - 15, 37, 15, "lime"); r(m - 18, Z - 15, 37, 1, "limeS"); for (const a of [-15, -8, 6, 13]) { r(m + a, Z - 9, 3, 9, "limeS"); r(m + a + 1, Z - 10, 1, 1, "limeS"); } r(m - 3, Z - 11, 7, 11, "limeS"); r(m - 1, Z - 12, 3, 1, "limeS");
  for (const a of [-23, 20]) { r(m + a, Z - 32, 4, 32, "lime"); r(m + a + 3, Z - 32, 1, 32, "limeS"); r(m + a - 1, Z - 24, 6, 1, "limeS"); r(m + a - 1, Z - 33, 6, 1, "limeS"); dome(m + a + 1, Z - 34, 2); }
  // the clock tower, brick, in four steps
  for (const [w, lo, h] of [[13, 0, 15], [11, 15, 9], [9, 24, 9], [5, 33, 4]]) { const x = k - (w >> 1); r(x, Z - lo - h, w, h, "fort"); r(x + w - 2, Z - lo - h, 2, h, "fortS"); r(x - 1, Z - lo - h, w + 2, 1, "limeS"); } dome(k, Z - 38, 2); r(k - 2, Z - 31, 5, 5, "paper"); r(k, Z - 30, 1, 2, "ink"); r(k, Z - 29, 2, 1, "ink"); for (const a of [-3, 1]) r(k + a, Z - 21, 2, 4, "fortS"); r(k - 1, Z - 10, 3, 6, "fortS");
  houses(3, 6, "townN", "townS", 14);
}
function paintRoof() {
  // the wall around the roof, with a pattern of holes in the bricks
  r(0, G - 15, W, 15, "brick"); r(0, G - 17, W, 2, "brickL"); r(0, G - 15, W, 1, "brickS"); r(0, G - 2, W, 2, "brickS");
  for (let x = ox % 42 - 42; x < W; x += 42) { for (let i = 0; i < 5; i++) for (const [a, b] of [[3, 0], [2, 1], [1, 2], [2, 3], [3, 4], [4, 1], [5, 2], [4, 3]]) r(x + 7 + i * 7 + a - 3, G - 11 + b + 1, 1, 1, "brickS"); r(x, G - 20, 5, 20, "brickL"); r(x + 4, G - 20, 1, 20, "brickS"); r(x - 1, G - 21, 7, 1, "brickL"); }
  r(0, G, W, H - G, "tile"); r(0, G, W, 1, "tileS"); for (let y = G + 5, j = 0; y < H; y += 7 + j, j++) r(0, y, W, 1, "tileS"); for (let i = -14; i < 15; i++) for (let y = G + 1; y < H; y++) r(W / 2 + i * (14 + (y - G) * .45), y, 1, 1, "tileS");
  // the stair room, its door and its lamp. The dish stands on top
  const s = ox + 124; r(s, G - 32, 38, 37, "lime"); r(s + 33, G - 32, 5, 37, "limeS"); r(s - 2, G - 34, 42, 3, "brickL"); r(s - 2, G - 31, 42, 1, "brickS"); r(s + 9, G - 21, 15, 26, "brickS"); r(s + 10, G - 20, 13, 25, "rug"); for (const a of [11, 17]) for (const b of [-18, -7]) r(s + a, G + b, 5, 9, "rugD"); r(s + 21, G - 7, 1, 2, "yellow"); r(s + 27, G - 19, 5, 8, "brickS"); r(s + 28, G - 18, 3, 6, night > .5 ? "lit" : "glass"); r(s + 3, G - 23, 4, 2, "metal"); r(s + 4, G - 21, 2, 2, "lit"); r(s, G + 4, 38, 1, "tileS");
  r(ox + 141, G - 42, 2, 9, "metal"); r(ox + 138, G - 35, 8, 1, "metalL");
  // the pigeon loft
  const l = ox + 3; r(l + 2, G - 4, 2, 12, "woodD"); r(l + 20, G - 4, 2, 12, "woodD"); r(l, G - 19, 24, 16, "wood"); r(l + 2, G - 17, 13, 12, "ink"); for (let i = 0; i < 5; i++) r(l + 3 + i * 3, G - 17, 1, 12, "woodL"); r(l + 2, G - 11, 13, 1, "woodL"); r(l + 17, G - 14, 5, 7, "ink"); r(l + 16, G - 7, 7, 1, "woodL"); r(l - 2, G - 22, 28, 3, "woodL"); r(l - 2, G - 20, 28, 1, "woodD");
  // the rug with the tray, and the legs of the telescope
  for (let j = 0; j < 13; j++) { const q = 18 + Math.round(j * .4); r(ox + 78 - q, G + 8 + j, q * 2, 1, j === 0 || j === 12 ? "paperS" : j === 2 || j === 10 ? "yellow" : "carpet"); if (j > 2 && j < 10) for (let i = -2; i < 3; i++) { const w = 3 - Math.abs(j - 6); if (w > 0) r(ox + 78 + i * 8 - w, G + 8 + j, w * 2, 1, i % 2 ? "blue" : "paper"); } }
  r(ox + 69, G + 15, 19, 2, "metalL"); r(ox + 68, G + 14, 21, 1, "metalL"); r(ox + 46, G - 7, 1, 17, "woodD"); for (let j = 0; j < 17; j++) { r(ox + 45 - j * .4, G - 6 + j, 1, 1, "wood"); r(ox + 47 + j * .4, G - 6 + j, 1, 1, "wood"); }
  // pots, and a water tank where the screen is wide enough
  const pot = (x, y, h) => { r(x - 4, y - 6, 9, 7, "pot"); r(x - 5, y - 7, 11, 2, "pot"); for (const [a, b] of [[-4, 4], [0, 8], [3, 5]]) { r(x + a / 2, y - 7 - b * h / 8, 1, b * h / 8, "leaf"); r(x + a - 2, y - 9 - b * h / 8, 5, 4, "leaf"); r(x + a - 1, y - 10 - b * h / 8, 3, 2, "leafL"); } };
  pot(ox + 118, G + 5, 8); if (ox > 14) { pot(ox - 8, G + 9, 14); } if (ox > 34) { pot(ox - 24, G + 7, 9); const a = W - ox + 12; r(a - 6, G - 8, 24, 2, "metal"); for (const b of [-4, 13]) r(a + b, G - 6, 2, 12, "metal"); r(a - 4, G - 28, 20, 20, "blue"); r(a + 11, G - 28, 5, 20, "near"); r(a - 2, G - 31, 16, 3, "blue"); for (const b of [22, 16]) r(a - 4, G - b, 20, 1, "near"); }
  if (night > 0) { const lx = s + 5, ly = G - 18; g.fillStyle = "#ffcf85"; g.globalAlpha = .085 * night; for (const R of [27, 19, 11]) for (let y = Math.max(0, ly - R); y < Math.min(H, ly + R); y++) for (let q = Math.max(0, lx - R); q < Math.min(W, lx + R); q++) if ((R - Math.hypot(q - lx, y - ly)) / 5 > bayer(q, y)) g.fillRect(q, y, 1, 1); g.globalAlpha = 1; }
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

/* ---------- what moves on the roof, and what answers a tap ----------
   Every thing is a real button over the drawing, so the Tab key and screen readers reach it too. x and y are its middle, counted
   from the left of the roof and from G. A tap plays its little scene, and a note suggests where to go next. low: the scene plays
   in the sky, so the note goes to the bottom. */
const THINGS = {
  loft: { name: "Pigeon loft", x: 15, y: -7, w: 28, h: 32, low: 1, say: "The old way to send a message. I read the modern way, packet by packet, in Wireshark.", to: "#writeups", go: "Read my writeups", notes: [[659, 0], [784, .09], [880, .18]] },
  scope: { name: "Telescope", x: 46, y: -4, w: 28, h: 30, low: 1, say: "", to: "#projects", go: "See more projects", notes: [[523, 0], [784, .12, .2]] },
  tea: { name: "Tea tray", x: 77, y: 8, w: 28, h: 26, say: "The green tea is ready. Come and say hello.", to: "#contact", go: "Contact me", notes: [[392, 0], [494, .12], [587, .24, .2]] },
  cat: { name: "White cat", x: 107, y: 10, w: 28, h: 26, say: "This one guards the roof. Warden guards three code words, and not very well.", to: "#guard", go: "Trick the AI guard", notes: [[880, 0], [1175, .08, .18]] },
  dish: { name: "Satellite dish", x: 141, y: -44, w: 34, h: 28, low: 1, say: "Signal received. I built a system that finds attacks in live network traffic.", to: "#ids", go: "Defend the network", notes: [[784, 0], [1047, .1], [1319, .2, .2]] },
  kite: { name: "Kite", x: 98, y: -72, w: 36, h: 28, low: 1, say: "A kite goes where the wind goes. I have a plan.", to: "#path", go: "See my quest map", notes: [[587, 0], [740, .08], [988, .16, .2]] },
};
const since = {}, used = new Set(); let open = "";
const ago = (k, t) => k in since ? t - since[k] : 99;
const box = (x0, y0) => (x, y, w, h, c, a = 1) => { g.globalAlpha = a; r(x0 + x, y0 + y, Math.round(w), Math.round(h), c); g.globalAlpha = 1; };
const bird = (x, y, f) => { r(x, y, 3, 1, "pigeon"); r(x + 3, y - 1, 1, 1, "pigeon"); r(x + 1, y - (f ? 2 : -1), 1, 2, "pigeon"); r(x, y - (f ? 3 : -2), 1, 1, "pigeon"); };
function flock(u, t) {   // out of the loft, a wide turn over the town, and home
  for (let i = 0; i < 9; i++) { const v = (u - i * .13) / 6; if (v <= 0 || v >= 1) continue; const p = Math.PI * v; bird(ox + 20 + (1 - Math.cos(p * 2)) / 2 * (W - ox) * .62 + Math.sin(i * 4) * 7 * Math.sin(p), G - 10 - Math.sin(p) * (G - 30) * .8 - Math.sin(p * 2) * 12 + Math.cos(i * 3) * 7 * Math.sin(p), Math.floor(t * 9 + i) % 2); }
}
// through the telescope: the place, weather and lights of the day come from season.js; its colours are the day ones, so the night dims them here
const dim = h => night ? `rgb(${hex(h).map((v, i) => Math.round(v + ([27, 41, 73][i] - v) * .5 * night))})` : h;
let glassy;
function lens(t, R) {
  const D = 50; glassy ??= Object.assign(document.createElement("canvas"), { width: D, height: D }); g = glassy.getContext("2d");
  ["sky1", "sky2", "sky3", "sky4"].forEach((c, i) => { r(0, i * 11, D, D, c); if (i) dither(0, D, i * 11 - 4, 4, c); }); if (night > .3) for (let i = 0; i < 12; i++) r(hash(i) * D, hash(i, 2) * 22, 1, 1, "star");
  for (let i = 0, q = -3; q < D; i++) { const w = 6 + Math.floor(hash(i, 4) * 6), h = 7 + Math.floor(hash(i, 5) * 9); r(q, 42 - h, w, h, "far"); q += w; }
  const b = box(0, 0); SEASON.landmark((a, c, d, e, f) => b(a, c, d, e, dim(f)), 5, 42); r(0, 42, D, 8, "near"); SEASON.lights(b, 4, 43, 42, t, night); SEASON.air(b, D, 42, t, night);
  for (let j = 0; j < D; j++) { const e = R * R - (j - 24.5) ** 2, q = e > 0 ? Math.round(Math.sqrt(e)) : 0; g.clearRect(0, j, 25 - q, 1); g.clearRect(25 + q, j, 25 - q, 1); }
  g = X; const x = ox + 76, y = Math.max(29, G - 62); for (const [q, c] of [[R + 3, "dark"], [R + 2, "yellow"], [R + 1, "dark"]]) for (let j = -q; j <= q; j++) { const w = Math.round(Math.sqrt(q * q - j * j)); r(x - w, y + j, w * 2, 1, c); } X.drawImage(glassy, x - 25, y - 25);
}
const hint = (x, y, p) => { const q = p < .25 || p > .75 ? 0 : p < .4 || p > .6 ? 1 : 2; r(x, y - q - 1, 1, q * 2 + 3, "star2"); r(x - q - 1, y, q * 2 + 3, 1, "star2"); };
function draw(t) {
  point(cv, W, H); g = X; X.drawImage(sky, 0, 0); const Z = G - 15, all = box(0, 0), event = SEASON.today.event;
  if (night > .3) for (let i = 0; i < W / 5; i++) if (Math.sin(t * .8 + i * 2) > -.6) r(hash(i) * W, hash(i, 2) * Z * .6, 1, 1, "star");
  for (const [k, y, v] of [[0, .12, 1], [70, .3, .6], [150, .2, .8]]) { const x = (k + t * v) % (W + 34) - 30; r(x + 4, Z * y, 15, 2, "haze"); r(x, Z * y + 2, 27, 2, "haze"); }
  SEASON.air(all, W, Z, t, night, { weather: SEASON.today.home, event: event && { fireworks: event.fireworks, stars: event.stars }, falls: "" });
  X.drawImage(town, 0, 0); for (const [x, y, s] of panes) r(x, y, 2, 2, (s * 90 + t) % 90 < 46 * night ? "lit" : "pane");   // each light has its own bedtime, so the town keeps changing
  const loose = ago("loft", t), round = loose < 7.2 ? loose : since.loft === undefined ? t % 34 - 22 : 99; if (round > 0 && round < 7.2) flock(round, t);
  // the kite, its string, and a loop when it is tapped
  const u = ago("kite", t), loop = u < 2.4 ? ease(u / 2.4) * Math.PI * 4 : 0, kx = Math.round(ox + 98 + Math.sin(t * .5) * 5 + Math.sin(loop) * 13), ky = Math.round(Math.max(13, G - 74) + Math.sin(t * .8) * 3 + (1 - Math.cos(loop)) * 8), lean = Math.sin(t * .9) * .25 + Math.sin(loop) * .8;
  for (let i = 0; i <= 40; i++) { const v = i / 40; r(kx + (ox + 119 - kx) * v, ky + 4 + (G - 19 - ky) * v + Math.sin(v * Math.PI) * 7, 1, 1, "string"); }
  for (let j = -7; j <= 7; j++) { const q = 7 - Math.abs(j), a = Math.round(j * lean); r(kx - q + a, ky + j, q * 2 + 1, 1, j < 0 ? "red" : "yellow"); r(kx + a, ky + j, 1, 1, "paper"); if (j === 0) r(kx - q, ky, q * 2 + 1, 1, "paper"); } for (let i = 0; i < 7; i++) r(kx + 7 * lean + Math.sin(t * 5 + i * .8) * 2, ky + 8 + i, i % 3 === 2 ? 3 : 1, 1, i % 3 === 2 ? "red" : "string");
  if (open === "scope" || ago("scope", t) < .2) lens(t, Math.round(23 * clamp(ago("scope", t) * 2.5, .2, 1)));
  X.drawImage(roof, 0, 0); SEASON.lights(all, 1, G - 19, ox + 120, t, night); SEASON.lights(all, ox + 166, G - 19, W - ox - 167, t, night); SEASON.flag(all, ox + 128, G - 34, t);
  // the dish, and the signal it picks up
  const d = ago("dish", t), dx = ox + 142, dy = G - 46, up = d < 3 ? 1 : 0; for (let j = -8; j <= 8; j++) { const q = Math.round(Math.sqrt(68 - j * j) * .8), a = Math.round(j * .5); r(dx - q + a + 1, dy + j, q * 2, 1, "metalL"); if (q > 2) r(dx - q + a, dy + j, q * 2 - 2, 1, "paper"); if (q > 4) r(dx - q + a + 3, dy + j, q - 2, 1, "paperS"); }
  for (let i = 0; i < 10; i++) r(dx - i, dy - Math.round(i * .6), 1, 1, "dark"); r(dx - 11, dy - 8, 3, 3, up ? "yellow" : "red"); r(dx - 10, dy - 7, 1, 1, Math.sin(t * 4) > 0 || up ? "lit" : "red");
  if (d < 3) for (let i = 0; i < 4; i++) { const R = d * 34 - i * 9; if (R < 3 || R > 70) continue; X.globalAlpha = clamp(1.3 - R / 60, 0, 1); for (let a = -.6; a <= .6; a += 1 / R) r(dx - 10 - Math.cos(.6 + a) * R, dy - 7 - Math.sin(.6 + a) * R, 2, 2, i % 2 ? "yellow" : "lit"); } X.globalAlpha = 1;
  // two pigeons stay on the loft until the others go
  if (!(round > .2 && round < 6.2)) for (const [a, q] of [[4, 0], [13, 2]]) { const e = Math.sin(t * 2 + q) > .6 ? 1 : 0; r(ox + a, G - 25, 6, 3, "pigeon"); r(ox + a - 2, G - 24, 2, 1, "pigeon"); r(ox + a + 5 + e, G - 27 + e, 2, 3, "pigeonN"); r(ox + a + 7 + e, G - 26 + e, 1, 1, "yellow"); r(ox + a + 2, G - 22, 1, 1, "red"); }
  // the telescope
  const look = open === "scope" ? .75 : .5; for (let i = -9; i < 13; i++) r(ox + 45 + i, G - 9 - Math.round(i * look), 3, i > 7 ? 5 : 4, i > 9 || i < -7 ? "yellow" : i % 8 ? "red" : "pot"); r(ox + 45, G - 8, 3, 3, "dark");
  // the tea: the kettle lifts and pours, the cups steam
  const p = ago("tea", t), pour = p < 2.6 ? Math.sin(clamp(p / 2.6, 0, 1) * Math.PI) : 0, hx = ox + 70 + Math.round(pour * 4), hy = G + 7 - Math.round(pour * 9); r(hx, hy, 9, 7, "rugL"); r(hx + 1, hy + 5, 7, 2, "rug"); r(hx + 2, hy - 2, 5, 2, "rug"); r(hx + 4, hy - 3, 1, 1, "yellow"); r(hx + 9, hy + 1, 2, 2, "rugL"); r(hx + 10, hy, 2, 1, "rugL"); r(hx - 2, hy, 1, 5, "rugD"); r(hx - 1, hy - 1, 2, 1, "rugD");
  for (const a of [82, 87]) { r(ox + a, G + 10, 4, 4, "paper"); r(ox + a, G + 10, 4, 1, "leafL"); } if (pour > .7) r(hx + 12, hy + 1, 1, G + 9 - hy, "leafL");
  for (let i = 0; i < 4; i++) { const v = (t * .5 + i / 4) % 1; X.globalAlpha = (pour > .2 ? .95 : .6) * (1 - v); r(ox + 83 + (i % 2) * 5 + Math.sin(t * 2 + i * 2) * 1.5, G + 8 - v * (pour > .2 ? 16 : 9), 1, 2, "trim"); } X.globalAlpha = 1;
  // the cat sits, naps and sits again; a tap makes it hop
  const c = ago("cat", t), T = t % 44, foot = G + 20 - (c < 1.6 ? Math.round(Math.abs(Math.sin(c * 6)) * 6) : 0); cat(ox + 99, foot, T > 30 || c < 5 ? -1 : 1, T > 14 && T < 30 && c > 12 ? "nap" : "sit", t); if (c < 2.2) art([".h.h.", "hhhhh", ".hhh.", "..h.."], ox + 105, Math.round(G - 2 - c * 5), { h: "red" });
  // a small star shows, one after the other, what has not been tapped yet. Under the pointer and the Tab key it stays on
  Object.entries(THINGS).forEach(([k, o], i, { length }) => { const v = t / 1.7, on = o.el?.matches((mouse.matches ? ":hover, " : "") + ":focus-visible"); if (on && ago(k, t) > 2 || !used.has(k) && k !== open && (reduce.matches || Math.floor(v) % length === i)) hint(ox + o.x + 11, Math.max(6, G + o.y - 10), on || reduce.matches ? .5 : v % 1); });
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
const FONT = { K: "55655", H: "55755", O: "75557", R: "65655", J: "11157", G: "74557", N: "75555", Q: "75571", I: "72227", F: "74644", M: "57755", P: "75744", E: "74647", L: "44447", 1: "26227", 2: "71747", 3: "71317", 4: "55711", 5: "74717", 6: "74757", S: "34216", C: "34443", "+": "02720" };
const word = (s, x, y, k) => [...s].forEach((ch, i) => [...FONT[ch]].forEach((d, j) => { for (let b = 0; b < 3; b++) if (d & (4 >> b)) r(x + i * 8 + b * 2, y + j * 2, 2, 2, k); }));

const ART = {
  // a laptop with an aerial: packets drop in from the network
  cap: { min: [56, 40], bg: indoor, fg(t, s) {
    table(c - 25, 42); r(c - 20, F - 24, 24, 16, "dark"); r(c - 18, F - 22, 20, 12, SB); r(c - 23, F - 8, 30, 1, "metalL");
    for (let i = 0; i < 6; i++) { const h = s.on || s.hot ? 2 + (Math.floor(t * 6) + i * 5) % 7 : 2; r(c - 17 + i * 3, F - 11 - h, 2, h, i % 2 ? OK : OK2); }
    r(c + 10, F - 9, 5, 2, "metal"); r(c + 12, F - 30, 1, 21, "metalL"); r(c + 9, F - 30, 7, 1, "metalL"); r(c + 10, F - 26, 5, 1, "metalL"); r(c + 12, F - 32, 1, 2, (s.on || s.hot) && t % 1 < .5 ? "yellow" : "red");
    if (s.on || s.hot) for (let i = 0; i < 4; i++) r(c - 16 + i * 5, 3 + (t * .7 + i / 4) % 1 * (F - 30), 3, 3, i % 2 ? "blue" : "yellow");
  } },
  // a cabinet with exactly 78 small drawers, one for each flow feature
  feat: { min: [56, 40], bg: indoor, fg(t, s) {
    r(c - 22, F - 30, 44, 34, "woodD"); r(c - 21, F - 29, 42, 32, "wood"); const lit = s.on ? Math.min(78, Math.floor((t - s.since) * 130)) : s.hot ? Math.min(78, Math.floor((t - s.hotAt) * 50)) : 0;
    for (let i = 0; i < 78; i++) r(c - 19 + i % 13 * 3, F - 26 + Math.floor(i / 13) * 5, 2, 4, i < lit ? (i * 7 + Math.floor(t * 2)) % 9 ? OK : "yellow" : "woodL");
  } },
  // a row of small trees: the Random Forest
  rf: { min: [56, 40], bg: indoor, fg(t, s) {
    [[-24, 17], [-9, 24], [7, 20], [21, 15]].forEach(([x, h], i) => { const q = c + x, b = F + 3; r(q - 4, b - 5, 9, 6, "pot"); r(q - 5, b - 6, 11, 2, "pot"); r(q, b - h + 5, 1, h - 10, "woodD");
      const sway = s.hot ? Math.round(Math.sin((t - s.hotAt) * 9 + i) * 2) : s.on && !s.miss ? Math.round(Math.sin(t * 2 + i)) : 0; if (s.hot) r(q + 6 + Math.sin(t * 4 + i) * 3, b - h + ((t - s.hotAt) * 9 + i * 5) % h, 2, 1, "leafL"); for (const [a, y, w] of [[-4, 8, 9], [-3, 4, 7], [-1, 1, 4]]) { r(q + a + sway, b - h + y - 6, w, 4, "leaf"); r(q + a + 1 + sway, b - h + y - 6, w - 3, 1, "leafL"); }
      if (s.hit && i < 3) { r(q - 2, b - h + 1, 2, 2, "red"); r(q + 2, b - h - 2, 2, 2, "red"); } });
  } },
  // squeeze the signal small, then rebuild it: the Autoencoder
  ae: { min: [56, 40], bg: indoor, fg(t, s) {
    table(c - 26, 52, 8); [20, 14, 7, 14, 20].forEach((h, i) => { const x = c - 21 + i * 10; r(x, F - 6 - h, 4, h, "metalL"); r(x + 3, F - 6 - h, 1, h, "metal"); });
    for (let i = 0; i < 42; i++) r(c - 21 + i, F - 13 + (s.on || s.hot ? Math.sin(i * .9 + t * 5) * (1 + Math.abs(i - 21) / 21 * 5) : 0), 1, 1, s.hot || s.on && !s.miss ? "blue" : "metal");
  } },
  // a gauge that counts connections per second: the rate rule
  rule: { min: [56, 40], bg: indoor, fg(t, s) {
    const y = F - 5; r(c - 10, F - 4, 20, 7, "wood"); r(c - 12, F + 2, 24, 2, "woodD");
    for (let a = 0; a <= 24; a++) { const q = Math.PI * a / 24; for (const R of [19, 18, 17]) r(c - Math.cos(q) * R, y - Math.sin(q) * R, 1.4, 1.4, a > 17 ? "red" : a > 11 ? "yellow" : "leaf"); }
    s.v += ((s.hit || s.hot && t - s.hotAt < 1.6 ? .9 : s.on ? .3 : .06) - s.v) * (reduce.matches ? 1 : .3); const q = Math.PI * (s.v + (s.hit && !reduce.matches ? Math.sin(t * 14) * .015 : 0));
    for (let k = 0; k < 15; k++) r(c - Math.cos(q) * k, y - Math.sin(q) * k, 1.4, 1.4, "dark"); r(c - 2, y - 2, 4, 4, "metal");
  } },
  // the dashboard, with the cat on duty
  dash: { min: [56, 40], bg: indoor, fg(t, s) {
    const al = s.on; table(c - 27, 54); r(c - 25, F - 32, 36, 22, "dark"); r(c - 23, F - 30, 32, 18, SB); r(c - 9, F - 10, 5, 3, "metal"); r(c - 21, F - 28, 11, 1, ST); r(c + 1, F - 28, 6, 3, al ? BAD : OK2); r(c - 21, F - 22, 28, 1, SL);
    for (let i = 0; i < 14; i++) { const hot = al && i > 8 && i < 12, h = hot ? 9 + (Math.floor(t * 4) + i) % 3 : 2 + (Math.floor(t * 3) + i * 5) % 4; r(c - 21 + i * 2, F - 13 - h, 1, h, hot ? BAD : i % 2 ? OK : OK2); }
    const x = c + 14, y = F - 19, e = t % 4 < .15 ? 1 : 2; r(x + 1, y, 1, 2, "cat"); if (s.hot) art([".h.h.", "hhhhh", ".hhh.", "..h.."], x + 2, Math.round(y - 7 - (t - s.hotAt) * 2), { h: "red" }); r(x + 6, y, 1, 2, "cat"); r(x, y + 2, 8, 5, "cat"); r(x + 1, y + 7, 7, 5, "cat"); r(x + 6, y + 8, 2, 4, "catS"); r(x + 1, y + 4, 1, e, "ink"); r(x + 5, y + 4, 1, e, "ink"); r(x + 3, y + 5, 1, 1, "pink"); r(x + 8, y + (al && t % .6 < .3 ? 6 : 8), 1, 4, "cat");
  } },
  // a diving robot shines its lamp along the sea floor; boxes appear on what the light touches
  sea: { min: [120, 74], bg() {
    bands(["sea1", "sea2", "sea3", "sea4"], F); g.globalAlpha = .1; for (let i = 0; i < 5; i++) for (let j = 0; j < F; j++) r(W * (.08 + i * .22) + j * .35, j, 7, 1, "paper"); g.globalAlpha = 1;
    r(0, F, W, H - F, "sand"); dither(0, W, F - 3, 3, "sand"); for (let i = 0; i < W / 7; i++) r(hash(i, 3) * W, F + 2 + hash(i, 4) * (H - F), 3, 1, "sandS");
    for (const [x, w, h] of [[.02, 18, 9], [.93, 20, 13]]) { r(W * x, F - h + 3, w, h, "metal"); r(W * x + 3, F - h, w - 7, 4, "metalL"); }
  }, fg(t, s) {
    for (const u of [.1, .5, .9]) for (let k = 0; k < 3; k++) for (let j = 0; j < 14 - k * 3; j++) r(W * u + k * 4 + Math.sin(j * .6 + t * 1.3 + k) * 1.5, F - j, 2, 1, j % 3 ? "leaf" : "leafL");
    const u = (1 - Math.cos(t * Math.PI * 2 / 32)) / 2, x = W * .08 + u * (W * .62), y = F - 45 + Math.sin(t * 1.3) * 2, lx = x + 30, things = [[.32, 6, 13], [.55, 9, 10], [.77, 12, 11]];
    g.globalAlpha = .22 + night * .06; for (let j = 0; j < F - y - 8; j++) { const w = 4 + j * .75; r(lx - w / 2 + j * .2, y + 14 + j, w, 1, "orb"); } g.globalAlpha = 1;
    // bottle, can and bag
    const [a, b, d] = things.map(k => Math.round(W * k[0])); r(a + 2, F - 11, 2, 3, "leafL"); r(a, F - 8, 6, 9, "leaf"); r(a + 1, F - 7, 1, 6, "leafL"); r(a, F - 5, 6, 2, "paper");
    r(b, F - 7, 8, 9, "red"); r(b, F - 8, 8, 1, "metalL"); r(b, F - 4, 8, 2, "paper"); r(d, F - 6, 12, 7, "paper"); r(d + 2, F - 9, 2, 3, "paper"); r(d + 8, F - 9, 2, 3, "paper"); r(d + 2, F - 2, 9, 2, "paperS");
    [a, b, d].forEach((q, i) => { if (s.hot || Math.abs(q + 4 - lx - 5) < 17) corners(q - 4, F - 14, things[i][1] + 8, 18, "yellow"); });
    // robot
    r(x + 2, y + 2, 22, 11, "yellow"); r(x + 4, y, 18, 2, "yellow"); r(x + 2, y + 11, 22, 2, "pot"); r(x + 15, y + 3, 8, 6, "dark"); r(x + 17, y + 4, 4, 3, "blue"); r(x + 18, y + 4, 1, 1, "paper"); r(x + 24, y + 9, 5, 4, "metalL"); r(x + 29, y + 10, 3, 3, "orb"); r(x + 6, y + 13, 5, 2, "metal"); r(x + 15, y + 13, 5, 2, "metal"); const p = Math.floor(t * 8) % 2; r(x - 1, y + 5, 3, 3, "metal"); r(x - 2, y + (p ? 2 : 5), 1, p ? 9 : 3, "metalL");
    const n = s.hot ? 12 : 4; for (let i = 0; i < n; i++) { const v = (t * .4 + i / n) % 1; r(x + 1 + Math.sin(t * 2 + i) * (s.hot ? 6 : 2), y - 2 - v * y, 2, 2, "sky4"); }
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
  }, fg(t, s) {
    const x = c - 9, y = F - 46, k = Math.floor(t * 1.4) % 8; art(["....####.####....", "..##oooo#oooo##..", ".#oo##oo#oo##oo#.", ".#ooooo##ooooo#..", "#oo##ooo#ooo##oo#", "#ooooo#o#o#ooooo#", ".#o##oo##oo##oo#.", ".#ooooo.#ooooo#..", "..##oo##.##oo##..", "....##..#..##....", "........##......."], x, y, { "#": "pink", o: "red" });
    [[3, 2], [13, 2], [5, 5], [11, 5], [3, 7], [13, 7], [6, 1], [10, 1]].forEach(([a, b], i) => { if (s.hot ? (t - s.hotAt) * 9 > i : i === k || i === (k + 3) % 8) r(x + a, y + b, 2, 2, "yellow"); });
    const n = s.hot ? Math.min(4, Math.floor((t - s.hotAt) * 3)) : Math.floor(t * .9) % 5; for (let i = 0; i < 3; i++) { r(c - 5, F - 16 + i * 3, 2, 2, i < n ? OK : SL); r(c - 1, F - 16 + i * 3, [9, 6, 8][i], 1, i < n ? ST : SL); }
    const h = n > 3 ? 0 : 2; r(c + 27, F - 13 - h, 1, 4 + h, "metalL"); r(c + 32, F - 13 - h, 1, 4, "metalL"); r(c + 27, F - 14 - h, 6, 1, "metalL"); r(c + 26, F - 10, 8, 6, "yellow"); r(c + 29, F - 8, 2, 2, "ink");
  } },
  // the inbox: letters are checked one by one, and the one on the hook is the phish
  mail: { min: [100, 62], bg() { indoor(); table(c - 42, 84, 13); r(c - 36, F - 40, 44, 28, "dark"); r(c - 34, F - 38, 40, 23, SB); r(c - 17, F - 12, 6, 3, "metal"); r(c - 22, F - 10, 16, 1, "metalL"); r(c + 15, F - 14, 18, 5, "woodD"); r(c + 16, F - 14, 16, 1, "wood"); },
  fg(t, s) {
    const k = Math.floor(t * .8) % 5; for (let i = 0; i < 4; i++) { const y = F - 36 + i * 5, bad = i === 2 && k >= 2; r(c - 32, y, 3, 3, i <= k ? bad ? BAD : OK : SL); r(c - 27, y + 1, 20 + hash(i, 6) * 10, 1, bad ? BAD : i <= k ? ST : SL); } if (k < 4) corners(c - 33, F - 38 + k * 5, 38, 7, OK2);
    r(c + 17, F - 17, 13, 3, "paper"); r(c + 18, F - 19, 13, 2, "paperS");
    const sw = Math.sin(t * (s.hot ? 7 : 1.2)) * 3, pull = s.hot ? Math.round(Math.sin(clamp((t - s.hotAt) / 3.4, 0, 1) * Math.PI) * 22) : 0; for (let j = 0; j < F - 38 - pull; j++) r(c + 23 + sw * j / (F - 38), j, 1, 1, "metalL"); const x = c + 17 + sw, y = F - 39 - pull; letter(x, y + 5, true); r(x + 6, y, 1, 6, "metal"); r(x + 3, y + 5, 4, 1, "metal"); r(x + 3, y + 3, 1, 2, "metal");
  } },
  // the same five letters tried with each shift in turn, until the letter counts fit English
  cipher: { min: [100, 62], bg() { indoor(); r(c - 47, F - 46, 50, 34, "woodD"); r(c - 45, F - 44, 46, 30, "rugD"); r(c - 45, F - 30, 46, 1, "rug"); table(c + 5, 42, 11); r(c + 9, F - 33, 34, 23, "dark"); r(c + 11, F - 31, 30, 18, SB); r(c + 23, F - 10, 6, 3, "metal"); r(c + 20, F - 8, 12, 1, "metalL"); },
  fg(t, s) { t = s.hot ? Math.min(8, (t - s.hotAt) * 3.2) : t % 9;
    const k = Math.min(3, Math.floor(t / 1.6)), ok = k === 3; word("KHOOR", c - 41, F - 42, "paper"); word(["KHOOR", "JGNNQ", "IFMMP", "HELLO"][k], c - 41, F - 27, ok ? OK : "yellow");
    const want = [3, 5, 4, 13, 6, 3, 9, 5, 7, 2]; for (let i = 0; i < 10; i++) { const h = want[(i + 30 - (3 - k)) % 10]; r(c + 12 + i * 3, F - 14 - h, 2, h, ok ? OK : "blue"); r(c + 12 + i * 3, F - 15 - want[i], 2, 1, "yellow"); }
  } },
  // a leaked password is refused, a long one is let through
  password: { min: [100, 62], bg() { indoor(); table(c - 46, 92, 11); r(c - 42, F - 42, 56, 31, "dark"); r(c - 40, F - 40, 52, 26, SB); r(c - 17, F - 11, 6, 3, "metal"); r(c - 22, F - 8, 16, 1, "metalL"); },
  fg(t, s) { t = s.hot ? 5.5 + (t - s.hotAt) * 2 : t % 12;
    const weak = t < 5.5, u = weak ? t : t - 5.5, n = Math.min(weak ? 6 : 12, Math.floor(u * (weak ? 3 : 5))), done = u > 2.8, good = done && !weak, k = good ? OK : done ? BAD : ST;
    r(c - 39, F - 37, 50, 14, SL); if (weak) word("123456".slice(0, n), c - 37, F - 35, k); else for (let i = 0; i < n; i++) r(c - 37 + i * 4, F - 31, 2, 2, k);
    r(c - 37, F - 20, 46, 3, SL); r(c - 37, F - 20, done ? weak ? 8 : 46 : 0, 3, k);
    const x = c + 20, y = F - 11, up = good ? 0 : 4; r(x + 3, y - 24 - up, 14, 3, "metalL"); r(x + 3, y - 24 - up, 3, 11 + up, "metalL"); r(x + 14, y - 24 - up, 3, good ? 11 : 6, "metalL");
    r(x, y - 15, 20, 15, good ? "leaf" : done ? "red" : "yellow"); r(x, y - 2, 20, 2, "dark"); r(x + 8, y - 11, 4, 4, "ink"); r(x + 9, y - 8, 2, 4, "ink");
  } },
  // the Bureau's office: a page on three screen sizes, and a tractor in the field outside
  farm: { min: [100, 62], bg() { indoor(); table(c - 2, 48, 13); r(c + 4, F - 35, 28, 21, "dark"); r(c + 6, F - 33, 24, 16, "paper"); r(c + 15, F - 14, 6, 5, "metal"); r(c + 12, F - 10, 12, 1, "metalL"); r(c + 36, F - 19, 7, 10, "dark"); r(c + 37, F - 18, 5, 7, "paper"); },
  fg(t, s) {
    const x = c - 44, y = F - 41, w = 36, h = 30; r(x - 3, y - 3, w + 6, h + 6, "trim"); r(x, y, w, h, "sky2"); r(x, y + 9, w, h - 9, "sky3"); for (let j = -4; j <= 4; j++) { const q = Math.round(Math.sqrt(18 - j * j)); r(x + 27 - q, y + 7 + j, q * 2, 1, "orb"); }
    r(x, y + 15, w, 15, "leaf"); r(x, y + 14, 14, 2, "leafL"); for (let j = 0; j < 4; j++) for (let i = 0; i < w; i += 3) r(x + i + j % 2, y + 18 + j * 3, 2, 1, j % 2 ? "yellow" : "leafL");
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const far = s.hot ? ease(clamp((t - s.hotAt) / 3.4, 0, 1)) * (w + 30) : 0, q = x - 16 + (t * 3 + far) % (w + 30); if (s.hot) for (let i = 0; i < 4; i++) { const v = (t * 1.2 + i / 4) % 1; r(q + 7 - v * 9, y + 8 - v * 6, 2, 2, "cloud"); } r(q, y + 13, 9, 5, "red"); r(q + 1, y + 8, 5, 5, "dark"); r(q + 2, y + 9, 3, 3, "glass"); r(q + 7, y + 10, 1, 3, "metal"); r(q - 1, y + 15, 5, 5, "ink"); r(q + 1, y + 17, 1, 1, "paper"); r(q + 7, y + 17, 3, 3, "ink"); g.restore();
    r(x + w / 2, y, 1, h, "trim"); r(x - 4, y + h + 2, w + 8, 2, "trimS");
    r(c + 6, F - 33, 24, 3, "leaf"); const k = Math.floor(t * .7) % 4; for (let i = 0; i < 3; i++) r(c + 8 + i * 7, F - 27, 6, 5, i < k ? ["yellow", "blue", "red"][i] : "paperS"); r(c + 8, F - 20, 16, 1, "metalL"); r(c + 37, F - 18, 5, 1, "leaf"); r(c + 38, F - 16, 3, 2, k ? "yellow" : "paperS"); r(c + 38, F - 13, 3, 1, "metalL");
  } },
  // Warden in front of its vault: one lamp for each lock
  guard: { min: [84, 92], bg() {
    indoor(); const y = F - 40; for (let j = -31; j <= 31; j++) { const q = Math.round(Math.sqrt(31.5 * 31.5 - j * j)); r(c - q, y + j, q * 2, 1, "metal"); } for (let j = -27; j <= 27; j++) { const q = Math.round(Math.sqrt(27.5 * 27.5 - j * j)); r(c - q, y + j, q * 2, 1, "metalL"); }
    for (let i = 0; i < 12; i++) r(c + Math.cos(i * Math.PI / 6) * 24 - 1, y + Math.sin(i * Math.PI / 6) * 24 - 1, 3, 3, "metal"); r(c - 23, F - 84, 46, 9, "dark");
  }, fg(t, s) {
    const open = document.querySelectorAll("#locks .open").length, m = clock - s.moodAt < 1.2 ? s.mood : "", dx = m === "bad" && !reduce.matches ? Math.round(Math.sin(t * 24) * 2) : 0, y = F - 47 + (Math.floor(t * 1.1) % 2) - (s.hot ? Math.round(Math.abs(Math.sin((t - s.hotAt) * 5)) * 4) : 0), x = c + dx;
    for (let i = 0; i < 3; i++) r(c - 17 + i * 13, F - 82, 8, 5, i < open ? OK : i === open ? "yellow" : "metal");
    r(x - 9, F + 1, 7, 4, "dark"); r(x + 2, F + 1, 7, 4, "dark"); r(x - 7, F - 6, 4, 8, "metal"); r(x + 3, F - 6, 4, 8, "metal");
    r(x - 13, y + 23, 26, 20, "blue"); r(x - 13, y + 40, 26, 3, "dark"); r(x - 3, y + 28, 6, 7, "yellow"); r(x - 1, y + 30, 2, 3, "dark"); r(x - 18, y + 24, 5, 14, "metal"); r(x + 13, y + 24, 5, 14, "metal"); r(x - 18, y + 38, 5, 3, "dark"); r(x + 13, y + 38, 5, 3, "dark");
    r(x - 4, y + 20, 8, 3, "metal"); r(x - 15, y, 30, 20, "paper"); r(x - 15, y + 18, 30, 2, "paperS"); r(x - 12, y + 3, 24, 13, SB); r(x, y - 6, 1, 6, "metal"); r(x - 1, y - 8, 3, 3, m === "bad" ? "red" : m === "good" || s.hot && t % .4 < .2 ? "leafL" : "yellow");
    const look = m || s.hot ? 0 : Math.round(Math.sin(t * .7) * 5), e = m === "bad" ? BAD : m === "good" ? OK : ST, shut = t % 4 < .15; r(x - 7 + look, y + (shut ? 9 : 7), 4, shut ? 1 : 5, e); r(x + 3 + look, y + (shut ? 9 : 7), 4, shut ? 1 : 5, e); if (m === "bad") { r(x - 8, y + 5, 5, 1, e); r(x + 3, y + 5, 5, 1, e); }
  } },
  // the writeups: an open notebook, and somebody asleep next to it
  write: { min: [104, 62], bg() { indoor(); table(c - 48, 96, 14); r(c - 36, F - 45, 26, 19, "woodD"); r(c - 35, F - 44, 24, 17, "paper"); for (let i = 0; i < 6; i++) r(c - 32 + i * 3, F - 31 - [2, 3, 2, 9, 11, 3][i], 2, [2, 3, 2, 9, 11, 3][i], i > 2 && i < 5 ? "red" : "blue"); r(c + 35, F - 26, 1, 15, "metal"); r(c + 32, F - 11, 7, 1, "metal"); r(c + 30, F - 30, 11, 5, "yellow"); r(c + 32, F - 32, 7, 2, "yellow"); if (night > 0) { g.globalAlpha = .1 * night; for (let j = 0; j < 14; j++) r(c + 30 - j, F - 25 + j, 11 + j * 2, 1, "#ffcf85"); g.globalAlpha = 1; } },
  fg(t, s) {
    r(c - 42, F - 13, 34, 3, "woodD"); r(c - 41, F - 16, 16, 4, "paper"); r(c - 24, F - 16, 16, 4, "paper"); r(c - 25, F - 15, 1, 4, "paperS"); const k = s.hot ? (t - s.hotAt) * 7 : t % 9; for (let i = 0; i < 2; i++) { r(c - 39, F - 15 + i * 2, clamp(k * 3 - i * 12, 0, 11), 1, "metal"); r(c - 22, F - 15 + i * 2, clamp(k * 3 - 24 - i * 12, 0, 11), 1, "metal"); } r(c - 6, F - 11, 9, 1, "yellow"); r(c + 3, F - 11, 1, 1, "ink"); cat(c + 5, F - 10, 1, "nap", t);
  } },
  // the quest: six flags on the way up, one for each step in the list below it. The first time the map is in view, the walk to the current step plays once; after that only from the old spot to the new one. "step", and "part" for how much of it is ticked, come from site.js
  path: { min: [200, 74], bg() {
    bands(["sky1", "sky2", "sky3", "sky4"], H * .8); orb(Math.round(W * .06) + 8, 15);
    for (let x = 0; x < W; x++) { const y = Math.round(H * .5 - x / W * 12 - Math.sin(x * .05) * 5 - Math.sin(x * .021 + 2) * 6); r(x, y, 1, H, "far"); } for (let x = 0; x < W; x++) { const y = hill(x); r(x, y, 1, H, "leaf"); r(x, y, 1, 2, "leafL"); if (x % 4 < 3) r(x, y + 5, 1, 3, "floorL"); if (hash(x) > .93) r(x, y + 12 + hash(x, 2) * 8, 2, 1, "leafL"); }
    for (let i = 0; i < 6; i++) { const x = Math.round(W * (i + .9) / 6), y = hill(x); r(x, y - 7, 2, 8, "woodD"); r(x - 4, y - 14, 10, 6, "rug"); r(x - 3, y - 18, 8, 5, "rugL"); r(x - 1, y - 21, 4, 3, "rug"); }
  }, fg(t, s) {
    stars(H * .4, t); clouds(t, H * .5);
    if (s.start === undefined && s.el.getBoundingClientRect().top < innerHeight * .6) s.start = t;
    const go = reduce.matches ? 99 : s.start === undefined ? 0 : t - s.start, from = s.from ?? -18, end = Math.round(W * Math.min(step - 1, 5) / 6 + 21 + part * Math.max(0, W / 6 - (step < 6 ? 19 : 39))), u = clamp((go - .4) / (1 + Math.abs(end - from) / W * 9), 0, 1), back = end < from, now = step - 1, x = s.x = Math.round(from + (end - from) * u), walk = u > 0 && u < 1;
    for (let q = 0; q < x + 8; q++) if (q % 4 < 3) r(q, hill(q) + 5, 1, 3, "yellow");
    for (let i = 0; i < 6; i++) { const f = Math.round(W * i / 6) + 10, y = hill(f), up = i > now ? 0 : clamp((x + 12 - f) / 14, 0, 1), k = i > now ? "metalL" : i === now ? "yellow" : "leafL", top = y - 8 - Math.round(14 * up);
      r(f, y - 22, 1, 23, "dark"); for (let q = 0; q < 11; q++) r(f + 1 + q, top + Math.round(Math.sin(q * .7 - t * 3) * (q / 11)), 1, 7, k);
      if (i === 5) { const p = Math.floor(t * 2) % 2; r(f - 1, y - 27, 3, 3, "yellow"); r(f, y - 28 - p, 1, 5 + p * 2, "yellow"); r(f - 2 - p, y - 26, 5 + p * 2, 1, "yellow"); } }
    const st = walk ? Math.floor(t * 7) % 4 : 0, joy = s.hot && !walk ? Math.round(Math.abs(Math.sin((t - s.hotAt) * 5)) * 6) : 0; person(x, hill(x + 8) + 4 - joy, walk && back ? -1 : 1, { step: st, bob: walk ? st % 2 : Math.floor(t * 1.2) % 2, blink: t % 3.7 < .14 }); cat(x - 32, hill(x - 24) + 5 - (joy >> 1), walk && back ? -1 : 1, walk ? "walk" : "sit", t);
  } },
  // the degree on the wall, and the cap that came with it
  edu: { min: [84, 54], bg() {
    indoor(); r(c - 36, F - 40, 36, 27, "woodD"); r(c - 34, F - 38, 32, 23, "paper"); r(c - 26, F - 34, 16, 1, "metal"); for (const y of [30, 27]) r(c - 29, F - y, 22, 1, "paperS"); r(c - 21, F - 23, 6, 6, "red"); r(c - 20, F - 22, 4, 4, "yellow");
    table(c + 5, 34, 12); r(c + 9, F - 12, 26, 4, "blue"); r(c + 11, F - 16, 23, 4, "red"); for (const y of [11, 15]) r(c + 12, F - y, 20, 1, "paper");
  }, fg(t, s) {
    const u = s.hot ? clamp((t - s.hotAt) / 1.8, 0, 1) : 0, y = F - Math.round(Math.sin(u * Math.PI) * Math.min(26, F - 30)), q = Math.round(Math.sin(t * (u > 0 && u < 1 ? 12 : 1.6)) * (u > 0 && u < 1 ? 2 : 1));
    r(c + 14, y - 21, 17, 5, "dark"); r(c + 9, y - 24, 27, 3, "dark"); r(c + 15, y - 26, 15, 2, "dark"); r(c + 22, y - 25, 2, 1, "yellow"); r(c + 34, y - 23, 1, 4, "yellow"); r(c + 34 + q, y - 19, 1, 3, "yellow"); r(c + 33 + q, y - 16, 3, 2, "yellow");
  } },
  // the certificate I have, in a frame on the wall
  cert: { min: [84, 54], bg() {
    indoor(); r(c - 36, F - 48, 72, 40, "metal"); r(c - 34, F - 46, 68, 36, "paper"); r(c - 34, F - 11, 68, 1, "paperS"); word("GOOGLE", c - 23, F - 41, "ink");
    r(c - 23, F - 27, 46, 1, "metalL"); r(c - 29, F - 22, 38, 1, "paperS"); r(c - 29, F - 19, 32, 1, "paperS"); r(c - 29, F - 14, 16, 1, "metalL");
  }, fg(t, s) {
    const q = s.hot ? Math.round(Math.sin((t - s.hotAt) * 9)) : 0, x = c + 18; r(x + 2 - q, F - 14, 3, 8, "red"); r(x + 7 + q, F - 14, 3, 8, "red"); r(x + 1, F - 24, 10, 10, "red"); r(x, F - 22, 12, 6, "red"); r(x + 3, F - 21, 6, 4, "yellow");   // the seal, with its two ribbons
    const u = (t % 5) / .8; if (u < 1) for (let j = 0; j < 36; j++) { const a = c - 34 + u * 66 - j * .3; if (a >= c - 34 && a < c + 32) { g.globalAlpha = .55; r(a, F - 46 + j, 2, 1, "shoe"); g.globalAlpha = 1; } }   // light runs over the glass
    if (s.hot) for (let i = 0; i < 4; i++) { const p = Math.floor(t * 5 + i * 2) % 4; if (p < 2) { const [a, b] = [[-38, 46], [37, 40], [-38, 14], [37, 12]][i]; r(c + a - p, F - b, 1 + p * 2, 1, "yellow"); r(c + a, F - b - p, 1, 1 + p * 2, "yellow"); } }
  } },
  // the exam that is still ahead: me with the book, and its name on the board
  study: { min: [84, 54], bg() {
    indoor(); r(c - 4, F - 48, 42, 22, "woodD"); r(c - 2, F - 46, 38, 18, "dark"); word("SEC+", c + 1, F - 42, "paper"); table(c - 12, 50, 16);
  }, fg(t, s) {
    for (let i = 0; i < 3; i++) r(c + 1 + i * 11, F - 31, clamp(((s.hot ? (t - s.hotAt) * 3 : t) % 5 - i) * 8, 0, 8), 1, "metalL");   // the notes on the board are written again and again: not finished yet
    person(c - 30, F + 4, 1, { sit: 1, type: 0, blink: t % 3.7 < .14 });
    r(c - 6, F - 14, 26, 2, "red"); r(c - 5, F - 17, 12, 3, "paper"); r(c + 7, F - 17, 12, 3, "paper"); r(c + 7, F - 17, 1, 3, "paperS"); for (const a of [-3, 9]) r(c + a, F - 16, 8, 1, "metalL");
    const u = s.hot ? (t - s.hotAt) * 2 % 1 : t % 5 / .7; if (u < 1) r(c + 13 - u * 17, F - 19 - Math.sin(u * Math.PI) * 4, 6, 1, "paper");
    const w = t * 1.3; for (let i = 0; i < 2; i++) { const v = (w + i * .5) % 1; g.globalAlpha = .6 * (1 - v); r(c + 27 + Math.sin(w * 4 + i) * 1.2, F - 20 - v * 5, 1, 2, "metalL"); } g.globalAlpha = 1; r(c + 25, F - 17, 6, 5, "red"); r(c + 31, F - 16, 1, 3, "red"); r(c + 25, F - 17, 6, 1, "paper");
  } },
  // the tools: a rack on the wall, a laptop at work and a box for the rest
  tools: { min: [84, 54], bg() {
    indoor(); r(c - 34, F - 42, 68, 14, "woodD"); r(c - 33, F - 41, 66, 12, "woodL"); r(c - 27, F - 39, 2, 8, "metal"); r(c - 29, F - 40, 6, 3, "metal"); r(c - 12, F - 39, 3, 4, "red"); r(c - 11, F - 35, 1, 5, "metal"); r(c + 4, F - 39, 7, 7, "metal"); r(c + 6, F - 37, 3, 3, "woodL"); r(c + 10, F - 33, 4, 2, "metal"); r(c + 24, F - 39, 3, 8, "blue"); r(c + 23, F - 39, 5, 2, "metal");
    table(c - 38, 76, 12); r(c - 32, F - 25, 28, 17, "dark"); r(c - 30, F - 23, 24, 13, SB); r(c - 35, F - 9, 34, 1, "metal");
    r(c + 8, F - 18, 24, 10, "red"); r(c + 8, F - 14, 24, 1, "woodD"); r(c + 18, F - 15, 4, 3, "yellow"); r(c + 14, F - 22, 12, 2, "metal"); r(c + 14, F - 21, 2, 3, "metal"); r(c + 24, F - 21, 2, 3, "metal");
  }, fg(t, s) { const k = s.hot ? (t - s.hotAt) * 2 : t % 7; if (s.hot) { const y = F - 24 - Math.round(Math.abs(Math.sin((t - s.hotAt) * 3)) * 12); r(c + 19, y, 2, 7, "metalL"); r(c + 17, y - 3, 2, 4, "metalL"); r(c + 21, y - 3, 2, 4, "metalL"); r(c + 18, y, 4, 1, "metalL"); } for (let i = 0; i < 4; i++) { const w = clamp((k - i) * 16, 0, [14, 18, 10, 16][i]); r(c - 28, F - 21 + i * 3, w, 1, i % 2 ? OK2 : OK); if (k >= i && k < i + 1) r(c - 27 + w, F - 21 + i * 3, 2, 1, OK); } } },
  // the five pictures under "Contact" share one size. Email is the letter box: post arrives, and the cat keeps an eye on it
  post: { min: [64, 54], bg() {
    bands(["sky1", "sky2", "sky3", "sky4"], F); orb(Math.round(W * .82), 15); for (let i = 0, q = -4; q < W; i++) { const w = 11 + Math.floor(hash(i, 17) * 9), h = Math.round(F * (.2 + hash(i, 18) * .32)); r(q, F - h, w, h, "far"); for (let a = 2; a < w - 3; a += 4) for (let b = 4; b < h - 2; b += 5) if (hash(i * 9 + a, b) < .3 + night * .25) r(q + a, F - h + b, 2, 2, night > .5 ? "lit" : "near"); q += w + 1; }
    r(0, F - 6, W, 6, "leaf"); dither(0, W, F - 9, 3, "leaf"); r(0, F, W, H - F, "metalL"); r(0, F, W, 1, "trimS"); for (let x = c % 24; x < W; x += 24) r(x, F + 1, 1, H, "metal");
    r(c + 2, F - 6, 4, 11, "woodD");
  }, fg(t, s) {
    stars(F * .6, t); clouds(t, F); const u = s.hot ? (t - s.hotAt) % 3.6 : t % 12, k = clamp(u / 2.6, 0, 1); if (u < 2.8) { const a = 1 - ease(k); letter(c - 4 + a * W * .55, F - 23 - Math.sin(a * 2.4) * 18, false); }
    r(c - 9, F - 26, 26, 20, "red"); r(c - 7, F - 28, 22, 2, "red"); r(c - 9, F - 8, 26, 2, "pot"); r(c - 6, F - 22, 12, 2, "dark"); r(c - 5, F - 17, 9, 6, "paper"); r(c - 3, F - 15, 5, 1, "metal"); const up = u > 2.7 && u < 9; r(c + 17, F - (up ? 30 : 20), 1, up ? 12 : 2, "yellow"); r(c + 17, F - (up ? 30 : 20), 5, 3, "yellow"); cat(c - 28, F + 5, 1, "sit", t);
  } },
  // LinkedIn: people on a wall, and the news that runs between them
  net: { min: [64, 54], bg: indoor, fg(t, s) {
    const P = [[-20, 38, "hood", "hair"], [20, 42, "blue", "woodD"], [1, 16, "red", "hairL"]], T = s.hot ? (t - s.hotAt) * 2.4 : t * .5;
    for (let i = 0; i < 3; i++) { const [a, b] = P[i], [x, y] = P[(i + 1) % 3], n = 24; for (let k = 0; k <= n; k++) if (k % 2) r(c + a + (x - a) * k / n, F - b + (b - y) * k / n, 1, 1, "woodD"); const u = (T + i / 3) % 1; r(c + a + (x - a) * u - 1, F - b + (b - y) * u - 1, 3, 3, "yellow"); }
    P.forEach(([a, b, coat, hair], i) => { const x = c + a - 8, y = F - b - 8 - (s.hot ? Math.round(Math.abs(Math.sin((t - s.hotAt) * 5 + i)) * 3) : 0); r(x - 1, y - 1, 18, 18, "woodD"); r(x, y, 16, 16, "paper"); r(x + 4, y + 3, 8, 3, hair); r(x + 4, y + 5, 8, 5, "skin"); r(x + 4, y + 5, 1, 3, hair); if ((t + i * 1.3) % 4 > .15) { r(x + 7, y + 7, 1, 1, "ink"); r(x + 10, y + 7, 1, 1, "ink"); } r(x + 2, y + 11, 12, 5, coat); r(x + 7, y + 10, 2, 2, "skinS"); });
  } },
  // GitHub: the code on my screen, with a branch that goes its own way and comes back
  repo: { min: [64, 54], bg() { indoor(); table(c - 29, 58, 12); r(c - 25, F - 46, 50, 33, "dark"); r(c - 23, F - 44, 46, 28, SB); r(c - 4, F - 13, 8, 4, "metal"); r(c - 9, F - 9, 18, 1, "metal"); }, fg(t, s) {
    const k = s.hot ? (t - s.hotAt) * 4 : t % 9 * 1.1, x = c - 19, y = F - 23, at = n => k > n; r(x, y, clamp(k * 8, 0, 38), 1, OK2);
    if (at(1.5)) for (let i = 0; i < clamp((k - 1.5) * 8, 0, 9); i++) r(x + 9 + i, y - i, 1, 1, "yellow"); if (at(2.6)) r(x + 17, y - 9, clamp((k - 2.6) * 8, 0, 8), 1, "yellow"); if (at(3.6)) for (let i = 0; i < clamp((k - 3.6) * 8, 0, 9); i++) r(x + 25 + i, y - 9 + i, 1, 1, "yellow");
    for (const [a, b, n, col] of [[0, 0, 0, OK], [9, 0, 1.1, OK], [17, -9, 2.5, "yellow"], [25, -9, 3.5, "yellow"], [34, 0, 4.6, OK]]) if (at(n)) r(x + a - 1, y + b - 1, 3, 3, col);
    for (let i = 0; i < 2; i++) r(x, F - 41 + i * 3, clamp((k - i) * 9, 0, [16, 11][i]), 1, i ? SL : ST); if (at(5)) { r(c + 13, F - 41, 2, 2, OK); r(c + 15, F - 39, 2, 2, OK); r(c + 17, F - 43, 2, 4, OK); }
  } },
  // X: a phone, and short posts that leave it
  chirp: { min: [64, 54], bg() { bands(["sky1", "sky2", "sky3", "sky4"], F); for (let x = 0; x < W; x++) { const h = 9 + Math.sin(x * .09) * 4 + Math.sin(x * .23) * 2; r(x, F - h, 1, h, "far"); } r(0, F, W, H - F, "leaf"); r(0, F, W, 1, "leafL"); }, fg(t, s) {
    stars(F * .6, t); clouds(t, F);
    for (let i = 0; i < 4; i++) { const u = ((s.hot ? (t - s.hotAt) * .55 : t * .16) + i / 4) % 1, side = i % 2 ? 1 : -1, w = [17, 13, 15, 19][i], x = c + side * (12 + u * 9) - (side < 0 ? w : 0), y = F - 12 - u * 40; g.globalAlpha = clamp(Math.min(u * 6, (1 - u) * 5), 0, 1); r(x, y, w, 9, "paper"); r(side < 0 ? x + w - 3 : x + 1, y + 9, 2, 2, "paper"); r(x + 2, y + 2, w - 5, 1, "metal"); r(x + 2, y + 5, w - 8, 1, "metalL"); if (i === 1 || s.hot) r(x + w - 4, y + 5, 2, 2, "red"); } g.globalAlpha = 1;
    r(c - 10, F - 37, 20, 38, "dark"); r(c - 8, F - 34, 16, 30, SB); r(c - 2, F - 36, 4, 1, "metal"); r(c - 2, F - 3, 4, 2, "metal"); const k = Math.floor(t * (s.hot ? 6 : 1.5));
    for (let i = 0; i < 4; i++) { const y = F - 32 + i * 7; r(c - 6, y, 3, 3, ["blue", "yellow", "red", "leafL"][(i + k) % 4]); r(c - 2, y, 8, 1, ST); r(c - 2, y + 2, [5, 7, 4, 6][(i + k) % 4], 1, SL); }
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
  }, fg(t, s) {
    for (const [i, y] of [54, 34, 14].entries()) { r(c - 51, F - y + 2, 14, 7, SB); for (let k = 0; k < 3; k++) r(c - 50, F - y + 3 + k * 2, 3 + (Math.floor(t * 5) + k * 3 + i) % 8, 1, BAD); }
    for (let i = 0; i < 42; i++) { const u = (t * .55 + hash(i, 61)) % 1, from = F - [48, 28, 8][i % 3], gate = F - 27 + hash(i, 62) * 6; let x, y; if (s.hot && u > .36) continue; if (u < .4) { x = c - 34 + u / .4 * 20; y = from + (gate - from) * ease(u / .4); } else { x = c - 14 + (u - .4) / .6 * 40; y = gate + Math.sin(i) * (u - .4) * 9; } r(x, y, 3, 2, i % 5 ? "red" : "yellow"); }
    if (s.hot) { r(c - 13, F - 30, 9, 12, "leaf"); r(c - 11, F - 28, 5, 1, "leafL"); } const q = s.hot ? 0 : Math.floor(t * 9) % 2, x = c + 27 + q; r(x, F - 56, 28, 60, "dark"); r(x + 1, F - 55, 26, 58, "metal"); r(x + 3, F - 52, 22, 15, SB);
    for (let i = 0; i < 10; i++) { const ok = s.hot || i < 3, h = ok ? 2 + (s.hot ? i % 3 : 0) : Math.min(12, 7 + (Math.floor(t * 6) + i * 5) % 6); r(x + 4 + i * 2, F - 38 - h, 1, h, ok ? OK : BAD); }
    for (let j = 0; j < 5; j++) { const y = F - 33 + j * 7; r(x + 3, y, 22, 5, "dark"); r(x + 5, y + 2, 9, 1, "metalL"); r(x + 19, y + 2, 2, 1, s.hot ? OK : (Math.floor(t * 8) + j) % 3 ? BAD : "yellow"); r(x + 22, y + 2, 2, 1, !s.hot && (Math.floor(t * 6) + j) % 2 ? BAD : "dark"); }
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
  }, fg(t, s) {
    const T = 5, k = s.hot ? t - s.hotAt : t % T, n = Math.floor(t / T), a = k / T * Math.PI * 2 - Math.PI / 2; for (let i = 0; i < 6; i++) r(c - 39 + Math.cos(a) * i, F - 54 + Math.sin(a) * i, 1, 1, i ? "red" : "ink");
    for (let i = 0; i < 5; i++) r(c - 15 + i * 7, F - 58, 2, 9, i < n % 5 + 1 ? "red" : "paperS");
    for (let i = 0; i < 4; i++) r(c - 49, F - 32 + i * 4, [12, 7, 15, 9][i], 1, i === n % 4 && k < 1.2 ? BAD : OK2);
    for (let i = 0; i < 3; i++) { const u = (k - i * .4) / 2.2; if (u > 0 && u < 1) { const go = u < .55, v = go ? u / .55 : 1 - (u - .55) / .45; r(c - 24 + v * 51, F - 27, 4, 3, go ? "blue" : "red"); } }
    const hit = k > 1 && k < 2.3; for (let j = 0; j < 3; j++) { r(c + 47, F - 43 + j * 6, 2, 1, hit ? BAD : OK2); r(c + 50, F - 43 + j * 6, 2, 1, hit && Math.floor(t * 8) % 2 ? BAD : "dark"); }
    cat(c + 1, F + 7, 1, "nap", t);
  } },
  // the small picture on the recruiter page
  me: { min: [56, 56], bg: indoor, fg(t, s) { person(c - 18, F + 5, 1, { step: 0, cup: s.hot ? Math.sin(clamp((t - s.hotAt) / 3, 0, 1) * Math.PI) * .99 : 0, bob: Math.floor(t * 1.2) % 2, blink: t % 3.7 < .14 }); cat(c + 7, F + 6 - (s.hot ? Math.round(Math.abs(Math.sin((t - s.hotAt) * 5)) * 3) : 0), -1, "sit", t); } },
};

for (const el of document.querySelectorAll("canvas[data-scene]")) rooms.push({ el, X: el.getContext("2d"), art: ART[el.dataset.scene], node: el.closest(".node"), link: el.closest("a"), tapAt: -9, light: 0, v: .06, since: 0, moodAt: -9, mood: "", seen: false });
rooms.size = o => { const b = o.el.getBoundingClientRect(), D = devicePixelRatio || 1, [w, h] = o.art.min; if (!b.width || !b.height) return void (o.W = 0); const k = Math.max(1, Math.floor(Math.min(b.width * D / w, b.height * D / h))); o.W = o.el.width = Math.ceil(b.width * D / k); o.H = o.el.height = Math.ceil(b.height * D / k); o.bg = null; };
rooms.draw = (o, dt) => {
  if (!o.W) return; const keep = C; C = CS; W = o.W; H = o.H; F = H - (o.node ? 9 : Math.round(clamp(H * .14, 9, 16))); c = Math.floor(W / 2);
  if (!o.bg || o.bgNight !== night) { o.bg = Object.assign(document.createElement("canvas"), { width: W, height: H }); g = o.bg.getContext("2d"); o.art.bg(); o.bgNight = night; }
  g = o.X; g.drawImage(o.bg, 0, 0);
  if (o.node) { const k = o.node.classList; if (k.contains("on") && !o.on) o.since = reduce.matches ? clock - 9 : clock; o.on = k.contains("on"); o.hit = k.contains("hit"); o.miss = k.contains("miss"); }
  { const h = o.link ? o.link.matches((mouse.matches ? ":hover, " : "") + ":focus-visible, :active") && !reduce.matches : clock - o.tapAt < 3.6; if (h && !o.hot) o.hotAt = o.link ? clock : o.tapAt; o.hot = h; }
  point(o.el, W, H); o.art.fg(clock, o); shine();
  if (o.node) { const to = o.on ? o.miss ? .55 : 1 : o.hot ? 1 : 0; o.light = reduce.matches ? to : o.light + clamp(to - o.light, -dt * 4, dt * 4); g.globalAlpha = .42 * (1 - o.light); r(0, 0, W, H, "#0f1a26"); g.globalAlpha = 1; }
  C = keep;
};
// a tap on a picture plays its little reaction for a few seconds: every scene reads s.hot for it. A picture inside a link reacts
// while it is pointed at, focused or pressed instead, so the first tap still opens the link
for (const o of rooms) if (!o.link) o.el.addEventListener("click", () => {
  o.hot = false; o.tapAt = clock - (reduce.matches ? 1 : 0); rooms.draw(o, 0);
  if (reduce.matches) { clearTimeout(o.end); o.end = setTimeout(() => { o.tapAt = -9; rooms.draw(o, 0); }, 3000); }   // one still picture of it
});
addEventListener("quest", () => { const o = rooms.find(o => o.art === ART.path); o.from = o.x; o.start = undefined; if (reduce.matches) still(); wake(); });   // a new step: walk again
document.querySelector(".guard")?.addEventListener("mood", e => { const o = rooms.find(o => o.art === ART.guard); o.mood = e.detail; o.moodAt = clock; wake(); if (reduce.matches) setTimeout(() => { o.mood = ""; wake(); }, 1200); });
}

/* ---------- size, theme, clock ---------- */
const themeNow = () => root.dataset.theme === "dark" ? 1 : 0, FRAME = 1 / 14;   // 14 pictures a second: enough for pixel art, light on a cheap phone
let clock = 3, last = 0, raf = 0, seen = !!cv, acc = 0;
function paint() { mix(night); if (W) { sky = layer(paintSky); town = layer(paintTown); roof = layer(paintRoof); draw(clock); } }
function size() {
  if (!cv) return paint();
  const box = cv.getBoundingClientRect(), D = devicePixelRatio || 1; if (!box.width || !box.height) return void (W = 0);
  const s = Math.max(1, Math.floor(Math.min(box.width * D / 168, box.height * D / 116)));   // whole device pixels, so every square is the same size
  W = cv.width = Math.ceil(box.width * D / s); H = cv.height = Math.ceil(box.height * D / s);
  ox = Math.floor((W - 168) / 2); G = H - clamp(Math.round(H * .24), 28, 46);
  // the buttons follow the drawing, and are never smaller than a fingertip
  const k = s / D; for (const o of Object.values(THINGS)) if (o.el) { const w = Math.max(44, o.w * k), h = Math.max(44, o.h * k); Object.assign(o.el.style, { left: clamp((ox + o.x) * k - w / 2, 0, box.width - w) + "px", top: clamp((G + o.y) * k - h / 2, 0, box.height - h) + "px", width: w + "px", height: h + "px" }); }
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

/* ---------- tapping the roof ---------- */
const room = cv.parentElement, make = (tag, o) => Object.assign(document.createElement(tag), o), call = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
THINGS.scope.say = `Today it points at ${SEASON.today.words.replace(/^([^,]*), ([^,]*), (\w+)/, "$1: $2, in $3")}. It looks at a new place almost every day.`;
const note = make("div", { id: "note", hidden: true }), words = make("p", {}), way = make("a", {}), tip = make("p", { className: "tip", textContent: "Tap what twinkles" }); note.append(words, way); tip.setAttribute("aria-hidden", "true"); room.append(tip);
const shut = () => { if (!open) return; THINGS[open].el.setAttribute("aria-expanded", "false"); open = ""; note.hidden = true; if (reduce.matches) still(); };
let calmT = 0;
function press(k) {
  const o = THINGS[k]; if (open !== k) shut(); open = k; used.add(k); if (used.size === Object.keys(THINGS).length) call("found", "roof"); tip.remove(); since[k] = clock - (reduce.matches ? 1.2 : 0);   // with reduced motion: one still moment of the scene instead
  if (reduce.matches) { still(); clearTimeout(calmT); calmT = setTimeout(() => { delete since[k]; still(); }, 4000); }
  words.textContent = o.say; way.textContent = o.go + " →"; way.href = o.to; o.el.after(note); o.el.setAttribute("aria-expanded", "true"); note.hidden = false;
  const a = o.el.getBoundingClientRect(), b = room.getBoundingClientRect(), x = clamp(a.left - b.left + a.width / 2 - note.offsetWidth / 2, 8, Math.max(8, b.width - note.offsetWidth - 8)), y = o.low ? b.height - note.offsetHeight - 8 : Math.max(8, a.top - b.top - note.offsetHeight - 10);
  note.style.left = x + "px"; note.style.top = y + "px"; call("note", o.notes); if (k === "scope") call("found", "city");
}
for (const [k, o] of Object.entries(THINGS)) { o.el = make("button", { type: "button", className: "thing" }); o.el.setAttribute("aria-label", o.name); o.el.setAttribute("aria-expanded", "false"); o.el.setAttribute("aria-controls", "note"); o.el.addEventListener("click", () => press(k)); room.append(o.el); }
way.addEventListener("click", shut); new ResizeObserver(shut).observe(cv); document.addEventListener("click", e => { if (!e.target.closest(".thing,#note")) shut(); });
room.addEventListener("keydown", e => { if (e.key === "Escape" && open) { const b = THINGS[open].el; shut(); b.focus(); } });
size();
// the window page opens with three quick taps on the sun or the moon, and nowhere else. It has no star and no answer to a tap, and a tap anywhere else starts the count again
let taps = 0, tapped = 0;
const tap = e => {
  if (!e.isPrimary || room.classList.contains("opening")) return;   // more taps while it opens would start the load again
  const b = cv.getBoundingClientRect(), [x, y] = moon(), k = b.width / W; if (e.target !== cv || Math.hypot(e.clientX - b.left - x * k, e.clientY - b.top - y * k) > Math.max(22, 11 * k)) return void (taps = 0);
  taps = e.timeStamp - tapped < 1200 ? taps + 1 : 1; tapped = e.timeStamp;
  if (taps === 1) fetch("/window/").catch(() => {});   // gets the page ready, so the third tap opens it faster
  if (taps === 3) { room.classList.add("opening"); location.href = "/window/"; }
};
room.addEventListener("pointerup", tap);   // not click: phones drop some clicks when taps are fast
addEventListener("pageshow", () => { taps = 0; room.classList.remove("opening"); });   // Back can bring this page back as it was
})();
