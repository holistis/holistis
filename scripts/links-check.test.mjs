import test from 'node:test'
import assert from 'node:assert/strict'
import { extractLinks, classify, judge, checkLinks, run } from './links-check.mjs'

const fake = (map) => async (url) => {
  const v = map[url]
  if (v === 'throw') throw Object.assign(new Error('boom'), { name: 'TypeError' })
  return { status: v ?? 200 }
}

test('extractLinks takes link targets, drops duplicates and ignores bare text', () => {
  const md = 'See [a](https://x.test/a) and [b](https://x.test/b), again [a](https://x.test/a). Not a link: https://x.test/c'
  assert.deepEqual(extractLinks(md), ['https://x.test/a', 'https://x.test/b'])
})

test('classify: only 404 and 410 are dead, 2xx and 3xx are open, the rest is unclear', () => {
  assert.equal(classify(404), 'dead')
  assert.equal(classify(410), 'dead')
  assert.equal(classify(200), 'open')
  assert.equal(classify(301), 'open')
  for (const s of [403, 429, 500, 503, 'error:TypeError']) assert.equal(classify(s), 'unclear', String(s))
})

test('judge: a dead link that is not listed is new, a listed one is known, an open listed one is reopened', () => {
  const results = [
    { url: 'https://x.test/new', status: 404 },
    { url: 'https://x.test/known', status: 404 },
    { url: 'https://x.test/back', status: 200 },
    { url: 'https://x.test/blocked', status: 403 },
  ]
  const known = [{ url: 'https://x.test/known' }, { url: 'https://x.test/back' }]
  const v = judge(results, known)
  assert.deepEqual(v.newlyDead, ['https://x.test/new'])
  assert.deepEqual(v.knownDead, ['https://x.test/known'])
  assert.deepEqual(v.reopened, ['https://x.test/back'])
  assert.deepEqual(v.unclear, [{ url: 'https://x.test/blocked', status: 403 }])
})

test('checkLinks turns a thrown error into an unclear status instead of failing the run', async () => {
  const r = await checkLinks(['https://x.test/a', 'https://x.test/b'], fake({ 'https://x.test/b': 'throw' }))
  const by = Object.fromEntries(r.map((x) => [x.url, x.status]))
  assert.equal(by['https://x.test/a'], 200)
  assert.equal(by['https://x.test/b'], 'error:TypeError')
})

test('run fails on a new dead link (the check can fail)', async () => {
  const out = await run({ readme: '[a](https://x.test/a) [b](https://x.test/b)', known: [], fetchFn: fake({ 'https://x.test/b': 404 }) })
  assert.equal(out.exit, 1)
  assert.match(out.report, /https:\/\/x\.test\/b/)
})

test('run passes when the only dead link is listed as known', async () => {
  const out = await run({ readme: '[b](https://x.test/b)', known: [{ url: 'https://x.test/b' }], fetchFn: fake({ 'https://x.test/b': 404 }) })
  assert.equal(out.exit, 0)
})

test('run passes when everything opens, and does not count a robot block as dead', async () => {
  const out = await run({ readme: '[a](https://x.test/a) [c](https://x.test/c)', known: [], fetchFn: fake({ 'https://x.test/c': 403 }) })
  assert.equal(out.exit, 0)
  assert.match(out.report, /Unclear, not counted as dead: 1/)
})

test('run fails when the README has no link at all, so a broken extraction cannot look like a pass', async () => {
  const out = await run({ readme: 'No links here.', known: [], fetchFn: fake({}) })
  assert.equal(out.exit, 2)
})

// Anchors: the page opens, but the heading it points to may be gone.
import { headingSlugs, internalAnchors, markdownAnchorTarget, checkAnchors } from './links-check.mjs'

const withText = (pages) => async (url) => {
  const v = pages[url]
  if (v === 'throw') throw Object.assign(new Error('boom'), { name: 'TypeError' })
  if (typeof v === 'string') return { status: 200, text: async () => v }
  return { status: v ?? 200, text: async () => '' }
}
const RAW = 'https://raw.githubusercontent.com/o/r/main/docs/A.md'
const LINK = 'https://github.com/o/r/blob/main/docs/A.md#checked-by-others-and-what-you-can-check-yourself'

test('headingSlugs follows the GitHub rule: lower case, no punctuation, hyphens, repeated headings numbered', () => {
  const s = headingSlugs('# Checked by others, and what you can check yourself\n\n## Part one: people (outside)\n\n## Notes\n\n## Notes\n\n```\n# not a heading\n```\n')
  assert.deepEqual([...s], ['checked-by-others-and-what-you-can-check-yourself', 'part-one-people-outside', 'notes', 'notes-1'])
})

