// Runs the pure matching logic with plain assertions. `npm run test:matching`.
// Transpiles the TypeScript sources with the TypeScript compiler already in devDependencies.
import ts from "typescript";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const out = mkdtempSync(join(tmpdir(), "incola-match-"));
const compile = (src, name, fix = (s) => s) => {
  const js = ts.transpileModule(readFileSync(src, "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
  writeFileSync(join(out, name), fix(js));
};
compile("src/content/questions.ts", "questions.mjs");
compile("src/lib/matching.ts", "matching.mjs", (s) => s.replace("../content/questions", "./questions.mjs"));
compile("src/lib/contact-guard.ts", "contact-guard.mjs");
const { containsContact } = await import(pathToFileURL(join(out, "contact-guard.mjs")).href);
const { compatibility, passesHardFilters, listingFit } = await import(pathToFileURL(join(out, "matching.mjs")).href);

let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok  " + name); };
// Build answers: option id q<N><a-d> where a..d = value 0..3.
const ans = (vals) => Object.fromEntries(vals.map((v, i) => v === null ? [] : [`q${i + 1}`, `q${i + 1}${"abcd"[v]}`]).filter((e) => e.length));
const same = ans([1, 2, 1, 1, 0, 1, 2, 1, 1, 1, 2, 1]);

t("identical answers score 100 with only 'same' reasons", () => {
  const r = compatibility(same, same);
  assert.equal(r.score, 100);
  assert.ok(r.reasons.every((x) => x.kind === "same"));
});
t("opposite answers score low and list differences", () => {
  const r = compatibility(ans([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), ans([3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]));
  assert.equal(r.score, 0);
  assert.ok(r.reasons.every((x) => x.kind === "differ"));
});
t("heavy dimensions weigh more than light ones", () => {
  const base = ans([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  const smokeDiff = ans([1, 1, 1, 1, 3, 1, 1, 1, 1, 1, 1, 1]); // smoking (weight 3)
  const petsDiff = ans([1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1, 1]);  // pets (weight 1.5)
  assert.ok(compatibility(base, smokeDiff).score < compatibility(base, petsDiff).score);
});
t("skipped questions are ignored, not penalised", () => {
  const a = ans([1, null, 1, 1, 0, null, null, null, null, null, null, null]);
  const r = compatibility(a, a);
  assert.equal(r.score, 100);
  assert.equal(r.compared, 4);
});
t("nothing in common to compare gives a neutral 50 with compared = 0", () => {
  const r = compatibility({}, same);
  assert.equal(r.score, 50);
  assert.equal(r.compared, 0);
  assert.deepEqual(r.reasons, []);
});
t("score is symmetric and within 0..100", () => {
  const a = ans([0, 3, 1, 2, 0, 3, 1, 2, 0, 3, 1, 2]), b = ans([3, 0, 2, 1, 3, 0, 2, 1, 3, 0, 2, 1]);
  assert.equal(compatibility(a, b).score, compatibility(b, a).score);
  const s = compatibility(a, b).score;
  assert.ok(s >= 0 && s <= 100);
});
t("reasons are plain English", () => {
  const r = compatibility(ans([1, 2, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1]), ans([1, 2, 3, 1, 0, 1, 1, 1, 1, 1, 1, 1]));
  assert.ok(r.reasons.some((x) => x.text === "You both sleep before midnight"));
  assert.ok(r.reasons.some((x) => x.kind === "differ" && x.dimension === "guests" && x.text === "You differ on guests: quiet home vs open house"));
});

const P = { gender: "woman", flatmate_gender_pref: "women", budget_min: 10000, budget_max: 20000, preferred_sectors: ["Sector 45"] };
t("hard filters: gender preference works both ways", () => {
  assert.equal(passesHardFilters(P, { ...P, gender: "man", flatmate_gender_pref: "any" }), false);
  assert.equal(passesHardFilters(P, { ...P, gender: "woman", flatmate_gender_pref: "men" }), false);
  assert.equal(passesHardFilters(P, { ...P, gender: "woman", flatmate_gender_pref: "any" }), true);
  assert.equal(passesHardFilters(P, { ...P, gender: null }), false);
});
t("hard filters: budget and sector overlap", () => {
  assert.equal(passesHardFilters(P, { ...P, budget_min: 25000, budget_max: 30000 }), false);
  assert.equal(passesHardFilters(P, { ...P, budget_min: 20000, budget_max: 30000 }), true);
  assert.equal(passesHardFilters(P, { ...P, preferred_sectors: ["Sector 50"] }), false);
  assert.equal(passesHardFilters(P, { ...P, preferred_sectors: [] }), true);
});

const L = { rent: 15000, maintenance: 1000, maintenance_payer: "tenant", electricity_estimate: 1000, sector: "Sector 45", gender_pref: "any", available_from: "2027-01-05" };
const Q = { gender: "woman", budget_min: 10000, budget_max: 20000, preferred_sectors: ["Sector 45"], move_in_month: "2027-01-01" };
t("listing fit: perfect fit scores 100", () => assert.equal(listingFit(Q, L).score, 100));
t("listing fit: over budget and wrong sector lowers score with reasons", () => {
  const f = listingFit({ ...Q, budget_max: 12000, preferred_sectors: ["Sector 50"] }, L);
  assert.ok(f.score < 50);
  assert.ok(f.reasons.some((r) => r.kind === "differ"));
});
t("listing fit: women-only home scores 0 for a man", () => {
  assert.equal(listingFit({ ...Q, gender: "man" }, { ...L, gender_pref: "women" }).score, 0);
});
t("listing fit: late availability is penalised", () => {
  assert.ok(listingFit(Q, { ...L, available_from: "2027-04-01" }).score < listingFit(Q, L).score);
});
t("contact guard: catches obfuscated phones and emails", () => {
  for (const x of ["call 9876543210", "9 8 7 6 5 4 3 2 1 0", "+91-98765 43210", "98765.43210", "(98765) 43210", "098765-43210", "nine eight seven six five four three two one zero", "९८७६५४३२१०", "name at gmail dot com", "name(at)gmail.com", "a@b.com"])
    assert.equal(containsContact(x), true, x);
});
t("contact guard: ordinary chat is not blocked", () => {
  for (const x of ["Rent is 15,000 and deposit 2 months", "Budget 12000-18000 near sector 56", "Moving 15-08-2026, 2BHK", "I wake at 7 and sleep at 11"])
    assert.equal(containsContact(x), false, x);
});
console.log(`\n${n} checks passed`);
