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
form.addEventListener("submit", async e => {
  e.preventDefault(); if (go.disabled) return;
  go.disabled = true; say.textContent = "Checking…";
  try {
    const res = await fetch("/window/data.json", { cache: "no-cache" }); if (!res.ok) throw new Error("no data");
    const box = await res.json();
    const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(tidy(word.value)), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(box.salt), iterations: box.rounds }, raw, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const text = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(box.iv) }, key, bytes(box.data));
    const page = document.querySelector("#page"); page.innerHTML = new TextDecoder().decode(text);   // safe: the lock also proves nobody changed it
    const step = Math.round(typeof STEP === "undefined" ? 1 : STEP) || 1;   // from /step.js, like the map on the front page
    page.querySelectorAll(".plan>li").forEach((li, i) => { const n = i + 1 < step ? "Done" : i + 1 === step ? "I am here" : ""; if (!n) return; li.classList.add(n === "Done" ? "done" : "now"); const s = li.querySelector("span"); s.textContent = [n, s.textContent].filter(Boolean).join(" · "); });
    menu(page);
    const h = page.querySelector("h1"); h.tabIndex = -1; h.focus(); scrollTo(0, 0);
  } catch (err) {
    say.textContent = err.name === "OperationError" ? "That is not it. Try again." : "The page did not load. Check your connection and try again.";
    go.disabled = false; word.select();
  }
});
})();
