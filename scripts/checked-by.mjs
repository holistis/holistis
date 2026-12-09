// The engineers outside my own projects who checked my work in public, and everything made from that list:
// the count in the hero, the top ten in README.md and the full list in checked-by-others.md.
// data/checked-by.json is edited by hand, one entry per checker, and only after the public link has been opened.
// The order is never chosen by hand: it follows the stars of the checker's project, or their own followers
// when that is larger, as GitHub reports them on the day of the refresh.
import { mdText } from "./render-readme.mjs";
import { api } from "./update-evidence.mjs";

// Strongest first. The weight only breaks ties between checkers of the same size.
// Each label has to be true for every row of its kind, so it says no more than the weakest row in it shows.
export const KINDS = {
  recomputed: { weight: 6, label: "Recomputed it with their own code", phrase: (n) => `${n} recomputed it with their own code` },
  "found-bug": { weight: 5, label: "Found a bug in my work", phrase: (n) => `${n} found a bug in it` },
  reproduced: { weight: 4, label: "Ran or checked it themselves", phrase: (n) => `${n} ran or checked it themselves` },
  confirmed: { weight: 3, label: "Confirmed a problem I reported", phrase: (n) => `${n} confirmed a problem I reported` },
  merged: { weight: 2, label: "Accepted and merged a pull request of mine", phrase: (n) => `${n} accepted and merged a pull request of mine` },
  uses: { weight: 1, label: "Uses it in their own work", phrase: (n) => `${n} ${n === 1 ? "uses" : "use"} it in their own work` },
};

export const TOP = 10;
export const PAGE = "checked-by-others.md";

