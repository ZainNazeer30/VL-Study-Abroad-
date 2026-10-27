import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { hasAccepted } from '../lib/consent'

export function usePageviews() {
  const { pathname, search } = useLocation()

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
