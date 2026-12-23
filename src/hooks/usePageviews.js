import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { hasAccepted } from '../lib/consent'
import { contactMethod, ctaTarget, track } from '../lib/track'

export function usePageviews() {
  const { pathname, search } = useLocation()

  // One listener for every WhatsApp, phone and email link on the site. Only the kind of link and the
  // page path are sent (track() checks consent), never the number or address itself.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null
      if (!a) return
      const href = a.getAttribute('href')
      const method = contactMethod(href)
      if (method) track('contact_click', { method, page: window.location.pathname })
      const target = ctaTarget(href)
      if (target) track('cta_click', { target, page: window.location.pathname })
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  useEffect(() => {
    if (typeof window.gtag !== 'function') return
    if (!hasAccepted()) return
    window.gtag('event', 'page_view', {
      page_path: pathname + search,
      page_location: window.location.href,
      page_title: document.title,
    })
    // document.title is set by useSeo in the page's own effect. Page effects run before the
    // layout's, so by the time this fires the title is already the new page's.
  }, [pathname, search])
}
