// Mutation proof: every planted code fault must make at least one test fail.
// Copies scripts/ to a temp folder per mutation, so the real repository is never touched.
// A fault that survives, or a pattern that no longer exists in the code, fails the run: update the list with the code.
// Usage: node scripts/mutation-proof.mjs
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const TESTS = ["checked-by.test.mjs", "scout-checkers.test.mjs", "refresh.test.mjs", "render-hero.test.mjs", "render-readme.test.mjs", "links-check.test.mjs"];

const MUTATIONS = [
  ["checked-by.mjs", "if (handles.has(key)) fail(", "if (false) fail(", "one person counted twice"],
  ["checked-by.mjs", "ranked.slice(0, TOP)", "ranked.slice(0, TOP + 1)", "README shows 11"],
  ["checked-by.mjs", ".sort((a, b) => b.size.reach - a.size.reach", ".sort((a, b) => a.size.reach - b.size.reach", "ranking reversed"],
  ["checked-by.mjs", "if (c.links.every((l) => OWN_DOCUMENT.test(l.url)))", "if (false)", "own documents accepted as proof"],
  ["checked-by.mjs", "if (tableRows(page).length !== count)", "if (false)", "page row loss not caught"],
  ["checked-by.mjs", '[new RegExp(String.fromCharCode(0x2014)), "an em dash"],', "", "em dash allowed"],
  ["checked-by.mjs", 'for (const k of Object.keys(c)) if (!FIELDS.has(k)) fail(`unknown field ${k}`);', "", "hand-made rank field allowed"],
  ["checked-by.mjs", "if (Number.isInteger(f) && f > reach) {", "if (false) {", "followers ignored"],
  ["checked-by.mjs", "const accepted = ranked.length - handsOn;", "const accepted = ranked.length - handsOn - 1;", "the two groups do not add up"],
  ["checked-by.mjs", ".filter(([, m]) => m > 0)", ".filter(([, m]) => m > 2)", "kinds missing from the top of the full list"],
  ["render-hero.mjs", "const hasChecked = Number.isInteger(checked) && checked > 0;", "const hasChecked = false;", "hero without count"],
  ["render-hero.mjs", "l3: 398, l4: 420", "l3: 398, l4: 440", "count line pushes the date off the panel"],
  ["checked-by.mjs", 'if (s.reach >= SHOW_SIZE_FROM && s.unit === "stars")', 'if (s.unit === "stars")', "a weak-looking 0 stars shown"],
  ["scout-checkers.mjs", "known.has(key) || ", "", "known people proposed again"],
  ["scout-checkers.mjs", "page <= Math.ceil(MAX_HITS / 100)", "page <= 1", "second page skipped"],
  ["scout-checkers.mjs", 'if (query.mode === "all" || names.test(c.body ?? "")) consider', "consider", "chatter proposed"],
  ["scout-checkers.mjs", "if (isBot(user)) return;", "", "bots proposed"],
  ["scout-checkers.mjs", "exit: candidates.length ? 1 : 0", "exit: 0", "run stays green with candidates"],
  ["scout-checkers.mjs", 'skipPair.has(`${key}|${thread.url}`)', "false", "dismissed thread proposed"],
  ["refresh.mjs", "    writeFileSync(at(PAGE), pageText);\n", "", "full page never written"],
  ["refresh.mjs", 'next.checkedBy = await collectReach({ fetchFn, token, checkers });', 'next.checkedBy = await collectReach({ fetchFn, token, checkers: checkers.slice(1) });', "one checker silently dropped"],
  ["links-check.mjs", "pages.push('checked-by-others.md')", "", "full page links never checked"],
];

// A mutation proof starts green: the untouched copy must pass, or every "caught" below means nothing.
{
  const root = mkdtempSync(join(tmpdir(), "mut-base-"));
  cpSync(join(REPO, "scripts"), join(root, "scripts"), { recursive: true });
  const r = spawnSync(process.execPath, ["--test", ...TESTS.map((t) => join(root, "scripts", t))], { encoding: "utf8" });
  const fail = Number((r.stdout.match(/^ℹ fail (\d+)/m) ?? [])[1] ?? NaN);
  rmSync(root, { recursive: true, force: true });
  if (fail !== 0 || r.status !== 0) {
    console.log(`baseline is not green (fail=${fail}, status=${r.status}), stopping`);
    process.exit(2);
  }
  console.log("baseline green");
}

let survived = 0;
for (const [file, from, to, name] of MUTATIONS) {
  const root = mkdtempSync(join(tmpdir(), "mut-"));
  cpSync(join(REPO, "scripts"), join(root, "scripts"), { recursive: true });
  const p = join(root, "scripts", file);
  const src = readFileSync(p, "utf8");
  if (!src.includes(from)) {
    console.log(`SKIPPED (pattern not found): ${name}`);
    survived++;
    rmSync(root, { recursive: true, force: true });
    continue;
  }
  writeFileSync(p, src.replace(from, to));
  const r = spawnSync(process.execPath, ["--test", ...TESTS.map((t) => join(root, "scripts", t))], { encoding: "utf8" });
  const fail = Number((r.stdout.match(/^ℹ fail (\d+)/m) ?? [])[1] ?? NaN);
  const caught = fail > 0 || r.status !== 0;
  if (!caught) survived++;
  console.log(`${caught ? "caught  " : "SURVIVED"} ${name}${caught ? ` (${fail} failing)` : ""}`);
  rmSync(root, { recursive: true, force: true });
}
console.log(survived ? `\n${survived} mutation(s) survived` : "\nall mutations caught");
process.exit(survived ? 1 : 0);
