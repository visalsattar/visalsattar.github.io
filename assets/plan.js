/* Which parts of the plan are finished. The newest issue with the label "plan", opened by the owner of this
   repository, holds it: GitHub decides who that is, so there is no key or password here. Anyone else can open an
   issue, but not under that name or with that label. Only a step number and ones and zeros are read from it. */
const PLAN = (() => {
  const REPO = "visalsattar/visalsattar.github.io", OWNER = REPO.split("/")[0], KEY = "plan", MINE = "plan-mine";   // MINE: ticks made on the window page in this browser and not saved for everyone yet
  const read = text => { const m = /^step ([1-7])\r?\nticks ([01.]{5,120})\r?$/m.exec(text || ""); return m && { step: +m[1], ticks: m[2] }; };
  const write = p => `step ${p.step}\nticks ${p.ticks}`;
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };   // what this browser saw last, for a slow or missing connection
  const known = () => { const c = saved(), p = read(c.text); return p && { ...p, at: +c.at || 0 }; };
  // the one rule for both pages: I am on the first step with an open line, and "part" is how much of it is ticked. A step without lines counts as done
  const where = ticks => { const all = ticks.split("."), i = all.findIndex(s => s.includes("0")); return i < 0 ? { step: 7, part: 0 } : { step: i + 1, part: all[i].replace(/0/g, "").length / all[i].length }; };
  const mine = () => { try { const m = JSON.parse(localStorage.getItem(MINE)), k = known(); return m && read(`step 1\nticks ${m.ticks}`) && m.ticks !== k?.ticks && m.at >= (k?.at ?? 0) ? m.ticks : null; } catch { return null; } };
  const now = (p = known()) => { const own = mine(), ticks = own ?? p?.ticks; return ticks && { ...where(ticks), own: !!own }; };   // for the quest map
  const load = async (age = 0) => {   // GitHub answers 60 times an hour for one address, so the front page reuses an answer for ten minutes, also when no plan is saved yet
    if (Date.now() - saved().seen < age) return known();
    const res = await fetch(`https://api.github.com/repos/${REPO}/issues?creator=${OWNER}&labels=plan&state=all&per_page=1`, { cache: "no-cache", signal: AbortSignal.timeout?.(8000) }); if (!res.ok) throw new Error("GitHub " + res.status);
    const [i] = await res.json(), p = i && i.user.login === OWNER && i.author_association === "OWNER" && !i.pull_request && read(i.body) || null;
    if (p) p.at = Date.parse(i.created_at) || 0;
    try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), ...(p && { text: write(p), at: p.at }), seen: Date.now() })); } catch {}
    return p;
  };
  const link = p => `https://github.com/${REPO}/issues/new?` + new URLSearchParams({ title: "Plan update", labels: "plan", body: write(p) + "\n\nThe website reads the newest of these." });
  return { MINE, known, load, link, where, now };
})();
