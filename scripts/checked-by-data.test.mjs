// node --test scripts/checked-by-data.test.mjs
// Checks the real data files of this repository, so a bad hand edit fails the pull request instead of
// the next scheduled refresh. It does not compare them with the generated files: those follow after a merge.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateCheckers } from "./checked-by.mjs";
import { validateDismissed } from "./scout-checkers.mjs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("data/checked-by.json is valid and not empty", () => {
  const list = validateCheckers(JSON.parse(read("data/checked-by.json")), { today: new Date().toISOString().slice(0, 10) });
  assert.ok(list.length > 0, "an empty list would show nobody on the profile");
});

test("data/checked-by-dismissed.json is valid", () => {
  assert.doesNotThrow(() => validateDismissed(JSON.parse(read("data/checked-by-dismissed.json"))));
});

test("README.md holds the checked block exactly once, straight under its own heading", () => {
  const readme = read("README.md");
  assert.equal(readme.split("<!-- profile:checked:start -->").length, 2);
  assert.equal(readme.split("<!-- profile:checked:end -->").length, 2);
  assert.match(readme, /\n## Other engineers checked my work\n\n<!-- profile:checked:start -->\n/, "the heading keeps its anchor and the count is the first thing under it");
});
