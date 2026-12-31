/* The game layer: AI guard puzzle, badges, sound and recruiter view.
   Everything here is optional. The page reads fine without it. */
(() => {
const $ = s => document.querySelector(s), root = document.documentElement;
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

/* ---------- sound: rain on the window and somebody typing, made in the browser, off until asked for ---------- */
let ac = null, bus = null;
const soundBtn = $("#soundBtn"), vol = $("#vol");
vol.value = store.get("volume") ?? 50;
function ambience() {
  const rate = ac.sampleRate, len = rate * 24, fade = rate / 2, raw = new Float32Array(len + fade); let last = 0;
  for (let i = 0; i < raw.length; i++) { last = last * .97 + (Math.random() * 2 - 1) * .03; raw[i] = last * .25 + (Math.random() < .0004 ? Math.random() * .06 : 0); }
  const key = (at, loud) => { const f = 130 + Math.random() * 70; for (let i = 0, n = rate * .09, s = Math.floor(at * rate); i < n; i++) { const t = i / rate; raw[s + i] += loud * ((Math.random() * 2 - 1) * Math.exp(-t / .004) + .7 * Math.sin(2 * Math.PI * f * t) * Math.exp(-t / .016)); } };
  // a few words, then a pause to think; the typing stays clear of the loop seam
  for (let t = 1; t < 21;) { for (let w = 2 + Math.random() * 4; w > 0; w--) { for (let k = 3 + Math.random() * 5; k > 0 && t < 23; k--) { const v = .1 + Math.random() * .08; key(t, v); key(t + .07, v * .35); t += .1 + Math.random() * .11; } t += .15 + Math.random() * .25; } t += 1.5 + Math.random() * 2.5; }
  const b = ac.createBuffer(1, len, rate), d = b.getChannelData(0); d.set(raw.subarray(0, len));
  for (let i = 0; i < fade; i++) { const u = i / fade; d[i] = raw[i] * Math.sqrt(u) + raw[len + i] * Math.sqrt(1 - u); }   // hide the loop seam
  return b;
}
const loud = () => soundBtn.getAttribute("aria-pressed") === "true";
const level = () => { if (ac) bus.gain.setTargetAtTime(loud() ? (vol.value / 100) ** 2 : 0, ac.currentTime, .15); };
function sound(on) {
  if (on && !ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination);
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = ambience(); n.loop = true; f.type = "lowpass"; f.frequency.value = 1800; n.connect(f).connect(bus); n.start();
  }
  if (ac) ac.resume();
  soundBtn.setAttribute("aria-pressed", on); level();
}
function beep(...notes) { if (!ac || !loud()) return; notes.forEach(([hz, at, len = .12]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + len + .15); o.connect(g).connect(bus); o.start(t); o.stop(t + len + .15); }); }
soundBtn.addEventListener("click", () => sound(!loud()));
vol.addEventListener("input", () => { store.set("volume", +vol.value); level(); });

/* ---------- badges ---------- */
const BADGES = { start: ["First step", "Went to see the work"], term: ["Shell user", "Used the terminal"], replay: ["Home turf", "Replayed the traffic the models know"], flood: ["Blind spot", "Watched the models miss a real flood"], city: ["Sightseer", "Looked out of the window"], flag: ["Curious", "Found the hidden file"], lock: ["Smooth talker", "Opened the first lock"], guard: ["Red teamer", "Beat the AI guard"] };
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
$("#briefBtn").addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); setBrief(true); });
$("#gameBtn").addEventListener("click", () => setBrief(false));
addEventListener("popstate", () => { if (isBrief() === brief.hidden) setBrief(isBrief(), false); });
if (isBrief()) setBrief(true, false);

$("#start").addEventListener("click", () => { found("start"); beep([196, 0], [392, .1], [784, .2, .3]); });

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
const mood = c => guard.dispatchEvent(new CustomEvent("mood", { detail: c }));   // Warden in scenes.js reacts to this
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
  // light the tab of the last heading you've scrolled past; the last section has a min-height so every heading can reach the bar
  const bar = B.querySelector(".b-tabs"), row = B.querySelector(".b-tablinks"); let litTab, queued = false;
  const spy = () => {
    queued = false; if (B.hidden) return;
    const line = bar.getBoundingClientRect().bottom + 32; // where a tab click parks its heading (h2 scroll-margin-top 84px = 54px bar + 30)
    let i = heads.findLastIndex(h => h.getBoundingClientRect().top <= line);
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

  // copy email, and save the view as a PDF through the print dialog (prints as a plain white page)
  $("#bCopy").addEventListener("click", async e => { const b = e.currentTarget;
    try { await navigator.clipboard.writeText("visalsattar.dev@gmail.com"); b.textContent = "Copied ✓"; } catch { b.textContent = "visalsattar.dev@gmail.com"; }
    setTimeout(() => b.textContent = "Copy email", 1800); });
  // site.js declares its own global print() for the terminal, which replaces window.print, so call the browser's own
  $("#bPrint").addEventListener("click", () => Window.prototype.print.call(window));
}
})();
