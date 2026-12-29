import { Link, useLocation } from 'react-router-dom'
import { FOUNDER_BY_SLUG } from '../data/about'
import { POST_BY_SLUG } from '../data/blog'
import { UNIVERSITIES } from '../data/universities'
import { slugify } from '../lib/slug'
import { absolute, toJsonLd } from '../hooks/useSeo'

// The label each address should show. Anything not listed here gets no trail.
const LABELS = {
  '/italy': 'Study in Italy',
  '/france': 'Study in France',
  '/universities': 'Universities',
  '/scholarships': 'Scholarships',
  '/blog': 'Guides',
  '/about': 'About Us',
  '/contact': 'Contact',
  '/apply': 'Free profile review',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Use',
}

const NESTED = {
  '/universities/bachelors': { parent: '/universities', name: 'Bachelor degrees' },
  '/universities/masters': { parent: '/universities', name: 'Master degrees' },
}

function trailFor(pathname) {
  const home = { name: 'Home', path: '/' }

  // An article sits under the Guides index, so its trail is three deep. The last item is the
  // article's own short title, which is what appears in the search result.
  if (pathname.startsWith('/blog/')) {
    const post = POST_BY_SLUG[pathname.slice('/blog/'.length)]
    if (!post) return null
    return [home, { name: 'Guides', path: '/blog' }, { name: post.seoTitle || post.title, path: pathname }]
  }

  // A founder's profile sits under About Us.
  if (pathname.startsWith('/team/')) {
    const person = FOUNDER_BY_SLUG[pathname.slice('/team/'.length)]
    if (!person) return null
    return [home, { name: 'About Us', path: '/about' }, { name: person.name, path: pathname }]
  }

  // University pages had no trail at all. Bachelors and Masters are matched first through NESTED
  // below, so only a real university slug reaches this branch.
  if (pathname.startsWith('/universities/') && !NESTED[pathname]) {
    const uni = UNIVERSITIES.find((u) => `/universities/${slugify(u.name)}` === pathname)
    if (!uni) return null
    return [home, { name: 'Universities', path: '/universities' }, { name: uni.name, path: pathname }]
  }

  const nested = NESTED[pathname]
  if (nested) {
    return [home, { name: LABELS[nested.parent], path: nested.parent }, { name: nested.name, path: pathname }]
  }

  const label = LABELS[pathname]
  if (!label) return null
  return [home, { name: label, path: pathname }]
}

export default function Breadcrumbs() {
  const { pathname } = useLocation()
  const trail = trailFor(pathname)

  if (!trail) return null

  const jsonLd = toJsonLd({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  })

  return (
    <nav aria-label="Breadcrumb" className="px-5 pt-5">
      <script type="application/ld+json" data-seo="breadcrumb" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ol className="mx-auto m-0 flex max-w-6xl list-none flex-wrap items-center gap-x-2 p-0 text-sm text-mist">
        {trail.map((item, i) =>
          i === trail.length - 1 ? (
            <li key={item.path} className="min-w-0">
              <span aria-current="page" className="block max-w-[60vw] truncate sm:max-w-none">
                {item.name}
              </span>
            </li>
          ) : (
            <li key={item.path} className="flex items-center gap-2">
              <Link to={item.path} className="whitespace-nowrap text-slate hover:text-navy hover:underline">
                {item.name}
              </Link>
              <span aria-hidden="true">/</span>
            </li>
          ),
        )}
      </ol>
    </nav>
  )
}
