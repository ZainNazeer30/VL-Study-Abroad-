import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { choiceFromSearch, TOPICS, withChoice } from '../lib/choice'
import { reconcileChoice } from '../../lib/studyChoice.js'

// The study choices of a form (destination, degree, university, topic, intake), kept consistent and
// kept in the address bar.
// - The address is read on arrival and whenever a link or Back/Forward changes it, but never undoes a
//   change the student made: every change is written back to the address (replacing it, so Back still
//   leaves the page), so an old university cannot come back from an old address.
// - A university that no longer fits is removed from the choice and kept as `viewedUniversity`, the page
//   the student came from, which the team sees separately.
// Only study choices go in the address, never a name or number.
export function useFormChoice({ values, setValues, setField, intakes = {} }) {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const written = useRef(null)
  const firstSync = useRef(true)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (search === written.current) return
    const c = choiceFromSearch(search)
    if (!c.country && !c.degree && !c.university && !c.topic) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues((v) => {
      const merged = {
        ...v,
        country: c.country || v.country,
        level: c.degree || v.level,
        university: c.university || v.university,
        topic: TOPICS[c.topic] || v.topic,
        viewedUniversity: c.university || v.viewedUniversity || '',
        ...('intake' in v && intakes[c.intake] ? { intake: intakes[c.intake] } : {}),
      }
      return reconcileChoice(merged, c.university ? 'university' : '').values
    })
    setNote('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  // Keep the address in step with what the form now says.
  const intakeCode = Object.keys(intakes).find((k) => intakes[k] === values.intake) || ''
  const topicCode = Object.keys(TOPICS).find((k) => TOPICS[k] === values.topic) || ''
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false
      return
    }
    const target = withChoice(pathname, {
      country: values.country,
      degree: values.level,
      university: values.university,
      intake: intakeCode,
      topic: topicCode,
    })
    const next = target.includes('?') ? target.slice(target.indexOf('?')) : ''
    if (next === search) return
    written.current = next
    navigate({ pathname, search: next }, { replace: true, preventScrollReset: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.country, values.level, values.university, intakeCode, topicCode])

  /** onChange for the destination or degree box: applies the rule and says what it removed. */
  const changeChoice = (key) => (e) => {
    const value = e.target.value
    setField(key)(e)
    const result = reconcileChoice({ ...values, [key]: value }, key)
    setNote(result.note)
    if (result.dropped || result.values.level !== values.level) {
      setValues((v) => ({
        ...v,
        ...result.values,
        [key]: value,
        viewedUniversity: v.viewedUniversity || result.dropped,
      }))
    }
  }

  /** The "Remove" button next to the university. */
  const removeUniversity = () => {
    setValues((v) => ({ ...v, university: '', viewedUniversity: v.viewedUniversity || v.university }))
    setNote('')
  }

  return { note, changeChoice, removeUniversity }
}
