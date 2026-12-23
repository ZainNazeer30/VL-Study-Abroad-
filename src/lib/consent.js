const KEY = 'vl-cookie-choice' // 'accepted' | 'declined' | null (not asked yet)

// localStorage throws in some private browsing modes and where third-party storage is blocked.
// In that case we treat it as "not asked", which means analytics stays off, the safe direction.
export function readChoice() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function saveChoice(value) {
  try {
    localStorage.setItem(KEY, value)
  } catch {
    /* the visitor is simply asked again next time */
  }
}

export function clearChoice() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  applyConsent(false)
}

const GA_ID = 'G-T871688R35'

// Loads Google's script once, only after Accept. public/js/analytics.js does the same on a later visit.
function loadGoogle() {
  if (typeof document === 'undefined' || document.getElementById('vl-gtag')) return
  const s = document.createElement('script')
  s.async = true
  s.id = 'vl-gtag'
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(s)
}

// Removes the Google Analytics cookies (_ga and _ga_<id>) from this site and its parent domain.
function removeGoogleCookies() {
  if (typeof document === 'undefined') return
  const host = location.hostname
  const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`]
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim()
    if (!/^_ga(_|$)/.test(name)) continue
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`
    }
  }
}

// What the visitor decided. Accept: consent granted and Google's script loaded. Decline or withdraw:
// consent denied, Google's script told to send nothing more, and its cookies removed. Essential
// preferences (this choice, the study choices) are kept either way.
export function applyConsent(granted) {
  if (typeof window === 'undefined') return
  window[`ga-disable-${GA_ID}`] = !granted
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
      // Left denied either way. The site runs no advertising and has no reason to turn these on.
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  }
  if (granted) loadGoogle()
  else removeGoogleCookies()
}

/** After a fresh Accept: count the page the visitor is on, which was not counted before. */
export function countThisPage() {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function' || !hasAccepted()) return
  window.gtag('event', 'page_view', {
    page_path: location.pathname + location.search,
    page_location: location.href,
    page_title: document.title,
  })
}

export function hasAccepted() {
  return readChoice() === 'accepted'
}
