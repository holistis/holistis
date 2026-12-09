// node --test scripts/checked-by.test.mjs
// Every check below is also tried with a planted fault (changed, removed, added, doubled, swapped, emptied,
// cut short, or a variant), so a checker that stops checking fails here instead of passing quietly.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateCheckers,
  collectReach,
  rankCheckers,
  checkedReadmeMd,
  checkedPageMd,
  assertCheckedConsistent,
  groupSentence,
  compact,
  exact,
  KINDS,
  TOP,
  PAGE,
} from "./checked-by.mjs";
import { renderHero } from "./render-hero.mjs";
import { collectEvidence } from "./update-evidence.mjs";
import { fakeFetch, checker, checkedData, CHECKERS, STARS, FEATURED } from "./fixtures.mjs";

const TODAY = "2026-10-23";
const clone = (x) => JSON.parse(JSON.stringify(x));
const withEntry = (i, over) => {
  const d = clone(checkedData());
  Object.assign(d.checkers[i], over);
  return d;
};

async function rendered(list = CHECKERS, fetchOpts = {}) {
  const fetchFn = fakeFetch(fetchOpts);
  const ev = await collectEvidence({ fetchFn, today: TODAY, featured: FEATURED });
  const checkers = validateCheckers(checkedData(list), { today: TODAY });
  ev.checkedBy = await collectReach({ fetchFn, checkers });
  const ranked = rankCheckers(checkers, ev.checkedBy.measured);
  const block = checkedReadmeMd(ranked, ev);
  const readme = `# Hey\n<!-- profile:checked:start -->\n${block}\n<!-- profile:checked:end -->\ntail`;
  return { ev, checkers, ranked, block, readme, page: checkedPageMd(ranked, ev), hero: renderHero(ev) };
}
const rowsOf = (md) => md.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Who ") && !l.startsWith("| # "));

test("a well formed list passes and comes back unchanged", () => {
  assert.deepEqual(validateCheckers(checkedData(), { today: TODAY }), CHECKERS);
  assert.deepEqual(validateCheckers(checkedData([]), { today: TODAY }), [], "an empty list is allowed");
});

