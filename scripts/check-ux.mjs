// Browser checks for the UX and trust fixes of December 2026. The clock is fixed to 23 December 2026
// and the forms are mocked, so nothing real is sent. Build first, then run `npm run preview` in another
// window and `npm run check-ux`. BASE changes the address, PW_CHROME the browser.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const BASE = process.env.BASE || 'http://localhost:4173'
const b = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {})
const results = []
const errors = []
async function ctxAt(width, { consent = false, reduced = false, height } = {}) {
  const ctx = await b.newContext({
    viewport: { width, height: height || (width > 700 ? 900 : 780) },
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  await ctx.route(/unsplash|googletagmanager|google-analytics|vercel|accounts\.google/, (r) => r.abort())
  if (consent) await ctx.addInitScript(() => localStorage.setItem('vl-cookie-choice', 'declined'))
  const p = await ctx.newPage()
  await p.clock.setFixedTime(new Date('2026-12-23T10:00:00+05:00'))
  p.on('pageerror', (e) => errors.push(`${width} ${e.message}`))
  p.on(
    'console',
    (m) =>
      m.type() === 'error' &&
      !/Failed to load resource|ERR_FAILED/.test(m.text()) &&
      errors.push(`${width} ${m.text()}`),
  )
  return { ctx, p }
}
async function test(name, fn) {
  try {
    await fn()
    results.push(`ok   ${name}`)
  } catch (e) {
    results.push(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 14).join('\n     ')}`)
  }
}

// ---------- P0-01 and P0-02 on the home page ----------
await test('home: Paris shows Sciences Po, scope of the date, and no Bologna total in the planner', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Paris' }).click()
  const ticket = p.locator('.ticket')
  await assert.doesNotReject(ticket.getByText('Sciences Po').waitFor())
  assert.match(await ticket.innerText(), /Master, most programmes/)
  const planner = p.locator('.planner-result')
  const text = await planner.innerText()
  assert.match(text, /Sciences Po/)
  assert.doesNotMatch(text, /Bologna/)
  assert.doesNotMatch(text, /€9,757/)
  // Sciences Po teaches both degrees, so with no degree chosen the planner asks instead of guessing
  assert.match(text, /Choose Bachelor or Master/)
  assert.doesNotMatch(text, /One year costs/)
  await ctx.close()
})

await test('home: France + Bachelor in the calendar shows only Sciences Po, through its own Bachelor round', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Paris' }).click()
  const cal = p.locator('#open-now')
  await cal.getByText('Bachelor', { exact: true }).click()
  await cal.getByText('France', { exact: true }).click()
  const text = await cal.innerText()
  assert.match(text, /Sciences Po/)
  assert.doesNotMatch(text, /21 Feb/) // the Master date never shows for a Bachelor
  assert.match(await p.locator('.ticket').innerText(), /Bachelor applications[\s\S]*Open until 1 Mar/)
  // Sciences Po has published 2027/28, the year a September 2027 student pays
  const planner = await p.locator('.planner').innerText()
  assert.match(planner, /Sciences Po, Bachelor/)
  assert.match(planner, /€15,090/)
  assert.match(planner, /Tuition for 2027\/28/)
  await ctx.close()
})

await test('planner: example is labelled, a real choice replaces it, country change clears it and resets the award', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  const planner = p.locator('.planner')
  assert.match(await planner.innerText(), /Example[\s\S]*University of Bologna, Master/)
  await planner.locator('select').selectOption({ label: 'Université de Lyon' })
  await planner.getByText('Bachelor', { exact: true }).click()
  let t = await planner.innerText()
  assert.match(t, /Université de Lyon, Bachelor/)
  assert.doesNotMatch(t, /Example/)
  assert.match(t, /€2,902/)
  // Eiffel is for Masters, so the switch is off for a Bachelor
  assert.equal(await planner.getByRole('switch').isDisabled(), true)
  await planner.getByText('Master', { exact: true }).click()
  await planner.getByRole('switch').check()
  assert.match(await planner.innerText(), /If you win the Eiffel scholarship/)
  // Choosing Italy in the calendar clears Lyon and says why
  await p.locator('#open-now').getByText('Italy', { exact: true }).click()
  t = await planner.innerText()
  assert.match(t, /Université de Lyon is in France, so we cleared it/)
  assert.doesNotMatch(t, /If you win the Eiffel scholarship/)
  assert.match(t, /Example/)
  await ctx.close()
})

await test('planner: browser back keeps the chosen university', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Nice' }).click()
  await p.locator('.ticket').getByRole('link').click()
  await p.waitForURL(/universite-cote-d-azur/)
  await p.goBack()
  await p.waitForURL(BASE + '/')
  await p.locator('.planner-for').getByText("Université Côte d'Azur").waitFor()
  assert.match(await p.locator('.ticket').innerText(), /Nice/)
  await ctx.close()
})

// ---------- Directory ----------
await test('directory: France + Bachelor + Engineering + open gives the honest empty state, Show all dates keeps the filters', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities', { waitUntil: 'networkidle' })
  await p.selectOption('#filter-country', 'France')
  await p.selectOption('#filter-level', 'Bachelor')
  await p.selectOption('#filter-subject', 'Engineering')
  await p.getByRole('button', { name: 'Open for applications now' }).click()
  assert.match(await p.locator('#uni-count').innerText(), /^0 universities/)
  await p.getByText('No confirmed open round matches your selection.').waitFor()
  await p.getByRole('button', { name: 'Show all dates' }).click()
  assert.equal(await p.locator('#filter-country').inputValue(), 'France')
  assert.equal(await p.locator('#filter-level').inputValue(), 'Bachelor')
  assert.equal(await p.locator('#filter-subject').inputValue(), 'Engineering')
  // Grenoble teaches Engineering Bachelors in France; its date is not confirmed
  assert.match(await p.locator('#uni-count').innerText(), /^1 university/)
  await ctx.close()
})

await test('directory: France + Master + open shows Sciences Po with the scope', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities', { waitUntil: 'networkidle' })
  await p.selectOption('#filter-country', 'France')
  await p.selectOption('#filter-level', 'Master')
  await p.getByRole('button', { name: 'Open for applications now' }).click()
  const list = await p.locator('main ul').first().innerText()
  assert.match(list, /Sciences Po[\s\S]*Open until 21 Feb[\s\S]*Two-year Master, most programmes/)
  await ctx.close()
})

await test('directory: tuition filter is strict, unknown fees only on request', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities', { waitUntil: 'networkidle' })
  await p.selectOption('#filter-level', 'Master')
  await p.selectOption('#filter-budget', '1500')
  const names = async () => (await p.locator('main li h3').allInnerTexts()).sort()
  assert.deepEqual(await names(), ['Sapienza University of Rome', 'University of Bologna'])
  await p.getByLabel('Also show universities without a fixed fee').check()
  // Sciences Po now has a fixed fee (€20,640 for a Master), so it is over €1,500 and stays out
  assert.deepEqual(await names(), [
    'Politecnico di Torino',
    'Sapienza University of Rome',
    'University of Bologna',
  ])
  await p.selectOption('#filter-budget', '3000')
  await p.getByLabel('Also show universities without a fixed fee').uncheck()
  // Padua's Master tops out at €2,990, so it fits €3,000. Milan's €3,900 does not.
  assert.ok((await names()).includes('University of Padua'))
  assert.ok(!(await names()).includes('Politecnico di Milano'))
  await ctx.close()
})

await test('detail page: one status for each degree', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities/sciences-po', { waitUntil: 'networkidle' })
  const proof = await p.locator('.hero-proof').innerText()
  assert.match(proof, /Bachelor: Open until 1 Mar/)
  assert.match(proof, /Master: Open until 21 Feb/)
  assert.match(await p.locator('#dates').innerText(), /official page gives the closing time/i)
  await ctx.close()
})

// ---------- P0-03 profile form ----------
await test('apply: honest wording, prefilled from the page, mocked success shows the chosen method', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  let calls = 0
  let body = null
  await p.route('**/api/submit', async (r) => {
    calls++
    body = r.request().postDataJSON()
    await new Promise((res) => setTimeout(res, 400))
    r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })
  await p.goto(
    BASE + '/apply?destination=France&degree=Bachelor&university=Sciences%20Po&intake=Sep%202027',
    { waitUntil: 'networkidle' },
  )
  assert.equal(await p.locator('h1').innerText(), 'Get a free review of your study options')
  assert.match(
    await p.locator('main').innerText(),
    /This form does not submit an application to a university/,
  )
  assert.equal(await p.locator('#country').inputValue(), 'France')
  assert.equal(await p.locator('#level').inputValue(), 'Bachelor')
  await p.getByText('Sciences Po').waitFor()
  await p.getByRole('button', { name: 'Continue' }).click()
  // One message under each field, none repeated under the button, focus on the first
  assert.equal(await p.locator('#name-error').innerText(), 'Please add your name.')
  assert.equal(await p.locator('#phone-error').innerText(), 'Please add a phone or WhatsApp number.')
  assert.equal((await p.locator('#form-error').innerText()).trim(), '')
  assert.equal(await p.locator('#name').getAttribute('aria-invalid'), 'true')
  assert.match(await p.locator('#name').getAttribute('aria-describedby'), /name-error/)
  await p.waitForTimeout(200)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'name')
  await p.fill('#name', 'Test Student')
  await p.fill('#phone', '03001234567')
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.getByRole('button', { name: 'Skip this step' }).click()
  await p.getByText('Voice call', { exact: true }).click()
  const send = p.getByRole('button', { name: 'Request my free profile review' })
  await send.click()
  await send.click({ force: true, timeout: 500 }).catch(() => {})
  await p.getByText('Profile received').waitFor()
  assert.equal(calls, 1)
  assert.equal(body.method, 'Voice call')
  assert.equal(body.university, 'Sciences Po')
  assert.match(await p.locator('main').innerText(), /by voice call/)
  assert.doesNotMatch(await p.locator('main').innerText(), /Submit application|Application received/)
  await ctx.close()
})

await test('apply: a failed send keeps what was typed and never shows success', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.route('**/api/submit', (r) =>
    r.fulfill({ status: 500, contentType: 'application/json', body: '{"ok":false}' }),
  )
  await p.goto(BASE + '/apply', { waitUntil: 'networkidle' })
  await p.selectOption('#country', 'Italy')
  await p.fill('#name', 'Test Student')
  await p.fill('#phone', '03001234567')
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.fill('#program', 'Architecture')
  await p.getByRole('button', { name: 'Request my free profile review' }).click()
  await p
    .locator('#form-error')
    .getByText(/could not send/)
    .waitFor()
  assert.equal(await p.locator('#program').inputValue(), 'Architecture')
  assert.equal(await p.getByText('Profile received').count(), 0)
  await ctx.close()
})

// ---------- P1-05 booking ----------
await test('contact: month, Pakistan time, radio groups, summary and honest request button', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  let body = null
  await p.route('**/api/submit', (r) => {
    body = r.request().postDataJSON()
    r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })
  await p.goto(BASE + '/contact?destination=Italy&degree=Master&university=Politecnico%20di%20Milano', {
    waitUntil: 'networkidle',
  })
  const main = p.locator('main')
  assert.match(await main.innerText(), /December 2026|January 2027/)
  assert.match(await main.innerText(), /Pakistan time \(PKT\)/)
  assert.equal(await p.getByRole('radiogroup').count(), 2)
  assert.equal(await p.locator('#booking-country').inputValue(), 'Italy')
  await p
    .getByText('About: Politecnico di Milano')
    .first()
    .waitFor()
    .catch(async () => {
      assert.match(await main.innerText(), /Politecnico di Milano/)
    })
  const days = p.getByRole('radiogroup').first().getByRole('radio')
  await days.first().focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await days.nth(1).getAttribute('aria-checked'), 'true')
  await p.getByRole('radiogroup').nth(1).getByRole('radio').nth(3).click()
  await p.getByText('Video call', { exact: true }).click()
  assert.match(
    await main.innerText(),
    /Your request: \w+day \d+ \w+ 202\d at 3:00 pm, Pakistan time\. About 30 minutes, by video call/,
  )
  await p.fill('#booking-name', 'Test Student')
  await p.fill('#booking-phone', '03001234567')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.getByText('Your consultation request has been received.').waitFor()
  assert.match(await main.innerText(), /This time is not reserved until we confirm it/)
  assert.equal(body.method, 'Video call')
  assert.equal(body.university, 'Politecnico di Milano')
  await ctx.close()
})

// ---------- P1-01, P1-02, P1-04 ----------
await test('hero: no counsellors, consultation and WhatsApp reachable at once; links carry the choice', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  const intro = p.locator('.cities-intro')
  const text = await intro.innerText()
  assert.match(text, /Your journey to studying in Italy or France starts here/)
  assert.match(
    text,
    /Free 30-minute consultation[\s\S]*Available across Pakistan[\s\S]*English and Urdu support/,
  )
  assert.doesNotMatch(text, /Kashan|Umer|Meet the counsellors/)
  assert.equal(
    await p.locator('.cities .hero-person, .cities-intro img').count(),
    0,
    'photos of people in the hero',
  )
  const call = intro.getByRole('link', { name: 'Book a free consultation' })
  assert.equal(await call.getAttribute('href'), '/contact')
  const wa = await intro.getByRole('link', { name: 'Chat on WhatsApp' }).getAttribute('href')
  assert.match(wa, /^https:\/\/wa\.me\/923215208625\?text=/)
  await p.getByRole('button', { name: 'Paris' }).click()
  assert.equal(
    await call.getAttribute('href'),
    '/contact?destination=France&university=Sciences+Po&intake=Sep+2027',
  )
  const wa2 = decodeURIComponent(
    await intro.getByRole('link', { name: 'Chat on WhatsApp' }).getAttribute('href'),
  )
  assert.match(wa2, /at Sciences Po for September 2027/)
  assert.doesNotMatch(wa2, /marks/)
  const box = await call.boundingBox()
  assert.ok(box.y + box.height < 900, 'call button in the first screen')
  // The founders are still introduced lower down and on the About page.
  assert.match(await p.locator('main').innerText(), /Kashan Nazeer[\s\S]*Umer Sattar/)
  await p.goto(BASE + '/about', { waitUntil: 'networkidle' })
  await p.locator('main').getByText('Umer Sattar').first().waitFor()
  assert.match(await p.locator('main').innerText(), /Kashan Nazeer[\s\S]*Umer Sattar/)
  await ctx.close()
})

await test('consent: the bar does not cover the city buttons or the call bar, and keyboard reaches it first', async () => {
  for (const w of [1440, 390]) {
    const { ctx, p } = await ctxAt(w)
    await p.goto(BASE + '/', { waitUntil: 'networkidle' })
    const bar = await p.locator('.consent-bar').boundingBox()
    assert.ok(bar, 'bar shown on first visit')
    if (w > 700) {
      await p.locator('.city-strip').scrollIntoViewIfNeeded()
      for (const btn of await p.locator('.city-strip button').all()) {
        const r = await btn.boundingBox()
        assert.ok(r.y + r.height <= bar.y + 1, `city button under the bar at ${w}`)
      }
      assert.equal(await p.locator('.floating-whatsapp').isVisible(), false)
    } else {
      const bottom = await p.locator('.bottom-bar').boundingBox()
      assert.ok(bar.y + bar.height <= bottom.y + 1, 'bar sits above the call bar')
    }
    await p.keyboard.press('Tab')
    await p.keyboard.press('Tab')
    const focused = await p.evaluate(() => document.activeElement.closest('.consent-bar') !== null)
    assert.ok(focused, `consent reached early at ${w}`)
    await p.getByRole('button', { name: 'Decline' }).click()
    assert.equal(await p.locator('.consent-bar').count(), 0)
    assert.equal(await p.evaluate(() => document.documentElement.classList.contains('consent-open')), false)
    await ctx.close()
  }
})

await test('menu on a phone: Escape closes it and focus goes back to the button', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Open menu' }).click()
  await p.locator('#mobile-menu').waitFor()
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#mobile-menu').count(), 0)
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Open menu')
  await ctx.close()
})

await test('no profile-review link anywhere still says application, shortlist or marks-first', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  const bad = []
  for (const path of [
    '/',
    '/italy',
    '/france',
    '/universities',
    '/universities/bachelors',
    '/universities/masters',
    '/universities/sciences-po',
    '/scholarships',
    '/about',
    '/contact',
    '/blog/italy-vs-france-for-pakistani-students',
  ]) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' })
    const links = await p
      .locator('a[href^="/apply"]')
      .evaluateAll((as) => as.map((a) => a.textContent.trim()))
    for (const t of links)
      if (/submit|start an application|application form|get my shortlist|send my (marks|profile)/i.test(t))
        bad.push(`${path}: ${t}`)
    const text = await p.locator('body').innerText()
    if (/Send my marks|Submit application|Dates awaited/.test(text)) bad.push(`${path}: old label in page`)
  }
  assert.deepEqual(bad, [])
  await ctx.close()
})

// ---------- Overflow at five widths ----------
await test('no sideways scrolling at 320, 390, 768, 1024 and 1440 on the changed pages', async () => {
  const wide = []
  for (const w of [320, 390, 768, 1024, 1440]) {
    const { ctx, p } = await ctxAt(w)
    for (const path of [
      '/',
      '/universities',
      '/universities/sciences-po',
      '/universities/masters',
      '/apply',
      '/contact',
    ]) {
      await p.goto(BASE + path, { waitUntil: 'networkidle' })
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0) wide.push(`${w} ${path} +${over}px`)
    }
    await ctx.close()
  }
  assert.deepEqual(wide, [])
})

await test('reduced motion: the city change does not animate', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true, reduced: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Milan' }).click()
  const anim = await p.evaluate(() => getComputedStyle(document.querySelector('.ticket-body')).animationName)
  assert.equal(anim, 'none')
  await ctx.close()
})

// ---------- Second QA round ----------
const PHONES = [
  [320, 568],
  [360, 740],
  [375, 812],
  [390, 844],
  [430, 932],
]
const okSubmit = (p, seen = []) =>
  p.route('**/api/submit', async (r) => {
    seen.push(r.request().postDataJSON())
    await new Promise((res) => setTimeout(res, 250))
    r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })
const inView = (p, sel) =>
  p.evaluate((s) => {
    const r = document.querySelector(s).getBoundingClientRect()
    const nav = document.querySelector('header')?.getBoundingClientRect().bottom || 0
    return r.top >= Math.min(nav, 120) - 2 && r.top < innerHeight - 40
  }, sel)

await test('FIX-01 booking: the confirmation keeps the time that was sent, later taps change nothing', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true, height: 844 })
  const seen = []
  await okSubmit(p, seen)
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  await p.getByRole('radio', { name: 'Thursday 24 December 2026' }).click()
  await p.getByRole('radio', { name: '10:00 am' }).click()
  await p.fill('#booking-name', 'Test Student')
  await p.fill('#booking-phone', '03001234567')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  const done = p.getByText('Your consultation request has been received.')
  await done.waitFor()
  const before = await p.locator('main').innerText()
  assert.match(before, /You asked for Thursday 24 December 2026 at 10:00 am, Pakistan Standard Time \(PKT\)/)
  assert.ok(await inView(p, 'h2:focus'), 'confirmation is on screen and focused at once')
  // Try to change the day and time afterwards
  await p
    .getByRole('radio', { name: 'Friday 25 December 2026' })
    .click({ force: true, timeout: 800 })
    .catch(() => {})
  await p
    .getByRole('radio', { name: '3:00 pm' })
    .click({ force: true, timeout: 800 })
    .catch(() => {})
  const after = await p.locator('main').innerText()
  assert.match(after, /You asked for Thursday 24 December 2026 at 10:00 am/)
  assert.doesNotMatch(after, /25 December 2026 at 3:00 pm/)
  assert.equal(seen.length, 1)
  assert.equal(seen[0].day, '2026-12-24')
  assert.equal(seen[0].time, '10:00')
  await ctx.close()
})

await test('FIX-02 phone: short, long and fake numbers get a clear message and are never cut', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  const seen = []
  await okSubmit(p, seen)
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  await p.getByRole('radio', { name: 'Thursday 24 December 2026' }).click()
  await p.getByRole('radio', { name: '10:00 am' }).click()
  await p.fill('#booking-name', 'Test Student')
  for (const bad of ['0300123', '030012345678901', '03333333333', '+92 300 abc 4567']) {
    await p.fill('#booking-phone', bad)
    await p.getByRole('button', { name: 'Request this call time' }).click()
    await p.waitForTimeout(150)
    assert.equal(await p.locator('#booking-phone').getAttribute('aria-invalid'), 'true', bad)
    // The message appears once, under the phone box, and the box gets the focus
    assert.ok((await p.locator('#booking-phone-error').innerText()).length > 10, `message for ${bad}`)
    assert.equal((await p.locator('#form-error').innerText()).trim(), '', `no second copy for ${bad}`)
    assert.equal(
      await p
        .locator('main')
        .getByText(await p.locator('#booking-phone-error').innerText())
        .count(),
      1,
    )
    assert.equal(await p.evaluate(() => document.activeElement.id), 'booking-phone')
    assert.equal(await p.locator('#booking-phone').inputValue(), bad, `kept as typed: ${bad}`)
  }
  assert.equal(seen.length, 0, 'nothing sent with a bad number')
  await p.fill('#booking-phone', '+92 300 123 4567')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.getByText('Your consultation request has been received.').waitFor()
  // A Pakistani mobile is stored in the usual 03xx form, whichever way it was typed
  assert.equal(seen[0].phone, '03001234567')
  await ctx.close()
})

await test('FIX-03/04 profile form: every step and the success message start on screen at 5 phone sizes', async () => {
  for (const [w, h] of PHONES) {
    const { ctx, p } = await ctxAt(w, { consent: true, height: h })
    await okSubmit(p)
    await p.goto(BASE + '/apply', { waitUntil: 'networkidle' })
    await p.selectOption('#country', 'France')
    await p.fill('#name', 'Test Student')
    await p.fill('#phone', '03001234567')
    // Start from the bottom of the form, as a thumb would
    await p.getByRole('button', { name: 'Continue' }).scrollIntoViewIfNeeded()
    await p.getByRole('button', { name: 'Continue' }).click()
    await p.waitForTimeout(400)
    assert.ok(await inView(p, '.apply-panel h2'), `step 2 heading on screen at ${w}x${h}`)
    assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H2', `focus on step 2 at ${w}`)
    await p.getByRole('button', { name: 'Skip this step' }).click()
    await p.waitForTimeout(400)
    assert.ok(await inView(p, '.apply-panel h2'), `step 3 heading on screen at ${w}x${h}`)
    await p.getByRole('button', { name: 'Request my free profile review' }).scrollIntoViewIfNeeded()
    await p.getByRole('button', { name: 'Request my free profile review' }).click()
    await p.locator('.apply-done h2').waitFor()
    await p.waitForTimeout(400)
    assert.ok(await inView(p, '.apply-done h2'), `success heading on screen at ${w}x${h}`)
    const t = await p.locator('.apply-done').innerText()
    assert.match(t, /Profile received, thank you Test/)
    assert.match(t, /Continue on WhatsApp/)
    assert.equal(await p.getByText('What to have ready').isVisible(), false, `old sections hidden at ${w}`)
    await ctx.close()
  }
})

await test('FIX-05/06 cookie bar: 30% of a 320x568 screen at most, plain words, hidden by the menu', async () => {
  const { ctx, p } = await ctxAt(320, { height: 568 })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  const bar = await p.locator('.consent-bar').boundingBox()
  assert.ok(bar.height / 568 <= 0.3, `bar is ${Math.round((bar.height / 568) * 100)}% of the screen`)
  const text = await p.locator('.consent-bar').innerText()
  assert.match(text, /optional analytics cookies/)
  assert.match(text, /Decline/)
  assert.match(text, /Accept/)
  await p.getByRole('button', { name: 'Decline' }).click()
  await p.getByRole('button', { name: 'Open menu' }).click()
  await p.locator('#mobile-menu').waitFor()
  assert.equal(await p.locator('.bottom-bar').isVisible(), false, 'call bar hidden behind the open menu')
  await ctx.close()
})

await test('Sciences Po: 2027/28 non-EU fees, earlier year labelled, on its page, the home page and the scholarship page', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities/sciences-po', { waitUntil: 'networkidle' })
  const main = await p.locator('main').innerText()
  assert.match(main, /€15,090 a year/)
  assert.match(main, /€20,900 a year/)
  assert.match(main, /Amounts are for 2027\/28/)
  assert.match(main, /For 2026\/27 it was €14,900 and €20,640/)
  assert.match(main, /where your parents pay tax/)
  assert.doesNotMatch(main, /scale that follows family income/)
  assert.ok(
    await p.locator('a[href="https://www.sciencespo.fr/students/en/fees-funding/tuition-fees/"]').count(),
    'official fees link',
  )
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Paris' }).click()
  assert.doesNotMatch(await p.locator('main').innerText(), /By family income/)
  await p.goto(BASE + '/scholarships', { waitUntil: 'networkidle' })
  assert.doesNotMatch(await p.locator('main').innerText(), /scaled to family income|income-scaled/)
  await ctx.close()
})

await test('FIX-08 planner: Eiffel shown as separate cases, never as a promise', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  const planner = p.locator('.planner')
  await planner.locator('select').selectOption({ label: 'Sorbonne University' })
  await planner.getByText('Master', { exact: true }).click()
  await planner.getByRole('switch').check()
  const t = await planner.innerText()
  assert.match(t, /Without a scholarship\s*€17,570/)
  assert.match(t, /With Eiffel, still paying tuition\s*€3,170/)
  assert.match(t, /With Eiffel and enrolment fees waived\s*€0/)
  assert.doesNotMatch(t, /Nothing more/)
  assert.match(t, /Flights, visa costs, the deposit for a room and personal spending still have to be paid/)
  assert.match(t, /does not become free/)
  assert.match(t, /starting only once you have arrived/)
  assert.match(t, /money of your own for the first months/)
  assert.match(t, /Confirm it with the university/)
  assert.match(t, /never certain/)
  // Sciences Po sets its own fees, so there is no waived case
  await planner.locator('select').selectOption({ label: 'Sciences Po' })
  await planner.getByText('Master', { exact: true }).click()
  await planner
    .getByRole('switch')
    .check()
    .catch(() => {})
  const s = await planner.innerText()
  assert.doesNotMatch(s, /fees waived/)
  assert.match(s, /does not assume any fee waiver/)
  await ctx.close()
})

await test('FIX-09 Grenoble: the official link is the UGA international page', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities/universite-grenoble-alpes', { waitUntil: 'networkidle' })
  assert.ok(await p.locator('a[href="https://international.univ-grenoble-alpes.fr/come-to-uga/"]').count())
  assert.equal(await p.locator('a[href="https://www.univ-grenoble-alpes.fr/english/"]').count(), 0)
  await ctx.close()
})

await test('FIX-11 topic: scholarship buttons carry the topic, it can be removed, and it is sent', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  const seen = []
  await okSubmit(p, seen)
  await p.goto(BASE + '/scholarships', { waitUntil: 'networkidle' })
  await p.getByRole('link', { name: 'Speak to a counsellor' }).click()
  await p.waitForURL(/\/contact\?topic=scholarships/)
  await p.locator('[data-chip="topic"]').getByText('Scholarships').waitFor()
  await p.getByRole('radio', { name: 'Thursday 24 December 2026' }).click()
  await p.getByRole('radio', { name: '11:30 am' }).click()
  await p.fill('#booking-name', 'Test Student')
  await p.fill('#booking-phone', '03001234567')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.getByText('Your consultation request has been received.').waitFor()
  assert.equal(seen[0].topic, 'Scholarships')
  await p.goto(BASE + '/apply?topic=scholarships', { waitUntil: 'networkidle' })
  await p.locator('[data-chip="topic"]').waitFor()
  await p.getByRole('button', { name: 'Remove the topic Scholarships' }).click()
  assert.equal(await p.locator('[data-chip="topic"]').count(), 0)
  // An unknown topic in the address is ignored
  await p.goto(BASE + '/apply?topic=%3Cscript%3E', { waitUntil: 'networkidle' })
  assert.equal(await p.locator('[data-chip="topic"]').count(), 0)
  await ctx.close()
})

await test('FIX-16 contact: call, email and WhatsApp links work as links', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  assert.ok(await p.locator('main a[href="tel:+923215208625"]').count(), 'tel link on contact')
  assert.ok(await p.locator('main a[href^="mailto:vlstudy.online@gmail.com"]').count(), 'mailto on contact')
  assert.ok(await p.locator('main a[href^="https://wa.me/923215208625"]').count(), 'WhatsApp on contact')
  assert.ok(await p.locator('footer a[href="tel:+923215208625"]').count(), 'tel link in footer')
  await p.goto(BASE + '/about', { waitUntil: 'networkidle' })
  assert.ok(await p.locator('main a[href="tel:+923215208625"]').count(), 'tel link on the team card')
  await ctx.close()
})

await test('analytics: no event before Accept; after Accept a lead is counted once with no personal details', async () => {
  const { ctx, p } = await ctxAt(390)
  const seen = []
  await okSubmit(p, seen)
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  // gtag only queues into dataLayer here (Google's script is blocked in the test), so read the queue.
  const named = () =>
    p.evaluate(() =>
      (window.dataLayer || [])
        .map((a) => JSON.parse(JSON.stringify(Array.from(a))))
        .filter((e) => e[0] === 'event' && e[1] !== 'page_view'),
    )
  await p
    .locator('main a[href="tel:+923215208625"]')
    .evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()))
  await p.locator('main a[href="tel:+923215208625"]').click()
  assert.equal((await named()).length, 0, 'nothing before consent')
  await p.getByRole('button', { name: 'Accept' }).click()
  await p.locator('main a[href="tel:+923215208625"]').click()
  await p.getByRole('radio', { name: 'Thursday 24 December 2026' }).click()
  await p.getByRole('radio', { name: '1:00 pm' }).click()
  await p.fill('#booking-name', 'Test Student')
  await p.fill('#booking-phone', '03001234567')
  const send = p.getByRole('button', { name: 'Request this call time' })
  await send.click()
  await send.click({ force: true, timeout: 400 }).catch(() => {})
  await p.getByText('Your consultation request has been received.').waitFor()
  const ev = await named()
  assert.deepEqual(
    ev.map((e) => e[1]),
    ['contact_click', 'form_begin', 'generate_lead'],
  )
  assert.equal(ev[0][2].method, 'phone')
  assert.equal(ev[2][2].form, 'consultation')
  // Moving to another page inside the site records a page view for it
  await p.locator('footer a[href="/universities"]').first().click()
  await p.waitForURL(/\/universities$/)
  await p.waitForTimeout(300)
  const views = await p.evaluate(() =>
    (window.dataLayer || [])
      .map((a) => Array.from(a))
      .filter((e) => e[0] === 'event' && e[1] === 'page_view'),
  )
  assert.ok(
    views.some((e) => e[2].page_path === '/universities'),
    'page view after a route change',
  )
  assert.doesNotMatch(JSON.stringify(ev), /Test Student|0300|923001234567|@/)
  assert.equal(seen.length, 1)
  await ctx.close()
})

await test('profile form: Back keeps what was typed; Decline keeps analytics off', async () => {
  const { ctx, p } = await ctxAt(375, { height: 812 })
  await p.goto(BASE + '/apply', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Decline' }).click()
  await p.selectOption('#country', 'Italy')
  await p.fill('#name', 'Test Student')
  await p.fill('#phone', '0321 5208625')
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.getByRole('button', { name: 'Back' }).click()
  assert.equal(await p.locator('#name').inputValue(), 'Test Student')
  assert.equal(await p.locator('#phone').inputValue(), '0321 5208625')
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.fill('#program', 'Architecture')
  await p.getByRole('button', { name: 'Back' }).click()
  await p.getByRole('button', { name: 'Continue' }).click()
  assert.equal(await p.locator('#program').inputValue(), 'Architecture')
  const q = await p.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)))
  const lastConsent = q.filter((e) => e[0] === 'consent').at(-1)
  assert.equal(lastConsent[2].analytics_storage, 'denied')
  assert.equal(q.filter((e) => e[0] === 'event').length, 0, 'no events after Decline')
  assert.equal((await ctx.cookies()).filter((c) => /^_ga/.test(c.name)).length, 0, 'no analytics cookie')
  await ctx.close()
})

// ---------- Third QA round ----------
const sent = (p) => {
  const seen = []
  p.route('**/api/submit', async (r) => {
    seen.push(r.request().postDataJSON())
    r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })
  return seen
}
const applyToEnd = async (p) => {
  if (!(await p.locator('#name').inputValue())) await p.fill('#name', 'Test Student')
  if (!(await p.locator('#phone').inputValue())) await p.fill('#phone', '03001234567')
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.getByRole('button', { name: 'Skip this step' }).click()
  await p.getByRole('button', { name: 'Request my free profile review' }).click()
  await p.locator('.apply-done h2').waitFor()
}

await test('T2 Sciences Po page → profile review → Italy: Sciences Po is not sent as the choice', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  const seen = sent(p)
  await p.goto(BASE + '/universities/sciences-po', { waitUntil: 'networkidle' })
  await p.getByRole('link', { name: 'Request a profile review' }).first().click()
  await p.waitForURL(/\/apply\?/)
  assert.equal(await p.locator('#country').inputValue(), 'France')
  await p.getByText('University you are interested in: Sciences Po').waitFor()
  await p.selectOption('#country', 'Italy')
  await p.locator('[data-note="choice"]').getByText('Sciences Po is in France, so we removed it').waitFor()
  assert.equal(await p.getByText('University you are interested in').count(), 0)
  assert.doesNotMatch(decodeURIComponent(p.url()), /Sciences Po/)
  assert.match(p.url(), /destination=Italy/)
  await applyToEnd(p)
  assert.equal(seen.length, 1)
  assert.equal(seen[0].country, 'Italy')
  assert.ok(!seen[0].university, 'no university sent as the choice')
  assert.equal(seen[0].viewedUniversity, 'Sciences Po')
  await ctx.close()
})

await test('T2 Italy + Bologna → France on the booking form; Not sure yet; Remove; bad address', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  const seen = sent(p)
  await p.goto(BASE + '/contact?destination=Italy&university=University%20of%20Bologna', {
    waitUntil: 'networkidle',
  })
  await p.getByText('About: University of Bologna').first().waitFor()
  await p.selectOption('#booking-country', 'France')
  await p.getByText('University of Bologna is in Italy, so we removed it').waitFor()
  await p.getByRole('radio', { name: 'Thursday 24 December 2026' }).click()
  await p.getByRole('radio', { name: '10:00 am' }).click()
  await p.fill('#booking-name', 'Test Student')
  await p.fill('#booking-phone', '03001234567')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.getByText('Your consultation request has been received.').waitFor()
  assert.equal(seen[0].country, 'France')
  assert.ok(!seen[0].university)
  assert.equal(seen[0].viewedUniversity, 'University of Bologna')

  // A country chosen, then "Not sure yet"
  await p.goto(BASE + '/apply?destination=France&university=Sciences%20Po', { waitUntil: 'networkidle' })
  await p.getByText('University you are interested in: Sciences Po').waitFor()
  await p.selectOption('#country', 'Not sure yet')
  await p.getByText('You are not sure of the country yet, so we removed Sciences Po').waitFor()

  // Remove the university, then continue
  await p.goto(BASE + '/apply?destination=France&university=Sciences%20Po', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Remove Sciences Po' }).click()
  assert.doesNotMatch(decodeURIComponent(p.url()), /Sciences Po/)
  await applyToEnd(p)
  assert.ok(!seen.at(-1).university)
  assert.equal(seen.at(-1).country, 'France')
  assert.equal(seen.at(-1).viewedUniversity, 'Sciences Po')

  // A contradictory address: the university decides the country, and a degree it lacks is cleared
  await p.goto(
    BASE + '/contact?destination=Italy&degree=Bachelor&university=Universit%C3%A9%20Paris-Saclay',
    {
      waitUntil: 'networkidle',
    },
  )
  await p.getByText('About: Université Paris-Saclay').first().waitFor()
  assert.equal(await p.locator('#booking-country').inputValue(), 'France')
  assert.equal(await p.locator('#booking-level').inputValue(), '')
  await ctx.close()
})

await test('T2 change destination, then Back and Forward: the old university does not come back', async () => {
  const { ctx, p } = await ctxAt(390, { consent: true })
  await p.goto(BASE + '/universities/sciences-po', { waitUntil: 'networkidle' })
  await p.getByRole('link', { name: 'Request a profile review' }).first().click()
  await p.waitForURL(/\/apply\?/)
  await p.selectOption('#country', 'Italy')
  await p.waitForTimeout(200)
  await p.goBack()
  await p.waitForURL(/sciences-po$/)
  await p.goForward()
  await p.waitForURL(/\/apply/)
  await p.locator('#country').waitFor()
  await p.waitForTimeout(300)
  assert.equal(await p.locator('#country').inputValue(), 'Italy')
  assert.equal(await p.getByText('University you are interested in').count(), 0)
  await ctx.close()
})

await test('T3 analytics: no request to Google before an answer, after Decline, or after withdrawing', async () => {
  const google = []
  const { ctx, p } = await ctxAt(390)
  await ctx.unroute(/unsplash|googletagmanager|google-analytics|vercel|accounts\.google/)
  await ctx.route(/unsplash|vercel|accounts\.google/, (r) => r.abort())
  await ctx.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/, (r) => {
    google.push(r.request().url())
    // A stand-in for Google's script, so nothing leaves this computer.
    r.fulfill({
      status: 200,
      contentType: 'text/javascript',
      body: 'window.__gtagLoaded=(window.__gtagLoaded||0)+1',
    })
  })
  // Not answered yet
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  assert.deepEqual(google, [], 'nothing before an answer')
  // Declined, then using the profile form
  await p.getByRole('button', { name: 'Decline' }).click()
  await p.goto(BASE + '/apply', { waitUntil: 'networkidle' })
  await p.selectOption('#country', 'Italy')
  await p.fill('#name', 'Test Student')
  await p.getByRole('button', { name: 'Continue' }).click()
  assert.deepEqual(google, [], 'nothing after Decline')
  assert.equal((await ctx.cookies()).filter((c) => /^_ga/.test(c.name)).length, 0)
  assert.equal(await p.evaluate(() => window['ga-disable-G-T871688R35']), true)
  assert.equal(await p.evaluate(() => localStorage.getItem('vl-cookie-choice')), 'declined')
  // Accept on the privacy page: Google's script is loaded once, and this page is counted
  await p.goto(BASE + '/privacy', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Allow measurement' }).click()
  await p.waitForTimeout(300)
  assert.equal(google.filter((u) => u.includes('gtag/js')).length, 1, 'loaded once after Accept')
  assert.equal(await p.evaluate(() => window['ga-disable-G-T871688R35']), false)
  // A later page load: still loaded once only, not twice
  await p.goto(BASE + '/italy', { waitUntil: 'networkidle' })
  assert.equal(await p.evaluate(() => document.querySelectorAll('script[src*="gtag/js"]').length), 1)
  // Withdraw: stopped, cookies removed, no further events queued
  await p.goto(BASE + '/privacy', { waitUntil: 'networkidle' })
  await ctx.addCookies([{ name: '_ga', value: 'GA1.1.123.456', url: BASE }])
  const before = google.length
  await p.getByRole('button', { name: 'Turn measurement off' }).click()
  await p.waitForTimeout(200)
  assert.equal(await p.evaluate(() => window['ga-disable-G-T871688R35']), true)
  const consent = await p.evaluate(() =>
    (window.dataLayer || [])
      .map((a) => Array.from(a))
      .filter((e) => e[0] === 'consent')
      .at(-1),
  )
  assert.equal(consent[2].analytics_storage, 'denied')
  assert.equal((await ctx.cookies()).filter((c) => /^_ga/.test(c.name)).length, 0, 'cookies removed')
  const queued = await p.evaluate(() => (window.dataLayer || []).length)
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  assert.equal(google.length, before, 'no request after withdrawing')
  assert.equal(
    await p.evaluate(() => (window.dataLayer || []).filter((a) => a[0] === 'event').length),
    0,
    'no events on the next page',
  )
  assert.ok(queued > 0)
  await ctx.close()
})

await test('T5 booking buttons carry the page context: sticky bar, menu, team card, article', async () => {
  const expect = [
    ['/italy', /destination=Italy/],
    ['/france', /destination=France/],
    ['/universities/sciences-po', /destination=France&university=Sciences(\+|%20)Po/],
    [
      '/universities/university-of-bologna',
      /destination=Italy&university=University(\+|%20)of(\+|%20)Bologna/,
    ],
    ['/scholarships', /topic=scholarships/],
    ['/universities/masters', /degree=Master/],
    [
      '/blog/eiffel-scholarship-france-for-pakistani-students',
      /destination=France&degree=Master.*topic=scholarships/,
    ],
  ]
  const phone = await ctxAt(390, { consent: true })
  const desk = await ctxAt(1440, { consent: true })
  for (const [path, re] of expect) {
    await phone.p.goto(BASE + path, { waitUntil: 'networkidle' })
    assert.match(
      await phone.p.locator('.bottom-bar a[href^="/contact"]').getAttribute('href'),
      re,
      `sticky ${path}`,
    )
    await desk.p.goto(BASE + path, { waitUntil: 'networkidle' })
    assert.match(
      await desk.p.locator('header a[href^="/contact"]').first().getAttribute('href'),
      re,
      `nav ${path}`,
    )
  }
  // The phone menu button too
  await phone.p.goto(BASE + '/italy', { waitUntil: 'networkidle' })
  await phone.p.getByRole('button', { name: 'Open menu' }).click()
  assert.match(
    await phone.p.locator('#mobile-menu a[href^="/contact"]').getAttribute('href'),
    /destination=Italy/,
  )
  // A choice from the home page never contradicts the page: Paris chosen, then the Italy page
  await phone.p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await phone.p.getByRole('button', { name: 'Paris' }).click()
  await phone.p.goto(BASE + '/italy', { waitUntil: 'networkidle' })
  const href = await phone.p.locator('.bottom-bar a[href^="/contact"]').getAttribute('href')
  assert.match(href, /destination=Italy/)
  assert.doesNotMatch(decodeURIComponent(href), /Sciences Po/)
  // The booking form opens with that context, and it can be changed
  await phone.p.locator('.bottom-bar a[href^="/contact"]').click()
  await phone.p.waitForURL(/\/contact/)
  assert.equal(await phone.p.locator('#booking-country').inputValue(), 'Italy')
  await phone.p.selectOption('#booking-country', 'France')
  assert.equal(await phone.p.locator('#booking-country').inputValue(), 'France')
  await phone.ctx.close()
  await desk.ctx.close()
})

await test('T6 all four forms: each message once, under its field, focus on the first problem', async () => {
  const { ctx, p } = await ctxAt(375, { consent: true, height: 812 })
  sent(p)
  // 1 booking: day and time first
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.locator('#slot-error').getByText('Please pick a day first.').waitFor()
  assert.equal(await p.evaluate(() => document.activeElement.closest('#day-group') !== null), true)
  await p.getByRole('radio', { name: 'Thursday 24 December 2026' }).click()
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.locator('#slot-error').getByText('Please pick a time.').waitFor()
  await p.getByRole('radio', { name: '10:00 am' }).click()
  await p.fill('#booking-phone', '0300 12')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.waitForTimeout(250)
  assert.equal(await p.locator('#booking-name-error').innerText(), 'Please add your name.')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'booking-name')
  assert.equal((await p.locator('#form-error').innerText()).trim(), '')
  assert.equal(await p.locator('#booking-phone').inputValue(), '0300 12', 'entry kept')
  await p.fill('#booking-name', 'Test Student')
  await p.getByRole('button', { name: 'Request this call time' }).click()
  await p.waitForTimeout(250)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'booking-phone')
  const msg = await p.locator('#booking-phone-error').innerText()
  assert.equal(await p.locator('main').getByText(msg, { exact: true }).count(), 1, 'shown once')
  assert.match(await p.locator('#booking-phone').getAttribute('aria-describedby'), /booking-phone-error/)
  // 2 profile form
  await p.goto(BASE + '/apply', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Continue' }).click()
  await p.waitForTimeout(250)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'country')
  for (const id of ['country', 'name', 'phone']) assert.ok(await p.locator(`#${id}-error`).count(), id)
  assert.equal((await p.locator('#form-error').innerText()).trim(), '')
  // 3 and 4: the Italy and France forms
  for (const which of ['italy', 'france']) {
    await p.goto(BASE + `/${which}`, { waitUntil: 'networkidle' })
    await p.fill(`#${which}-name`, 'Test Student')
    await p.fill(`#${which}-phone`, '00000000000')
    await p
      .locator(`#${which}-phone`)
      .locator('xpath=ancestor::form')
      .getByRole('button', { name: 'Request a call' })
      .click()
    await p.waitForTimeout(250)
    assert.equal(await p.evaluate(() => document.activeElement.id), `${which}-phone`)
    const m = await p.locator(`#${which}-phone-error`).innerText()
    assert.ok(m.length > 10)
    assert.equal(await p.locator('main').getByText(m, { exact: true }).count(), 1, `${which} once`)
    assert.equal(await p.locator(`#${which}-name`).inputValue(), 'Test Student')
  }
  await ctx.close()
})

await test('T7 DSU wording: timing, no "free", the waived case labelled', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  const planner = p.locator('.planner')
  await planner.locator('select').selectOption({ label: 'University of Bologna' })
  await planner.getByText('Master', { exact: true }).click()
  await planner.getByRole('switch').check()
  const t = await planner.innerText()
  assert.match(t, /With DSU and tuition waived/)
  assert.match(t, /paid in instalments/)
  assert.match(t, /assumes your university waives tuition/)
  assert.match(t, /not what the year costs/)
  assert.doesNotMatch(t, /Nothing more/)
  await ctx.close()
})

