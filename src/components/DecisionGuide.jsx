import { Link } from 'react-router-dom'
import { Container } from './ui'

// Short answers for the two people who decide together: the student and the family paying for it.
// Only facts already on this site, official pages, or what VL does. The line on VL's fees must match
// how Kashan and Umer work; change it if that changes.
const STUDENTS = [
  {
    q: 'Which courses fit my marks and subject?',
    a: 'Many public universities in both countries take about 60 percent or a CGPA of 2.5. Technical and selective schools ask for more.',
    link: ['/universities', 'Filter the universities'],
  },
  {
    q: 'Which intakes and scholarships may still be available?',
    a: 'The calendar above shows the September 2027 rounds with a confirmed date. DSU in Italy and Eiffel in France are the main awards.',
    link: ['/scholarships', 'See the scholarships'],
  },
  {
    q: 'What are accommodation and student life like?',
    a: 'Rent is the biggest cost. DSU residences in Italy and CROUS rooms in France are the cheapest, and places are limited.',
    link: ['/blog/cost-of-studying-in-italy-and-france', 'Read the cost guide'],
  },
  {
    q: 'Where can I check current work rules?',
    a: 'Work rules for students change, so check the official pages before you count on part-time income.',
    links: [
      ['https://www.pakistan.campusfrance.org/frequently-asked-questions-students', 'Campus France Pakistan'],
      ['https://ambislamabad.esteri.it/en/?p=1802', 'Italian Embassy, Islamabad'],
    ],
  },
  {
    q: 'What documents should I prepare first?',
    a: 'Attestation by IBCC or HEC and then MOFA takes six to ten weeks, so it comes first.',
    link: ['/blog/hec-ibcc-mofa-attestation-order', 'See the right order'],
  },
]

const FAMILIES = [
  {
    q: 'What will year one cost without a scholarship?',
    a: 'The planner above adds tuition, rent, food and transport for one year, without any scholarship.',
    link: ['#planner', 'Back to the planner'],
  },
  {
    q: 'Which deposits and travel costs are extra?',
    a: 'Flights, visa fees and the first deposit for a room are not in the total. The money shown for the visa is a separate rule.',
    link: ['/blog/italy-student-visa-from-pakistan', 'Read the Italy visa guide'],
  },
  {
    q: 'How can we check accommodation and find support?',
    a: 'Book through the university housing office, DSU or CROUS where you can, and do not pay a private landlord before you have a written contract. Every university has a student support office.',
  },
  {
    q: 'What does VL charge, and when do we agree fees?',
    a: 'The first call is free. Ask us about fees on that call. We agree any paid work in writing before it starts.',
    link: ['/contact', 'Book the free call'],
  },
  {
    q: 'Who decides the visa, and what help is there on arrival?',
    a: 'The embassy or consulate decides every visa, not VL or any agent. Nobody can promise you an admission or a visa. Ask us on the call what help we give after you arrive.',
  },
]

/** Questions from students and from parents, next to the cost planner. */
export default function DecisionGuide() {
  return (
    <section className="section pt-0!" aria-labelledby="decide-title">
      <Container>
        <div className="section-head">
          <h2 id="decide-title">Deciding together</h2>
          <p>The questions students and parents ask us most, with where to check each answer.</p>
        </div>
        <div className="decide">
          <Column title="For students" items={STUDENTS} />
          <Column title="For parents and families" items={FAMILIES} />
        </div>
      </Container>
    </section>
  )
}

function Column({ title, items }) {
  return (
    <div className="decide-col">
      <h3>{title}</h3>
      <dl>
        {items.map((it) => (
          <div key={it.q}>
            <dt>{it.q}</dt>
            <dd>
              {it.a} {it.link && <Go to={it.link[0]}>{it.link[1]}</Go>}
              {it.links?.map(([to, label], i) => (
                <span key={to}>
                  {i > 0 ? ' or ' : ''}
                  <Go to={to}>{label}</Go>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Go({ to, children }) {
  if (to.startsWith('http')) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className="link">
        {children}
      </a>
    )
  }
  if (to.startsWith('#')) {
    return (
      <a href={to} className="link">
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className="link">
      {children}
    </Link>
  )
}
