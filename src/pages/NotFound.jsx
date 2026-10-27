import { Link } from 'react-router-dom'
import { Container } from '../components/ui'
import { NAV_ITEMS } from '../data/site'
import { useSeo } from '../hooks/useSeo'

export default function NotFound() {
  useSeo(
    'Page not found',
    'That page does not exist. Use the links here to find what you were looking for.',
    {
      noindex: true,
    },
  )

  return (
    <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <Container className="max-w-2xl">
        <p className="m-0 mb-2 font-serif text-xl text-gold-ink">404</p>
        <h1 className="m-0 mb-4 text-3xl sm:text-4xl">We could not find that page</h1>
        <p className="m-0 mb-8 text-lg leading-relaxed">
          The link may be out of date, or the address may have a typo in it. These are the main sections of
          the site.
        </p>
        <ul className="m-0 mb-8 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <Link to={item.to} className="link">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/" className="btn-primary">
          Go to the home page
        </Link>
      </Container>
    </section>
  )
}
