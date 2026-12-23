import { useEffect, useMemo, useState } from 'react'
import { ChoiceContext, EMPTY, KEY, nextChoice, read } from '../lib/choice'

/** Shares the student's study choices between the pages. See src/lib/choice.js. */
export default function ChoiceProvider({ children }) {
  const [choice, setChoice] = useState(EMPTY)
  // Read after the first render, so the page built at build time and the page in the browser match.
  // sessionStorage is outside React, which is what an effect is for.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setChoice(read()), [])
  useEffect(() => {
    try {
      const { note: _note, ...keep } = choice
      sessionStorage.setItem(KEY, JSON.stringify(keep))
    } catch {
      // Private windows can refuse storage. The choice still works on this page.
    }
  }, [choice])
  const value = useMemo(
    () => ({
      choice,
      update: (patch) => setChoice((now) => nextChoice(now, patch)),
      reset: () => setChoice(EMPTY),
    }),
    [choice],
  )
  return <ChoiceContext.Provider value={value}>{children}</ChoiceContext.Provider>
}
