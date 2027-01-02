// v211: counts the unique NIV verses quoted anywhere in the app (limit: 500 without written permission from Biblica).
// Usage: node scripts/hitung-niv.mjs [--list]. Update the number in README.md when it changes; it must never go up.
import fs from "node:fs";
const root = new URL("../", import.meta.url), read = f => fs.readFileSync(new URL(f, root), "utf8"), json = f => JSON.parse(read(f));
const html = read("index.html"), rekap = read("rekap.js"), arr = (src, n) => Function("return " + src.match(new RegExp("^const " + n + "=([\\s\\S]*?\\]);?$", "m"))[1])();
const line = n => Function("return " + html.match(new RegExp("^const " + n + "=(.*?);?$", "m"))[1])();
const WK = line("WK"), BKS = line("BKS"), SAB = line("SAB"), EB = line("EB"), NO = json("data/ayat-nomor.json"), K = json("kartu-2027.json");
const EN = {}; for (const k in BKS.en) { EN[BKS.en[k].toUpperCase()] = k; EN[BKS.id[k].toUpperCase()] = k; } for (const k in SAB) { EN[SAB[k].toUpperCase()] = k; EN[k] = k; } for (const k in EB) EN[k.toUpperCase()] = EB[k]; EN.PSALM = "MZM"; EN.ROMA = "ROM";
const enV = (b, c, v) => { for (const r of NO.b[b] || []) if (r[0] === c && v >= r[1] && v < r[1] + r[4]) return [r[2], r[3] + v - r[1]]; return [c, v]; };
const all = new Set(), per = {};
// ref "KEJ 1:2-3", "Genesis 1:2–3, 5"; tb = numbered like the TB
function add(from, ref, tb) {
  const m = /^\s*(.+?)\s+(\d+):([\d,\s–-]+)/.exec(ref || ""), b = m && EN[m[1].toUpperCase()]; if (!b) throw new Error(from + ": " + ref);
  for (const p of m[3].split(",")) { const q = p.match(/\d+/g); if (!q) continue; for (let v = +q[0]; v <= +(q[1] || q[0]); v++) { const [c, n] = tb ? enV(b, +m[2], v) : [+m[2], v], k = b + " " + c + ":" + n; all.add(k); (per[from] ||= new Set()).add(k); } }
}
for (const r in K.n) add("kartu-2027.json n", r, 1);
WK.forEach((w, i) => add("ayat hafalan", w[1] || w[0], [48, 58, 60, 76].includes(i) ? 0 : !w[1]));
for (const f of json("ayat-penghibur.json").perasaan) for (const a of f.ayat) if (a.niv) add("Ayat Penghibur", a.refEn || a.ref);
for (const m of html.match(/^const AYS=[\s\S]*?\];$/m)[0].matchAll(/,"([1-3]? ?[A-Z][A-Za-z ]+ \d+:\d+(?:[-–]\d+)?)"/g)) add("sambutan", m[1]);
add("Visiku", "Habakkuk 2:2");
for (const b of arr(rekap, "BLN")) add("rekap bulan", b[6], 1);
for (const m of rekap.match(/const TIPE=\{[\s\S]*?\]\};/)[0].matchAll(/"([1-3]?[A-Z]+ \d+:\d+(?:-\d+)?)"/g)) add("rekap tipe pembaca", m[1], 1);
// weekly recap: the verse of the week, and every verse named in an item that holds a quotation (on the high side: some are only named)
let tanpa = 0;
(function walk(o) { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== "object") return;
  const t = Object.entries(o).filter(([k, x]) => typeof x === "string" && k !== "ref").map(x => x[1]).join(" ");
  if (/["“]/.test(t)) { const ref = o.ref || (/(?:^| )([1-3]? ?[A-Z][a-z]+ \d+)[^"“]*·/.exec(t) || [])[1] || "", b = ref.replace(/\s*\d[\d\s:;,–-]*$/, "").split(";")[0].replace(/ \d.*/, ""), q = (ref + " " + t).match(/\d+:\d+(?:[–-]\d+)?(?:, \d+(?![\d:]))*/g);
    if (q && b) q.forEach(x => add("kilas", b + " " + x)); else tanpa++; }
  Object.values(o).forEach(walk); })(json("kilas-2027-en.json").minggu);
for (const w of json("kilas-2027-en.json").minggu) add("kilas", w.ayatDefault.ref);
for (const k in per) console.log(String(per[k].size).padStart(4), k);
console.log(String(tanpa).padStart(4), "kutipan kilas tanpa nomor ayat (ikut dihitung)");
const total = all.size + tanpa;
console.log(String(total).padStart(4), "ayat NIV unik", total <= 500 ? "(<= 500)" : "TERLALU BANYAK");
if (process.argv.includes("--list")) console.log([...all].sort().join("\n"));
if (total > 500) process.exit(1);
