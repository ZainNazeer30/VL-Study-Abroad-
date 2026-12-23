import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { readChoice, saveChoice, applyConsent } from '../lib/consent'

export default function CookieNotice() {
  const [choice, setChoice] = useState(() => readChoice())
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Re-apply the saved answer on every page load, since Consent Mode resets to the denied
    // default each time the page opens.
    if (choice === 'accepted') applyConsent(true)
    // A returning visitor should not see the banner again, so only show it after the first
    // paint, which also keeps it out of the prerendered HTML a crawler reads.
    setReady(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const bar = useRef(null)
  const open = ready && !choice
  // Keep room for the bar, so it never covers the city picker, a form field or a button. The page gets
  // the bar's height as padding and the home picker gets shorter by the same amount.
  useLayoutEffect(() => {
    const html = document.documentElement
    if (!open || !bar.current) {
      html.classList.remove('consent-open')
      return undefined
    }
    const set = () => html.style.setProperty('--consent-h', `${bar.current.offsetHeight}px`)
    set()
    html.classList.add('consent-open')
    window.addEventListener('resize', set)
    return () => {
      window.removeEventListener('resize', set)
      html.classList.remove('consent-open')
    }
  }, [open])

  const decide = (value) => {
    saveChoice(value)
    setChoice(value)
    applyConsent(value === 'accepted')
  }

  if (!open) return null

  return (
    <div ref={bar} role="region" aria-labelledby="cookie-title" className="consent-bar">
      <div className="consent-text">
        <h2 id="cookie-title">Can we measure how the site is used?</h2>
        <p>
          We would like to use Google Analytics to see which pages help students most. It sets a cookie and
          records the pages you open. Say no and nothing is stored, and the site works the same. Forms are
          separate, see our{' '}
          <Link to="/privacy" className="link">
            privacy policy
          </Link>
          .
        </p>
      </div>
      <div className="consent-actions">
        <button type="button" onClick={() => decide('declined')} className="btn-secondary btn-sm">
          No thanks
        </button>
        <button type="button" onClick={() => decide('accepted')} className="btn-primary btn-sm">
          Accept
        </button>
      </div>
    </div>
  )
}
