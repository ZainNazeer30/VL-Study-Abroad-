// Browser checks for the UX and trust fixes of December 2026. The clock is fixed to 23 December 2026
// and the forms are mocked, so nothing real is sent. Build first, then run `npm run preview` in another
// window and `npm run check-ux`. BASE changes the address, PW_CHROME the browser.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const BASE = process.env.BASE || 'http://localhost:4173'
const b = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {})
const results = []
const errors = []
async function ctxAt(width, { consent = false, reduced = false } = {}) {
  const ctx = await b.newContext({
    viewport: { width, height: width > 700 ? 900 : 780 },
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
    results.push(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 3).join('\n     ')}`)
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

await test('home: France + Bachelor in the calendar gives no open round and keeps Sciences Po in the planner', async () => {
  // and then the planner says it has no tuition figure instead of a total
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'Paris' }).click()
  const cal = p.locator('#open-now')
  await cal.getByText('Bachelor', { exact: true }).click()
  await cal.getByText('France', { exact: true }).click()
  assert.match(await cal.innerText(), /No confirmed open round/)
  assert.match(
    await p.locator('.ticket').innerText(),
    /Bachelor applications[\s\S]*Dates pending confirmation/,
  )
  const planner = await p.locator('.planner').innerText()
  assert.match(planner, /Sciences Po, Bachelor/)
  assert.match(planner, /No tuition figure for this choice/)
  assert.doesNotMatch(
    planner,
    /€\d/.test(planner) && /One year costs/.test(planner) ? /One year costs/ : /^$/,
  )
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
  assert.match(await planner.innerText(), /Only if you win/)
  // Choosing Italy in the calendar clears Lyon and says why
  await p.locator('#open-now').getByText('Italy', { exact: true }).click()
  t = await planner.innerText()
  assert.match(t, /Université de Lyon is in France, so we cleared it/)
  assert.doesNotMatch(t, /Only if you win/)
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
await test('directory: France + Bachelor + open gives the honest empty state, Show all dates keeps the filters', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/universities', { waitUntil: 'networkidle' })
  await p.selectOption('#filter-country', 'France')
  await p.selectOption('#filter-level', 'Bachelor')
  await p.getByRole('button', { name: 'Open for applications now' }).click()
  assert.match(await p.locator('#uni-count').innerText(), /^0 universities/)
  await p.getByText('No confirmed open round matches your selection.').waitFor()
  await p.getByRole('button', { name: 'Show all dates' }).click()
  assert.equal(await p.locator('#filter-country').inputValue(), 'France')
  assert.equal(await p.locator('#filter-level').inputValue(), 'Bachelor')
  // Sorbonne, Grenoble, Lyon, Côte d'Azur and Sciences Po teach Bachelors in France
  assert.match(await p.locator('#uni-count').innerText(), /^5 universities/)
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
  assert.deepEqual(await names(), [
    'Politecnico di Torino',
    'Sapienza University of Rome',
    'Sciences Po',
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
  assert.match(proof, /Bachelor: Dates pending confirmation/)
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
  assert.match(await p.locator('#form-error').innerText(), /your name and a phone number/)
  assert.equal(await p.locator('#name').getAttribute('aria-invalid'), 'true')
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
  assert.match(await p.locator('main').innerText(), /contact you by voice call/)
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
  await p.getByText(/Request received:/).waitFor()
  assert.match(await main.innerText(), /not reserved yet/)
  assert.equal(body.method, 'Video call')
  assert.equal(body.university, 'Politecnico di Milano')
  await ctx.close()
})

// ---------- P1-01, P1-02, P1-04 ----------
await test('hero: counsellors, call and WhatsApp reachable without the city picker; links carry the choice', async () => {
  const { ctx, p } = await ctxAt(1440, { consent: true })
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  const intro = p.locator('.cities-intro')
  assert.match(await intro.innerText(), /Kashan Nazeer[\s\S]*Umer Sattar/)
  assert.match(await intro.innerText(), /Urdu available/)
  const call = intro.getByRole('link', { name: 'Book a free 30-minute call' })
  assert.equal(await call.getAttribute('href'), '/contact')
  const wa = await intro.getByRole('link', { name: 'Ask on WhatsApp' }).getAttribute('href')
  assert.match(wa, /^https:\/\/wa\.me\/923215208625\?text=/)
  await p.getByRole('button', { name: 'Paris' }).click()
  assert.equal(
    await call.getAttribute('href'),
    '/contact?destination=France&university=Sciences+Po&intake=Sep+2027',
  )
  const wa2 = decodeURIComponent(
    await intro.getByRole('link', { name: 'Ask on WhatsApp' }).getAttribute('href'),
  )
  assert.match(wa2, /at Sciences Po for September 2027/)
  assert.doesNotMatch(wa2, /marks/)
  const box = await call.boundingBox()
  assert.ok(box.y + box.height < 900, 'call button in the first screen')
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
    await p.getByRole('button', { name: 'No thanks' }).click()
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

await b.close()
console.log(results.join('\n'))
console.log(
  errors.length ? `\nPAGE ERRORS:\n${[...new Set(errors)].slice(0, 12).join('\n')}` : '\nno page errors',
)
const failed = results.some((r) => r.startsWith('FAIL'))
console.log(failed ? '\nSOME FAILED' : '\nALL BROWSER CHECKS PASSED')
process.exitCode = failed ? 1 : 0
