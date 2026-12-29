import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = fileURLToPath(new URL('../dist', import.meta.url))
const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
}

const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0])
  let file = join(DIST, url)
  let status = 200
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) {
    file = join(DIST, '404.html')
    status = 404
  }
  res.writeHead(status, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' })
  res.end(readFileSync(file))
})
await new Promise((r) => server.listen(4321, r))

const ROUTES = [
  '/',
  '/italy',
  '/france',
  '/universities',
  '/scholarships',
  '/ielts-practice',
  '/blog',
  '/about',
  '/team/kashan-nazeer',
  '/team/umer-sattar',
  '/contact',
  '/apply',
  '/privacy',
  '/terms',
  '/this-page-does-not-exist',
  '/blog/apply-to-italy-and-france-from-pakistan',
  '/blog/hec-ibcc-mofa-attestation-order',
  '/blog/fully-funded-scholarships-for-pakistani-students',
  '/blog/italy-student-visa-from-pakistan',
  '/blog/france-student-visa-from-pakistan',
  '/blog/cost-of-studying-in-italy-and-france',
  '/blog/study-without-ielts',
  '/blog/choosing-a-university-in-italy-or-france',
  '/blog/intake-deadlines-italy-france',
]

async function launchBrowser() {
  try {
    return await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {})
  } catch (err) {
    console.error('\n  Could not start a browser. Install one once with:\n')
    console.error('    npx playwright install chromium\n')
    console.error('  ' + String(err).split('\n')[0] + '\n')
    process.exit(1)
  }
}

const browser = await launchBrowser()
let fails = 0
const rows = []

for (const route of ROUTES) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  const errors = []
  const badImages = []
  const EXTERNAL =
    /fonts\.googleapis|fonts\.gstatic|images\.unsplash|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ERR_INTERNET/
  page.on('console', (m) => {
    if (m.type() === 'error' && !EXTERNAL.test(m.text())) errors.push(m.text())
  })
  page.on('pageerror', (e) => {
    if (!EXTERNAL.test(String(e))) errors.push(String(e))
  })
  page.on('response', (r) => {
    if (r.status() >= 400 && !EXTERNAL.test(r.url())) badImages.push(`${r.status()} ${r.url()}`)
  })
  await page.goto(`http://localhost:4321${route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  const info = await page.evaluate((offline) => {
    const q = (s, a = 'content') => document.head.querySelector(s)?.getAttribute(a) || null
    const h1s = [...document.querySelectorAll('h1')].map((h) => h.textContent.trim())
    const imgs = [...document.querySelectorAll('img')]
    const ld = [...document.head.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
      try {
        return JSON.parse(s.textContent)
      } catch {
        return 'PARSE_ERROR'
      }
    })
    const types = ld.flatMap((b) =>
      b === 'PARSE_ERROR'
        ? ['PARSE_ERROR']
        : (b['@graph'] || [b]).map((n) => (Array.isArray(n['@type']) ? n['@type'].join('+') : n['@type'])),
    )
    return {
      title: document.title,
      titleLen: document.title.length,
      desc: q('meta[name="description"]'),
      descLen: (q('meta[name="description"]') || '').length,
      canonical: q('link[rel="canonical"]', 'href'),
      robots: q('meta[name="robots"]'),
      ogImage: q('meta[property="og:image"]'),
      h1Count: h1s.length,
      h1: h1s[0] || null,
      h2Count: document.querySelectorAll('h2').length,
      imgTotal: imgs.length,
      // alt="" is right for a decorative picture (the logo mark beside the name, the city thumbnails
      // beside their names), so only a missing alt attribute counts.
      imgNoAlt: imgs.filter((i) => !i.hasAttribute('alt')).length,
      // Pictures from another site that this computer cannot reach are not counted as broken.
      imgBroken: imgs.filter(
        (i) => i.complete && i.naturalWidth === 0 && (!offline || i.src.startsWith(location.origin)),
      ).length,
      ldTypes: types,
      bodyWords: document.body.innerText.split(/\s+/).filter(Boolean).length,
      internalLinks: new Set(
        [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')),
      ).size,
      // The identity of each photo, ignoring which size of it was served, so the same picture
      // at 480 and at 1800 pixels counts once.
      photos: [
        ...new Set(
          imgs
            .map((i) => i.currentSrc || i.src)
            .filter((u) => /\/img\/|unsplash/.test(u))
            .map((u) =>
              u.includes('unsplash')
                ? (u.match(/photo-[\w-]+/) || [u])[0]
                : u
                    .split('/')
                    .pop()
                    .replace(/-\d+\.(jpg|webp)$/, ''),
            ),
        ),
      ],
    }
  }, process.env.AUDIT_OFFLINE === '1')

  // horizontal overflow check at three widths
  const overflow = []
  for (const w of [390, 820, 1440]) {
    await page.setViewportSize({ width: w, height: 900 })
    await page.waitForTimeout(150)
    const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    if (over) overflow.push(w)
  }

  const problems = []
  if (errors.length) problems.push(`console: ${errors[0].slice(0, 80)}`)
  if (badImages.length) problems.push(`http: ${badImages[0]}`)
  if (info.h1Count !== 1) problems.push(`h1 count ${info.h1Count}`)
  if (!info.desc) problems.push('no description')
  if (info.descLen > 165) problems.push(`desc ${info.descLen} chars`)
  if (info.titleLen > 65) problems.push(`title ${info.titleLen} chars`)
  const indexable = !/noindex/.test(info.robots || '')
  if (indexable && info.bodyWords < 300) problems.push(`thin: ${info.bodyWords} words`)
  if (indexable && info.h2Count === 0) problems.push('no h2')
  if (!info.canonical) problems.push('no canonical')
  if (info.imgNoAlt) problems.push(`${info.imgNoAlt} img without alt`)
  if (info.imgBroken) problems.push(`${info.imgBroken} broken img`)
  if (info.ldTypes.includes('PARSE_ERROR')) problems.push('bad JSON-LD')
  if (overflow.length) problems.push(`h-overflow at ${overflow.join(',')}`)
  if (route === '/this-page-does-not-exist' && !/noindex/.test(info.robots || ''))
    problems.push('404 not noindex')
  if (route !== '/this-page-does-not-exist' && /noindex/.test(info.robots || ''))
    problems.push('wrongly noindex')

  if (problems.length) fails++
  rows.push({ route, ok: problems.length === 0, problems, info })
  await ctx.close()
}

for (const r of rows) {
  const i = r.info
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.route}`)
  console.log(`      title(${i.titleLen}) ${i.title}`)
  console.log(
    `      desc(${i.descLen})  h1:${i.h1Count} h2:${i.h2Count}  imgs:${i.imgTotal}(alt-missing ${i.imgNoAlt}, broken ${i.imgBroken})  words:${i.bodyWords}  links:${i.internalLinks}`,
  )
  console.log(`      schema: ${i.ldTypes.join(', ')}`)
  if (!r.ok) console.log(`      >>> ${r.problems.join(' | ')}`)
}
console.log(`\n${rows.length - fails}/${rows.length} routes clean`)
await browser.close()
server.close()
