// Looks on GitHub for people who may have checked my work and are not on the list yet.
// It only reads. It never posts, comments or opens an issue, so nobody is pinged and no other project gets a
// cross-reference from this repository. Every candidate goes to the job summary and the run exits 1, so it stays
// red until each one is added to data/checked-by.json or dismissed in data/checked-by-dismissed.json.
// Nothing new: exit 0. Any odd answer from GitHub: exit 2, so silence is never mistaken for "nobody".
// Usage: GITHUB_TOKEN=... node scripts/scout-checkers.mjs
import { readFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { api, clean } from "./update-evidence.mjs";
import { validateCheckers } from "./checked-by.mjs";

const API = "https://api.github.com";
export const TOOLS = [
  // Full name: the bare one is read as three common words and returned thousands of unrelated threads.
  "holistis/agent-receipt-verify",
  "pq-receipt-vectors",
  "capacity-attest",
  "x402-receipt-matrix",
  "eqty-manifest-check",
  "holistis/muraqib", // another project is also called Muraqib
  "al-mizaan-judge",
  "bug-bounty-intelligence-mcp",
  "3ilm-mcp",
  "tokenizen",
];
const MAX_HITS = 300; // per query. More means the window is too wide to read, so the run stops instead of skipping.
const MAX_COMMENT_PAGES = 10;
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const BOT_LOGIN = /\[bot\]$|^(dependabot|github-actions|renovate|coderabbitai|copilot|codecov|sonarcloud|vercel|netlify|allcontributors)$/i;

// mode text: only people whose own words name me or a tool. mode all: everyone taking part since the date.
// mode merged: the person who merged the pull request.
export function scoutQueries(account, since) {
  const groups = [];
  for (let i = 0; i < TOOLS.length; i += 5) groups.push(TOOLS.slice(i, i + 5));
  return [
    { why: "wrote about you", mode: "text", q: `${account} -user:${account} -author:${account} is:public updated:>=${since}` },
    ...groups.map((g) => ({ why: "wrote about a tool of yours", mode: "text", q: `${g.map((t) => `"${t}"`).join(" OR ")} -user:${account} -author:${account} is:public updated:>=${since}` })),
    { why: "answered in a thread you opened", mode: "all", q: `author:${account} -user:${account} is:public updated:>=${since}` },
    { why: "took part on one of your repositories", mode: "all", q: `user:${account} is:public updated:>=${since}` },
    { why: "merged a pull request of yours", mode: "merged", q: `author:${account} is:pr is:merged -user:${account} is:public merged:>=${since}` },
  ];
}

export function validateDismissed(data) {
  if (!data || typeof data !== "object" || !DAY.test(data.since ?? "") || !Array.isArray(data.dismissed)) {
    throw new Error("data/checked-by-dismissed.json must be { since: YYYY-MM-DD, dismissed: [...] }");
  }
  data.dismissed.forEach((d, i) => {
    if (!d || !LOGIN.test(d.login ?? "")) throw new Error(`dismissed entry ${i + 1}: login is not a GitHub login`);
    if (d.url !== undefined && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(issues|pull)\/\d+$/.test(d.url)) throw new Error(`dismissed entry ${i + 1}: url must be an issue or pull request link without a #fragment`);
    if (typeof d.why !== "string" || d.why.trim().length < 3) throw new Error(`dismissed entry ${i + 1}: say why`);
  });
  (data.skipThreads ?? []).forEach((t, i) => {
    if (!t || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(issues|pull)\/\d+$/.test(t.url ?? "")) throw new Error(`skipThreads entry ${i + 1}: url must be an issue or pull request link`);
    if (typeof t.why !== "string" || t.why.trim().length < 3) throw new Error(`skipThreads entry ${i + 1}: say why`);
  });
  return data;
}

const isBot = (u) => !u || u.type === "Bot" || BOT_LOGIN.test(u.login ?? "") || !LOGIN.test(u.login ?? "");

async function searchAll(fetchFn, token, q) {
  const items = [];
  for (let page = 1; page <= Math.ceil(MAX_HITS / 100); page++) {
    const j = await api(fetchFn, token, `/search/issues?q=${encodeURIComponent(q)}&sort=updated&order=desc&per_page=100&page=${page}`);
    if (j.incomplete_results) throw new Error("GitHub returned incomplete search results");
    if (!Number.isInteger(j.total_count) || !Array.isArray(j.items)) throw new Error("unexpected search response");
    if (j.total_count > MAX_HITS) throw new Error(`a search found ${j.total_count} results since the start date, too many to read: handle the older ones and move "since" forward in data/checked-by-dismissed.json`);
    items.push(...j.items);
    if (items.length >= j.total_count || j.items.length === 0) break;
  }
  return items;
}

function threadOf(item) {
  const prefix = `${API}/repos/`;
  if (typeof item.repository_url !== "string" || !item.repository_url.startsWith(prefix)) throw new Error("unexpected repository_url");
  const repo = item.repository_url.slice(prefix.length);
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !Number.isInteger(item.number)) throw new Error("unexpected search item");
  const kind = item.pull_request ? "pull" : "issues";
  return { repo, number: item.number, url: `https://github.com/${repo}/${kind}/${item.number}`, title: clean(item.title, 90), isPr: Boolean(item.pull_request) };
}

