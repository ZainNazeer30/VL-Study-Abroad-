import { Link, useLocation } from 'react-router-dom'
import Img from './Img'
import { WhatsAppIcon } from './icons'
import { FOUNDERS, profilePath } from '../data/about'
import { IMAGES } from '../data/images'
import { CONTACT } from '../data/site'
import { whatsappLink } from '../lib/whatsapp'
import { withChoice } from '../lib/choice'
import { useCtaChoice } from '../hooks/useCtaChoice'

/** The two founders and how to reach them. Closes the home, About and country pages. */
export default function People() {
  const { pathname } = useLocation()
  const choice = useCtaChoice()
  return (
    <section className="people on-navy">
      <div className="people-copy">
        <h2>You can call Kashan or Umer</h2>
        <p>
          The first call is free and takes about 30 minutes. Tell us your marks and the subject you want, and
          we will tell you which universities are possible.
        </p>
        <p className="mt-3!">We answer {CONTACT.hoursText}, Pakistan time.</p>
        <span lang="ur" dir="rtl" className="urdu text-left">
          آپ ہم سے اردو میں بھی بات کر سکتے ہیں
        </span>
        <div className="actions">
          <a
            href={whatsappLink(pathname, choice)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp {CONTACT.phone}
          </a>
          <Link to={withChoice('/contact', choice)} className="btn-secondary">
            Choose my consultation time
          </Link>
        </div>
        <p className="mt-3! text-base">
          Rather phone?{' '}
          <a href={`tel:${CONTACT.tel}`} className="link">
            Call {CONTACT.phone}
          </a>{' '}
          or email{' '}
          <a href={`mailto:${CONTACT.email}`} className="link break-all">
            {CONTACT.email}
          </a>
          .
        </p>
      </div>
      <ul className="people-photos">
        {FOUNDERS.map((f) => (
          <li key={f.key}>
            <Img image={IMAGES[f.image]} className="people-photo" sizes="(min-width: 860px) 300px, 50vw" />
            <div>
              <Link to={profilePath(f)} className="people-name">
                {f.name}
              </Link>
              {f.role}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
