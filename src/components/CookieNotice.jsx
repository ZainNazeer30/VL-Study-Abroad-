import { useEffect, useState } from 'react'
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

  const decide = (value) => {
    saveChoice(value)
    setChoice(value)
    applyConsent(value === 'accepted')
  }

  if (!ready || choice) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className="fixed z-[70] left-0 right-0 bottom-0 md:left-auto md:right-6 md:bottom-6 md:max-w-sm bg-white border-t md:border border-line md:rounded-lg px-5 pt-4 pb-[calc(96px_+_env(safe-area-inset-bottom))] md:pb-4"
    >
      <h2 id="cookie-title" className="font-display font-semibold text-base text-navy m-0 mb-1.5">
        Can we measure how the site is used?
      </h2>
      <p className="text-sm leading-relaxed text-ink m-0 mb-3">
        We would like to use Google Analytics to see which pages help students most. It sets a cookie and
        records the pages you open. Say no and nothing is stored. The site works exactly the same either way.
        Sending a form is separate and always goes to us, as explained in our{' '}
        <Link to="/privacy" className="text-gold-ink font-medium underline">
          privacy policy
        </Link>
        .
      </p>
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={() => decide('declined')}
          className="flex-1 border border-line bg-white text-navy font-semibold text-sm py-2.5 rounded-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          No thanks
        </button>
        <button type="button" onClick={() => decide('accepted')} className="btn-primary btn-sm flex-1">
          Accept
        </button>
      </div>
    </div>
  )
}