async function commentsSince(fetchFn, token, repo, number, since) {
  const out = [];
  for (let page = 1; ; page++) {
    if (page > MAX_COMMENT_PAGES) throw new Error(`${repo}#${number} has more than ${MAX_COMMENT_PAGES * 100} comments since ${since}`);
    const batch = await api(fetchFn, token, `/repos/${repo}/issues/${number}/comments?since=${since}T00:00:00Z&per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error(`unexpected comment list for ${repo}#${number}`);
    out.push(...batch);
    if (batch.length < 100) return out;
  }
}

export async function scout({ fetchFn = fetch, token, account = "holistis", checkers, dismissed }) {
  const since = dismissed.since;
  const known = new Set(checkers.flatMap((c) => c.handles.map((h) => h.toLowerCase())));
  const skipLogin = new Set(dismissed.dismissed.filter((d) => d.url === undefined).map((d) => d.login.toLowerCase()));
  const skipPair = new Set(dismissed.dismissed.filter((d) => d.url !== undefined).map((d) => `${d.login.toLowerCase()}|${d.url}`));
  const names = new RegExp(`(^|[^\\w-])(${[account, ...TOOLS].map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})([^\\w-]|$)`, "i");

  const found = new Map(); // login -> { login, where: Map(url -> { title, why }) }
  const seenThreads = new Set();
  const consider = (user, thread, why) => {
    if (isBot(user)) return;
    const login = user.login;
    const key = login.toLowerCase();
    if (key === account.toLowerCase() || known.has(key) || skipLogin.has(key) || skipPair.has(`${key}|${thread.url}`)) return;
    if (!found.has(key)) found.set(key, { login, where: new Map() });
    const where = found.get(key).where;
    if (!where.has(thread.url)) where.set(thread.url, { title: thread.title, why });
  };

  for (const query of scoutQueries(account, since)) {
    for (const item of await searchAll(fetchFn, token, query.q)) {
      const thread = threadOf(item);
      // Named in data/checked-by-dismissed.json with a reason, and reported in every summary: never skipped quietly.
      if ((dismissed.skipThreads ?? []).some((t) => t.url === thread.url)) continue;
      const threadKey = `${query.mode}|${thread.url}`;
      if (seenThreads.has(threadKey)) continue;
      seenThreads.add(threadKey);
      if (query.mode === "merged") {
        const pull = await api(fetchFn, token, `/repos/${thread.repo}/pulls/${thread.number}`);
        if (pull && pull.merged_by) consider(pull.merged_by, thread, query.why);
        continue;
      }
      const startedInWindow = typeof item.created_at === "string" && item.created_at.slice(0, 10) >= since;
      const authorCounts = query.mode === "all" || names.test(`${item.title ?? ""}\n${item.body ?? ""}`);
      if (startedInWindow && authorCounts) consider(item.user, thread, query.why);
      for (const c of await commentsSince(fetchFn, token, thread.repo, thread.number, since)) {
        if (query.mode === "all" || names.test(c.body ?? "")) consider(c.user, thread, query.why);
      }
    }
  }
  return [...found.values()].sort((a, b) => a.login.localeCompare(b.login, "en"));
}

const cell = (s) => String(s).replace(/[\\|`*_[\]<>]/g, "\\$&");

export function summaryMd(candidates, since) {
  if (!candidates.length) return `## Scout: nobody new since ${since}\n\nEveryone found is already on the list or dismissed.\n`;
  const rows = candidates.flatMap((c) =>
    [...c.where].map(([url, w], i) => `| ${i === 0 ? `[${c.login}](https://github.com/${c.login})` : ""} | [${cell(url.replace("https://github.com/", ""))}](${url}) ${cell(w.title)} | ${w.why} |`),
  );
  return [
    `## Scout: ${candidates.length} ${candidates.length === 1 ? "person" : "people"} may have checked your work since ${since}`,
    "",
    "| Who | Where | Why they showed up |",
    "|---|---|---|",
    ...rows,
    "",
    "Open each link first. A real check goes into data/checked-by.json. Not a check: add { login, url, why } to data/checked-by-dismissed.json, or leave out url to never show that login again.",
    "",
  ].join("\n");
}

export async function main({ root = process.cwd(), fetchFn = fetch, token, account = "holistis" } = {}) {
  try {
    const checkers = validateCheckers(JSON.parse(readFileSync(join(root, "data/checked-by.json"), "utf8")));
    const dismissed = validateDismissed(JSON.parse(readFileSync(join(root, "data/checked-by-dismissed.json"), "utf8")));
    const candidates = await scout({ fetchFn, token, account, checkers, dismissed });
    const skipped = (dismissed.skipThreads ?? []).map((t) => `- not read: ${t.url} (${cell(t.why)})`).join("\n");
    return { exit: candidates.length ? 1 : 0, summary: summaryMd(candidates, dismissed.since) + (skipped ? `\nThreads left out on purpose:\n\n${skipped}\n` : ""), candidates };
  } catch (e) {
    return { exit: 2, summary: `## Scout failed, nothing was checked\n\n${cell(e.message)}\n`, candidates: [] };
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const r = await main({ token: process.env.GITHUB_TOKEN });
  console.log(r.summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, r.summary);
  process.exit(r.exit);
}
