// node --test scripts/scout-checkers.test.mjs
// The scout must find a new name wherever it shows up, skip everyone it should skip, never write anything,
// and turn a broken answer into a failure instead of a quiet "nobody new".
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scout, scoutQueries, validateDismissed, summaryMd, main, TOOLS } from "./scout-checkers.mjs";
import { checker } from "./fixtures.mjs";

const SINCE = "2026-12-09";
const user = (login, type = "User") => ({ login, type });
const issue = (repo, number, { author = "someone", title = "A thread", body = "", created = "2026-12-10", pr = false } = {}) => ({
  repository_url: `https://api.github.com/repos/${repo}`,
  number,
  title,
  body,
  user: user(author, /\[bot\]$/.test(author) ? "Bot" : "User"),
  created_at: `${created}T09:00:00Z`,
  ...(pr ? { pull_request: { url: "x" } } : {}),
});
const comment = (login, body, type = "User") => ({ user: user(login, type), body });

// A fake GitHub that answers each scout query with its own threads. Nothing here touches the network.
function fakeGitHub({ byWhy = {}, comments = {}, pulls = {}, incomplete = false, total, failOn } = {}) {
  const calls = [];
  const queries = scoutQueries("holistis", SINCE);
  const json = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  const fn = async (url, opts = {}) => {
    calls.push({ url, method: opts.method ?? "GET" });
    const u = new URL(url);
    if (failOn && u.pathname.startsWith(failOn)) return json({}, 500);
    if (u.pathname === "/search/issues") {
      const q = u.searchParams.get("q");
      const query = queries.find((x) => x.q === q);
      if (!query) return json({ message: `unknown query ${q}` }, 422);
      const key = query.why === "wrote about a tool of yours" ? `${query.why}:${q.includes(`"${TOOLS[0]}"`) ? 1 : 2}` : query.why;
      const list = byWhy[key] ?? [];
      const page = Number(u.searchParams.get("page"));
      return json({ total_count: total ?? list.length, incomplete_results: incomplete, items: list.slice((page - 1) * 100, page * 100) });
    }
    const c = u.pathname.match(/^\/repos\/([\w.-]+\/[\w.-]+)\/issues\/(\d+)\/comments$/);
    if (c) {
      const all = comments[`${c[1]}#${c[2]}`] ?? [];
      const page = Number(u.searchParams.get("page"));
      return json(all.slice((page - 1) * 100, page * 100));
    }
    const p = u.pathname.match(/^\/repos\/([\w.-]+\/[\w.-]+)\/pulls\/(\d+)$/);
    if (p) return json(pulls[`${p[1]}#${p[2]}`] ?? { merged_by: null });
    return json({ message: "Not Found" }, 404);
  };
  fn.calls = calls;
  return fn;
}

const NOBODY_DISMISSED = { since: SINCE, dismissed: [] };
const run = (gh, { checkers = [], dismissed = NOBODY_DISMISSED } = {}) => scout({ fetchFn: gh, checkers, dismissed });
const logins = (found) => found.map((f) => f.login);

test("someone who writes about a tool of mine is found, someone who only chats in the same thread is not", async () => {
  const gh = fakeGitHub({
    byWhy: { "wrote about a tool of yours:1": [issue("acme/spec", 7, { author: "old-author", created: "2026-11-01" })] },
    comments: { "acme/spec#7": [comment("alice", "I ran pq-receipt-vectors on our verifier: 53 of 53 pass."), comment("bob", "Thanks, merging the docs change.")] },
  });
  const found = await run(gh);
  assert.deepEqual(logins(found), ["alice"]);
  assert.deepEqual([...found[0].where.keys()], ["https://github.com/acme/spec/issues/7"]);
  assert.equal(found[0].where.get("https://github.com/acme/spec/issues/7").why, "wrote about a tool of yours");
});

test("on my own repositories and in threads I opened, everyone taking part since the date counts", async () => {
  const gh = fakeGitHub({
    byWhy: {
      "took part on one of your repositories": [issue("holistis/tokenizen", 41, { author: "holistis", created: "2026-12-01" }), issue("holistis/muraqib", 3, { author: "carol", created: "2026-12-11" })],
      "answered in a thread you opened": [issue("other/lib", 10, { author: "holistis" })],
    },
    comments: { "holistis/tokenizen#41": [comment("dave", "Same totals from a fresh clone.")], "other/lib#10": [comment("erin", "Confirmed and fixed in 1.2.3.")] },
  });
  assert.deepEqual(logins(await run(gh)), ["carol", "dave", "erin"]);
});

