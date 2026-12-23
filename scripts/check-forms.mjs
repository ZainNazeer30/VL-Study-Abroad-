// Checks the shared phone rule (lib/phone.js) and the server's form checks. Run with
// `npm run check-forms`. No browser needed.
import assert from 'node:assert/strict'
import { parsePhone } from '../lib/phone.js'
import { alreadySent, rememberSent, submissionId, validateSubmission } from '../lib/validateSubmission.js'

let n = 0
const check = (what, fn) => {
  fn()
  n++
  console.log(`ok ${n} ${what}`)
}

const accepted = {
  '03215208625': '03215208625',
  '0321 5208625': '03215208625',
  '0321-5208625': '03215208625',
  '+92 321 5208625': '03215208625',
  '+923215208625': '03215208625',
  '0092 321 5208625': '03215208625',
  923215208625: '03215208625',
  '321 5208625': '03215208625',
  '(0300) 123 4567': '03001234567',
  '03451234567': '03451234567',
  '03551234567': '03551234567',
  '+44 7911 123456': '+447911123456',
  '+971 50 123 4567': '+971501234567',
  '0044 7911 123456': '+447911123456',
}
const rejected = {
  '': 'empty',
  '   ': 'empty',
  '00000000000': 'fake',
  '0000': 'fake',
  '03000000000': 'fake',
  '03211111111': 'fake',
  '0321520862': 'short',
  '032152086251': 'long',
  '+92 321 52086251': 'long',
  '04215208625': 'prefix',
  '03615208625': 'prefix',
  '02112345678': 'prefix',
  12345678901: 'prefix',
  abc0321520: 'chars',
  '0321 520 8625 ext 2': 'chars',
  '+1 234': 'abroad',
  '+1234567890123456': 'abroad',
}

check('valid Pakistani and international numbers are accepted and tidied', () => {
  for (const [input, value] of Object.entries(accepted)) {
    const r = parsePhone(input)
    assert.equal(r.ok, true, `${input} should be accepted`)
    assert.equal(r.value, value, input)
  }
})

check('empty, short, long, all-zero, wrong-prefix and odd numbers are refused with a message', () => {
  for (const [input, code] of Object.entries(rejected)) {
    const r = parsePhone(input)
    assert.equal(r.ok, false, `${JSON.stringify(input)} should be refused`)
    assert.equal(r.code, code, JSON.stringify(input))
    assert.ok(r.message.length > 20)
  }
})

check('nothing is ever cut short to fit', () => {
  // The old code kept the first 11 digits of 032152086259999 and accepted it.
  assert.equal(parsePhone('032152086259999').ok, false)
})

const form = (phone) => ({ form: 'Application form', name: 'Test Student', phone, country: 'Italy' })
check('the server refuses what the browser refuses', () => {
  for (const input of ['00000000000', '04215208625', '0321520862', '032152086259999']) {
    assert.equal(validateSubmission(form(input)).ok, false, input)
  }
})

check('the server stores the tidy number', () => {
  const r = validateSubmission(form('+92 321 5208625'))
  assert.equal(r.ok, true)
  assert.equal(r.fields.phone, '03215208625')
  assert.equal(validateSubmission(form('+44 7911 123456')).fields.phone, '+447911123456')
})

check('the server keeps the new university, method and topic fields and drops unknown ones', () => {
  const r = validateSubmission({
    ...form('03215208625'),
    country: 'France',
    university: 'Sciences Po',
    method: 'Voice call',
    topic: 'Scholarships',
    evil: 'x',
  })
  assert.equal(r.fields.university, 'Sciences Po')
  assert.equal(r.fields.method, 'Voice call')
  assert.equal(r.fields.topic, 'Scholarships')
  assert.equal(r.fields.evil, undefined)
})

check('the server never sends a university that contradicts the destination or degree', () => {
  const cases = [
    // [what was sent, university kept, kept apart as the page they came from, country]
    [{ country: 'Italy', university: 'Sciences Po' }, undefined, 'Sciences Po', 'Italy'],
    [
      { country: 'France', level: 'Master', university: 'University of Bologna' },
      undefined,
      'University of Bologna',
      'France',
    ],
    [
      { country: 'France', level: 'Bachelor', university: 'Université Paris-Saclay' },
      undefined,
      'Université Paris-Saclay',
      'France',
    ],
    [{ country: '', university: 'Sciences Po' }, 'Sciences Po', undefined, 'France'],
    [{ country: 'France', level: 'Master', university: 'Sciences Po' }, 'Sciences Po', undefined, 'France'],
    [{ country: 'Italy', university: 'Not a university' }, undefined, undefined, 'Italy'],
    [{ country: 'Italy', viewedUniversity: 'Not a university' }, undefined, undefined, 'Italy'],
  ]
  for (const [sent, uni, viewed, country] of cases) {
    const r = validateSubmission({ ...form('03215208625'), ...sent })
    assert.equal(r.ok, true)
    assert.equal(r.fields.university, uni, JSON.stringify(sent))
    assert.equal(r.fields.viewedUniversity, viewed, JSON.stringify(sent))
    assert.equal(r.fields.country, country, JSON.stringify(sent))
  }
})

check('the same enquiry is emailed once; a failed send can be tried again', () => {
  const id = submissionId({ submissionId: 'abcd1234-test' })
  assert.equal(id, 'abcd1234-test')
  assert.equal(submissionId({ submissionId: 'bad id with spaces' }), '')
  assert.equal(alreadySent(id), false) // first try, or a retry after a failure
  rememberSent(id) // only after the email was accepted
  assert.equal(alreadySent(id), true)
  assert.equal(alreadySent(id, Date.now() + 11 * 60_000), false)
  assert.equal(alreadySent(''), false)
})

console.log(`\nALL ${n} FORM CHECKS PASSED`)
