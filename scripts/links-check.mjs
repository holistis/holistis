// Checks that the links in README.md still open.
// A link that is known to be dead is listed in data/known-dead-links.json with the date and the reason.
// Any other link that answers 404 or 410 fails the run. A 403, a 429, a server error or a network error is
// reported as unclear and does not fail, because a site that blocks robots is not a dead link.
// A README without any link also fails, so that a broken extraction can never look like a pass.
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

export function extractLinks(markdown) {
  const out = new Set()
  for (const m of markdown.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) out.add(m[1])
  return [...out]
}

export function classify(status) {
  if (status === 404 || status === 410) return 'dead'
  if (typeof status === 'number' && status >= 200 && status < 400) return 'open'
  return 'unclear'
}

export async function checkLinks(urls, fetchFn, concurrency = 6) {
  const results = []
  let next = 0
  async function worker() {
    while (next < urls.length) {
      const url = urls[next++]
      let status
      try {
        const res = await fetchFn(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(20000) })
        status = res.status
      } catch (e) {
        status = 'error:' + (e && e.name ? e.name : 'unknown')
      }
      results.push({ url, status })
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker))
  return results
}

export function judge(results, known) {
  const knownUrls = new Set(known.map((k) => k.url))
  const dead = results.filter((r) => classify(r.status) === 'dead')
  return {
    newlyDead: dead.filter((r) => !knownUrls.has(r.url)).map((r) => r.url),
    knownDead: dead.filter((r) => knownUrls.has(r.url)).map((r) => r.url),
    reopened: results.filter((r) => classify(r.status) === 'open' && knownUrls.has(r.url)).map((r) => r.url),
    unclear: results.filter((r) => classify(r.status) === 'unclear').map((r) => ({ url: r.url, status: r.status })),
  }
}

export async function run({ readme, known, fetchFn }) {
  const urls = extractLinks(readme)
  if (urls.length === 0) return { exit: 2, report: 'No links found in the README. The extraction may be broken, so this is not a pass.' }
  const verdict = judge(await checkLinks(urls, fetchFn), known)
  const lines = [`Checked ${urls.length} links.`]
  if (verdict.newlyDead.length) lines.push('Dead and not listed as known:', ...verdict.newlyDead.map((u) => '  ' + u))
  if (verdict.knownDead.length) lines.push(`Known dead (listed in data/known-dead-links.json): ${verdict.knownDead.length}`)
  if (verdict.reopened.length) lines.push('Listed as dead but open again, remove them from the list:', ...verdict.reopened.map((u) => '  ' + u))
  if (verdict.unclear.length) lines.push(`Unclear, not counted as dead: ${verdict.unclear.length}`, ...verdict.unclear.map((x) => `  ${x.status} ${x.url}`))
  return { exit: verdict.newlyDead.length ? 1 : 0, report: lines.join('\n') }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const known = JSON.parse(fs.readFileSync(new URL('../data/known-dead-links.json', import.meta.url), 'utf8'))
  const { exit, report } = await run({ readme, known, fetchFn: fetch })
  console.log(report)
  process.exit(exit)
}
