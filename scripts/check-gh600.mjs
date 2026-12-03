// Integrity check for the GH-600 question bank. Usage: node scripts/check-gh600.mjs [--long]
import { readFileSync } from "node:fs";
globalThis.window = {};
for (const f of ["build", ...[1, 2, 3, 4, 5, 6].map((d) => `questions-d${d}`), "questions-scenarios"]) {
  (0, eval)(readFileSync(`gh600/${f}.js`, "utf8"));
  globalThis.gh600Test = window.gh600Test;
}
const tests = window.GH600_TESTS, errors = [], long = [], stems = new Map(), pos = {};
let total = 0, single = 0, longest = 0;
for (const t of tests) for (const q of t.questions) {
  const id = `${t.test}-${q.id}`; total++;
  if (!q.ref || !q.explanation) errors.push(`${id} missing ref or explanation`);
  if (![4, 5, 6].includes(q.options.length) || q.options.some((o) => !o.key)) errors.push(`${id} has ${q.options.length} options`);
  if (new Set(q.options.map((o) => o.text)).size !== q.options.length) errors.push(`${id} duplicate option`);
  const m = q.stem.match(/Select (\d)|Which (three)\b/i);
  const need = m ? (m[1] ? Number(m[1]) : 3) : 1;
  if (need !== q.correct.length) errors.push(`${id} expects ${need} answers, has ${q.correct.length}`);
  const k = q.stem.toLowerCase().replace(/\W+/g, " ").trim();
  if (stems.has(k)) errors.push(`${id} repeats stem of ${stems.get(k)}`);
  stems.set(k, id);
  q.correct.forEach((c) => (pos[c] = (pos[c] || 0) + 1));
  if (q.correct.length === 1) {
    single++;
    const c = q.options.find((o) => o.key === q.correct[0]).text.length;
    const w = Math.max(...q.options.filter((o) => o.key !== q.correct[0]).map((o) => o.text.length));
    if (c > w) longest++;
    if (c > w * 1.15 && c - w > 8) long.push(`${id} ${c}/${w}: ${q.options.find((o) => o.key === q.correct[0]).text}`);
  }
}
console.log(tests.map((t) => `${t.test}:${t.questions.length}`).join(" "), "total", total);
console.log("answer positions", JSON.stringify(pos), "| correct strictly longest", `${longest}/${single}`);
console.log(`errors ${errors.length}`, errors.join("\n"));
if (process.argv.includes("--long")) console.log(long.join("\n"));
process.exit(errors.length ? 1 : 0);