test("whoever merges a pull request of mine is found, a merge bot is not", async () => {
  const gh = fakeGitHub({
    byWhy: { "merged a pull request of yours": [issue("big/project", 5, { author: "holistis", pr: true }), issue("small/project", 6, { author: "holistis", pr: true })] },
    pulls: { "big/project#5": { merged_by: user("frank") }, "small/project#6": { merged_by: user("mergify[bot]", "Bot") } },
  });
  const found = await run(gh);
  assert.deepEqual(logins(found), ["frank"]);
  assert.ok(found[0].where.has("https://github.com/big/project/pull/5"), "a pull request link says pull");
});

test("people already on the list, me, bots and dismissed people are skipped", async () => {
  const gh = fakeGitHub({
    byWhy: { "wrote about you": [issue("x/y", 1, { author: "grace", body: "Recomputed the holistis vectors." }), issue("x/z", 2, { author: "grace", body: "holistis again" })] },
    comments: {
      "x/y#1": [comment("known-one", "holistis is right"), comment("holistis", "thanks holistis"), comment("ci-helper[bot]", "holistis", "Bot"), comment("renovate", "holistis"), comment("heidi", "holistis checked")],
      "x/z#2": [comment("ivan", "about holistis")],
    },
  });
  const checkers = [checker("kn", { handles: ["Known-One"] })];
  const dismissed = validateDismissed({ since: SINCE, dismissed: [{ login: "grace", url: "https://github.com/x/y/issues/1", why: "only asked a question" }, { login: "ivan", why: "spam account" }] });
  const found = await run(gh, { checkers, dismissed });
  assert.deepEqual(logins(found), ["grace", "heidi"], "grace stays for her other thread, ivan is gone everywhere");
  assert.deepEqual([...found[0].where.keys()], ["https://github.com/x/z/issues/2"]);
});

test("the author of an older thread is not proposed just because others replied there", async () => {
  const gh = fakeGitHub({ byWhy: { "took part on one of your repositories": [issue("holistis/a", 1, { author: "olga", created: "2026-11-30" })] }, comments: {} });
  assert.deepEqual(logins(await run(gh)), []);
});

test("a hit on the second page of a search is found too", async () => {
  const many = Array.from({ length: 150 }, (_, i) => issue("busy/repo", i + 1, { author: "holistis" }));
  const gh = fakeGitHub({ byWhy: { "answered in a thread you opened": many }, comments: { "busy/repo#142": [comment("page-two", "Confirmed.")] } });
  assert.deepEqual(logins(await run(gh)), ["page-two"]);
});

test("a broken or partial answer from GitHub is a failure, never a quiet nobody", async () => {
  await assert.rejects(run(fakeGitHub({ incomplete: true })), /incomplete/);
  await assert.rejects(run(fakeGitHub({ total: 301 })), /too many to read/);
  await assert.rejects(run(fakeGitHub({ failOn: "/search/issues" })), /GitHub answered 500/);
  const gh = fakeGitHub({ byWhy: { "wrote about you": [issue("x/y", 1)] }, failOn: "/repos/x/y/issues/1/comments" });
  await assert.rejects(run(gh), /GitHub answered 500/);
});

test("the scout only reads", async () => {
  const gh = fakeGitHub({
    byWhy: { "wrote about you": [issue("x/y", 1, { body: "holistis" })], "merged a pull request of yours": [issue("b/p", 2, { author: "holistis", pr: true })] },
    comments: { "x/y#1": [comment("kim", "holistis")] },
    pulls: { "b/p#2": { merged_by: user("lee") } },
  });
  await run(gh);
  assert.ok(gh.calls.length > 5);
  assert.ok(gh.calls.every((c) => c.method === "GET"), "no POST, PATCH, PUT or DELETE");
  assert.ok(gh.calls.every((c) => c.url.startsWith("https://api.github.com/")));
});

