import { Link, useLocation } from 'react-router-dom'
import { whatsappLink } from '../lib/whatsapp'
import { withChoice } from '../lib/choice'
import { useCtaChoice } from '../hooks/useCtaChoice'
import { WhatsAppIcon } from './icons'

export default function BottomBar() {
  const { pathname } = useLocation()
  // The page's own context first (Italy on /italy, Sciences Po on its page), then the home picker.
  const choice = useCtaChoice()
  const whatsapp = whatsappLink(pathname, choice)
  // The forms have their own WhatsApp link, and a floating button must never sit on a submit button.
  const onForm = pathname.startsWith('/contact') || pathname.startsWith('/apply')
  return (
    <>
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message us on WhatsApp"
        className={`floating-whatsapp fixed bottom-6 right-6 z-[60] hidden h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-md ${onForm ? '' : 'md:flex'}`}
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>

      <div
        className={`bottom-bar fixed inset-x-0 bottom-0 z-[61] gap-2.5 bg-white px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-6px_24px_rgb(15_27_61/0.12)] md:hidden ${onForm ? 'hidden' : 'flex'}`}
      >
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary flex-1 gap-2 border-line! text-navy!"
        >
          <WhatsAppIcon className="h-5 w-5 text-whatsapp" />
          WhatsApp
        </a>
        <Link to={withChoice('/contact', choice)} className="btn-primary flex-1">
          <span className="min-[360px]:hidden">Free call</span>
          <span className="hidden min-[360px]:inline">Free 30-minute call</span>
        </Link>
      </div>
    </>
  )
}
