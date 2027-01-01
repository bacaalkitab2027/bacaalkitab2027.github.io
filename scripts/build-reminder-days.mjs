// Builds reminder-days.json (day number, books and a playful line per day, ID + EN) from the schedule in index.html.
// Run: node scripts/build-reminder-days.mjs
import fs from "node:fs";
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const grab = name => { const m = html.match(new RegExp("^const " + name + "=(.*);$", "m")); return Function("return " + m[1])(); };
const S = grab("S"), BKS = grab("BKS");
// One line per day, written for that day's chapters: scripts/reminder-lines-2027.txt (MMDD|id|en). No line may repeat.
const LINES = {};
fs.readFileSync(new URL("./reminder-lines-2027.txt", import.meta.url), "utf8").split("\n").forEach(x => {
  if (!x || x[0] === "#") return;
  const p = x.split("|");
  if (p.length !== 3 || !/^\d{4}$/.test(p[0]) || !p[1].trim() || !p[2].trim()) throw new Error("bad line: " + x);
  if (LINES[p[0]]) throw new Error("day twice: " + p[0]);
  LINES[p[0]] = [p[1].trim(), p[2].trim()];
});
const out = { v: 2, doy: {}, id: {}, en: {}, lid: {}, len: {} };
let n = 0;
S.forEach((md, m) => md.forEach((r, i) => {
  n++; const d = i + 1, k = String(m + 1).padStart(2, "0") + String(d).padStart(2, "0"); out.doy[k] = n;
  for (const l of ["id", "en"]) { const b = x => BKS[l][x.split(";")[0].split(" ")[0]]; const L = [b(r[0]), b(r[1])]; if (d <= 30) L.push(BKS[l].MZM); L.push(BKS[l].AMS); out[l][k] = L.join(", "); }
  if (!LINES[k]) throw new Error("no line for " + k);
  [out.lid[k], out.len[k]] = LINES[k];
}));
for (const l of ["lid", "len"]) { const v = Object.values(out[l]), u = new Set(v.map(x => x.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase())); if (v.length !== 365 || u.size !== v.length) throw new Error(`${l}: ${v.length} days, ${u.size} different lines`); }
if (Object.keys(LINES).length !== n) throw new Error("line for a day that does not exist");
fs.writeFileSync(new URL("../reminder-days.json", import.meta.url), JSON.stringify(out));
console.log("days:", n, "different lines:", new Set(Object.values(out.lid)).size);
