/* runs before the page is drawn, so the wrong theme never flashes */
{
  const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
  let saved = null; try { saved = localStorage.getItem("theme"); } catch {}
  const apply = () => root.dataset.theme = saved || (dark.matches ? "dark" : "light");
  apply(); dark.addEventListener("change", apply);
  addEventListener("DOMContentLoaded", () => {
    const b = document.querySelector("#themeBtn"), label = () => b.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to day" : "Switch to night");
    b.addEventListener("click", () => { saved = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("theme", saved); } catch {} apply(); label(); }); label();
  });
}
