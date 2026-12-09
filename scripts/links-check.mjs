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

// A link can open while the heading it points to is gone: the page loads, the reader lands at the top of a long file.
// GitHub turns a heading into an anchor by lower-casing it, dropping punctuation and joining the words with hyphens.
export function headingSlugs(markdown) {
  const seen = new Map()
  const out = new Set()
  let fenced = false
  for (const line of markdown.replace(/\r\n/g, '\n').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue }
    if (fenced) continue
    const m = line.match(/^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/)
    if (!m) continue
    const slug = m[1]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[`*~]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M} _-]/gu, '')
      .replace(/ /g, '-')
    const n = seen.get(slug) ?? 0
    seen.set(slug, n + 1)
    out.add(n === 0 ? slug : `${slug}-${n}`)
  }
  return out
}

// GitHub keeps <a name="..."> and <a id="..."> anchors (with a prefix it resolves itself), so a link may point at one.
export function anchorNames(markdown) {
  return [...markdown.matchAll(/<a\s+(?:name|id)="([^"]+)"/gi)].map((m) => m[1].toLowerCase())
}

export function internalAnchors(markdown) {
  return [...markdown.matchAll(/\]\(#([^)\s]+)\)/g)].map((m) => decodeURIComponent(m[1]).toLowerCase())
}

// Only a Markdown file on GitHub (a branch name without a slash) is read back; any other anchor is left alone.
export function markdownAnchorTarget(url) {
  const m = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/([^#?]+\.md)#([^?]+)$/i)
  if (!m) return null
  return { raw: `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}/${m[4]}`, fragment: decodeURIComponent(m[5]).toLowerCase() }
}

export async function checkAnchors({ readme, urls, fetchFn }) {
  const problems = []
  const unclear = []
  const own = headingSlugs(readme)
  for (const a of anchorNames(readme)) own.add(a)
  for (const f of internalAnchors(readme)) if (!own.has(f)) problems.push(`#${f} (no such heading in this README)`)
  const cache = new Map()
  for (const url of urls) {
    const target = markdownAnchorTarget(url)
    if (!target) continue
    let slugs = cache.get(target.raw)
    if (!slugs) {
      try {
        const res = await fetchFn(target.raw, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(20000) })
        if (res.status !== 200) { unclear.push(`${res.status} ${target.raw}`); continue }
        const text = await res.text()
        slugs = headingSlugs(text)
        for (const a of anchorNames(text)) slugs.add(a)
        cache.set(target.raw, slugs)
      } catch (e) {
        unclear.push(`error:${e && e.name ? e.name : 'unknown'} ${target.raw}`)
        continue
      }
    }
    if (!slugs.has(target.fragment)) problems.push(`${url} (no such heading in that file)`)
  }
  return { problems, unclear }
}

export async function run({ readme, known, fetchFn }) {
  const urls = extractLinks(readme)
  if (urls.length === 0) return { exit: 2, report: 'No links found in the README. The extraction may be broken, so this is not a pass.' }
  const verdict = judge(await checkLinks(urls, fetchFn), known)
  const anchors = await checkAnchors({ readme, urls, fetchFn })
  const lines = [`Checked ${urls.length} links.`]
  if (anchors.problems.length) lines.push('Heading anchor that does not exist:', ...anchors.problems.map((u) => '  ' + u))
  if (anchors.unclear.length) lines.push(`Anchor could not be read, not counted as a problem: ${anchors.unclear.length}`, ...anchors.unclear.map((u) => '  ' + u))
  if (verdict.newlyDead.length) lines.push('Dead and not listed as known:', ...verdict.newlyDead.map((u) => '  ' + u))
  if (verdict.knownDead.length) lines.push(`Known dead (listed in data/known-dead-links.json): ${verdict.knownDead.length}`)
  if (verdict.reopened.length) lines.push('Listed as dead but open again, remove them from the list:', ...verdict.reopened.map((u) => '  ' + u))
  if (verdict.unclear.length) lines.push(`Unclear, not counted as dead: ${verdict.unclear.length}`, ...verdict.unclear.map((x) => `  ${x.status} ${x.url}`))
  return { exit: verdict.newlyDead.length || anchors.problems.length ? 1 : 0, report: lines.join('\n') }
}

// The README and the full list of outside checkers it links to. The list is required once the README points at it.
export function pagesToCheck(readme, exists) {
  const pages = ['README.md']
  if (readme.includes('checked-by-others.md')) {
    if (!exists('checked-by-others.md')) throw new Error('README.md links to checked-by-others.md, but that file is missing')
    pages.push('checked-by-others.md')
  }
  return pages
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const at = (f) => new URL(`../${f}`, import.meta.url)
  const known = JSON.parse(fs.readFileSync(at('data/known-dead-links.json'), 'utf8'))
  let exit = 0
  let pages
  try {
    pages = pagesToCheck(fs.readFileSync(at('README.md'), 'utf8'), (f) => fs.existsSync(at(f)))
  } catch (e) {
    console.log(e.message)
    process.exit(2)
  }
  for (const page of pages) {
    const r = await run({ readme: fs.readFileSync(at(page), 'utf8'), known, fetchFn: fetch })
    console.log(`${page}\n${r.report}\n`)
    exit = Math.max(exit, r.exit)
  }
  process.exit(exit)
}