test('a heading that is a link or has code keeps only its words', () => {
  assert.deepEqual([...headingSlugs('## [Docs](https://x.test) for `npm`')], ['docs-for-npm'])
})

test('internalAnchors reads the fragments of in-page links, lower case', () => {
  assert.deepEqual(internalAnchors('[a](#Fixes-merged) and [b](#x) but not [c](https://x.test/#y)'), ['fixes-merged', 'x'])
})

test('markdownAnchorTarget accepts only a Markdown file on GitHub with a fragment', () => {
  assert.equal(markdownAnchorTarget(LINK).raw, RAW)
  assert.equal(markdownAnchorTarget(LINK).fragment, 'checked-by-others-and-what-you-can-check-yourself')
  for (const u of ['https://github.com/o/r/blob/main/docs/A.md', 'https://github.com/o/r/blob/main/src/a.mjs#L10', 'https://x.test/A.md#a']) assert.equal(markdownAnchorTarget(u), null, u)
})

test('planted fault: the heading was renamed, the link still opens, the check goes red', async () => {
  const fetchFn = withText({ [RAW]: '# Independently checked\n\n## Something else\n' })
  const out = await run({ readme: `[x](${LINK})`, known: [], fetchFn })
  assert.equal(out.exit, 1)
  assert.match(out.report, /Heading anchor that does not exist/)
})

test('the same link with the heading present is green', async () => {
  const fetchFn = withText({ [RAW]: '# Title\n\n## Checked by others, and what you can check yourself\n' })
  const out = await run({ readme: `[x](${LINK})`, known: [], fetchFn })
  assert.equal(out.exit, 0)
})

test('planted fault: a link inside this README points to a heading that is not there', async () => {
  const out = await run({ readme: '# Top\n\n[a](https://x.test/a) [to](#gone)', known: [], fetchFn: withText({}) })
  assert.equal(out.exit, 1)
  const ok = await run({ readme: '# Top\n\n[a](https://x.test/a) [to](#top)', known: [], fetchFn: withText({}) })
  assert.equal(ok.exit, 0)
})

test('a file that cannot be read is reported as unclear and does not fail the run', async () => {
  for (const v of [403, 503, 'throw']) {
    const out = await run({ readme: `[x](${LINK})`, known: [], fetchFn: withText({ [RAW]: v }) })
    assert.equal(out.exit, 0, String(v))
    assert.match(out.report, /Anchor could not be read/)
  }
})

test('checkAnchors reads each file once even when several links point into it', async () => {
  let reads = 0
  const fetchFn = async (url) => { if (url === RAW) reads++; return { status: 200, text: async () => '## A\n## B\n' } }
  const urls = ['https://github.com/o/r/blob/main/docs/A.md#a', 'https://github.com/o/r/blob/main/docs/A.md#b']
  const out = await checkAnchors({ readme: '# x', urls, fetchFn })
  assert.equal(out.problems.length, 0)
  assert.equal(reads, 1)
})

test('the full list of checkers is checked as soon as the README links to it, and a missing list fails', async () => {
  const { pagesToCheck } = await import('./links-check.mjs')
  assert.deepEqual(pagesToCheck('# no list here', () => false), ['README.md'])
  assert.deepEqual(pagesToCheck('[all](checked-by-others.md)', () => true), ['README.md', 'checked-by-others.md'])
  assert.throws(() => pagesToCheck('[all](checked-by-others.md)', () => false), /that file is missing/)
})

test('an <a name> anchor counts as a target, so a heading can carry a changing number', async () => {
  const { checkAnchors, anchorNames } = await import('./links-check.mjs')
  const readme = '[x](#other-engineers-checked-my-work)\n\n<a name="other-engineers-checked-my-work"></a>\n\n## 74 other engineers have checked my work so far\n'
  assert.deepEqual(anchorNames(readme), ['other-engineers-checked-my-work'])
  const out = await checkAnchors({ readme, urls: [], fetchFn: async () => ({ status: 200, text: async () => '' }) })
  assert.deepEqual(out.problems, [])
  const gone = await checkAnchors({ readme: readme.replace('<a name="other-engineers-checked-my-work"></a>', ''), urls: [], fetchFn: async () => ({ status: 200, text: async () => '' }) })
  assert.equal(gone.problems.length, 1, 'without the anchor the link is reported')
})
