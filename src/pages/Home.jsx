import { Link } from 'react-router-dom'
import Img from '../components/Img'
import { Container } from '../components/ui'
import { IMAGES } from '../data/images'
import { CONTACT } from '../data/site'
import { POSTS } from '../data/blog'
import { STEPS } from '../data/home'
import { UNIVERSITIES } from '../data/universities'
import { useSeo, graph, absolute } from '../hooks/useSeo'
import { slugify } from '../lib/slug'

const SERVICES = [
  [
    'University selection',
    'A shortlist built from your course, grades, English, budget and what each university actually asks for.',
  ],
  [
    'Applications',
    'We check forms, supporting documents, motivation letters and deadlines before anything is submitted.',
  ],
  [
    'Documents',
    'IBCC, HEC and MOFA attestation in the right order, plus whatever the university asks for on top.',
  ],
  [
    'Scholarships',
    'Which awards you can realistically get, what each one covers and when its own deadline falls.',
  ],
  [
    'Visa preparation',
    'Your visa file checked against the current official list, including the financial and academic evidence.',
  ],
  [
    'Before you fly',
    'Accommodation, the documents to carry, and what to do in your first weeks after arriving.',
  ],
]

const RESEARCH = [
  ['/universities', 'University finder', 'Search universities by country, level and subject.'],
  ['/scholarships', 'Scholarships', 'Funding routes in Italy and France, and who can apply.'],
  ['/universities/bachelors', 'Bachelor degrees', 'The route after FSc, A Levels or an equivalent.'],
  ['/universities/masters', 'Master degrees', 'Entry requirements and how to apply after your BS.'],
  ['/blog/cost-of-studying-in-italy-and-france', 'Costs', 'Tuition, rent and living costs, city by city.'],
  ['/blog/intake-deadlines-italy-france', 'Deadlines', 'When each intake opens and closes.'],
]

