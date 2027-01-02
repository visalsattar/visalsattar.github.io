/* What the telescope on the roof and the window page show today: a place in the world, its usual weather for the month, its season, and the day itself
   when it is a special one. home is the weather over the roof itself, in Peshawar. It is worked out from the date in Pakistan, so nothing is fetched and everybody sees the same day.
   Add ?day=2027-03-12 to the address to look at another day. */
const SEASON = (() => {
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- the places ----------
   climate: one group a month, s sun, c cloud, r rain, m mist, w snow; a letter written twice is more likely.
   half: n or s for the half of the world whose spring and autumn it has; a desert has neither.
   draw: b(x, up, w, h, colour) counts up from the ground, in a space 40 wide */
const dome = (b, x, y, rad, c) => { for (let j = 0; j <= rad; j++) { const q = Math.round(Math.sqrt(rad * rad - j * j)); b(x - q, y + j, q * 2 + 1, 1, c); } b(x, y + rad + 1, 1, 2, "#e0b64c"); };
const peak = (b, x, half, h, c, snow) => { for (let j = 0; j < h; j++) { const q = Math.round(half * (1 - j / h)); b(x - q, j, q * 2 + 1, 1, snow && j > h * .62 ? "#f2f6f7" : c); } };
const tower = (b, x, h, c, w = 2) => { b(x, 0, w, h, c); b(x - 1, Math.round(h * .7), w + 2, 1, c); b(x, h, w - 1, 3, "#e0b64c"); };
const arches = (b, x, w, h, c, hole) => { b(x, 0, w, h, c); for (let i = 2; i < w - 3; i += 5) { b(x + i, 0, 3, h - 4, hole); b(x + i + 1, h - 4, 1, 1, hole); } };
const PLACES = [
  { name: "Peshawar", half: "n", climate: "smrc srcm srcs scr sc s scr scr s s scm smc", draw: b => { arches(b, 2, 36, 12, "#b5654a", "#6f3b30"); b(14, 12, 12, 6, "#b5654a"); tower(b, 2, 18, "#a3573f", 3); tower(b, 35, 18, "#a3573f", 3); dome(b, 20, 18, 5, "#efe6d2"); dome(b, 9, 12, 3, "#efe6d2"); dome(b, 31, 12, 3, "#efe6d2"); } },
  { name: "Lahore", half: "n", climate: "mmsc msc s s s scr rrcs rrcs sc s mms mmsc", draw: b => { arches(b, 5, 30, 11, "#b0523c", "#6d2f25"); b(15, 11, 10, 3, "#b0523c"); tower(b, 1, 27, "#a04832", 3); tower(b, 36, 27, "#a04832", 3); dome(b, 20, 14, 5, "#f4efe3"); dome(b, 10, 11, 4, "#f4efe3"); dome(b, 30, 11, 4, "#f4efe3"); } },
  { name: "Islamabad", half: "n", climate: "srcm rscm rscr src sc scr rrcs rrcs scr s sc smc", draw: b => { for (const x of [2, 8, 31, 37]) tower(b, x, x % 31 === 8 || x === 31 ? 24 : 30, "#e4e7e2", 1); peak(b, 20, 14, 21, "#f1f2ec"); for (let j = 0; j < 18; j++) b(20, j, 1, 1, "#b9c3c4"); b(12, 0, 17, 2, "#b9c3c4"); } },
  { name: "Makkah", climate: "src sc s s s s s s s s src src", draw: b => { arches(b, 0, 40, 9, "#ece4d0", "#a99a7c"); tower(b, 3, 30, "#f3eddd"); tower(b, 35, 30, "#f3eddd"); b(13, 0, 15, 16, "#22242a"); b(13, 11, 15, 2, "#d9ae45"); b(22, 1, 3, 7, "#d9ae45"); } },
  { name: "Istanbul", half: "n", climate: "wwrc wrc rcs scr s s s s sc rcs rcm rcw", draw: b => { for (const x of [1, 8, 31, 38]) tower(b, x, x === 1 || x === 38 ? 25 : 31, "#c9ced0", 1); arches(b, 5, 30, 9, "#b4bcc0", "#7f8a91"); b(11, 9, 18, 4, "#b4bcc0"); dome(b, 20, 13, 8, "#8d9ea8"); dome(b, 10, 9, 4, "#8d9ea8"); dome(b, 30, 9, 4, "#8d9ea8"); } },
  { name: "Hunza", half: "n", climate: "ww wwwc wcs scr sc s s s s sc scw wwwc", draw: b => { peak(b, 28, 14, 31, "#7b8d9a", true); peak(b, 11, 13, 37, "#8c9ca8", true); peak(b, 21, 17, 16, "#66808a"); b(15, 12, 11, 7, "#d8c6a4"); b(17, 14, 2, 2, "#6a5540"); b(21, 14, 2, 2, "#6a5540"); b(14, 19, 13, 1, "#8a6b4c"); } },
  { name: "Cairo", climate: "scm s s sm s s s s s s s scm", draw: b => { peak(b, 30, 10, 15, "#c9a566"); peak(b, 14, 15, 23, "#dcb976"); for (let j = 0; j < 23; j++) { const q = Math.round(15 * (1 - j / 23)); b(14, j, q + 1, 1, "#c39d5f"); } b(36, 0, 1, 9, "#7a5b3c"); b(33, 9, 7, 1, "#4e8456"); b(34, 10, 5, 1, "#4e8456"); } },
  { name: "Dubai", climate: "smc smc s s s s s s s s s smc", draw: b => { for (const [x, h, w] of [[13, 16, 13], [15, 24, 9], [17, 31, 5], [18, 36, 3]]) { b(x, 0, w, h, "#9fb7c4"); b(x + w - 2, 0, 2, h, "#86a0af"); } b(19, 36, 1, 4, "#9fb7c4"); b(31, 0, 7, 14, "#b9cbd3"); b(2, 0, 7, 18, "#b9cbd3"); b(4, 18, 5, 3, "#b9cbd3"); } },
  { name: "Paris", half: "n", climate: "wwcr wcrm crs scr scr sc s s scr crm crm wcrm", draw: b => { for (let j = 0; j < 34; j++) { const q = Math.round(11 * (1 - j / 34) ** 1.9) + 1; if (j < 7) { b(20 - q, j, 5, 1, "#8d7b68"); b(16 + q, j, 5, 1, "#8d7b68"); } else b(20 - q, j, q * 2 + 1, 1, j % 3 ? "#8d7b68" : "#75644f"); } b(9, 7, 23, 2, "#75644f"); b(15, 15, 11, 2, "#75644f"); b(20, 34, 1, 4, "#8d7b68"); } },
  { name: "London", half: "n", climate: "wcrm wcrm crs scr scr sc sc scr scr crm rmc wcrm", draw: b => { b(12, 0, 27, 10, "#c0a878"); for (let x = 14; x < 38; x += 4) { b(x, 2, 2, 5, "#8b7650"); b(x, 10, 1, 3, "#c0a878"); } b(3, 0, 8, 27, "#cdb585"); b(4, 20, 6, 6, "#f4f1e4"); b(6, 22, 1, 3, "#2b3238"); b(7, 22, 2, 1, "#2b3238"); b(2, 27, 10, 1, "#8b7650"); for (let j = 0; j < 7; j++) b(4 + (j >> 1), 28 + j, 6 - (j >> 1) * 2 + 1, 1, "#5d6f72"); } },
  { name: "New York", half: "n", climate: "wwcs wwcs crs rsc scr s sr s s sc crs wwcs", draw: b => { b(1, 0, 8, 19, "#93a5b0"); b(30, 0, 9, 23, "#93a5b0"); for (const [x, h, w] of [[12, 18, 16], [14, 27, 12], [17, 32, 6]]) b(x, 0, w, h, "#b3a898"); b(20, 32, 1, 6, "#8f8473"); for (let y = 3; y < 26; y += 3) for (let x = 15; x < 25; x += 3) b(x, y, 1, 2, "#f0dda0"); } },
  { name: "Tokyo", half: "n", climate: "s scw sc sr s rrc src s rrc sc s s", draw: b => { peak(b, 25, 20, 27, "#7d93ab", true); for (let i = 0; i < 4; i++) { b(6, i * 6, 6, 5, "#b9473a"); b(3 + (i >> 1), i * 6 + 5, 13 - (i >> 1) * 2, 1, "#3c4348"); } b(9, 24, 1, 5, "#e0b64c"); } },
  { name: "Sydney", half: "s", climate: "s sr src sc scr cr sc s s sc sr s", draw: b => { b(0, 0, 40, 3, "#c5a98a"); for (const [x, q] of [[6, 9], [14, 14], [24, 12], [32, 8]]) for (let j = 0; j < q; j++) { const k = Math.round(Math.sqrt(q * q - j * j) * .75); b(x, 3 + j, k, 1, j % 4 ? "#f6f4ec" : "#dcdcd4"); } } },
];
const MOSQUES = ["Lahore", "Islamabad", "Makkah", "Istanbul", "Peshawar"];

/* ---------- the special days ----------
   Pakistan usually sees the new moon a day after the Saudi calendar that browsers know, so the count starts a day later.
   shortcut: the moon is not seen by code, so a day can be one off; each Eid lasts three days here, which covers it. */
const EID = ["#ffd66e", "#f4f1e4", "#63c08f"], GREEN = ["#3fae74", "#f4f1e4"];
const LUNAR = (m, d) =>
  m === 9 ? { name: d === 27 ? "27th of Ramadan" : "Ramadan", lanterns: 1, moon: 1, lights: EID, stars: d === 27 } :
  m === 10 && d < 4 ? { name: "Eid al-Fitr", lanterns: 1, moon: 1, lights: EID, fireworks: EID } :
  m === 12 && (d === 8 || d === 9) ? { name: d === 9 ? "Day of Arafah" : "Hajj", at: "Makkah", lights: EID } :
  m === 12 && d > 9 && d < 13 ? { name: "Eid al-Adha", lanterns: 1, sheep: 1, lights: EID, fireworks: EID } :
  m === 1 && d === 1 ? { name: "Islamic New Year", moon: 1, lights: EID } :
  m === 3 && d === 12 ? { name: "12 Rabi al-Awwal", moon: 1, lights: GREEN } : null;
const SOLAR = {
  "01-01": { name: "New Year", fireworks: ["#ffd66e", "#7fc8f0", "#f08a7a"], lights: ["#ffd66e", "#7fc8f0", "#f08a7a"] },
  "03-23": { name: "Pakistan Day", at: "Islamabad", flag: 1, lights: GREEN },
  "08-14": { name: "Independence Day", at: "Islamabad", flag: 1, lights: GREEN, fireworks: GREEN },
};
const lunar = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", month: "numeric", day: "numeric" });
const moonDay = n => { if (!lunar.resolvedOptions().calendar.startsWith("islamic")) return []; const p = lunar.formatToParts(new Date((n - 1) * 864e5)), f = k => +p.find(q => q.type === k).value; return [f("month"), f("day")]; };

const WORDS = { s: "clear", c: "cloudy", r: "rainy", m: "misty", w: "snowy" }, LIGHTS = { spring: ["#f2a9bd", "#f4f1e4"], summer: ["#ffd66e", "#7fc8f0"], autumn: ["#f0a04b", "#ffd66e"], winter: ["#f4f1e4", "#7fc8f0"] };
function on(iso) {
  const n = Math.round(Date.parse(iso) / 864e5), month = +iso.slice(5, 7) - 1, friday = (n + 4) % 7 === 5, event = LUNAR(...moonDay(n)) || SOLAR[iso.slice(5)] || null;
  const name = event?.at || (friday || event?.moon || event?.sheep ? MOSQUES[(friday ? Math.floor(n / 7) : n) % MOSQUES.length] : PLACES[n * 5 % PLACES.length].name), place = PLACES.find(p => p.name === name);
  const skyOver = p => { const may = p.climate.split(" ")[month]; return may[Math.floor(hash(n, 7) * may.length)]; }, weather = skyOver(place), season = ["winter", "spring", "summer", "autumn"][Math.floor(((month + (place.half === "s" ? 7 : 1)) % 12) / 3)];
  return { iso, place, weather, home: skyOver(PLACES[0]), season, event, falls: place.half ? season : "", lights: event?.lights || LIGHTS[season], words: `${name}, ${WORDS[weather]}, ${season}${event ? ". " + event.name : friday ? ". Jumu'ah" : ""}` };
}
const asked = typeof location === "object" && new URLSearchParams(location.search).get("day");
const today = on(asked && !isNaN(Date.parse(asked)) && /^\d{4}-\d\d-\d\d$/.test(asked) ? asked : new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10));

/* ---------- drawing: b(x, y, w, h, colour, strength) fills one box ---------- */
const landmark = (b, x, ground) => today.place.draw((a, up, w, h, c) => b(x + a, ground - up - h, w, h, c));
// a row of small lights along a roof every evening; on a special day by day too, and down both sides of the building
const lights = (b, x, y, w, t, night, tall = 0) => {
  const one = (i, x, y) => b(x, y, 1, 1, today.lights[i % today.lights.length], (Math.floor(t * 1.5) + i) % 3 ? 1 : .45);
  if (night > .5 || today.event) for (let i = 0; i * 4 < w; i++) one(i, x + i * 4, y + i % 2);
  if (today.event) for (let i = 1; i * 4 < tall; i++) { one(i, x, y + i * 4); one(i + 1, x + w - 1, y + i * 4); }
};
const flag = (b, x, y, t) => { if (!today.event?.flag) return; b(x, y - 11, 1, 11, "#c9d0d2"); for (let i = 0; i < 11; i++) { const q = Math.round(Math.sin(t * 4 - i * .7) * .6); b(x + 1 + i, y - 11 + q, 1, 7, i < 3 ? "#f4f1e4" : "#1f7a4d"); if (i === 6 || i === 7) b(x + 1 + i, y - 9 + q + (i === 7), 1, i === 6 ? 3 : 1, "#f4f1e4"); } };
const LANTERN = ["..g..", ".ggg.", "gyyyg", "gyoyg", "gyyyg", ".ggg.", "..g.."], SHEEP = ["..wwwwww...", ".wwwwwwwwkk", "wwwwwwwwwkk", "wwwwwwwww..", ".wwwwwwww..", "..k.k.k.k..", "..k.k.k.k.."], INK = { g: "#c79a3c", y: "#ffdf8a", o: "#fff6d5", w: "#f4f1e4", k: "#4a4038" };
const art = (b, rows, x, y) => rows.forEach((row, j) => [...row].forEach((c, i) => INK[c] && b(x + i, y + j, 1, 1, INK[c])));
function air(b, w, h, t, night, { weather, event, falls } = today) {
  const many = w * h / 4000;
  if (event?.stars) for (let i = 0; i < 26 * many; i++) b(hash(i, 21) * w, hash(i, 22) * h * .55, 1, 1, "#fff3c4", night * (Math.sin(t + i * 2) > 0 ? .9 : .4));
  if (weather !== "s") b(0, 0, w, h, night > .5 ? "#1a2336" : "#8796a3", weather === "c" || weather === "w" ? .16 : .26);
  if (weather === "c" || weather === "r" || weather === "w") for (let i = 0; i < w / 22; i++) { const x = (hash(i, 31) * w + i * 22 + t * 1.2) % (w + 34) - 30, y = 1 + hash(i, 32) * h * .16, c = night > .5 ? "#46536e" : weather === "r" ? "#9fb0bc" : "#e6edf0"; b(x + 5, y, 16, 3, c, .9); b(x, y + 3, 28, 4, c, .9); }
  if (weather === "m") for (let i = 0; i < 5; i++) { const y = h * (.42 + i * .12), x = Math.sin(t * .16 + i * 2) * 12; b(x - 16, y, w + 32, h * .09, night > .5 ? "#7584a0" : "#f0f4f4", .2 + i * .06); }
  if (weather === "r") for (let i = 0; i < 46 * many; i++) { const u = (hash(i, 3) + t * (.9 + hash(i, 4) * .4)) % 1; b((hash(i, 5) * w + u * 7) % w, u * h, 1, 3, night > .5 ? "#9db9dc" : "#eef6fb", .6); }
  if (weather === "w") { for (let i = 0; i < 46 * many; i++) { const u = (hash(i, 3) + t * (.07 + hash(i, 4) * .05)) % 1; b((hash(i, 5) * w + Math.sin(t * .8 + i) * 2 + w) % w, u * h, 1, 1, "#ffffff", .95); } b(0, h - 2, w, 2, "#f2f6f7", .9); }
  const leaf = weather === "s" || weather === "c" ? { spring: ["#f2a9bd", "#f9d3dc"], autumn: ["#d9793a", "#c2543a", "#e0ad4a"] }[falls] : null;
  if (leaf) for (let i = 0; i < 13 * many; i++) { const u = (hash(i, 3) + t * (.05 + hash(i, 4) * .04)) % 1; b((hash(i, 5) * w + u * 20 + Math.sin(t + i * 3) * 3) % w, u * h, i % 2 + 1, 1, leaf[i % leaf.length]); }
  if (falls === "summer" && weather !== "r" && night > .5) for (let i = 0; i < 9 * many; i++) b(hash(i, 41) * w + Math.sin(t * .5 + i) * 4, h * (.6 + hash(i, 42) * .35) + Math.cos(t * .7 + i) * 2, 1, 1, "#e6f08a", Math.max(0, Math.sin(t * 1.3 + i * 2)));
  if (event?.fireworks) for (let i = 0; i < 3; i++) {
    const s = t / 3.4 + i / 3, k = Math.floor(s), u = s - k, x = w * (.14 + hash(k, i + 50) * .72), top = h * (.14 + hash(k, i + 60) * .24), c = event.fireworks[(k + i) % event.fireworks.length];
    if (u < .3) b(x, h - (h - top) * u / .3, 1, 3, c, .8); else for (let a = 0; a < 14; a++) for (const q of [1, .6]) { const d = (1 - (1 - (u - .3) / .7) ** 2) * h * .2 * q, v = a / 14 * Math.PI * 2; b(x + Math.cos(v) * d, top + Math.sin(v) * d + (u - .3) * 5, 1, 1, c, Math.min(1, (1 - u) * 2.2)); }
  }
  if (event?.lanterns) for (let i = 0, spots = w > 100 ? [.32, .68, .87, .21, .55] : [.4, .68, .87]; i < spots.length; i++) { const x = Math.round(spots[i] * w) - 2, y = 3 + i % 2 * 5;   // clear of the moon
    b(x + 2, 0, 1, y, "#8a6b3a"); if (night > .5) b(x - 2, y - 1, 9, 10, "#ffcf6e", .2 + Math.sin(t * 2 + i) * .05); art(b, LANTERN, x, y); }
  if (event?.sheep) art(b, SHEEP, Math.round(w * .3 + Math.sin(t * .2) * 4), h - 8);
}

/* ---------- the picture on the locked page: the weather goes over it, the place of the day into the drawing ---------- */
function dress(scene) {
  const pic = scene?.querySelector("svg,img"); if (!pic) return;
  const cv = Object.assign(document.createElement("canvas"), { className: "air", width: 160 }), X = cv.getContext("2d"), root = document.documentElement, calm = matchMedia("(prefers-reduced-motion:reduce)"); cv.setAttribute("aria-hidden", "true");
  const b = (x, y, w, h, c, a = 1) => { X.globalAlpha = a; X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let roof = null, caps = [];
  if (pic.matches("svg")) {
    const box = (x, y, w, h, c) => { const q = document.createElementNS(pic.namespaceURI, "rect"); for (const [k, v] of Object.entries({ x, y, width: w, height: h, fill: c })) q.setAttribute(k, v); return q; }, all = [...pic.children], n = (q, k) => +q.getAttribute(k);
    const wide = all.find(q => n(q, "width") === 48), g = document.createElementNS(pic.namespaceURI, "g"); g.setAttribute("class", "place"); landmark((...v) => g.append(box(...v)), 112, 56); wide.before(g);
    if (today.event?.moon) { const m = document.createElementNS(pic.namespaceURI, "g"); m.setAttribute("class", "bite"); for (let i = 0; i < 4; i++) m.append(box(22 - i, 7 + i, 4 + i, 10 - i * 2, "#14203f")); all.findLast(q => q.getAttribute("fill") === "#c9d0d2").after(m); }
    roof = [n(wide, "x"), n(wide, "y"), 48, 44]; caps = all.filter(q => q.getAttribute("fill") === "#121c36" && n(q, "width") > 9);
  }
  scene.append(cv, Object.assign(document.createElement("p"), { className: "today", textContent: "Today: " + (roof ? today.words : today.words.replace(/^[^,]*, /, "")) }));
  let last = 0, seen = true, raf = 0;
  const draw = now => {
    const at = pic.getBoundingClientRect(), h = Math.round(160 * at.height / at.width) || 0, night = root.dataset.theme === "dark" ? 1 : 0, t = calm.matches ? 3 : now / 1000; if (!h) return;
    if (cv.height !== h) cv.height = h; X.clearRect(0, 0, 160, h);
    const [x, y, w, tall] = roof || [82, h * .365, 33];   // where the wide building stands in the finished picture
    if (today.weather === "w") for (const q of caps) b(+q.getAttribute("x"), +q.getAttribute("y"), q.getAttribute("width"), 1, "#f2f6f7");
    lights(b, x, y, w, t, night, tall); flag(b, x + 6, y, t); air(b, 160, h, t, night);
  };
  const go = () => { if (!raf && seen && !document.hidden && cv.isConnected) raf = requestAnimationFrame(now => { raf = 0; if (now - last > 70) { last = now; draw(now); } if (!calm.matches) go(); }); };
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; go(); }).observe(scene); new ResizeObserver(() => { last = 0; go(); }).observe(pic);
  new MutationObserver(() => { last = 0; go(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); document.addEventListener("visibilitychange", go); calm.addEventListener("change", go);
}
return { on, today, landmark, lights, flag, air, dress };
})();
