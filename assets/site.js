const $ = s => document.querySelector(s);
// game.js listens for this to hand out badges
const found = id => dispatchEvent(new CustomEvent("found", { detail: id }));
const START = { step: Math.min(7, Math.max(1, Math.round(typeof STEP === "undefined" ? 1 : STEP) || 1)), part: 0 };
let { step, part, own } = PLAN.now() ?? START; const steps = [...document.querySelectorAll(".path li")];   // STEP comes from /step.js, PLAN from plan.js
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- terminal ---------- */
// base64 of the flag; decoding it is the challenge
const FLAG_B64 = "ZmxhZ3t2MXNhbF9zNHlzX2gzbGwwfQ==";
const CMDS = {
  __proto__: null,   // so that words like "constructor" are unknown commands too
  help: () => [["h","commands:"],"  whoami     who I am","  projects   what I've built","  certs      certifications","  path       where I'm headed","  contact    how to reach me","  guard      try to trick the AI guard","  clear      clear the screen"],
  whoami: () => ["Visal Sattar. CS graduate (BS, 2026), Peshawar.","I build network security tools and test where they break.","Looking for an entry-level security role.","Working toward offensive security and AI red teaming."],
  projects: () => [["h","[1] AI-based intrusion detection"],"    live capture, Random Forest + Autoencoder, 99.50% F1 (DDoS)",["h","[2] Zehn Academy"],"    free learning site, 130+ courses",["h","[3] Underwater trash detection"],"    YOLOv8s segmentation, 0.712 box mAP@50",["h","[4] Small projects"],"    phishing triage, Caesar cipher cracker, password checker","scroll down to run the IDS demo."],
  certs: () => ["Google Cybersecurity Professional Certificate  [done, May 2026]","CompTIA Security+                             [in progress, early 2027]"],
  path: () => steps.map((li, i) => li.querySelector("b").textContent + (i < step - 1 ? "  [done]" : i === step - 1 ? "  [ongoing]" : "")),
  contact: () => ["email     visalsattar.dev@gmail.com","github    github.com/visalsattar","linkedin  linkedin.com/in/visalsattar","x         x.com/visalsattardev"],
  ls: a => a === "-a" || a === "-la" ? ["about.txt  projects/  writeups/  .flag.b64"] : ["about.txt  projects/  writeups/"],
  cat: a => a === ".flag.b64" ? (found("flag"), [FLAG_B64, ["h","decode it, then send it to me."]])
          : a === "about.txt" ? CMDS.whoami() : [["e",`cat: ${a || "missing file"}: no such file`]],
  guard: () => { $("#guard").scrollIntoView(); return ["opening the AI guard..."]; },
  sudo: () => [["e","nice try. this incident will be reported."]],
};
const out = $("#termOut");
function print(lines){
  for (const l of lines){
    const d = document.createElement("div");
    if (Array.isArray(l)){ d.className = l[0]; d.textContent = l[1]; } else d.textContent = l;
    out.appendChild(d);
  }
  out.scrollTop = out.scrollHeight;
}
function run(raw){
  const line = raw.trim();
  if (!line) return;
  const d = document.createElement("div"); d.className = "c"; d.textContent = line; out.appendChild(d);
  const [word, arg] = line.split(/\s+/), cmd = word.toLowerCase();
  if (cmd === "clear"){ out.textContent = ""; return; }
  const f = CMDS[cmd];
  print(f ? f(arg) : [["e",`${word}: command not found. type help`]]);
}
$("#termForm").addEventListener("submit", e => { e.preventDefault(); const i = $("#termIn"); if (i.value.trim()) found("term"); run(i.value); i.value = ""; });
document.querySelectorAll(".chips button").forEach(b => b.addEventListener("click", () => { found("term"); run(b.dataset.cmd); }));
print([["h","boot: capture interface up · models loaded · 0 alerts"]]);
run("whoami");

/* ---------- IDS demo ---------- */
const N = id => $("#" + id);
const ALL = ["n-cap","n-feat","n-rf","n-ae","n-rule","n-dash","a1","a2","a3"];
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
const log = $("#log"), status = $("#idsStatus"), btns = [$("#runReplay"), $("#runFlood")];
let timer = null;
// a click may stop a running test at any point; the lines and lights turn back from where they are
function play(key, btn){
  clearTimeout(timer);
  ALL.forEach(id => N(id).classList.remove("on","hit","miss"));
  btns.forEach(b => b.setAttribute("aria-pressed", b === btn));
  log.textContent = ""; status.textContent = "";
  const steps = SCEN[key]; let i = 0;
  const step = () => {
    const [targets, msg, cls] = steps[i];
    targets.split(" ").filter(Boolean).forEach(t => {
      const [id, st] = t.split(":");
      N(id).classList.add("on"); if (st && st !== "on") N(id).classList.add(st);
    });
    const d = document.createElement("div"); d.textContent = msg; if (cls) d.className = cls;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (++i < steps.length) timer = REDUCE ? (step(), null) : setTimeout(step, 650);
    else {
      found(key);
      // the target-less steps are the conclusion; announce only those, not every log line
      status.textContent = steps.filter(s => !s[0]).map(s => s[1]).join(" ");
    }
  };
  step();
}
btns[0].addEventListener("click", () => play("replay", btns[0]));
btns[1].addEventListener("click", () => play("flood", btns[1]));

