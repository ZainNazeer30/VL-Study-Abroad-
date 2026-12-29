// Regenerates public/sitemap.xml. Bump a page's `updated` date when its content changes.
import { writeFileSync, readFileSync } from 'node:fs'
import { slugify } from '../src/lib/slug.js'

const ORIGIN = 'https://www.vlstudy.online'

const PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly', updated: '2026-12-21' },
  { path: '/italy', priority: '0.9', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/france', priority: '0.9', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/scholarships', priority: '0.9', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/ielts-practice', priority: '0.8', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/blog', priority: '0.8', changefreq: 'weekly', updated: '2026-12-21' },
  { path: '/universities', priority: '0.8', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/universities/bachelors', priority: '0.8', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/universities/masters', priority: '0.8', changefreq: 'monthly', updated: '2026-12-21' },
  { path: '/apply', priority: '0.7', changefreq: 'yearly', updated: '2026-10-27' },
  { path: '/contact', priority: '0.7', changefreq: 'yearly', updated: '2026-12-21' },
  { path: '/about', priority: '0.6', changefreq: 'yearly', updated: '2026-12-29' },
  { path: '/team/kashan-nazeer', priority: '0.5', changefreq: 'yearly', updated: '2026-12-29' },
  { path: '/team/umer-sattar', priority: '0.5', changefreq: 'yearly', updated: '2026-12-29' },
  { path: '/privacy', priority: '0.2', changefreq: 'yearly', updated: '2026-12-21' },
  { path: '/terms', priority: '0.2', changefreq: 'yearly', updated: '2026-08-26' },
]

// Pull the slugs and dates straight out of the blog file without importing JSX.
const blog = readFileSync(new URL('../src/data/blog.js', import.meta.url), 'utf8')
const posts = [...blog.matchAll(/slug:\s*'([^']+)'[\s\S]*?updated:\s*'([\d-]+)'/g)].map((m) => ({
  path: `/blog/${m[1]}`,
  lastmod: m[2],
  priority: '0.8',
  changefreq: 'monthly',
}))

const GUIDE_PDFS = [
  { path: '/guides/italy-student-visa-guide.pdf', from: 'italy-student-visa-from-pakistan' },
  { path: '/guides/france-student-visa-guide.pdf', from: 'france-student-visa-from-pakistan' },
  {
    path: '/guides/scholarships-italy-france-guide.pdf',
    from: 'fully-funded-scholarships-for-pakistani-students',
  },
]
const guides = GUIDE_PDFS.map((g) => ({
  path: g.path,
  lastmod: (posts.find((p) => p.path === `/blog/${g.from}`) || {}).lastmod || PAGES[0].updated,
  priority: '0.6',
  changefreq: 'yearly',
}))

const universities = readFileSync(new URL('../src/data/universities.js', import.meta.url), 'utf8')
const universitySlugs = [...universities.matchAll(/name:\s*(['"])(.*?)\1/g)].map((m) => ({
  path: `/universities/${slugify(m[2])}`,
  lastmod: '2026-12-21',
  priority: '0.7',
  changefreq: 'monthly',
}))

const urls = [...PAGES.map((p) => ({ ...p, lastmod: p.updated })), ...universitySlugs, ...posts, ...guides]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${ORIGIN}${u.path}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml)
console.log(
  `sitemap.xml written with ${urls.length} addresses (${universitySlugs.length} university pages, ${posts.length} articles, ${guides.length} guides)`,
)
