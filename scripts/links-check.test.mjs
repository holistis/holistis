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