export default function Home() {
  useSeo(
    'Study in Italy & France from Pakistan | VL Study Abroad',
    'Study in Italy or France from Pakistan with VL Study Abroad Consultants: course shortlisting, DSU and Eiffel scholarships, HEC/IBCC attestation and visa help.',
    {
      path: '/',
      bare: true,
      image: IMAGES.homeHero.src,
      jsonLd: graph({
        '@type': 'WebPage',
        '@id': absolute('/#webpage'),
        url: absolute('/'),
        name: 'Study in Italy & France from Pakistan',
        isPartOf: { '@id': absolute('/#website') },
        about: { '@id': absolute('/#organisation') },
        primaryImageOfPage: absolute(IMAGES.homeHero.src),
        inLanguage: 'en',
      }),
    },
  )

  return (
    <div className="home">
      <section className="home-hero">
        <Container className="home-hero-grid">
          <div>
            <h1>Study in Italy &amp; France from Pakistan</h1>
            <FlightPath />
            <p className="home-lead">
              Good applications start with good information. Explore universities, scholarships and
              requirements before you decide, and when you want help, our team works with you through
              admission, attestation and the student visa.
            </p>
            <div className="home-actions">
              <Link to="/contact" className="btn-primary">
                Book a free consultation
              </Link>
              <Link to="/universities" className="btn-secondary">
                Explore universities
              </Link>
            </div>
            <p className="home-note">
              We work only on Italy and France, and have placed more than 20 students so far.
            </p>
          </div>
          <Img image={IMAGES.homeHero} className="home-hero-image" loading="eager" fetchPriority="high" />
        </Container>
      </section>

      <section className="home-intro">
        <Container className="home-intro-grid">
          <h2>Study abroad consultants with a practical approach</h2>
          <div className="home-intro-copy">
            <p>
              Choosing a university is only one part of studying abroad. For Pakistani students, the academic
              requirements, document attestation, university process and visa all have to fit together.
            </p>
            <p>
              VL Study Abroad is a small team focused on Italy and France. We do the research with you, so you
              understand your options before deciding which route to take.
            </p>
            <Link to="/about" className="link">
              Meet the team
            </Link>
          </div>
        </Container>
      </section>

      <section>
        <Container>
          <div className="section-head">
            <h2>Study in Italy or France: two different systems</h2>
            <p>
              Admission, scholarships and the visa work differently in each country. Start with the country,
              then narrow down to the university.
            </p>
          </div>
          <div className="destinations">
            <Destination
              to="/italy"
              image={IMAGES.homeItaly}
              title="Study in Italy"
              text="Public universities with low fees, English-taught programmes, regional DSU scholarships and the Universitaly route."
            />
            <Destination
              to="/france"
              image={IMAGES.homeFrance}
              title="Study in France"
              text="Universities and specialist schools, the Campus France process, Eiffel and university scholarships, and the visa."
            />
          </div>
        </Container>
      </section>

      <section className="home-research">
        <Container>
          <div className="section-head">
            <h2>Research universities, scholarships and deadlines</h2>
            <p>Everything here is free to read, whether or not you contact us.</p>
          </div>
          <ul className="research-links">
            {RESEARCH.map(([to, title, text]) => (
              <li key={to}>
                <Link to={to}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section>
        <Container>
          <div className="section-head">
            <h2>Universities in Italy and France for Pakistani students</h2>
            <p>
              <Link to="/universities" className="link">
                See all universities
              </Link>
            </p>
          </div>
          <div className="table-wrap">
            <table className="uni-table">
              <thead>
                <tr>
                  <th scope="col">University</th>
                  <th scope="col">City</th>
                  <th scope="col">Levels</th>
                  <th scope="col">Apply</th>
                </tr>
              </thead>
              <tbody>
                {UNIVERSITIES.slice(0, 6).map((u) => (
                  <tr key={u.name}>
                    <td>
                      <Link to={`/universities/${slugify(u.name)}`}>{u.name}</Link>
                    </td>
                    <td>
                      {u.city}, {u.country}
                    </td>
                    <td>{u.levels}</td>
                    <td>{u.applyBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="source-note">
            Dates change by programme and intake. Check the university's own page before you apply.
          </p>
        </Container>
      </section>

      <section className="home-intro">
        <Container>
          <div className="section-head">
            <h2>Study abroad services, from shortlist to visa</h2>
            <p>
              Not every student needs the same help. We work on the parts of your application that need it.
            </p>
          </div>
          <dl className="services">
            {SERVICES.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="home-process">
        <Container>
          <h2>How to study abroad from Pakistan, step by step</h2>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.n}>
                <h3>{step.name}</h3>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section>
        <Container>
          <div className="section-head">
            <h2>Study abroad guides for Pakistani students</h2>
            <p>
              <Link to="/blog" className="link">
                All guides
              </Link>
            </p>
          </div>
          <div className="guides">
            {POSTS.slice(0, 3).map((post) => (
              <Link key={post.slug} to={`/blog/${post.slug}`}>
                <Img image={IMAGES[post.image]} className="guide-image" />
                <span className="guide-meta">
                  {post.category}, {post.read} min read
                </span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="home-contact">
        <Container className="home-contact-inner">
          <div>
            <h2>Talk to our Italy and France study consultants</h2>
            <p>
              Tell us your study level, subject and preferred country, and we will explain what your next
              steps are.
            </p>
          </div>
          <div className="home-actions">
            <Link to="/contact" className="btn-primary">
              Book a free consultation
            </Link>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Message us on WhatsApp
            </a>
          </div>
        </Container>
      </section>
    </div>
  )
}

function Destination({ to, image, title, text }) {
  return (
    <Link to={to} className="destination">
      <Img image={image} className="destination-image" />
      <h3>{title}</h3>
      <p>{text}</p>
    </Link>
  )
}

// The swoosh and plane from the logo, drawn once under the headline.
function FlightPath() {
  return (
    <svg className="flight-path" viewBox="0 0 480 64" fill="none" aria-hidden="true">
      <path
        d="M4 56C120 64 300 46 446 14"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        className="plane"
        fill="currentColor"
        transform="translate(456 9) rotate(78) translate(-12 -12)"
        d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
      />
    </svg>
  )
}
