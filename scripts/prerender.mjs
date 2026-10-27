// Writes one HTML file per route into dist/, plus dist/404.html, from the SSR bundle.
// Exits non-zero if any page fails to render, so a broken page never ships.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { slugify } from '../src/lib/slug.js'

const DIST = fileURLToPath(new URL('../dist', import.meta.url))
const SERVER_ENTRY = fileURLToPath(new URL('../dist-ssr/entry-server.js', import.meta.url))

if (!existsSync(SERVER_ENTRY)) {
  console.error('\n  x Prerender: server bundle missing at dist-ssr/entry-server.js')
  console.error('    The build must run `vite build --ssr src/entry-server.jsx` first.\n')
  process.exit(1)
}

// Article slugs come straight out of the blog data, the same way generate-sitemap.mjs reads them,
// so a new article is prerendered without touching this file.
const blogSource = readFileSync(new URL('../src/data/blog.js', import.meta.url), 'utf8')
const slugs = [...blogSource.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1])
const universitySource = readFileSync(new URL('../src/data/universities.js', import.meta.url), 'utf8')
const universitySlugs = [...universitySource.matchAll(/name:\s*(['"])(.*?)\1/g)].map((m) => slugify(m[2]))

const ROUTES = [
  '/',
  '/italy',
  '/france',
  '/universities',
  '/universities/bachelors',
  '/universities/masters',
  '/scholarships',
  '/blog',
  '/about',
  '/contact',
  '/apply',
  '/privacy',
  '/terms',
  ...universitySlugs.map((s) => `/universities/${s}`),
  ...slugs.map((s) => `/blog/${s}`),
]

const { render } = await import(pathToFileURL(SERVER_ENTRY).href)
// Preload the fonts most pages use above the fold, so `font-display: optional` can use them.
const PRELOAD_FONTS = [
  'newsreader-latin-500',
  'newsreader-latin-600',
  'source-sans-3-latin-400',
  'source-sans-3-latin-600',
]
const fontLinks = readdirSync(join(DIST, 'assets'))
  .filter((file) => file.endsWith('.woff2') && PRELOAD_FONTS.some((name) => file.startsWith(name)))
  .map((file) => `<link rel="preload" href="/assets/${file}" as="font" type="font/woff2" crossorigin>`)
if (fontLinks.length !== PRELOAD_FONTS.length) {
  console.error(
    `\n  x Prerender: expected ${PRELOAD_FONTS.length} font files in dist/assets, found ${fontLinks.length}\n`,
  )
  process.exit(1)
}

const template = readFileSync(join(DIST, 'index.html'), 'utf8').replace(
  '</title>',
  `</title>\n    ${fontLinks.join('\n    ')}`,
)

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Head tags for one page, from what useSeo recorded during the render. */
function headTags(h) {
  const t = []
  const m = (attr, key, val) => val && t.push(`<meta ${attr}="${key}" content="${esc(val)}">`)
  t.push(`<title>${esc(h.title)}</title>`)
  m('name', 'description', h.description)
  // No canonical on a page that asks not to be indexed (the 404 page): the two would contradict.
  if (!h.noindex) t.push(`<link rel="canonical" href="${esc(h.url)}">`)
  m('name', 'robots', h.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')
  m('property', 'og:title', h.title)
  m('property', 'og:description', h.description)
  if (!h.noindex) m('property', 'og:url', h.url)
  m('property', 'og:type', h.type)
  m('property', 'og:image', h.image)
  m('property', 'og:image:alt', h.imageAlt)
  if (h.type === 'article') {
    m('property', 'article:published_time', h.published)
    m('property', 'article:modified_time', h.modified)
    m('property', 'article:author', h.author)
    m('property', 'article:section', h.section)
  }
  m('name', 'twitter:card', 'summary_large_image')
  m('name', 'twitter:title', h.title)
  m('name', 'twitter:description', h.description)
  m('name', 'twitter:image', h.image)
  if (h.jsonLd) t.push(`<script type="application/ld+json" data-seo="page">${h.jsonLd}</script>`)
  return t.join('\n    ')
}

/** Strips the template's own copies of these tags so a page never has two titles or canonicals. */
function applyHead(html, tags, route) {
  let out = html
  if (route !== '/') out = out.replace(/<link\s+rel="preload"\s+as="image"[\s\S]*?\/>\s*/i, '')
  out = out
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[^>]*>\s*/i, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/i, '')
    .replace(/<meta\s+name="robots"[^>]*>\s*/i, '')
    // og:image:width and :height describe the template's default picture. Most pages share a
    // different one, and a wrong size is worse than none, so they go too.
    .replace(
      /<meta\s+property="og:(title|description|url|type|image|image:alt|image:width|image:height)"[^>]*>\s*/gi,
      '',
    )
    .replace(/<meta\s+name="twitter:(card|title|description|image)"[^>]*>\s*/gi, '')
  return out.replace('</head>', `  ${tags}\n  </head>`)
}

let done = 0
const failures = []

for (const route of ROUTES) {
  try {
    const { html, head } = await render(route)
    if (!head) throw new Error('page set no SEO data (is useSeo called on it?)')
    if (!html || html.length < 500) throw new Error(`render produced ${html.length} bytes`)

    let page = applyHead(template, headTags(head), route)
    page = page.replace('<div id="root"></div>', `<div id="root">${html}</div>`)
    if (!page.includes(html.slice(0, 80))) throw new Error('could not inject into #root')

    const dir = route === '/' ? DIST : join(DIST, route)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), page)
    done++
  } catch (err) {
    failures.push(`${route}: ${String(err.message || err).split('\n')[0]}`)
  }
}

try {
  const { html, head } = await render('/__not-found__')
  if (!head?.noindex) throw new Error('the not found page must set noindex')
  let page = applyHead(template, headTags(head), '/__not-found__')
  page = page.replace('<div id="root"></div>', `<div id="root">${html}</div>`)
  writeFileSync(join(DIST, '404.html'), page)
  done++
} catch (err) {
  failures.push(`404.html: ${String(err.message || err).split('\n')[0]}`)
}

if (failures.length) {
  console.error(`\n  x Prerender failed on ${failures.length} of ${ROUTES.length} routes:`)
  for (const f of failures) console.error('    ' + f)
  console.error('')
  process.exit(1)
}

console.log(`  prerendered ${done} pages (including 404.html)`)
