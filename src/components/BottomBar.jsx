import { Link } from 'react-router-dom'
import { CONTACT } from '../data/site'
import { WhatsAppIcon } from './icons'

export default function BottomBar() {
  return (
    <>
      <a
        href={CONTACT.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message us on WhatsApp"
        className="fixed bottom-6 right-6 z-[60] hidden h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-md md:flex"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>

      <div className="fixed inset-x-0 bottom-0 z-[61] flex gap-2.5 border-t border-line bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
        <a
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary flex-1 gap-2"
        >
          <WhatsAppIcon className="h-5 w-5 text-whatsapp" />
          WhatsApp
        </a>
        <Link to="/contact" className="btn-primary flex-1">
          Free consultation
        </Link>
      </div>
    </>
  )
}