test("planted faults in the data file are refused, each with the entry it is in", () => {
  const cases = [
    ["changed: unknown kind", withEntry(0, { kind: "recompute" }), /kind must be one of/],
    ["changed: impossible date", withEntry(0, { date: "2026-02-30" }), /not a real day/],
    ["changed: date in the future", withEntry(0, { date: "2026-10-25" }), /after today/],
    ["changed: plain http link", withEntry(0, { links: [{ text: "proof", url: "http://github.com/a/b" }] }), /plain https link/],
    ["changed: link with a parenthesis", withEntry(0, { links: [{ text: "proof", url: "https://github.com/a/b)" }] }), /plain https link/],
    ["changed: em dash in the text", withEntry(0, { short: `Ran it ${String.fromCharCode(0x2014)} twice on two machines` }), /em dash/],
    ["changed: en dash in the text", withEntry(0, { long: `Ran the cases 1${String.fromCharCode(0x2013)}9 on another machine and posted it.` }), /en dash/],
    ["changed: double asterisks", withEntry(0, { who: "**Big** name" }), /double asterisks/],
    ["changed: a bare link in the text", withEntry(0, { long: "Ran it, see https://example.com for the output they posted." }), /bare link/],
    ["changed: a line break in the text", withEntry(0, { long: "Ran it on their own machine.\nThen posted the output." }), /control character/],
    ["changed: my own account as checker", withEntry(0, { handles: ["holistis"] }), /my own account/],
    ["changed: my own repository as their project", withEntry(0, { project: "holistis/tokenizen" }), /never one of mine/],
    ["changed: not a GitHub login", withEntry(0, { handles: ["dependabot[bot]"] }), /not a GitHub login/],
    ["changed: text too long", withEntry(0, { short: "x".repeat(111) }), /10 to 110/],
    ["changed: link text too long", withEntry(0, { links: [{ text: "y".repeat(41), url: "https://github.com/a/b/issues/1" }] }), /link text/],
    ["changed: a line link into rendered Markdown", withEntry(0, { links: [CHECKERS[0].links[0], { text: "line 56", url: "https://github.com/a/b/blob/abc/README.md#L56" }] }), /needs \?plain=1/],
    ["changed: only my own files as proof", withEntry(0, { links: [{ text: "my log", url: "https://github.com/holistis/pq-receipt-vectors/blob/main/docs/OUTSIDE-RUNS.md" }] }), /own words or work/],
    ["removed: a field", (() => { const d = clone(checkedData()); delete d.checkers[3].links; return d; })(), /missing field links/],
    ["removed: every link", withEntry(0, { links: [] }), /1 to 3 links/],
    ["removed: project and handles", withEntry(0, { project: "", handles: [] }), /project or at least one handle/],
    ["added: a hand-made rank", (() => { const d = clone(checkedData()); d.checkers[0].rank = 1; return d; })(), /unknown field rank/],
    ["added: a fourth link", withEntry(0, { links: [1, 2, 3, 4].map((n) => ({ text: `link ${n}`, url: `https://github.com/a/b/issues/${n}` })) }), /1 to 3 links/],
    ["doubled: the same id", (() => { const d = clone(checkedData()); d.checkers[1].id = d.checkers[0].id; return d; })(), /id is used twice/],
    ["doubled: one person in two rows", (() => { const d = clone(checkedData()); d.checkers[1].handles = ["USER-C01"]; return d; })(), /counted once/],
    ["doubled: the same name", (() => { const d = clone(checkedData()); d.checkers[1].who = d.checkers[0].who.toUpperCase(); return d; })(), /name is used twice/],
    ["doubled: the same link twice", withEntry(0, { links: [CHECKERS[0].links[0], CHECKERS[0].links[0]] }), /same link twice/],
    ["emptied: the short text", withEntry(0, { short: "" }), /10 to 110/],
    ["emptied: the whole file", {}, /schema: 1/],
    ["variant: spaces around a name", withEntry(0, { who: " Checker c01" }), /spaces at the start/],
    ["variant: wrong schema number", { schema: 2, checkers: [] }, /schema: 1/],
  ];
  for (const [name, data, re] of cases) assert.throws(() => validateCheckers(data, { today: TODAY }), re, name);
  assert.throws(() => validateCheckers(withEntry(4, { kind: "nope" }), { today: TODAY }), /entry 5 \(c05\)/, "the error names the entry");
});

test("a data file that is cut short is refused before anything is rendered", () => {
  const text = JSON.stringify(checkedData());
  assert.throws(() => validateCheckers(JSON.parse(text.slice(0, -20))), SyntaxError);
});

test("the order follows the measured size, never the order of the file", async () => {
  const { ranked } = await rendered();
  assert.deepEqual(ranked.map((c) => c.id).slice(0, 3), ["c12", "c11", "c10"], "largest project first");
  const reversed = await rendered([...CHECKERS].reverse());
  assert.deepEqual(reversed.ranked.map((c) => c.id), ranked.map((c) => c.id), "the file order does not matter");
  const swapped = await rendered(CHECKERS, { stars: { ...STARS, [CHECKERS[0].project]: 99999 } });
  assert.equal(swapped.ranked[0].id, "c01", "when the stars change, the order changes with them");
});

test("followers count when they are larger than the stars, and ties fall back to the kind", async () => {
  const two = [checker("aa", { kind: "uses" }), checker("bb", { kind: "recomputed", project: "" })];
  const { ranked, page } = await rendered(two, { stars: { "org-aa/repo-aa": 40 }, followers: { "user-aa": 1, "user-bb": 40 } });
  assert.deepEqual(ranked.map((c) => c.id), ["bb", "aa"], "same size 40: the stronger check goes first");
  assert.equal(ranked[0].size.unit, "followers");
  assert.match(page, /user-bb · 40 followers/);
  assert.match(page, /org-aa\/repo-aa · 40 stars/);
});

