// Checks the calendar behind the window without a browser: node tests/season.mjs
import { readFileSync } from "node:fs"; import assert from "node:assert"; import vm from "node:vm";
const { on } = vm.runInNewContext(readFileSync(new URL("../assets/season.js", import.meta.url), "utf8") + ";SEASON", { Intl, Date, Math, URLSearchParams });
const name = iso => on(iso).event?.name;
assert.equal(name("2026-02-19"), "Ramadan");   // the day Pakistan began Ramadan in 2026, one day after Saudi Arabia
assert.equal(name("2026-02-18"), undefined);
for (const [iso, what] of [["2027-03-10", "Eid al-Fitr"], ["2027-05-16", "Day of Arafah"], ["2027-05-17", "Eid al-Adha"], ["2027-06-07", "Islamic New Year"], ["2027-08-14", "Independence Day"], ["2027-01-01", "New Year"], ["2026-12-25", undefined]]) assert.equal(name(iso), what, iso);
const seen = new Set();
for (let t = Date.parse("2026-01-01"); t < Date.parse("2029-01-01"); t += 864e5) { const d = on(new Date(t).toISOString().slice(0, 10)); assert("scrmw".includes(d.weather) && d.place, d.iso); seen.add(d.place.name).add(d.weather); }
assert.equal(seen.size, 13 + 5);   // every place and every weather comes up
console.log("the calendar is fine");
