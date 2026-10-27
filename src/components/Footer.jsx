import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import { SocialIcon } from './icons'
import { BRAND, CONTACT, FOOTER_LINKS, SOCIAL } from '../data/site'

function Column({ title, links }) {
  return (
    <div>
      <h2 className="m-0 mb-3 text-base font-semibold text-white">{title}</h2>
      <ul className="m-0 list-none space-y-2 p-0 text-[0.9375rem]">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="bg-navy-deep px-5 pb-32 pt-14 text-on-navy sm:px-8 md:pb-14 lg:px-12">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="mb-4 flex items-center gap-3">
            <img
              src={logo}
              alt=""
              width="44"
              height="44"
              className="h-11 w-11 rounded-full bg-white object-contain p-1"
            />
            <span className="font-serif text-lg font-semibold text-white">{BRAND.fullName}</span>
          </div>
          <p className="m-0 max-w-sm text-[0.9375rem] leading-relaxed">{BRAND.blurb}</p>
          <ul className="m-0 mt-5 flex list-none gap-2 p-0">
            {SOCIAL.map((s) => {
              return (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${BRAND.name} on ${s.label}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:border-gold hover:text-white"
                  >
                    <SocialIcon name={s.icon} className="h-4 w-4" />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>

        <Column title="Study" links={FOOTER_LINKS.quick} />
        <Column title="Guides" links={FOOTER_LINKS.guides} />
        <Column title="Company" links={FOOTER_LINKS.company} />

        <div>
          <h2 className="m-0 mb-3 text-base font-semibold text-white">Contact</h2>
          <address className="space-y-2 text-[0.9375rem] not-italic">
            <a
              href={CONTACT.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="block hover:text-white"
            >
              WhatsApp {CONTACT.phone}
            </a>
            <a href={`mailto:${CONTACT.email}`} className="block break-all hover:text-white">
              {CONTACT.email}
            </a>
            <p className="m-0">{CONTACT.hoursText}</p>
            <p className="m-0">Consultations by call, video or WhatsApp, anywhere in Pakistan.</p>
          </address>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-6xl flex-col justify-between gap-2 border-t border-white/10 pt-5 text-sm sm:flex-row">
        {/* The year comes from the visitor's clock, so it may differ from the prerendered one. */}
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {BRAND.fullName}
        </span>
        <span className="flex gap-5">
          <Link to="/privacy" className="hover:text-white">
            Privacy policy
          </Link>
          <Link to="/terms" className="hover:text-white">
            Terms of use
          </Link>
        </span>
      </div>
    </footer>
  )
}
