// Recounts everything from GitHub and rewrites the generated parts of the profile.
// Fails closed: on any problem nothing is written, so the last verified evidence stays live.
// Usage: GITHUB_TOKEN=... node scripts/refresh.mjs [--dry]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { collectEvidence } from "./update-evidence.mjs";
import { renderHero } from "./render-hero.mjs";
import { applyBlocks } from "./render-readme.mjs";
import { validateCheckers, collectReach, rankCheckers, checkedReadmeMd, checkedPageMd, assertCheckedConsistent, KINDS, PAGE } from "./checked-by.mjs";

// A lower number than before, or a list that suddenly shrank, is more likely a broken
// answer from GitHub than the truth. A human decides about that, never the bot.
export function assertSane(prev, next) {
  const u = next.upstream;
  if (u.bugFixes > u.mergedPrs) throw new Error("more bug fixes than merged pull requests");
  if (u.projects > u.mergedPrs) throw new Error("more projects than merged pull requests");
  if (u.latestFixes.length !== Math.min(5, u.bugFixes)) throw new Error("bug fix list does not match the bug fix count");
  if (u.openLatest.length > Math.min(6, u.open)) throw new Error("open list is longer than the open count allows");
  if (u.latestMerged !== undefined && u.latestMerged.length > Math.min(5, u.mergedPrs)) throw new Error("merged list is longer than the merged count allows");
  if (next.totals.mergedPrs < u.mergedPrs) throw new Error("total merged is smaller than merged upstream");
  const cb = next.checkedBy;
  if (cb !== undefined) {
    if (!Number.isInteger(cb.count) || !Array.isArray(cb.measured) || cb.count !== cb.measured.length) throw new Error("checked-by count does not match the measured list");
    const byKind = Object.keys(KINDS).reduce((sum, k) => sum + (cb.byKind?.[k] ?? 0), 0);
    if (byKind !== cb.count) throw new Error("checked-by kinds do not add up to the count");
    for (const m of cb.measured) if (!Number.isInteger(m.reach) || m.reach < 0) throw new Error(`checked-by size of ${m.id} is not a count`);
  }
  if (!prev) return;
  // When the search itself was changed, in a reviewed pull request, a lower number is that decision and not a broken answer.
  const sameSearch = (k) => prev.queries?.[k] === next.queries?.[k];
  if (prev.totals && next.totals.mergedPrs < prev.totals.mergedPrs && sameSearch("total")) throw new Error(`total merged went down from ${prev.totals.mergedPrs} to ${next.totals.mergedPrs}, a human has to look at that`);
  if (u.mergedPrs < prev.upstream.mergedPrs && sameSearch("upstream")) throw new Error(`merged count went down from ${prev.upstream.mergedPrs} to ${u.mergedPrs}, a human has to look at that`);
  if (u.bugFixes < prev.upstream.bugFixes && sameSearch("bugFixes")) throw new Error(`bug fix count went down from ${prev.upstream.bugFixes} to ${u.bugFixes}, a human has to look at that`);
  const before = prev.projects?.length ?? 0;
  if (before >= 4 && next.projects.length < before / 2) throw new Error(`project list shrank from ${before} to ${next.projects.length}`);
}

export async function refresh({ root = process.cwd(), fetchFn = fetch, token, today = new Date().toISOString().slice(0, 10), dry = false } = {}) {
  const at = (f) => join(root, f);
  const prev = existsSync(at("data/evidence.json")) ? JSON.parse(readFileSync(at("data/evidence.json"), "utf8")) : null;
  const featured = JSON.parse(readFileSync(at("data/featured.json"), "utf8"));
  if (!existsSync(at("data/checked-by.json"))) throw new Error("data/checked-by.json is missing");
  const checkers = validateCheckers(JSON.parse(readFileSync(at("data/checked-by.json"), "utf8")), { today });

  const next = await collectEvidence({ fetchFn, token, today, featured });
  next.checkedBy = await collectReach({ fetchFn, token, checkers });
  assertSane(prev, next);

  // Render everything in memory first, so a failure never leaves half a profile on disk.
  const evidenceText = `${JSON.stringify(next, null, 2)}\n`;
  const heroText = renderHero(next);
  const ranked = rankCheckers(checkers, next.checkedBy.measured);
  const pageText = checkedPageMd(ranked, next);
  const readmeText = applyBlocks(readFileSync(at("README.md"), "utf8"), next, heroText, checkedReadmeMd(ranked));
  assertCheckedConsistent({ readme: readmeText, page: pageText, hero: heroText, count: checkers.length });

  // Compare what would be written with what is on disk. That covers new numbers, a new day
  // (the date moves, so at most one commit a day) and a changed template alike.
  const onDisk = (f) => (existsSync(at(f)) ? readFileSync(at(f), "utf8") : null);
  if (onDisk("data/evidence.json") === evidenceText && onDisk("assets/hero.svg") === heroText && onDisk("README.md") === readmeText && onDisk(PAGE) === pageText) {
    return { changed: false, evidence: next };
  }

  if (!dry) {
    writeFileSync(at("assets/hero.svg"), heroText);
    writeFileSync(at(PAGE), pageText);
    writeFileSync(at("README.md"), readmeText);
    writeFileSync(at("data/evidence.json"), evidenceText);
  }
  return { changed: true, evidence: next, before: prev?.upstream ?? null };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  refresh({ token: process.env.GITHUB_TOKEN, dry: process.argv.includes("--dry") })
    .then((r) => {
      const u = r.evidence.upstream;
      const cb = r.evidence.checkedBy;
      for (const m of cb.measured) if (m.notFound) console.warn(`warning: ${m.id}: ${m.notFound.join(" and ")} no longer found on GitHub, measured as 0`);
      console.log(r.changed ? `updated: ${u.mergedPrs} merged PRs in ${u.projects} projects, ${u.bugFixes} bug fixes, ${r.evidence.projects.length} featured repositories, ${cb.count} outside checkers` : "nothing changed");
    })
    .catch((e) => {
      console.error(`refresh failed, nothing was changed: ${e.message}`);
      process.exit(1);
    });
}