test("the README shows the ten largest, the true count, and a link to all of them", async () => {
  const { block, ranked, ev } = await rendered();
  const rows = rowsOf(block);
  assert.equal(rows.length, TOP);
  assert.match(rows[0], /Checker c12/);
  assert.doesNotMatch(block, /Checker c02\b|Checker c01\b/, "the two smallest are only on the full page");
  assert.match(block, /^<b>12 engineers<\/b> outside my own projects so far\. 6 recomputed, ran or checked my work, or found a bug in it\. 6 confirmed a problem I reported, merged a pull request of mine, or use my work in their own\. Some did something small/);
  assert.match(block, /A maintainer team counts as one\./);
  assert.doesNotMatch(block, /update on their own/, "the note does not suggest that names arrive by themselves");
  assert.match(block, /<sub>The 10 shown are the largest by the GitHub stars of their project, or their own followers when that is larger, measured on /);
  assert.match(block, new RegExp(`\\[See all 12, with what each one did, when, and every link\\]\\(${PAGE}\\)`));
  assert.match(block, new RegExp(`measured on ${ev.date}`));
  const sum = [...groupSentence(ranked).matchAll(/(\d+) /g)].reduce((s, m) => s + Number(m[1]), 0);
  assert.equal(sum, 12, "the two groups in the sentence add up to the count");
  assert.match(rows[0], /<img src="https:\/\/github\.com\/org-c12\.png\?size=40" width="20" height="20" alt="" \/>/);
  assert.match(rows[0], /org-c12\/repo-c12 · 12k stars/);
});

test("with ten or fewer the README shows everyone and says so", async () => {
  const { block } = await rendered(CHECKERS.slice(0, 3));
  assert.equal(rowsOf(block).length, 3);
  assert.match(block, /^<b>3 engineers<\/b>/);
  assert.doesNotMatch(block, /See all/);
  assert.match(block, /<sub>Ordered by the GitHub stars of their project/);
  const one = await rendered(CHECKERS.slice(0, 1));
  assert.match(one.block, /^<b>1 engineer<\/b> outside my own projects so far\. 1 recomputed, ran or checked my work, or found a bug in it\. Some did/);
  const none = await rendered([]);
  assert.equal(none.block, "Nobody outside my own projects is listed yet.");
});

