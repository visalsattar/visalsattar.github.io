{
/* the notch: the time where I live, and during a test the newest line of its log */
const D = document, n = D.querySelector("#notch"), t = n.firstElementChild, log = D.querySelector("#log"), toast = D.querySelector("#toast"); let back = 0;
const put = (text, kind = "") => { t.textContent = text; n.dataset.kind = kind; n.style.width = "max-content"; const w = Math.ceil(n.getBoundingClientRect().width) + 1; n.style.width = n.dataset.w || w + "px"; n.offsetWidth; n.style.width = n.dataset.w = w + "px"; };
const time = () => { if (!back) put("Peshawar " + new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit" })); };
const show = (text, kind, ms) => { clearTimeout(back); put(text, kind); back = setTimeout(() => { back = 0; time(); }, ms); };
D.fonts.ready.then(time); setInterval(time, 20000); addEventListener("resize", () => { if (!back) time(); });
new MutationObserver(() => { const l = log.lastElementChild; if (l) show(l.textContent, l.className || "run", 3500); }).observe(log, { childList: true });
new MutationObserver(() => { if (toast.classList.contains("show")) show("Badge: " + toast.querySelector("b").textContent, "ok", 3200); }).observe(toast, { attributes: true, attributeFilter: ["class"] });
}