/* ---------- copy email ---------- */
$("#copyMail").addEventListener("click", async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText($("#mail").textContent); b.textContent = "Copied"; }
  catch { const r = document.createRange(); r.selectNodeContents($("#mail")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected"; }
  setTimeout(() => b.textContent = "Copy", 1600);
});

/* ---------- quest map: the line fills when the map first comes into view ---------- */
{
  const p = $(".path"), note = Object.assign(document.createElement("p"), { className: "path-note", textContent: "Only this browser shows your newest ticks. Press “Save for everyone” under the plan to show them to visitors." }); p.classList.add("wait"); p.after(note);
  let at = 0;
  const mark = () => {
    steps.forEach((li, i) => { li.classList.toggle("done", i < step - 1); li.classList.toggle("now", i === step - 1); i === step - 1 ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
    const to = step + part; p.style.setProperty("--done", Math.min(100, (to - .5) / 6 * 100) + "%"); p.style.setProperty("--walk", 1 + Math.abs(to - at) * 1.5 + "s"); at = to; note.hidden = !own;
  };
  mark();
  const look = q => { const n = PLAN.now(q) ?? START, was = step + part; ({ step, part, own } = n); mark(); if (step + part !== was) dispatchEvent(new Event("quest")); };
  PLAN.load(600000).then(q => look(q ?? undefined)).catch(() => {});   // without GitHub the map shows the last step it knows
  addEventListener("storage", e => { if (e.key === PLAN.MINE || e.key === "plan") look(); });   // a tick in another tab
  addEventListener("pageshow", e => { if (e.persisted) look(); });   // back from the window page
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); p.classList.remove("wait"); } }, { threshold: .3 }); io.observe(p);
}

console.log("%cvisal@sec", "font:700 16px monospace", "\nLooking at the source? Good instinct. The terminal has a hidden file.");

/* ---------- the marker at the side ---------- */
// a second view of a menu, so it stays out of the keyboard and screen reader order; returns a function that moves the cat
function sideMarker(links, parent) {
  const rail = document.createElement("div"); rail.className = "rail"; rail.setAttribute("aria-hidden", "true");
  rail.append(...links.map(a => { const b = document.createElement("a"), s = document.createElement("span"); b.href = a.getAttribute("href"); b.tabIndex = -1; s.textContent = a.textContent; b.append(s); b.addEventListener("click", e => { e.preventDefault(); a.click(); }); return b; }));
  parent.append(rail);
  return i => { rail.classList.toggle("on", i >= 0); [...rail.children].forEach((b, n) => b.classList.toggle("at", n === i)); if (i >= 0) rail.style.setProperty("--at", i); };
}

/* ---------- top menu: light up the section you're reading ---------- */
{
  const head = document.querySelector(".top"), links = [...head.querySelectorAll(".nav a")], secs = links.map(a => document.querySelector(a.getAttribute("href")));
  let lit = null, queued = false;
  const mark = sideMarker(links, document.querySelector("#top")), labels = [...document.querySelectorAll("#top .rail a")];
  const update = () => {
    queued = false;
    if (document.documentElement.classList.contains("is-brief")) return; // the recruiter view owns the page and its ?brief address
    const line = head.getBoundingClientRect().bottom + 24; // just under the sticky header, whose height differs on phones
    let i = secs.findLastIndex(s => s && s.getBoundingClientRect().top <= line);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1; // a short last section never reaches the line
    const tops = secs.map(s => s ? s.getBoundingClientRect().top : Infinity), mids = labels.map(b => { const r = b.getBoundingClientRect(); return r.top + r.height / 2; });
    labels.forEach((b, n) => { b.dataset.on = secs[tops.findLastIndex(t => t <= mids[n])]?.id || ""; });   // the section behind each label, which near an edge is not the one being read
    const a = links[i] || null;
    if (a === lit) return;
    lit = a; links.forEach(b => b === a ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    mark(i);
    history.replaceState(history.state, "", a ? a.getAttribute("href") : location.pathname + location.search); // address follows the scroll without adding history entries
    if (a) { const n = a.parentElement; n.scrollTo({ left: a.offsetLeft - n.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior: REDUCE ? "auto" : "smooth" }); }
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update); update();
}
