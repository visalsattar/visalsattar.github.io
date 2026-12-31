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
}