await test('T1 Émile Boutmy: not automatic, the financial information section, both deadlines', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/scholarships', { waitUntil: 'networkidle' })
  const card = p.locator('article.award', { hasText: 'Émile Boutmy' })
  await card.locator('summary').click()
  const t = await card.innerText()
  assert.match(t, /It is not automatic/)
  assert.match(t, /"Financial information" section/)
  assert.match(t, /13 January 2027/)
  assert.match(t, /18 October and 29 November 2026/)
  assert.match(t, /not the admission deadline/)
  const all = await p.locator('main').innerText()
  assert.doesNotMatch(all, /Considered automatically/)
  assert.doesNotMatch(all, /you should be considered/)
  await p.goto(BASE + '/universities/sciences-po', { waitUntil: 'networkidle' })
  assert.match(await p.locator('#scholarships').innerText(), /not automatic/)
  await ctx.close()
})

await test('founder profiles: new photo, guides, one identity in search data, links in', async () => {
  const { ctx, p } = await ctxAt(1280, { consent: true })
  await p.goto(BASE + '/team/kashan-nazeer', { waitUntil: 'networkidle' })
  assert.equal(await p.locator('h1').innerText(), 'Kashan Nazeer')
  const main = await p.locator('main').innerText()
  assert.match(main, /Co-founder and Consultant, VL Study Abroad/)
  assert.match(main, /What Kashan advises on[\s\S]*Student visa files/)
  const photo = p.locator('main img').first()
  assert.match(await photo.getAttribute('src'), /kashan-nazeer-vl-study-abroad-1200\.jpg$/)
  assert.match(await photo.getAttribute('alt'), /^Kashan Nazeer, co-founder and consultant/)
  assert.ok(await photo.evaluate((el) => el.complete && el.naturalWidth > 0), 'photo did not load')
  const guides = p.locator('.profile-guides a')
  assert.equal(await guides.count(), 7)
  const ld = await p.evaluate(() =>
    [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
      const d = JSON.parse(s.textContent)
      return d['@graph'] || [d]
    }),
  )
  const profile = ld.find((x) => x['@type'] === 'ProfilePage')
  const id = 'https://www.vlstudy.online/team/kashan-nazeer#person'
  assert.equal(profile.mainEntity['@id'], id)
  assert.deepEqual(profile.mainEntity.sameAs, ['https://www.linkedin.com/in/kashan-nazeer-a72475369'])
  assert.equal(profile.hasPart.length, 7)
  const crumbs = ld.find((x) => x['@type'] === 'BreadcrumbList').itemListElement.map((x) => x.name)
  assert.deepEqual(crumbs, ['Home', 'About Us', 'Kashan Nazeer'])
  // The same person under one of his guides and as the organisation's founder on About.
  await guides.first().click()
  await p.waitForURL(/\/blog\//)
  await p.locator('h1').waitFor()
  // The page's search data is swapped in just after it draws, so wait for it.
  const author = await (
    await p.waitForFunction(() => {
      for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
        const d = JSON.parse(s.textContent)
        for (const x of d['@graph'] || [d]) if (x['@type'] === 'BlogPosting') return x.author
      }
    })
  ).jsonValue()
  assert.equal(author['@id'], id)
  await p.getByRole('link', { name: 'More about Kashan' }).click()
  await p.waitForURL(/\/team\/kashan-nazeer$/)
  await p.goto(BASE + '/about', { waitUntil: 'networkidle' })
  const founders = await (
    await p.waitForFunction(() => {
      for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
        const d = JSON.parse(s.textContent)
        for (const x of d['@graph'] || []) if (x.founder?.[0]?.['@id']) return x.founder.map((f) => f['@id'])
      }
    })
  ).jsonValue()
  assert.ok(founders.includes(id))
  await p.getByRole('link', { name: 'Umer’s profile and guides' }).click()
  await p.waitForURL(/\/team\/umer-sattar$/)
  await p.locator('h1', { hasText: 'Umer Sattar' }).waitFor()
  assert.equal(await p.locator('.profile-guides a').count(), 5)
  await p.goto(BASE + '/team/nobody', { waitUntil: 'networkidle' })
  assert.match(await p.locator('h1').innerText(), /not|find|exist|404/i)
  await ctx.close()
})

