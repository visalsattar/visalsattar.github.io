// The section list of a writeup, made from its own headings. It marks the part being read.
{
const heads = [...document.querySelectorAll(".wu section h2")], toc = document.querySelector(".toc"), calm = matchMedia("(prefers-reduced-motion:reduce)");
let picked = -1, lit;
const links = heads.map((h, i) => {
  h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const a = document.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; a.addEventListener("click", () => { picked = i; spy(); }); return a;
});
const spy = () => {
  const left = document.documentElement.scrollHeight - innerHeight - scrollY, line = Math.max(170, innerHeight - Math.max(0, left));   // near the end the line slides down, so the last short parts get their turn
  const i = picked >= 0 ? picked : Math.max(0, heads.findLastIndex(h => h.getBoundingClientRect().top <= line)); if (i === lit) return; lit = i;
  links.forEach((a, n) => n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); toc.style.setProperty("--at", i);
  const a = links[i]; toc.scrollTo({ left: a.offsetLeft - (toc.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });   // on phones the list is one row that scrolls sideways
};
toc.append(...links);
for (const t of ["wheel", "touchmove", "pointerdown", "keydown"]) addEventListener(t, () => { picked = -1; }, { passive: true });   // a clicked link stays lit until the reader scrolls
addEventListener("scroll", spy, { passive: true }); addEventListener("resize", spy); spy();
// a screenshot's place breathes until the picture is there
for (const i of document.querySelectorAll(".wu figure img")) if (!i.complete) { i.classList.add("wait"); for (const t of ["load", "error"]) i.addEventListener(t, () => i.classList.remove("wait"), { once: true }); }
}
