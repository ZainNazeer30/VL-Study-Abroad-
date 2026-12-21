import { useEffect, useRef, useState } from 'react'
import { WORDS } from '../../data/ielts'
import { shuffle } from '../../lib/tutor'

function say(text) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const line = new SpeechSynthesisUtterance(text)
  line.lang = 'en-GB'
  line.rate = 0.9
  speechSynthesis.speak(line)
}

const makeTest = (words) =>
  shuffle(words).map((w) => ({
    word: w,
    options: shuffle([w[0], ...shuffle(words.filter((x) => x !== w).map((x) => x[0])).slice(0, 3)]),
  }))

function Test({ words, close }) {
  const [test, setTest] = useState(() => makeTest(words))
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState(null)
  const [missed, setMissed] = useState([])
  const heading = useRef(null)
  const item = test[at]

  useEffect(() => heading.current?.focus(), [at])

  if (!item) {
    return (
      <div className="word-test">
        <h3 ref={heading} tabIndex={-1}>
          {test.length - missed.length} of {test.length}
        </h3>
        <p>
          {missed.length
            ? `Learn these again: ${missed.map((w) => w[0]).join(', ')}.`
            : 'All right. Now use three of these words in your next essay.'}
        </p>
        <div className="actions">
          <button
            type="button"
            className="btn-dark"
            onClick={() => {
              setTest(makeTest(words))
              setMissed([])
              setPicked(null)
              setAt(0)
            }}
          >
            Test me again
          </button>
          <button type="button" className="btn-secondary" onClick={close}>
            Back to the words
          </button>
        </div>
      </div>
    )
  }

  const [answer, meaning, urdu, , gap] = item.word
  return (
    <div className="word-test">
      <p>
        Word {at + 1} of {test.length}
      </p>
      <h3 ref={heading} tabIndex={-1}>
        {gap.split('___')[0]}
        <span className="blank">{picked ? answer : <span className="sr-only">blank</span>}</span>
        {gap.split('___')[1]}
      </h3>
      <div className="word-options">
        {item.options.map((o) => (
          <button
            key={o}
            type="button"
            disabled={picked !== null}
            className={
              picked ? (o === answer ? 'is-right' : o === picked ? 'is-wrong' : undefined) : undefined
            }
            onClick={() => {
              setPicked(o)
              if (o !== answer) setMissed((m) => [...m, item.word])
            }}
          >
            {o}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="word-result">
        {picked && (
          <>
            <p>
              <b>{picked === answer ? 'Right.' : `The answer is ${answer}.`}</b> It means {meaning}.{' '}
              <span lang="ur" dir="rtl" className="urdu-word">
                {urdu}
              </span>
            </p>
            <button
              type="button"
              className="btn-dark"
              onClick={() => {
                setPicked(null)
                setAt(at + 1)
              }}
            >
              {at + 1 === test.length ? 'See my score' : 'Next word'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default function Words({ band }) {
  const [testing, setTesting] = useState(false)
  const words = WORDS[band]
  if (testing) return <Test words={words} close={() => setTesting(false)} />
  return (
    <>
      <div className="words-top">
        <p>Read the 12 words, then test yourself. Press a word to hear it.</p>
        <button type="button" className="btn-dark" onClick={() => setTesting(true)}>
          Test me
        </button>
      </div>
      <ul className="words">
        {words.map(([word, meaning, urdu, example]) => (
          <li key={word}>
            <button type="button" onClick={() => say(word)} aria-label={`Hear the word ${word}`}>
              {word}
            </button>
            <span lang="ur" dir="rtl" className="urdu-word">
              {urdu}
            </span>
            <p>
              <b>{meaning}</b>
            </p>
            <p>{example}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
