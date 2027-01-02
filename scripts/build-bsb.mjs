// v211: fills "e" in kartu-2027.json with the Berean Standard Bible (BSB, public domain) text of every verse
// that the app shows in English and that has no NIV text in "n".
//   e = { "REF TB": ["English reference when the number differs, else 0", "BSB text"] }
// Usage: download https://bereanbible.com/bsb.txt, then: node scripts/build-bsb.mjs path/to/bsb.txt [--check]
// --check only compares the stored text with the file. "n" (NIV) and "v" (TB) are never changed.
import fs from "node:fs";
const root = new URL("../", import.meta.url), read = f => fs.readFileSync(new URL(f, root), "utf8"), json = f => JSON.parse(read(f));
const html = read("index.html"), grab = n => Function("return " + html.match(new RegExp("^const " + n + "=(.*?);?$", "m"))[1])();
const BKS = grab("BKS"), WK = grab("WK"), SAB = grab("SAB"), NO = json("data/ayat-nomor.json"), K = json("kartu-2027.json");
// "Book 1:2" → text. Verse 1 of a psalm starts with its heading in this file; the heading is not part of the quote.
const B = {};
for (const l of fs.readFileSync(process.argv[2], "utf8").split(/\r?\n/)) { const m = /^(.+ \d+:\d+)\t(.*)$/.exec(l); if (m) B[m[1]] = m[2].trim(); }
if (Object.keys(B).length < 31000) throw new Error("not the BSB text file");
// headings of the psalms quoted from their first verse, checked by hand
const HEAD = { "Psalm 127:1": "A song of ascents. Of Solomon. " };
export const enV = (b, c, v) => { for (const r of NO.b[b] || []) if (r[0] === c && v >= r[1] && v < r[1] + r[4]) return [r[2], r[3] + v - r[1]]; return [c, v]; };
// verses whose content is divided differently: TB reference → English verses, checked by hand against the TB text
const BEDA = {};
const book = b => b === "MZM" ? "Psalm" : BKS.en[b], file = b => b === "KID" ? "Song of Solomon" : book(b);
const parse = r => { const m = /^(\w+) (\d+):(\d+)(?:-(\d+))?$/.exec(r); return m && { b: m[1], c: +m[2], v: +m[3], w: +(m[4] || m[3]) }; };
function make(ref) {
  const p = parse(ref); if (!p) throw new Error("reference " + ref);
  const vs = BEDA[ref] || [...new Map(Array.from({ length: p.w - p.v + 1 }, (_, i) => enV(p.b, p.c, p.v + i)).map(x => [x + "", x])).values()];
  const t = vs.map(([c, v]) => { const k = file(p.b) + " " + c + ":" + v; let s = B[k]; if (!s) throw new Error("no BSB text for " + ref + " = " + k);
    if (v === 1 && p.b === "MZM") { const h = HEAD[k] ?? ""; if (!s.startsWith(h) || (!h && /^(A |Of |For )/.test(s))) throw new Error("heading of " + k + ": " + s); s = s.slice(h.length); } return s; }).join(" ");
  const a = vs[0], z = vs.at(-1), en = a[0] + ":" + a[1] + (vs.length < 2 ? "" : a[0] === z[0] ? "-" + z[1] : "-" + z.join(":"));
  return [en === ref.slice(ref.indexOf(" ") + 1) ? 0 : book(p.b) + " " + en, t];
}
// where else a verse text can appear: key verses per book, weekly verse, prayer for the nation, badges, verse of the day
const code = s => { const i = s.lastIndexOf(" "), a = s.slice(0, i).toUpperCase(), b = Object.keys(SAB).find(k => SAB[k].toUpperCase() === a || k === a); return b && b + " " + s.slice(i + 1).replace(/–/g, "-"); };
const refs = new Set([...Object.keys(K.v), ...Object.values(K.d), ...Object.values(K.b),
  ...json("kitab-2027.json").kitab.flatMap(b => b.ayatKunci.map(a => code(a.ref))), ...json("kilas-2027.json").minggu.map(w => code(w.ayatDefault.ref)),
  ...json("doa-mingguan.json").weeks.flatMap(w => [w.ref, ...(w.ev || []).map(e => e.r)]),
  ...[...html.matchAll(/^ ?\["([0-9A-Z]+ \d+:\d+(?:-\d+)?)",\["/gm)].map(m => m[1])].filter(r => r && /:/.test(r)));
const niv = new Set([...Object.keys(K.n), ...WK.map(w => w[0])]), e = {};
for (const r of [...refs].filter(r => !niv.has(r)).sort()) e[r] = make(r);
if (process.argv.includes("--check")) { const a = JSON.stringify(e), b = JSON.stringify(K.e); console.log(Object.keys(e).length, "verses", a === b ? "identical to the source" : "DIFFERENT"); process.exit(a === b ? 0 : 1); }
K.e = e; fs.writeFileSync(new URL("kartu-2027.json", root), JSON.stringify(K)); console.log(Object.keys(e).length, "BSB verses,", Object.keys(e).filter(r => !K.v[r]).length, "of them outside v");
