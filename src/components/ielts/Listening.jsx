import { useState } from 'react'
import { LISTENING } from '../../data/ielts'
import Player from './Player'
import Questions from './Questions'

export default function Listening({ band }) {
  const [checked, setChecked] = useState(false)
  const test = LISTENING[band]
  const talk = new Set(test.script.map(([who]) => who)).size > 1
  return (
    <div className="desk">
      <div className="desk-side">
        <Player src={`/audio/ielts/${band}.mp3`} label={test.title} />
        <p>{test.who} Read the questions first, then press play.</p>
        <p>In the real test you hear it only once, so try not to play it again before you check.</p>
        {checked && (
          <details className="script">
            <summary>Read what they said</summary>
            {test.script.map(([who, line], i) => (
              <p key={i}>
                {talk && <b>{who}: </b>}
                {line}
              </p>
            ))}
          </details>
        )}
      </div>
      <div className="desk-work">
        <Questions items={test.questions} band={band} onCheck={setChecked} />
      </div>
    </div>
  )
}
