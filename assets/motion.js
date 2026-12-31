/* The icon and arrow movements are adapted from AnimateIcons (animateicons.in):

MIT License

Copyright (c) 2025 Avijit Dey

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

// Small movements. None run when the device asks for less motion.
{
const calm = matchMedia("(prefers-reduced-motion:reduce)"), mouse = matchMedia("(hover:hover) and (pointer:fine)"), D = document;

/* light on the cards, and buttons that lean to the mouse by at most 6 pixels */
let pull = null;
const letGo = () => { if (pull) pull.style.translate = ""; pull = null; };
D.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || calm.matches || !mouse.matches) return;
  const t = e.target.closest?.(".btn");
  if (pull !== t) letGo();
  if (t) {
    const b = t.getBoundingClientRect(), q = v => Math.max(-6, Math.min(6, v * .14));
    pull = t; t.style.translate = `${q(e.clientX - b.left - b.width / 2)}px ${q(e.clientY - b.top - b.height / 2)}px`;
  }
  const c = e.target.closest?.(".card");
  if (c) {   // steps of 8 pixels, to match the pixel art
    const b = c.getBoundingClientRect();
    c.style.setProperty("--mx", Math.round((e.clientX - b.left) / 8) * 8 + "px");
    c.style.setProperty("--my", Math.round((e.clientY - b.top) / 8) * 8 + "px");
  }
}, { passive: true });
D.documentElement.addEventListener("pointerleave", letGo);

/* the menu line slides from the old section to the new one */
for (const n of D.querySelectorAll(".nav")) {
  const cur = () => n.querySelector("a[aria-current]"), box = a => ({ left: a.offsetLeft + "px", top: a.offsetTop + "px", width: a.offsetWidth + "px", height: a.offsetHeight + "px" });
  let old = cur();
  new MutationObserver(() => {
    const a = cur(), from = old; if (a === from) return; old = a;
    n.querySelector(".ind")?.remove(); n.querySelector(".sl")?.classList.remove("sl");
    if (calm.matches || !a || !from || !a.offsetWidth || n.scrollWidth > n.clientWidth) return;   // on phones the menu scrolls by itself instead
    const i = D.createElement("i"); i.className = "ind"; i.setAttribute("aria-hidden", "true"); n.append(i); a.classList.add("sl");
    i.animate([box(from), box(a)], { duration: 240, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" }).onfinish = () => { i.remove(); a.classList.remove("sl"); };
  }).observe(n, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
}

/* day and night: hold the click back, then let theme.js do its work inside a view transition */
let inside = false, last;
D.addEventListener("click", e => {
  const b = e.target.closest?.("#themeBtn,.theme");
  if (!b || inside || calm.matches || !D.startViewTransition) return;
  e.stopImmediatePropagation(); e.preventDefault();
  const r = b.getBoundingClientRect(), s = D.documentElement;
  s.style.setProperty("--sx", r.left + r.width / 2 + "px"); s.style.setProperty("--sy", r.top + r.height / 2 + "px"); s.classList.add("turn");
  const v = last = D.startViewTransition(() => { inside = true; b.click(); inside = false; });
  v.ready.catch(() => {}); v.finished.finally(() => { if (v === last) s.classList.remove("turn"); });
}, true);

/* icons and arrows move once when the pointer, a finger or the Tab key reaches their link or button */
const E = "ease-in-out", O = [0, .35, .7, 1], MOVES = [
  [".sun", { rotate: ["0deg", "14deg", "-6deg", "0deg"], offset: [0, .4, .75, 1], easing: E }, 800],
  [".moon", { rotate: ["0deg", "-16deg", "12deg", "-6deg", "0deg"], easing: E }, 800],
  ["#soundBtn svg", { scale: [1, 1.1, .96, 1], offset: O, easing: E }, 600],
  [".reach svg", { scale: [1, 1.18, .96, 1], offset: O, easing: E }, 600],
  [".ar[data-a='→']", { translate: ["0px", "-2px", "4px", "0px"], offset: [0, .2, .6, 1], easing: E }, 600],
  [".ar[data-a='←']", { translate: ["0px", "2px", "-4px", "0px"], offset: [0, .2, .6, 1], easing: E }, 600],
  [".ar[data-a='↗']", { translate: ["0px 0px", "-1.5px 1.5px", "3px -3px", "0px 0px"], offset: [0, .2, .6, 1], easing: E }, 600],
  [".ar[data-a='↓']", { opacity: [1, 0, 0, 1], translate: ["0px 0px", "0px 4px", "0px -4px", "0px 0px"], offset: [0, .4, .5, 1], easing: E }, 800],
];
// the arrow at the end of a link gets a span of its own, so that it can move alone. The space beside it goes along, or flex links would lose it.
for (const a of D.querySelectorAll("a,button")) {
  const w = D.createTreeWalker(a, NodeFilter.SHOW_TEXT); let t, end; while ((t = w.nextNode())) if (t.data.trim()) end = t;
  const m = end && /\s*[→↗↓]|←\s*/.exec(end.data); if (!m) continue;
  const s = D.createElement("span"), rest = end.splitText(m.index); rest.splitText(m[0].length);
  s.className = "ar"; s.textContent = m[0]; s.dataset.a = m[0].trim(); rest.replaceWith(s);
}
const near = e => e.target.closest?.("a,button"), play = a => {
  if (calm.matches) return;
  for (const [sel, frames, duration] of MOVES) for (const s of a.querySelectorAll(sel)) if (!s.getAnimations().some(x => x.id === "hover")) s.animate(frames, { duration, id: "hover" });
};
addEventListener("pointerover", e => { const a = near(e); if (a && !a.contains(e.relatedTarget)) play(a); });
addEventListener("focusin", e => { const a = near(e); if (a?.matches(":focus-visible")) play(a); });

/* pixels fly out of the Badges button when a badge is won */
const burst = el => {
  const b = el.getBoundingClientRect(); if (calm.matches || !b.width) return;
  const css = getComputedStyle(D.documentElement), C = ["--accent", "--warn", "--alert", "--soft"].map(k => css.getPropertyValue(k));
  for (let i = 0; i < 14; i++) {
    const p = D.createElement("i"), t = i / 14 * 6.28 + Math.random() * .4, r = 36 + Math.random() * 44;
    p.className = "px1"; p.setAttribute("aria-hidden", "true"); p.style.left = b.left + b.width / 2 + "px"; p.style.top = b.top + b.height / 2 + "px"; p.style.background = C[i % 4]; D.body.append(p);
    p.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.cos(t) * r}px,${Math.sin(t) * r * .8 - 16}px)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(t) * r * 1.15}px,${Math.sin(t) * r + 20}px)`, opacity: 0 }], { duration: 560, easing: "steps(9)" }).onfinish = () => p.remove();
  }
};
const n = D.querySelector("#badgeN");
if (n) { let had = parseInt(n.textContent); new MutationObserver(() => { const now = parseInt(n.textContent); if (now > had) burst(n.parentElement); had = now; }).observe(n, { childList: true, characterData: true, subtree: true }); }
}
