import { useEffect } from 'react'

const SITE_NAME = 'VL Study Abroad Consultants'
const TITLE_SUFFIX = 'VL Study Abroad'
const ORIGIN = 'https://www.vlstudy.online'
const DEFAULT_IMAGE = `${ORIGIN}/img/graduate-campus-path-1600.jpg`

function meta(attr, key, content) {
  if (!content) return
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

// Sets a tag when there is a value and takes it off the page when there is not. A single page
// app never reloads, so a tag written on one page and left behind describes the next one too.
function metaOrRemove(attr, key, content) {
  const tag = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!content) {
    if (tag) tag.remove()
    return
  }
  meta(attr, key, content)
}

function link(rel, href) {
  if (!href) return
  let tag = document.head.querySelector(`link[rel="${rel}"]`)
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

export function absolute(url) {
  if (!url) return null
  return url.startsWith('http') ? url : `${ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`
}

export const ssrHead = { current: null }

export function useSeo(title, description, options = {}) {
  const {
    path,
    image,
    type = 'website',
    jsonLd,
    noindex = false,
    bare = false,
    // Article only. Passed by src/pages/BlogPost.jsx and ignored everywhere else.
    published,
    modified,
    author,
    section,
    imageAlt,
  } = options
  const jsonLdKey = jsonLd ? toJsonLd(jsonLd) : ''

  // Effects do not run on the server, so the prerender reads the head from here instead.
  if (typeof document === 'undefined') {
    // eslint-disable-next-line react/immutability
    ssrHead.current = {
      title: title ? (bare ? title : `${title} | ${TITLE_SUFFIX}`) : SITE_NAME,
      description,
      url: absolute(path || '/'),
      image: absolute(image) || DEFAULT_IMAGE,
      type,
      noindex,
      jsonLd: jsonLdKey,
      published,
      modified,
      author,
      section,
      imageAlt,
    }
  }

  useEffect(() => {
    const fullTitle = title ? (bare ? title : `${title} | ${TITLE_SUFFIX}`) : SITE_NAME
    const url = absolute(path || window.location.pathname)
    const preview = absolute(image) || DEFAULT_IMAGE

    document.title = fullTitle
    meta('name', 'description', description)
    if (noindex) document.head.querySelector('link[rel="canonical"]')?.remove()
    else link('canonical', url)

    meta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')

    meta('property', 'og:title', fullTitle)
    meta('property', 'og:description', description)
    meta('property', 'og:url', url)
    meta('property', 'og:type', type)
    meta('property', 'og:image', preview)
    metaOrRemove('property', 'article:published_time', type === 'article' ? published : null)
    metaOrRemove('property', 'article:modified_time', type === 'article' ? modified : null)
    metaOrRemove('property', 'article:author', type === 'article' ? author : null)
    metaOrRemove('property', 'article:section', type === 'article' ? section : null)
    metaOrRemove('property', 'og:image:alt', imageAlt)

    meta('name', 'twitter:card', 'summary_large_image')
    meta('name', 'twitter:title', fullTitle)
    meta('name', 'twitter:description', description)
    meta('name', 'twitter:image', preview)

    // Structured data for this page. Removed again when you navigate away, so two pages can
    // never end up describing themselves at the same time.
    document.querySelectorAll('script[data-seo="page"]').forEach((n) => n.remove())
    if (jsonLdKey) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute('data-seo', 'page')
      script.textContent = jsonLdKey
      document.head.appendChild(script)
    }

    return () => {
      document.querySelectorAll('script[data-seo="page"]').forEach((n) => n.remove())
    }
  }, [
    title,
    description,
    path,
    image,
    type,
    jsonLdKey,
    noindex,
    bare,
    published,
    modified,
    author,
    section,
    imageAlt,
  ])
}

export function faqSchema(items) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

// Wraps one or more blocks into a single script, which is what Google prefers to read.
export function graph(...blocks) {
  return { '@context': 'https://schema.org', '@graph': blocks.filter(Boolean) }
}

// JSON for a <script> tag: escaping "<" means no string in the data can close the tag early.
export function toJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export { ORIGIN, SITE_NAME }
