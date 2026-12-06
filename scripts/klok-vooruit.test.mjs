import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const loader = new URL("./klok-vooruit.mjs", import.meta.url).href;
const DAY = 86400000;
const TOLERANCE = 20000; // a child process needs a moment to start

// Runs a one line program in a fresh node with the preload and returns what it printed.
// The parent may itself run with a shifted clock, so every comparison is made between two children, never against this process.
function run(days, code) {
  return execFileSync(process.execPath, ["--import", loader, "-e", code], {
    encoding: "utf8",
    env: { ...process.env, KLOK_DAYS: String(days), NODE_OPTIONS: "" },
  }).trim();
}

const PROBE = "console.log(JSON.stringify({ now: Date.now(), made: new Date().getTime(), fixed: new Date('2026-11-05T00:00:00Z').getTime() }))";
const probe = (days) => JSON.parse(run(days, PROBE));

test("a clock moved 45 days ahead shows in Date.now() and in new Date()", () => {
  const base = probe(0).now;
  const out = probe(45);
  assert.ok(Math.abs(out.now - base - 45 * DAY) < TOLERANCE, "Date.now() is 45 days ahead");
  assert.ok(Math.abs(out.made - base - 45 * DAY) < TOLERANCE, "new Date() is 45 days ahead");
});

test("a date written with an argument is never shifted", () => {
  assert.equal(probe(400).fixed, Date.parse("2026-11-05T00:00:00Z"));
});

test("planted fault: with no shift the clock is the real clock, so the tool cannot hide a failure at day 0", () => {
  const a = probe(0);
  const b = probe(0);
  assert.ok(Math.abs(b.now - a.now) < TOLERANCE);
  assert.ok(Math.abs(a.now - a.made) < TOLERANCE);
});

test("a negative number moves the clock back", () => {
  const base = probe(0).now;
  assert.ok(Math.abs(probe(-10).now - base + 10 * DAY) < TOLERANCE);
});

test("a value that is not a number stops the run instead of silently doing nothing", () => {
  assert.throws(() => run("abc", PROBE));
});
