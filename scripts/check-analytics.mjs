// Checks src/lib/track.js: no event before consent, no personal details ever, one lead per form.
// Run with `npm run check-analytics`.
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
}
const calls = []
globalThis.window = { gtag: (...a) => calls.push(a) }
const { track, contactMethod, ctaTarget, formId } = await import('../src/lib/track.js')

let n = 0
const check = (what, fn) => {
  fn()
  n++
  console.log(`ok ${n} ${what}`)
}

check('nothing is sent before the visitor answers, or after Decline', () => {
  assert.equal(track('contact_click', { method: 'whatsapp', page: '/' }), false)
  store.set('vl-cookie-choice', 'declined')
  assert.equal(track('contact_click', { method: 'whatsapp', page: '/' }), false)
  assert.equal(calls.length, 0)
})

check('after Accept, an event is sent with only its listed labels', () => {
  store.set('vl-cookie-choice', 'accepted')
  track('generate_lead', {
    form: 'consultation',
    method: 'WhatsApp call',
    country: 'France',
    name: 'Ali Khan',
    phone: '03001234567',
    email: 'ali@example.com',
    message: 'my marks are 85%',
  })
  const [, name, params] = calls.at(-1)
  assert.equal(name, 'generate_lead')
  assert.deepEqual(params, { form: 'consultation', method: 'WhatsApp call', country: 'France' })
  assert.ok(!JSON.stringify(calls).match(/Ali|0300|example\.com|85%/))
})

check('an unknown event name is refused', () => {
  const before = calls.length
  assert.equal(track('user_details', { form: 'x' }), false)
  assert.equal(calls.length, before)
})

check('a lead marked once is counted once per page load', () => {
  const before = calls.length
  track('generate_lead', { form: 'profile_review' }, { once: 'profile_review' })
  track('generate_lead', { form: 'profile_review' }, { once: 'profile_review' })
  assert.equal(calls.length, before + 1)
})

check('long values are cut to 40 characters', () => {
  track('contact_click', { method: 'email', page: '/' + 'a'.repeat(80) })
  assert.equal(calls.at(-1)[2].page.length, 40)
})

check('contact links are recognised, other links are not', () => {
  assert.equal(contactMethod('https://wa.me/923215208625?text=Hello'), 'whatsapp')
  assert.equal(contactMethod('tel:+923215208625'), 'phone')
  assert.equal(contactMethod('mailto:vlstudy.online@gmail.com'), 'email')
  assert.equal(contactMethod('/contact'), '')
  assert.equal(contactMethod('https://evil.example/wa.me/'), '')
})

check('links to the two forms are recognised, with or without study choices', () => {
  assert.equal(ctaTarget('/contact'), 'contact')
  assert.equal(ctaTarget('/apply?destination=France&topic=scholarships'), 'apply')
  assert.equal(ctaTarget('/contact-us'), '')
  assert.equal(ctaTarget('https://www.vlstudy.online/contact'), '')
})

check('forms get short fixed names', () => {
  assert.equal(formId('Consultation booking'), 'consultation')
  assert.equal(formId('Application form'), 'profile_review')
  assert.equal(formId('France consultation request'), 'france_consultation_request')
})

check('the checker never sends the marks band', () => {
  track('tool_use', {
    tool: 'scholarship_checker',
    action: 'check',
    country: 'Italy',
    degree: 'Master',
    grade: 'Above 80%',
  })
  assert.deepEqual(calls.at(-1)[2], {
    tool: 'scholarship_checker',
    action: 'check',
    country: 'Italy',
    degree: 'Master',
  })
})

console.log(`\nALL ${n} ANALYTICS CHECKS PASSED`)
