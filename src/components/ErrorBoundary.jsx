import { Component } from 'react'
import { CONTACT } from '../data/site'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    // Visible in the browser console and in your hosting provider's logs.
    console.error('[boundary]', error, info)
    // If you add error reporting later (Sentry has a free tier), this is where it goes.
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-16">
        <div className="w-[52px] h-[52px] rounded-full bg-rust-soft text-rust text-2xl flex items-center justify-center mb-4">
          !
        </div>
        <h1 className="font-display font-semibold text-2xl text-navy m-0 mb-2">Something went wrong</h1>
        <p className="text-sm leading-relaxed m-0 mb-5 max-w-sm">
          Sorry, this page did not load properly. Reloading usually fixes it. If it does not, message us
          directly and we will help you straight away.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-xs">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 border border-line bg-white text-navy font-semibold text-sm py-3 rounded-md cursor-pointer"
          >
            Reload
          </button>
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="flex-1 bg-whatsapp text-white font-semibold text-sm py-3 rounded-md"
          >
            WhatsApp us
          </a>
        </div>
      </div>
    )
  }
}