await test('T12 every page and PDF answers, and no sideways scroll at 8 widths', async () => {
  const pages = await fetch(BASE + '/sitemap.xml')
    .then((r) => r.text())
    .then((x) =>
      [...x.matchAll(/<loc>https:\/\/www\.vlstudy\.online([^<]*)<\/loc>/g)].map((m) => m[1] || '/'),
    )
  const bad = []
  for (const path of pages) {
    const r = await fetch(BASE + path)
    if (r.status !== 200) bad.push(`${r.status} ${path}`)
  }
  for (const pdf of [
    'italy-student-visa-guide',
    'france-student-visa-guide',
    'scholarships-italy-france-guide',
  ]) {
    const r = await fetch(`${BASE}/guides/${pdf}.pdf`)
    if (r.status !== 200 || !(r.headers.get('content-type') || '').includes('pdf')) bad.push(`pdf ${pdf}`)
  }
  assert.deepEqual(bad, [])
  assert.ok(pages.length >= 37, `${pages.length} pages in the sitemap`)
  const wide = []
  for (const w of [320, 360, 375, 390, 430, 768, 1024, 1440]) {
    const { ctx, p } = await ctxAt(w, { consent: true })
    for (const path of [
      '/',
      '/italy',
      '/france',
      '/universities/sciences-po',
      '/scholarships',
      '/contact',
      '/apply',
      '/privacy',
    ]) {
      await p.goto(BASE + path, { waitUntil: 'domcontentloaded' })
      await p.waitForTimeout(150)
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 0) wide.push(`${w} ${path} +${over}px`)
    }
    await ctx.close()
  }
  assert.deepEqual(wide, [])
})

await b.close()
console.log(results.join('\n'))
console.log(
  errors.length ? `\nPAGE ERRORS:\n${[...new Set(errors)].slice(0, 12).join('\n')}` : '\nno page errors',
)
const failed = results.some((r) => r.startsWith('FAIL'))
console.log(failed ? '\nSOME FAILED' : '\nALL BROWSER CHECKS PASSED')
process.exitCode = failed ? 1 : 0
