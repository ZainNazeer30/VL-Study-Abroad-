import { READING } from '../../data/ielts'
import Questions from './Questions'
import Timer from './Timer'

export default function Reading({ band }) {
  const test = READING[band]
  return (
    <div className="desk">
      <article className="desk-text" tabIndex={0} aria-label={test.title}>
        <h3>{test.title}</h3>
        {test.text.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>
      <div className="desk-work">
        <Timer minutes={test.minutes} />
        <Questions items={test.questions} band={band} />
      </div>
    </div>
  )
}