test("every query is public only, starts at the date, and stays within GitHub's limit of five ORs", () => {
  const qs = scoutQueries("holistis", SINCE);
  for (const { q } of qs) {
    assert.match(q, /is:public/);
    assert.match(q, new RegExp(`(updated|merged):>=${SINCE}`));
    assert.ok((q.match(/ OR /g) ?? []).length <= 4, q);
  }
  for (const t of TOOLS) assert.ok(qs.some((x) => x.q.includes(`"${t}"`)), `tool ${t} is searched`);
});

test("the dismissed file is checked before it is trusted", () => {
  assert.throws(() => validateDismissed({ dismissed: [] }), /since/);
  assert.throws(() => validateDismissed({ since: SINCE, dismissed: [{ login: "bad login", why: "x y z" }] }), /not a GitHub login/);
  assert.throws(() => validateDismissed({ since: SINCE, dismissed: [{ login: "ok", url: "https://github.com/a/b/issues/1#issuecomment-1", why: "x y z" }] }), /without a #fragment/);
  assert.throws(() => validateDismissed({ since: SINCE, dismissed: [{ login: "ok" }] }), /say why/);
});

test("the summary names each person once, links every thread, and escapes titles", () => {
  const where = new Map([
    ["https://github.com/a/b/issues/1", { title: "Uses | pipes and <b>tags</b>", why: "wrote about you" }],
    ["https://github.com/a/c/pull/2", { title: "Second", why: "merged a pull request of yours" }],
  ]);
  const md = summaryMd([{ login: "alice", where }], SINCE);
  assert.match(md, /^## Scout: 1 person may have checked your work since 2026-12-09/);
  assert.equal((md.match(/\[alice\]\(https:\/\/github\.com\/alice\)/g) ?? []).length, 1);
  assert.match(md, /\[a\/b\/issues\/1\]\(https:\/\/github\.com\/a\/b\/issues\/1\) Uses \\\| pipes and \\<b\\>tags\\<\/b\\>/);
  assert.doesNotMatch(md, /@alice/, "no mention, nobody is pinged");
  assert.match(summaryMd([], SINCE), /nobody new since 2026-12-09/);
});

test("exit codes: 1 with candidates, 0 without, 2 when it could not look", async () => {
  const root = mkdtempSync(join(tmpdir(), "scout-"));
  mkdirSync(join(root, "data"));
  writeFileSync(join(root, "data/checked-by.json"), JSON.stringify({ schema: 1, checkers: [] }));
  writeFileSync(join(root, "data/checked-by-dismissed.json"), JSON.stringify(NOBODY_DISMISSED));
  const some = fakeGitHub({ byWhy: { "wrote about you": [issue("x/y", 1, { author: "nina", body: "holistis" })] } });
  assert.equal((await main({ root, fetchFn: some })).exit, 1);
  assert.equal((await main({ root, fetchFn: fakeGitHub() })).exit, 0);
  const broken = await main({ root, fetchFn: fakeGitHub({ incomplete: true }) });
  assert.equal(broken.exit, 2);
  assert.match(broken.summary, /Scout failed, nothing was checked/);
  writeFileSync(join(root, "data/checked-by-dismissed.json"), "{");
  assert.equal((await main({ root, fetchFn: some })).exit, 2, "an unreadable file is a failure too");
});

test("a thread left out on purpose needs a link and a reason, and is named in the summary", async () => {
  assert.throws(() => validateDismissed({ since: "2026-01-01", dismissed: [], skipThreads: [{ url: "https://github.com/a/b/issues/1" }] }), /say why/);
  assert.throws(() => validateDismissed({ since: "2026-01-01", dismissed: [], skipThreads: [{ url: "nope", why: "long log" }] }), /link/);
  const root = mkdtempSync(join(tmpdir(), "scout-skip-"));
  mkdirSync(join(root, "data"));
  writeFileSync(join(root, "data/checked-by.json"), JSON.stringify({ schema: 1, checkers: [] }));
  writeFileSync(join(root, "data/checked-by-dismissed.json"), JSON.stringify({ since: "2026-01-01", dismissed: [], skipThreads: [{ url: "https://github.com/a/b/issues/1", why: "long log" }] }));
  const r = await main({ root, fetchFn: fakeGitHub() });
  assert.match(r.summary, /not read: https:\/\/github\.com\/a\/b\/issues\/1 \(long log\)/);
});
