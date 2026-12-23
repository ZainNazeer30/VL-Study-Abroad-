// One phone rule for every form, used by the browser (src/hooks/useLeadForm.js) and the server
// (lib/validateSubmission.js), so a number the page accepts is a number the server accepts.
//
// Pakistani mobiles: 03, then 0 to 5 for the network (Jazz, Zong, Ufone, Telenor, SCO), then 8 digits.
// Typed as 0321 5208625, +92 321 5208625, 0092 321 5208625 or 321 5208625, they are all stored as
// 03215208625. Families abroad can give an international number: + and the country code, 8 to 15 digits
// in all, stored as +4479... Nothing is ever cut short: a number with too many digits is refused.

export const PHONE_HINT = 'A mobile such as 0321 5208625 or +92 321 5208625. From abroad, start with +.'

const PK_MOBILE = /^03[0-5]\d{8}$/
const MESSAGES = {
  empty: 'Please add your phone number.',
  chars: 'Use digits only, with + at the start for a number from abroad.',
  short: 'That number is too short. A Pakistani mobile has 11 digits, for example 0321 5208625.',
  long: 'That number has too many digits. A Pakistani mobile has 11, for example 0321 5208625.',
  prefix: 'Pakistani mobile numbers start with 03, for example 0321 5208625. From abroad, start with +.',
  fake: 'That does not look like a real number. Please check it.',
  abroad: 'Check the number: + then the country code and number, 8 to 15 digits in all.',
}

/** { ok: true, value } with the number to store, or { ok: false, code, message }. */
export function parsePhone(input) {
  const raw = String(input ?? '').trim()
  if (!raw) return fail('empty')
  if (!/^\+?[\d\s().-]+$/.test(raw)) return fail('chars')
  const plus = raw.startsWith('+')
  let digits = raw.replace(/\D/g, '')
  if (/^(\d)\1+$/.test(digits)) return fail('fake') // 00000000000

  // Pakistan written in the international way
  if (plus && digits.startsWith('92')) digits = `0${digits.slice(2)}`
  else if (!plus && digits.startsWith('0092')) digits = `0${digits.slice(4)}`
  else if (!plus && digits.startsWith('92') && digits.length === 12) digits = `0${digits.slice(2)}`
  else if (!plus && digits.startsWith('3') && digits.length === 10) digits = `0${digits}`
  else if (plus || digits.startsWith('00')) return abroad(digits.replace(/^00/, ''))

  if (digits.length < 11) return fail('short')
  if (digits.length > 11) return fail('long')
  if (!PK_MOBILE.test(digits)) return fail('prefix')
  if (/^(\d)\1+$/.test(digits.slice(4))) return fail('fake') // 0300 0000000, 0321 1111111
  return { ok: true, value: digits }
}

function abroad(digits) {
  if (digits.length < 8 || digits.length > 15 || digits.startsWith('0')) return fail('abroad')
  if (/^(\d)\1+$/.test(digits)) return fail('fake')
  return { ok: true, value: `+${digits}` }
}

function fail(code) {
  return { ok: false, code, message: MESSAGES[code] }
}
