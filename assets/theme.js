/* runs before the page is drawn, so the wrong theme never flashes */
{
  const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
  let saved = null; try { saved = localStorage.getItem("theme"); } catch {}
  const apply = () => root.dataset.theme = saved || (dark.matches ? "dark" : "light");
  apply(); dark.addEventListener("change", apply);
  // a different wallpaper each time a page opens, never the last one again
  let last = null; try { last = localStorage.getItem("paper"); } catch {}
  const papers = ["mix", "garden", "sky", "cats", "desk"].filter(p => p !== last);
  root.dataset.paper = papers[Math.floor(Math.random() * papers.length)];
  try { localStorage.setItem("paper", root.dataset.paper); } catch {}
  addEventListener("DOMContentLoaded", () => {
    // the full site and the recruiter view each have one
    const all = document.querySelectorAll("#themeBtn,.theme"), label = () => all.forEach(b => b.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to day" : "Switch to night"));
    all.forEach(b => b.addEventListener("click", () => { saved = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("theme", saved); } catch {} apply(); label(); })); label();
  });
  // the card under the pointer, finger or Tab key gets .hot; site.css darkens it and dims the ones beside it
  const items = ".card,.fact,.node,.path li,.rec>div,.pics>.scene,.stack span,.status dl>div,.vault li,.b-stats li,.b-entry,.b-skills>div,#badgeList li,.bits li,.cols>*,.next li,.plan>li";
  const heat = at => { const now = new Set(); for (let e = at?.closest?.(items); e; e = e.parentElement?.closest(items)) now.add(e);
    document.querySelectorAll(".hot").forEach(e => now.has(e) || e.classList.remove("hot")); now.forEach(e => e.classList.add("hot")); };
  addEventListener("pointerover", e => { if (e.pointerType === "mouse") heat(e.target); });
  document.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") heat(); });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") heat(e.target); });   // a scroll ends in pointercancel, so only a tap counts
  addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) heat(e.target); });
  addEventListener("touchstart", () => {}, { passive: true });   // iPhones only show :active when this is here
}
