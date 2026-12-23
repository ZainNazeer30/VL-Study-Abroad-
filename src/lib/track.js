// Named events for Google Analytics, so the team can see which pages lead to a consultation.
// Three rules:
// 1. Nothing is sent unless the visitor pressed Accept on the cookie bar (same check as page views).
// 2. Only fixed labels we choose are sent: never a name, phone number, email, marks or anything typed.
//    Each event lists the parameters it may carry and each value is cut to 40 characters.
// 3. An event marked `once` is sent at most once per page load, so a double tap or a re-render
//    cannot count one enquiry twice.
import { hasAccepted } from './consent.js'

export const EVENTS = {
  // A form reached us (only after the server said it arrived). The country is the destination asked about.
  generate_lead: ['form', 'method', 'country', 'degree', 'university', 'topic'],
  // The first touch of a form (typing, or picking a day).
  form_start: ['form'],
  // The profile form moved to a new step.
  form_step: ['form', 'step'],
  // A send that failed: 'invalid' (with the field's name, never its value), 'server', 'network' or 'timeout'.
  form_error: ['form', 'reason', 'field'],
  // The visitor left a form they had started without sending it.
  form_abandon: ['form', 'step'],
  // A WhatsApp, phone or email link was pressed.
  contact_click: ['method', 'page'],
  // A link to the consultation or profile form was pressed.
  cta_click: ['target', 'page'],
  // The cost planner or the scholarship checker was used (degree and country only, never marks).
  tool_use: ['tool', 'action', 'country', 'degree'],
}

// Short fixed names for our forms, so reports read 'consultation' rather than the email subject.
const FORM_IDS = { 'Consultation booking': 'consultation', 'Application form': 'profile_review' }
export function formId(formName = '') {
  return (
    FORM_IDS[formName] ||
    formName
      .toLowerCase()
      .replace(/[^a-z]+/g, '_')
      .replace(/^_|_$/g, '')
  )
}

const sent = new Set()

export function track(name, params = {}, { once } = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return false
  if (!EVENTS[name] || !hasAccepted()) return false
  const key = once ? `${name}:${once}` : ''
  if (key && sent.has(key)) return false
  const clean = {}
  for (const k of EVENTS[name]) {
    const v = params[k]
    if (typeof v === 'number' && Number.isFinite(v)) clean[k] = v
    else if (typeof v === 'string' && v.trim()) clean[k] = v.trim().slice(0, 40)
  }
  window.gtag('event', name, clean)
  if (key) sent.add(key)
  return true
}

/** Which kind of contact link an address is, or '' for any other link. */
export function contactMethod(href = '') {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return 'whatsapp'
  if (href.startsWith('tel:')) return 'phone'
  if (href.startsWith('mailto:')) return 'email'
  return ''
}

/** 'contact' or 'apply' for a link to one of our two forms, or ''. */
export function ctaTarget(href = '') {
  const m = href.match(/^\/(contact|apply)(?:[/?#]|$)/)
  return m ? m[1] : ''
}
