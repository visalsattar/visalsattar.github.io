// Checks the rule that moves the quest map, without a browser: node tests/plan.mjs
import { readFileSync } from "node:fs"; import assert from "node:assert"; import vm from "node:vm";
const store = {}, localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const PLAN = vm.runInNewContext(readFileSync(new URL("../assets/plan.js", import.meta.url), "utf8") + ";PLAN", { localStorage, URLSearchParams, Date });
const at = (ticks, step, part) => { const w = PLAN.where(ticks); assert.deepEqual([w.step, w.part], [step, part], ticks); };
at("11.0000.00.0.0.0", 2, 0); at("11.1100.00.0.0.0", 2, .5); at("11.1111.00.0.0.0", 3, 0); at("10.1111.00.0.0.0", 1, .5);   // a tick taken back goes back
at("11..00.0.0.0", 3, 0); at("11.1111.11.1.1.1", 7, 0);   // a step without lines counts as done; all done
const now = () => { const n = PLAN.now(); return n && [n.step, n.part, n.own]; }, save = (text, at) => { store.plan = JSON.stringify({ text, at }); }, mine = (ticks, at) => { store["plan-mine"] = JSON.stringify({ ticks, at }); };
assert.equal(now(), undefined);   // nothing saved: step.js counts
save("step 2\nticks 11.1000.00.0.0.0", 10); assert.deepEqual(now(), [2, .25, false]);
mine("11.1100.00.0.0.0", 20); assert.deepEqual(now(), [2, .5, true]);   // newer ticks of this browser
mine("11.1100.00.0.0.0", 5); assert.deepEqual(now(), [2, .25, false]);   // a newer save wins
for (const bad of ["<b>", "", null, 5]) { mine(bad, 99); assert.deepEqual(now(), [2, .25, false]); }
store.plan = "5"; store["plan-mine"] = "{"; assert.equal(now(), undefined);
console.log("the plan is fine");