test("the full page lists every checker once, numbered, with the kind and exact sizes", async () => {
  const { page } = await rendered(CHECKERS, { stars: { ...STARS, "org-c12/repo-c12": 95828 } });
  const rows = rowsOf(page);
  assert.equal(rows.length, 12);
  rows.forEach((r, i) => assert.ok(r.startsWith(`| ${i + 1} | `), `row ${i + 1} is numbered`));
  assert.match(rows[0], /org-c12\/repo-c12 · 95,828 stars/);
  for (const k of Object.keys(KINDS)) {
    assert.ok(page.includes(`<b>${KINDS[k].label}.</b>`), `kind ${k} is labelled`);
    assert.ok(page.includes(`\n- ${KINDS[k].phrase(2)}\n`), `kind ${k} is counted at the top`);
  }
  assert.match(page, /Sizes under 10 are not shown\./);
  assert.match(page, /or a project's maintainers when they acted for the project\. A team counts once/);
  assert.match(page, /^<!-- Made by scripts\/refresh\.mjs/);
  assert.match(page, /## How this list is kept/);
  assert.match(page, /Nobody is moved up or down by hand/);
});

test("text from the data file is escaped, so it cannot build links or markup", async () => {
  const hostile = checker("hx", { who: "Eve <img src=x onerror=alert(1)> | x", short: "Ran [click](javascript:alert(1)) with a `tick` here", long: "Ran it _twice_ with a pipe | in the middle and <script>." });
  const { block, page } = await rendered([hostile], { stars: { "org-hx/repo-hx": 1 } });
  for (const md of [block, page]) {
    assert.doesNotMatch(md, /(^|[^\\])<(img src=x|script)/, "angle brackets from the data are escaped");
    assert.doesNotMatch(md, /\[click\]\(/, "square brackets are escaped, so no link can be built from the text");
    assert.equal(rowsOf(md).length, 1, "a pipe in the text does not split the row");
  }
});

test("a size under ten shows only the project name, never a weak-looking number", async () => {
  const { page, block } = await rendered(CHECKERS.slice(0, 2), { stars: { "org-c01/repo-c01": 0, "org-c02/repo-c02": 9 }, followers: { "user-c01": 3, "user-c02": 9 } });
  for (const md of [page, block]) {
    assert.doesNotMatch(md, /· \d+ (stars?|followers?)/);
    assert.match(md, /<sub>org-c02\/repo-c02/);
  }
  const ten = await rendered(CHECKERS.slice(0, 1), { stars: { "org-c01/repo-c01": 10 }, followers: {} });
  assert.match(ten.block, /org-c01\/repo-c01 · 10 stars/);
});

test("the README sums the kinds into two groups that add up to the count", () => {
  assert.equal(groupSentence(CHECKERS), "6 recomputed, ran or checked my work, or found a bug in it. 6 confirmed a problem I reported, merged a pull request of mine, or use my work in their own.");
  assert.equal(groupSentence([checker("u1", { kind: "uses" })]), "1 confirmed a problem I reported, merged a pull request of mine, or uses my work in their own.");
  assert.equal(groupSentence([checker("u2", { kind: "found-bug" })]), "1 recomputed, ran or checked my work, or found a bug in it.");
  assert.equal(groupSentence([]), "");
});

test("a project or account that no longer opens is measured as 0 and said so", async () => {
  const { ranked, page } = await rendered(CHECKERS.slice(0, 2), { stars: { "org-c02/repo-c02": 7 }, followers: {} });
  const gone = ranked.find((c) => c.id === "c01");
  assert.equal(gone.size.reach, 0);
  assert.deepEqual(gone.size.notFound, ["org-c01/repo-c01", "user-c01"]);
  assert.match(page, /no longer found on GitHub/);
  assert.equal(ranked[0].id, "c02");
});

test("an odd answer from GitHub stops the refresh instead of drawing a wrong size", async () => {
  const fetchFn = fakeFetch({ stars: { ...STARS, "org-c01/repo-c01": "many" } });
  await assert.rejects(collectReach({ fetchFn, checkers: CHECKERS }), /unexpected star count/);
  const failing = async () => ({ ok: false, status: 500, json: async () => ({}) });
  await assert.rejects(collectReach({ fetchFn: failing, checkers: CHECKERS }), /GitHub answered 500/);
});

test("one repository shared by two rows is asked for once", async () => {
  const fetchFn = fakeFetch({ stars: { "org-zz/repo-zz": 3 }, followers: { "user-y1": 1, "user-y2": 2 } });
  const two = [checker("y1", { project: "org-zz/repo-zz" }), checker("y2", { project: "org-zz/repo-zz", who: "Other team" })];
  const m = await collectReach({ fetchFn, checkers: two });
  assert.equal(fetchFn.calls.filter((c) => c === "/repos/org-zz/repo-zz").length, 1);
  assert.deepEqual(m.measured.map((x) => x.reach), [3, 3]);
  assert.equal(m.count, 2);
  assert.equal(Object.values(m.byKind).reduce((a, b) => a + b, 0), 2);
});

test("the hero states the count with the other numbers, in singular and plural, and old evidence keeps three lines", async () => {
  const { hero, ev } = await rendered();
  assert.match(hero, />12 OUTSIDE ENGINEERS CHECKED, CONFIRMED, MERGED OR USED MY WORK</);
  assert.match(hero, />CHECKED BY OTHERS</, "the receipt picture keeps its own words");
  assert.match(hero, />paid, delivered, signed, then checked: by us, and by someone else</);
  assert.match(hero, /12 engineers outside my own projects checked, confirmed, merged or used the work in public/);
  assert.match(renderHero({ ...ev, checkedBy: { ...ev.checkedBy, count: 1 } }), />1 OUTSIDE ENGINEER CHECKED, CONFIRMED, MERGED OR USED MY WORK</);
  const { checkedBy, ...old } = ev;
  const oldSvg = renderHero(old);
  assert.doesNotMatch(oldSvg, /OUTSIDE ENGINEER/);
  assert.match(oldSvg, /<text x="94" y="410" fill="#7C998B"/, "without a count the layout is the one from before");
  assert.doesNotMatch(renderHero({ ...ev, checkedBy: { ...ev.checkedBy, count: 0 } }), /OUTSIDE ENGINEER/);
  assert.throws(() => renderHero({ ...ev, checkedBy: { ...ev.checkedBy, count: -1 } }), /non-negative/);
  assert.throws(() => renderHero({ ...ev, checkedBy: { ...ev.checkedBy, count: "12" } }), /non-negative/);
});

test("the count line fits in the left column and inside the panel, also with three digits", async () => {
  const { ev } = await rendered();
  for (const count of [7, 74, 345]) {
    const svg = renderHero({ ...ev, checkedBy: { ...ev.checkedBy, count } });
    const m = svg.match(/<text x="94" y="\d+" fill="#9BE8C6" font-size="12" letter-spacing="\.1">([^<]+)</);
    assert.ok(m, "count " + count + " has its own line");
    const end = 94 + m[1].length * (12 * 0.6 + 0.1); // a monospace character is about 0.6 em wide
    assert.ok(end <= 640, "the line ends at " + end + ", past the divider");
    const ys = [...svg.matchAll(/<text x="94" y="(\d+)"/g)].map((x) => Number(x[1]));
    assert.equal(ys.length, 4);
    assert.ok(Math.max(...ys) <= 424, "the last line stays inside the panel");
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= 18, "the lines do not overlap");
  }
});

test("the last look before writing catches a lost row or a wrong number anywhere", async () => {
  const good = await rendered();
  const ok = { readme: good.readme, page: good.page, hero: good.hero, count: 12 };
  assert.doesNotThrow(() => assertCheckedConsistent(ok));
  const dropRow = (md, i) => {
    const lines = md.split("\n");
    const at = lines.indexOf(rowsOf(md)[i]);
    lines.splice(at, 1);
    return lines.join("\n");
  };
  const faults = [
    ["a row lost from the README", { ...ok, readme: dropRow(good.readme, 4) }, /README shows 9/],
    ["a row added to the README", { ...ok, readme: good.readme.replace("| Who |", `${rowsOf(good.readme)[0]}\n| Who |`) }, /README shows 11/],
    ["a row lost from the full page", { ...ok, page: dropRow(good.page, 11) }, /full list has 11/],
    ["another number in the README", { ...ok, readme: good.readme.replace("<b>12 engineers</b>", "<b>13 engineers</b>") }, /README does not state the count/],
    ["another number on the full page", { ...ok, page: good.page.replace("<b>12 engineers</b>", "<b>21 engineers</b>") }, /full list does not state the count/],
    ["another number in the hero", { ...ok, hero: good.hero.replace(">12 OUTSIDE ENGINEERS", ">2 OUTSIDE ENGINEERS") }, /hero does not state the count/],
    ["the block is missing", { ...ok, readme: "# Hey" }, /no profile:checked block/],
  ];
  for (const [name, args, re] of faults) assert.throws(() => assertCheckedConsistent(args), re, name);
});

test("numbers are written short in the README and exact on the full page", () => {
  assert.deepEqual([0, 7, 999, 1000, 1234, 10442, 95828, 99999, 100000, 183400, 2500000].map(compact), ["0", "7", "999", "1k", "1.2k", "10.4k", "95.8k", "100k", "100k", "183k", "2.5M"]);
  assert.deepEqual([0, 999, 1000, 95828, 1234567].map(exact), ["0", "999", "1,000", "95,828", "1,234,567"]);
});
