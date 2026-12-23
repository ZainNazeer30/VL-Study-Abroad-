import { useLocation } from 'react-router-dom'
import { ctaChoice, useChoice } from '../lib/choice'

/** The study choice a booking or WhatsApp button on the current page should carry. */
export function useCtaChoice() {
  const { pathname } = useLocation()
  const { choice } = useChoice()
  return ctaChoice(pathname, choice)
}
