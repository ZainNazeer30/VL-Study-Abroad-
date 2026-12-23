// Finds every official link (universities, embassies, scholarships, visas) in src/ and checks that it
// still opens. Run with `npm run check-links` on a computer with internet, every month and before each
// intake. It prints the links that fail, and the file each one is in. `--list` only lists them.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('../src', import.meta.url).pathname
const SKIP =
  /(images\.unsplash\.com|fonts\.|wa\.me|googletagmanager|google-analytics|schema\.org|w3\.org|example\.com)/
const found = new Map() // url -> set of files

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(js|jsx)$/.test(name)) {
      for (const [url] of readFileSync(p, 'utf8').matchAll(/https:\/\/[^\s'"`)<>\]]+/g)) {
        const clean = url.replace(/[.,;]+$/, '')
        if (SKIP.test(clean) || clean.includes('${')) continue
        if (!found.has(clean)) found.set(clean, new Set())
        found.get(clean).add(p.replace(`${ROOT}/`, 'src/'))
      }
    }
  }
}
walk(ROOT)
const urls = [...found.keys()].sort()
if (process.argv.includes('--list')) {
  console.log(urls.join('\n'))
  console.log(`\n${urls.length} links`)
  process.exit(0)
}

async function status(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
        headers: { 'user-agent': 'Mozilla/5.0 (link check for vlstudy.online)' },
      })
      if (res.ok || method === 'GET') return res.status
    } catch (e) {
      if (method === 'GET') return e.name === 'TimeoutError' ? 'timeout' : 'error'
    }
  }
}

const bad = []
for (let i = 0; i < urls.length; i += 6) {
  const batch = urls.slice(i, i + 6)
  const codes = await Promise.all(batch.map(status))
  batch.forEach((u, j) => {
    const code = codes[j]
    // 401, 403 and 429 usually mean the site refuses scripts, not that the page is gone: check by hand.
    if (!(typeof code === 'number' && code < 400)) bad.push({ u, code, files: [...found.get(u)].join(', ') })
  })
}
for (const b of bad) console.log(`${b.code}  ${b.u}\n      in ${b.files}`)
console.log(`\nChecked ${urls.length} links, ${bad.length} to look at.`)
process.exitCode = bad.some((b) => b.code === 404 || b.code === 410) ? 1 : 0
