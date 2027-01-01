/* The page is encrypted. The word typed here makes the key, so the readable text is never on the server. */
(() => {
const form = document.querySelector("#lock"), word = document.querySelector("#word"), say = document.querySelector("#say"), go = form.querySelector("button");
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const tidy = s => s.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");   // phones like to add a capital letter or a space
// the top bar and the side marker, as on the other pages; the names come from the page itself, so they stay locked too
const menu = page => {
  const nav = document.querySelector(".nav"), rail = document.createElement("div"), heads = [...page.querySelectorAll("h2")], calm = matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth";
  rail.className = "rail"; rail.setAttribute("aria-hidden", "true"); let picked = -1, lit;
  heads.forEach((h, i) => {
    h.id = "part" + i; h.tabIndex = -1;
    const a = document.createElement("a"), b = document.createElement("a"), s = document.createElement("span"); a.href = b.href = "#" + h.id; b.tabIndex = -1; a.textContent = s.textContent = h.dataset.nav; b.append(s);
    [a, b].forEach(l => l.addEventListener("click", e => { e.preventDefault(); picked = i; spy(); h.scrollIntoView({ behavior: calm }); h.focus({ preventScroll: true }); }));
    nav.append(a); rail.append(b);
  });
  const spy = () => {
    const left = document.documentElement.scrollHeight - innerHeight - scrollY, line = Math.max(nav.closest(".top").getBoundingClientRect().bottom + 40, innerHeight - Math.max(0, left));   // near the end the line slides down, so the last short parts get their turn
    const i = picked >= 0 ? picked : heads.findLastIndex(h => h.getBoundingClientRect().top <= line); if (i === lit) return; lit = i;
    [...nav.children].forEach((a, n) => n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    [...rail.children].forEach((b, n) => b.classList.toggle("at", n === i)); rail.classList.toggle("on", i >= 0);
    if (i >= 0) { rail.style.setProperty("--at", i); const a = nav.children[i]; nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calm }); }
  };
  ["wheel", "touchmove", "pointerdown", "keydown"].forEach(t => addEventListener(t, () => { picked = -1; }, { passive: true }));   // a clicked link stays lit until the reader scrolls
  addEventListener("scroll", spy, { passive: true }); addEventListener("resize", spy);
  nav.hidden = false; page.append(rail); spy();
};
// pixel icons, picked by what a section holds, so no locked name is written here
const ICONS = { ".plan": "M2 0h2v1h-2zM2 1h8v1h-8zM2 2h9v1h-9zM2 3h10v1h-10zM2 4h9v1h-9zM2 5h8v1h-8zM2 6h2v1h-2zM2 7h2v1h-2zM2 8h2v1h-2zM2 9h2v1h-2zM2 10h2v1h-2z", ".notes": "M1 0h8v1h-8zM1 1h1v1h-1zM8 1h2v1h-2zM1 2h1v1h-1zM8 2h3v1h-3zM1 3h1v1h-1zM10 3h1v1h-1zM1 4h1v1h-1zM3 4h6v1h-6zM10 4h1v1h-1zM1 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM3 6h6v1h-6zM10 6h1v1h-1zM1 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM3 8h4v1h-4zM10 8h1v1h-1zM1 9h1v1h-1zM10 9h1v1h-1zM1 10h10v1h-10z", ".bits": "M0 0h12v1h-12zM0 1h1v1h-1zM5 1h2v1h-2zM11 1h1v1h-1zM0 2h1v1h-1zM5 2h2v1h-2zM11 2h1v1h-1zM0 3h1v1h-1zM5 3h2v1h-2zM11 3h1v1h-1zM0 4h1v1h-1zM5 4h2v1h-2zM11 4h1v1h-1zM0 5h12v1h-12zM0 6h1v1h-1zM5 6h2v1h-2zM11 6h1v1h-1zM0 7h1v1h-1zM5 7h2v1h-2zM11 7h1v1h-1zM0 8h1v1h-1zM5 8h2v1h-2zM11 8h1v1h-1zM0 9h12v1h-12z", ".cols": "M10 1h2v1h-2zM9 2h3v1h-3zM8 3h3v1h-3zM0 4h2v1h-2zM7 4h3v1h-3zM0 5h3v1h-3zM6 5h3v1h-3zM1 6h3v1h-3zM5 6h3v1h-3zM2 7h5v1h-5zM3 8h3v1h-3zM4 9h1v1h-1z", ".next": "M2 0h1v1h-1zM9 0h1v1h-1zM1 1h10v1h-10zM0 2h1v1h-1zM11 2h1v1h-1zM0 3h12v1h-12zM0 4h1v1h-1zM11 4h1v1h-1zM0 5h1v1h-1zM2 5h2v1h-2zM5 5h2v1h-2zM8 5h2v1h-2zM11 5h1v1h-1zM0 6h1v1h-1zM11 6h1v1h-1zM0 7h1v1h-1zM2 7h2v1h-2zM5 7h2v1h-2zM8 7h2v1h-2zM11 7h1v1h-1zM0 8h1v1h-1zM11 8h1v1h-1zM0 9h12v1h-12z", '[href^="mailto:"]': "M0 1h12v1h-12zM0 2h2v1h-2zM10 2h2v1h-2zM0 3h1v1h-1zM2 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM0 4h1v1h-1zM3 4h1v1h-1zM8 4h1v1h-1zM11 4h1v1h-1zM0 5h1v1h-1zM4 5h1v1h-1zM7 5h1v1h-1zM11 5h1v1h-1zM0 6h1v1h-1zM5 6h2v1h-2zM11 6h1v1h-1zM0 7h1v1h-1zM11 7h1v1h-1zM0 8h1v1h-1zM11 8h1v1h-1zM0 9h12v1h-12z", key: "M2 2h4v1h-4zM1 3h2v1h-2zM5 3h2v1h-2zM1 4h1v1h-1zM6 4h1v1h-1zM1 5h1v1h-1zM6 5h6v1h-6zM1 6h1v1h-1zM6 6h6v1h-6zM1 7h2v1h-2zM5 7h2v1h-2zM9 7h1v1h-1zM11 7h1v1h-1zM2 8h4v1h-4zM9 8h1v1h-1zM11 8h1v1h-1z", other: "M1 0h8v1h-8zM1 1h1v1h-1zM8 1h2v1h-2zM1 2h1v1h-1zM8 2h3v1h-3zM1 3h1v1h-1zM10 3h1v1h-1zM1 4h1v1h-1zM3 4h6v1h-6zM10 4h1v1h-1zM1 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM3 6h6v1h-6zM10 6h1v1h-1zM1 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM3 8h4v1h-4zM10 8h1v1h-1zM1 9h1v1h-1zM10 9h1v1h-1zM1 10h10v1h-10z" };
const icon = name => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS(s.namespaceURI, "path"); s.setAttribute("class", "ico"); s.setAttribute("viewBox", "0 0 12 12"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", ICONS[name]); s.append(p); return s; };
const badge = page => page.querySelectorAll("section h2").forEach(h => { const s = h.closest("section"); h.prepend(icon(Object.keys(ICONS).find(k => s.matches(k) || s.querySelector(k)) ?? "other")); });
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
// the plan: every line gets a box. A tick is kept on this device at once; "Save for everyone" hands it to GitHub, where only the owner's save counts (see plan.js)
const plan = list => {
  const MINE = "plan-mine", steps = [...list.children].map(li => ({ li, head: li.querySelector("span"), dates: li.querySelector("span").textContent, boxes: [...li.querySelectorAll("ul li")].map(row => {
    const box = make("input", { type: "checkbox", checked: row.classList.contains("ok") }); row.querySelector(".sr-only")?.remove(); row.className = ""; const label = make("label", {}, box, make("span", {}, ...row.childNodes)); row.append(label); return box; }) }));
  const boxes = steps.flatMap(s => s.boxes), ticks = () => steps.map(s => s.boxes.map(b => +b.checked).join("")).join("."), first = ticks(), shape = t => t.replace(/1/g, "0");
  const fits = p => p && shape(p.ticks) === shape(first), show = t => { const v = t.replace(/\./g, ""); boxes.forEach((b, i) => { b.checked = v[i] === "1"; }); };   // an old save for a plan with other lines is left out
  const own = () => { try { const m = JSON.parse(localStorage.getItem(MINE)); return m && typeof m.ticks === "string" && fits(m) ? m : null; } catch { return null; } }, drop = () => { try { localStorage.removeItem(MINE); } catch {} };
  const save = make("a", { className: "btn", target: "_blank", rel: "noopener", textContent: "Save for everyone ↗" }), undo = make("button", { type: "button", className: "small", textContent: "Undo" }), info = make("p"), bar = make("div", { className: "saver" }, info, make("div", {}, save, undo)); info.setAttribute("role", "status");
  let saved = PLAN.known(), away = false, timer = 0, offline = false;
  const base = () => fits(saved) ? saved.ticks : first;
  const draw = () => {
    const now = ticks(), open = steps.findIndex(s => s.boxes.some(b => !b.checked)), step = open < 0 ? 7 : open + 1, dirty = now !== base();
    steps.forEach((s, i) => { const n = i + 1 < step ? "Done" : i + 1 === step ? "I am here" : ""; s.li.classList.toggle("done", n === "Done"); s.li.classList.toggle("now", n === "I am here"); s.head.textContent = [n, s.dates].filter(Boolean).join(" · "); });
    save.href = PLAN.link({ step, ticks: now }); save.hidden = undo.hidden = !dirty;
    info.textContent = dirty ? away ? "Waiting for GitHub. Press Create there, then come back here." : "Kept on this device only, for now." : offline ? "GitHub did not answer, so these are the last ticks this device knows." : away ? "Saved. Everyone sees these ticks now." : "Everyone sees these ticks.";
  };
  const sync = async () => {
    try { const p = await PLAN.load(); offline = false; if (p) { saved = p; const m = own(); if (m && (m.ticks === base() || m.at < p.at)) drop(); } } catch { offline = true; }   // a newer save wins over old ticks on this device
    show(own()?.ticks ?? base()); draw();
  };
  const again = left => { clearTimeout(timer); sync().then(() => { if (away && ticks() !== base() && left) timer = setTimeout(again, 8000, left - 1); }); };   // GitHub can take a minute to show a new save
  list.addEventListener("change", () => { away = false; clearTimeout(timer); try { localStorage.setItem(MINE, JSON.stringify({ ticks: ticks(), at: Date.now() })); } catch {} if (ticks() === base()) drop(); draw(); });
  undo.addEventListener("click", () => { away = false; drop(); show(base()); draw(); boxes[0].focus(); });
  save.addEventListener("click", () => { away = true; draw(); });
  addEventListener("visibilitychange", () => { if (!document.hidden && away) again(10); });
  const hold = make("div"); list.replaceWith(hold); hold.append(list, bar);   // the bar floats over the plan only, never over its heading
  show(own()?.ticks ?? base()); draw(); sync();
};
// notes: each one is locked in this browser with a key that is only inside the locked page, then kept in a small database that sees locked text only.
// The newest one for each reader is in a box at the top, the others are in a list near the end
const notes = (page, top) => {
  const CACHE = "notes", DRAFT = "note-draft", MAX = 12000, get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
  const { key: raw, at, url, api, pass, to, tags = "", empty = "" } = top.dataset, names = tags.split("|").filter(Boolean), key = crypto.subtle.importKey("raw", bytes(raw), "AES-GCM", false, ["encrypt", "decrypt"]), first = { at: Date.parse(at), to: names[to], body: [...top.childNodes] };
  const ask = async (what, more) => { const res = await fetch(`${url}/rest/v1/rpc/page_notes_${what}`, { method: "POST", headers: { apikey: api, "Content-Type": "application/json" }, body: JSON.stringify({ k: pass, ...more }), signal: AbortSignal.timeout?.(15000) }); if (!res.ok) throw new Error("notes " + res.status); return res; };
  const lock = async (text, to) => {
    const iv = crypto.getRandomValues(new Uint8Array(12)), data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key, new TextEncoder().encode(JSON.stringify({ text, to, at: Date.now() }))));
    return btoa(Array.from([...iv, ...data], c => String.fromCharCode(c)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  };
  const unlock = async (id, seen = Infinity) => {   // null for anything that was not locked with our key
    try { const b = bytes(id.replace(/-/g, "+").replace(/_/g, "/")), n = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, await key, b.slice(12)))); return { text: n.text, to: names[n.to], at: Math.min(n.at, seen), body: [make("p", { textContent: n.text })] }; } catch { return null; }
  };
  const old = make("div", { className: "older" }), area = make("textarea", { id: "new-note", rows: 6, dir: "auto" }), send = make("button", { type: "button", className: "btn", textContent: "Save the note", disabled: true }), info = make("p"), h = make("h2", { textContent: "Notes" });
  const picks = names.map((n, i) => make("input", { type: "radio", name: "note-to", value: i })), who = make("fieldset", { className: "who", hidden: !names.length }, make("legend", { textContent: "Who is it for?" }), ...names.map((n, i) => make("label", {}, picks[i], make("span", { textContent: n }))));
  h.dataset.nav = "Notes"; info.setAttribute("role", "status");
  page.append(make("section", { className: "notes" }, h, old, make("label", { htmlFor: "new-note", textContent: "Write a new note" }), area, who, send, info));
  const boxes = (names.length ? names : [""]).map((_, k) => k ? make("section", { className: "note" }) : top), pair = make("div", { className: "pair" }); top.replaceWith(pair); pair.append(...boxes);
  const blank = k => { const go = make("button", { type: "button", className: "btn ghost", textContent: "Write the first one" }); go.addEventListener("click", () => { picks[k].checked = true; typed(); area.focus({ preventScroll: true }); area.scrollIntoView({ block: "center" }); }); return [make("small", { textContent: names[k] }), make("p", { textContent: empty.replace("{}", names[k].toLowerCase()) }), go]; };
  let mine = "", turn = 0, busy = false;
  const draw = async list => {
    const all = (await Promise.all([...new Map(list)].map(([id, seen]) => unlock(id, seen)))).filter(Boolean).concat(first).sort((a, b) => b.at - a.at);
    const name = i => `Note ${all.length - i} · ${all[i].to ? all[i].to + " · " : ""}${new Date(all[i].at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`, open = new Set([...old.querySelectorAll("[open]")].map(d => d.dataset.n));
    const newest = boxes.map((_, k) => all.findIndex(n => n.to === names[k])), rest = all.map((_, i) => i).filter(i => !newest.includes(i));
    boxes.forEach((box, k) => { const i = newest[k]; box.replaceChildren(...(i < 0 ? blank(k) : [...(names.length || all.length > 1 ? [make("small", { textContent: name(i) })] : []), ...all[i].body])); });
    old.replaceChildren(...(rest.length ? rest.map(i => { const no = String(all.length - i), d = make("details", { open: open.has(no) }, make("summary", { textContent: name(i) }), ...all[i].body); d.dataset.n = no; return d; }) : [make("p", { textContent: "When a new note is saved, the older ones are kept here." })]));
  };
  const load = async () => { const list = (await (await ask("list")).json()).map(n => [n.body, Date.parse(n.made)]); put(CACHE, JSON.stringify(list)); await draw(list); return list; };
  const chosen = () => picks.find(p => p.checked)?.value, ready = () => mine && mine.length <= MAX && (!names.length || chosen());
  const offer = id => { mine = id; put(DRAFT, id); send.disabled = busy || !ready(); info.textContent = id.length > MAX ? "This note is too long to save. Make it shorter, or split it in two." : id && !ready() ? "Choose who it is for, then save it." : ""; };
  const typed = async () => { const n = ++turn, text = area.value.trim(); send.disabled = true; const id = text && await lock(text, chosen()); if (n === turn) offer(id); };
  area.addEventListener("input", typed); who.addEventListener("change", typed);
  send.addEventListener("click", async () => {
    const id = mine; busy = send.disabled = true; info.textContent = "Saving…";
    try {
      if (!(await load()).some(n => n[0] === id)) await ask("add", { note: id });   // a save whose answer got lost is not sent twice
      if (mine === id) { area.value = mine = ""; for (const p of picks) p.checked = false; put(DRAFT); }
      info.textContent = "Saved. It is at the top of the page now."; await load().catch(() => {});
    } catch { info.textContent = "It was not saved. Your note is still here. Check your connection and try again."; }
    busy = false; send.disabled = !ready();
  });
  const start = async () => {   // what this browser saw last, and a note that was not saved yet
    let known = []; try { known = JSON.parse(get(CACHE)) || []; } catch {}
    await draw(known).catch(() => draw([])); const d = get(DRAFT), n = d && await unlock(d);
    if (n && !area.value) { area.value = n.text; for (const p of picks) p.checked = names[p.value] === n.to; offer(d); }
    load().catch(() => { info.textContent = "The notes did not load, so a new one may be missing here. Try again later."; });
  };
  start();
};
// a new word: the page is locked again here, in the browser, and saved as a file. The word itself goes nowhere
const reword = (page, text, old) => {
  const b64 = b => { let s = ""; for (const c of new Uint8Array(b)) s += String.fromCharCode(c); return btoa(s); };
  const field = (id, name) => { const i = make("input", { id, type: "password", required: true, autocapitalize: "none", spellcheck: false }); i.setAttribute("autocomplete", "off"); return [make("label", { htmlFor: id, textContent: name }), i]; };
  const [l1, w1] = field("new1", "New secret word"), [l2, w2] = field("new2", "Type it again"), eye = make("input", { type: "checkbox" }), out = make("p"), btn = make("button", { className: "btn", textContent: "Lock it and save the file" }); out.setAttribute("role", "status");
  const f = make("form", {}, make("p", { textContent: "Use at least 4 different words that nobody would guess, and no names. The ticks stay as they are." }), l1, w1, l2, w2, make("label", { className: "show" }, eye, "Show what I type"), btn, out);
  eye.addEventListener("change", () => { w1.type = w2.type = eye.checked ? "text" : "password"; });
  const weak = w => { const p = w.split(" "), known = new Set([...tidy(old).split(" "), ...tidy(document.title).split(/[^a-z]+/), ...tidy(page.querySelector(".jp")?.getAttribute("aria-label") ?? "").split(/[^a-z]+/), "password", "secret", "window", "word"]); return w.length < 16 || new Set(p).size < 4 || p.filter(x => x.length > 2).length < 4 ? "Too easy to guess. Use at least 4 different words, 16 letters in all." : p.some(x => [...known].some(k => k.length > 3 && x.includes(k)) || known.has(x)) ? "Leave out names, the old word and words like password." : /^(\w)\1*$/.test(w.replace(/ /g, "")) || p.every(x => /^\d+$/.test(x)) ? "Use real words, not only numbers." : ""; };
  f.addEventListener("submit", async e => {
    e.preventDefault(); const w = tidy(w1.value), no = w !== tidy(w2.value) ? "The two words are not the same." : weak(w); if (no) return void (out.textContent = no);
    btn.disabled = true; out.textContent = "Locking…";
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), rounds = 1000000, raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(w), "PBKDF2", false, ["deriveKey"]);
      const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, raw, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]), data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
      if (new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data)) !== text) throw new Error("check");
      const url = URL.createObjectURL(new Blob([JSON.stringify({ rounds, salt: b64(salt), iv: b64(iv), data: b64(data) })], { type: "application/json" })), a = make("a", { href: url, download: "data.json" }); page.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      f.reset(); w1.type = w2.type = "password"; out.textContent = "Saved as data.json in your downloads. Send that file in the project chat, never the word. The old word works until the new file is live.";
    } catch { out.textContent = "It did not work. Try again, or use another browser."; }
    btn.disabled = false;
  });
  page.append(make("details", { className: "reword" }, make("summary", {}, icon("key"), "Change the secret word"), f));
};
document.querySelector("#eye").addEventListener("change", e => { word.type = e.target.checked ? "text" : "password"; });
form.addEventListener("submit", async e => {
  e.preventDefault(); if (go.disabled) return;
  go.disabled = true; say.textContent = "Checking…";
  try {
    const res = await fetch("/window/data.json", { cache: "no-cache", signal: AbortSignal.timeout?.(30000) }); if (!res.ok) throw new Error("no data");
    const box = await res.json();
    const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(tidy(word.value)), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(box.salt), iterations: box.rounds }, raw, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(box.iv) }, key, bytes(box.data)));
    const page = document.querySelector("#page"); page.innerHTML = text;   // safe: the lock also proves nobody changed it
    plan(page.querySelector(".plan")); const note = page.querySelector(".note[data-key]"); if (note) notes(page, note); reword(page, text, word.value); badge(page); menu(page); SEASON.dress(page.querySelector(".scene"));
    const h = page.querySelector("h1"); h.tabIndex = -1; h.focus(); scrollTo(0, 0);
  } catch (err) {
    say.textContent = err.name === "OperationError" ? "That is not it. Try again." : "The page did not load. Check your connection and try again.";
    go.disabled = false; word.select();
  }
});
SEASON.dress(document.querySelector(".scene"));
})();