const ID = /^[a-z0-9][a-z0-9-]{1,47}$/;
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const REPO = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[\w.-]{1,100}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const LINK = /^https:\/\/[\w.-]+(\/[\w.\/#?=&%+:~-]*)?$/; // no spaces, quotes, brackets or parentheses
// My own files are my claim, not theirs. Their comments, issues and pull requests, even in my repositories, are their own words.
const OWN_DOCUMENT = /^https:\/\/github\.com\/holistis\/[^/]+\/(blob|tree|raw)\//i;
const FIELDS = new Set(["id", "who", "handles", "project", "kind", "short", "long", "date", "links"]);

// The same house rules as every other text that goes out under my name.
const FORBIDDEN = [
  [new RegExp(String.fromCharCode(0x2014)), "an em dash"],
  [new RegExp(String.fromCharCode(0x2013)), "an en dash"],
  [/\*\*/, "double asterisks"],
  [/https?:\/\/|\bwww\./i, "a bare link (links go in the links list)"],
  [/[\u0000-\u001f\u007f]/, "a control character or line break"],
];

export const plural = (n, one, many = `${one}s`) => (n === 1 ? one : many);

function checkText(value, min, max, field, fail) {
  if (typeof value !== "string") fail(`${field} must be text`);
  if (value !== value.trim()) fail(`${field} has spaces at the start or the end`);
  if (value.length < min || value.length > max) fail(`${field} must be ${min} to ${max} characters, it is ${value.length}`);
  for (const [re, what] of FORBIDDEN) if (re.test(value)) fail(`${field} contains ${what}`);
}

// Throws on the first problem, with the entry and the field, so a broken edit never reaches the profile.
export function validateCheckers(data, { today } = {}) {
  if (!data || typeof data !== "object" || data.schema !== 1 || !Array.isArray(data.checkers)) {
    throw new Error("data/checked-by.json must be { schema: 1, checkers: [...] }");
  }
  const ids = new Set();
  const names = new Set();
  const handles = new Map();
  data.checkers.forEach((c, i) => {
    const at = `data/checked-by.json entry ${i + 1}${c && typeof c.id === "string" ? ` (${c.id})` : ""}`;
    const fail = (msg) => {
      throw new Error(`${at}: ${msg}`);
    };
    if (!c || typeof c !== "object" || Array.isArray(c)) fail("is not an object");
    for (const k of Object.keys(c)) if (!FIELDS.has(k)) fail(`unknown field ${k}`);
    for (const k of FIELDS) if (!(k in c)) fail(`missing field ${k}`);

    if (typeof c.id !== "string" || !ID.test(c.id)) fail("id must be lowercase letters, digits and hyphens");
    if (ids.has(c.id)) fail("this id is used twice");
    ids.add(c.id);

    checkText(c.who, 2, 60, "who", fail);
    if (names.has(c.who.toLowerCase())) fail("this name is used twice");
    names.add(c.who.toLowerCase());

    if (!Array.isArray(c.handles) || c.handles.length > 8) fail("handles must be a list of at most 8 GitHub logins");
    for (const h of c.handles) {
      if (typeof h !== "string" || !LOGIN.test(h)) fail(`handle ${String(h).slice(0, 40)} is not a GitHub login`);
      if (h.toLowerCase() === "holistis") fail("my own account is never an outside checker");
      const key = h.toLowerCase();
      if (handles.has(key)) fail(`handle ${h} is already counted in ${handles.get(key)}: one person is counted once`);
      handles.set(key, c.id);
    }

    if (typeof c.project !== "string" || (c.project !== "" && !REPO.test(c.project))) fail("project must be owner/repo or empty");
    if (c.project.split("/")[0].toLowerCase() === "holistis") fail("project is the checker's own project, never one of mine");
    if (!c.project && !c.handles.length) fail("needs a project or at least one handle, so it can be recognised and measured");

    if (typeof c.kind !== "string" || !Object.hasOwn(KINDS, c.kind)) fail(`kind must be one of ${Object.keys(KINDS).join(", ")}`);
    checkText(c.short, 10, 110, "short", fail);
    checkText(c.long, 20, 700, "long", fail);

    if (typeof c.date !== "string" || !DAY.test(c.date)) fail("date must be YYYY-MM-DD");
    const day = Date.parse(`${c.date}T00:00:00Z`);
    if (Number.isNaN(day) || new Date(day).toISOString().slice(0, 10) !== c.date) fail("date is not a real day");
    // One day of slack: a check dated in Amsterdam just after midnight is still yesterday in UTC.
    if (today && c.date > new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10)) fail(`date ${c.date} is after today (${today})`);

    if (!Array.isArray(c.links) || c.links.length < 1 || c.links.length > 3) fail("needs 1 to 3 links");
    const seen = new Set();
    for (const l of c.links) {
      if (!l || typeof l !== "object" || Object.keys(l).some((k) => k !== "text" && k !== "url")) fail("a link is { text, url }");
      checkText(l.text, 2, 40, "link text", fail);
      if (typeof l.url !== "string" || !LINK.test(l.url)) fail(`link is not a plain https link: ${String(l.url).slice(0, 60)}`);
      // GitHub shows a Markdown file rendered, where a #L line anchor goes nowhere; ?plain=1 makes it land on the line.
      if (/\.md#L\d+/i.test(l.url)) fail(`a line link into a Markdown file needs ?plain=1 before the #: ${l.url.slice(0, 60)}`);
      if (seen.has(l.url)) fail("the same link twice");
      seen.add(l.url);
    }
    if (c.links.every((l) => OWN_DOCUMENT.test(l.url))) fail("at least one link must show the checker's own words or work, not only my own files");
  });
  return data.checkers;
}

// The size of each checker on GitHub today. A project or account that no longer opens is measured as nothing
// and said so on the full page; the daily link check reports the dead link itself.
export async function collectReach({ fetchFn = fetch, token, checkers }) {
  const stars = new Map();
  const followers = new Map();
  for (const c of checkers) {
    const repoKey = c.project.toLowerCase();
    if (c.project && !stars.has(repoKey)) {
      const j = await api(fetchFn, token, `/repos/${c.project}`, { allow404: true });
      if (j !== null && (!Number.isInteger(j.stargazers_count) || j.stargazers_count < 0)) throw new Error(`unexpected star count for ${c.project}`);
      stars.set(repoKey, j === null ? null : j.stargazers_count);
    }
    const login = c.handles[0];
    if (login && !followers.has(login.toLowerCase())) {
      const j = await api(fetchFn, token, `/users/${login}`, { allow404: true });
      if (j !== null && (!Number.isInteger(j.followers) || j.followers < 0)) throw new Error(`unexpected follower count for ${login}`);
      followers.set(login.toLowerCase(), j === null ? null : j.followers);
    }
  }
  const measured = checkers.map((c) => {
    const s = c.project ? stars.get(c.project.toLowerCase()) : undefined;
    const f = c.handles[0] ? followers.get(c.handles[0].toLowerCase()) : undefined;
    let reach = 0;
    let unit = "none";
    if (Number.isInteger(s)) {
      reach = s;
      unit = "stars";
    }
    if (Number.isInteger(f) && f > reach) {
      reach = f;
      unit = "followers";
    }
    const m = { id: c.id, reach, unit };
    if (c.project) m.stars = s;
    if (c.handles[0]) m.followers = f;
    if (s === null || f === null) m.notFound = [s === null ? c.project : null, f === null ? c.handles[0] : null].filter(Boolean);
    return m;
  });
  const byKind = {};
  for (const k of Object.keys(KINDS)) byKind[k] = checkers.filter((c) => c.kind === k).length;
  return { count: checkers.length, byKind, measured };
}

export function rankCheckers(checkers, measured) {
  const size = new Map(measured.map((m) => [m.id, m]));
  return checkers
    .map((c) => {
      const s = size.get(c.id);
      if (!s) throw new Error(`no size was measured for ${c.id}`);
      return { ...c, size: s };
    })
    .sort((a, b) => b.size.reach - a.size.reach || KINDS[b.kind].weight - KINDS[a.kind].weight || b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export const compact = (n) => {
  if (n < 1000) return String(n);
  if (n < 1e6) return `${(n / 1000).toFixed(n < 99950 ? 1 : 0).replace(/\.0$/, "")}k`;
  return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
};
export const exact = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// Below this a number says nothing about size, only that the project is new or personal, so only the name is shown.
export const SHOW_SIZE_FROM = 10;

function sizeText(c, fmt) {
  const s = c.size;
  if (s.reach >= SHOW_SIZE_FROM && s.unit === "stars") return `${c.project} · ${fmt(s.reach)} ${plural(s.reach, "star")}`;
  if (s.reach >= SHOW_SIZE_FROM && s.unit === "followers") return `${c.handles[0]} · ${fmt(s.reach)} ${plural(s.reach, "follower")}`;
  return c.project;
}

// Logins and owners are checked against the GitHub login pattern before they get here, so the URL is safe.
const avatar = (c) => {
  const login = c.project ? c.project.split("/")[0] : c.handles[0];
  return `<img src="https://github.com/${login}.png?size=40" width="20" height="20" alt="" />`;
};

const linksMd = (links) => links.map((l) => `[${mdText(l.text)}](${l.url})`).join(", ");

function whoCell(c, { full }) {
  const size = sizeText(c, full ? exact : compact);
  const people = full ? c.handles.filter((h) => !c.who.toLowerCase().includes(h.toLowerCase())) : [];
  const sub = [size, people.length ? `${plural(people.length, "person", "people")}: ${people.join(", ")}` : "", full && c.size.notFound ? "no longer found on GitHub" : ""]
    .filter(Boolean)
    .join(" · ");
  return `${avatar(c)} ${mdText(c.who)}${sub ? `<br><sub>${mdText(sub)}</sub>` : ""}`;
}

const engineers = (n) => `${n} ${plural(n, "engineer")}`;

// Two groups a reader can hold in ten seconds: who worked on my work themselves, and who accepted something of mine.
export const HANDS_ON = ["recomputed", "found-bug", "reproduced"];
export function groupSentence(ranked) {
  const handsOn = ranked.filter((c) => HANDS_ON.includes(c.kind)).length;
  const accepted = ranked.length - handsOn;
  const parts = [];
  if (handsOn) parts.push(`${handsOn} recomputed, ran or checked my work, or found a bug in it.`);
  if (accepted) parts.push(`${accepted} confirmed a problem I reported, merged a pull request of mine, or ${accepted === 1 ? "uses" : "use"} my work in their own.`);
  return parts.join(" ");
}

// The block between the profile:checked markers in README.md.
export function checkedReadmeMd(ranked, ev) {
  const n = ranked.length;
  if (n === 0) return "Nobody outside my own projects is listed yet.";
  const rows = ranked.slice(0, TOP).map((c) => `| ${whoCell(c, { full: false })} | ${mdText(c.short)} | ${linksMd(c.links.slice(0, 2))} |`);
  return [
    `<b>${engineers(n)}</b> outside my own projects so far. ${groupSentence(ranked)} Some did something small, and the full list says exactly what each one did.`,
    "",
    "| Who | What they did | Where |",
    "|---|---|---|",
    ...rows,
    "",
    n > TOP
      ? `<b>[See all ${n}, with what each one did, when, and every link](${PAGE})</b>`
      : `[The same list with what each one did, when, and every link](${PAGE})`,
    "",
    `<sub>${n > TOP ? `The ${TOP} shown are the largest by` : "Ordered by"} the GitHub stars of their project, or their own followers when that is larger, measured on ${ev.date}. A maintainer team counts as one. The count, the order and both lists are made by scripts/refresh.mjs from data/checked-by.json, which is edited by hand after each public link has been opened and read.</sub>`,
  ].join("\n");
}

// The full list, a page of its own.
export function checkedPageMd(ranked, ev) {
  const n = ranked.length;
  const byKind = Object.keys(KINDS)
    .map((k) => [k, ranked.filter((c) => c.kind === k).length])
    .filter(([, m]) => m > 0)
    .map(([k, m]) => `- ${KINDS[k].phrase(m)}`);
  const rows = ranked.map(
    (c, i) => `| ${i + 1} | ${whoCell(c, { full: true })} | <b>${KINDS[c.kind].label}.</b> ${mdText(c.long)} | ${c.date} | ${linksMd(c.links)} |`,
  );
  return [
    "<!-- Made by scripts/refresh.mjs from data/checked-by.json. Changes made here by hand are overwritten. -->",
    "",
    "# Engineers who checked my work",
    "",
    `<b>${engineers(n)}</b> outside my own projects checked work of mine in public. Every row links to the place where you can see it yourself.`,
    "",
    ...byKind,
    "",
    "| # | Who | What they did | When | Where |",
    "|---:|---|---|---|---|",
    ...rows,
    "",
    "## How this list is kept",
    "",
    "- What counts: someone outside my own projects ran, recomputed, checked, confirmed, merged or adopted something I built or reported, and you can see it in public.",
    "- What does not count: my own reviews and audits, listings in directories, and people who only starred, forked or mentioned the work.",
    "- One row is one person, or a project's maintainers when they acted for the project. A team counts once, so the number of people is at least the number above.",
    `- Order: the GitHub stars of their project, or their own followers when that is larger, measured on ${ev.date}. Sizes under ${SHOW_SIZE_FROM} are not shown. Nobody is moved up or down by hand.`,
    "- New names: a weekly scan looks for people who may have checked my work. Each public link is opened and read before a name is added to data/checked-by.json by hand. Nothing is added automatically.",
    "- Did you check my work and you are missing, or is something here wrong? Open an issue in this repository.",
    "",
    "[Back to my profile](https://github.com/holistis)",
    "",
  ].join("\n");
}

const tableRows = (md) => md.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Who ") && !l.startsWith("| # "));

// A last look at what is about to be written: the same number everywhere, and no row lost on the way.
export function assertCheckedConsistent({ readme, page, hero, count }) {
  const start = readme.indexOf("<!-- profile:checked:start -->");
  const end = readme.indexOf("<!-- profile:checked:end -->");
  if (start === -1 || end < start) throw new Error("README has no profile:checked block");
  const block = readme.slice(start, end);
  const shown = tableRows(block).length;
  if (shown !== Math.min(TOP, count)) throw new Error(`README shows ${shown} checkers, expected ${Math.min(TOP, count)}`);
  if (tableRows(page).length !== count) throw new Error(`the full list has ${tableRows(page).length} rows, expected ${count}`);
  if (count > 0) {
    const label = `<b>${engineers(count)}</b>`;
    if (!block.includes(label)) throw new Error("README does not state the count");
    if (!page.includes(label)) throw new Error("the full list does not state the count");
    if (!hero.includes(`>${count} OUTSIDE ${count === 1 ? "ENGINEER" : "ENGINEERS"} CHECKED, CONFIRMED, MERGED OR USED MY WORK<`)) throw new Error("the hero does not state the count");
  }
}
