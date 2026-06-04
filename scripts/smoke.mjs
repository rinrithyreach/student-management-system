import puppeteer from 'puppeteer-core'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = 'http://localhost:5173'
const errors = []

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox'],
})
const page = await browser.newPage()

page.on('console', (m) => {
  if (m.type() === 'error') errors.push('CONSOLE ERROR: ' + m.text())
})
page.on('pageerror', (e) => errors.push('PAGE ERROR: ' + e.message))
page.on('requestfailed', (r) => errors.push('REQ FAILED: ' + r.url() + ' ' + r.failure()?.errorText))

async function step(label, fn) {
  try {
    await fn()
    console.log('OK  -', label)
  } catch (e) {
    console.log('FAIL-', label, '::', e.message)
    errors.push('STEP FAIL [' + label + ']: ' + e.message)
  }
}

// Start clean.
await page.goto(BASE + '/login', { waitUntil: 'networkidle0' })
await page.evaluate(() => localStorage.clear())
await page.goto(BASE + '/login', { waitUntil: 'networkidle0' })

await step('login as admin', async () => {
  await page.type('input[type=email]', 'admin@sms.edu')
  await page.type('input[type=password]', 'admin123')
  await page.click('button[type=submit]')
  await page.waitForFunction(() => location.pathname.startsWith('/admin'), { timeout: 5000 })
})

await step('open Subjects page', async () => {
  await page.goto(BASE + '/admin/subjects', { waitUntil: 'networkidle0' })
})

await step('open Create Subject modal', async () => {
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Create Subject'))
    btn.click()
  })
  await page.waitForSelector('.modal-content', { timeout: 3000 })
})

await step('fill + submit Create Subject', async () => {
  const inputs = await page.$$('.modal-content input')
  await inputs[0].type('PHY101')
  await inputs[1].type('Physics')
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.modal-content button')].find((x) => x.textContent.trim() === 'Save')
    b.click()
  })
  await page.waitForFunction(
    () => [...document.querySelectorAll('td')].some((t) => t.textContent.includes('Physics')),
    { timeout: 3000 },
  )
})

await step('create a class', async () => {
  await page.goto(BASE + '/admin/classes', { waitUntil: 'networkidle0' })
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Create Class'))
    btn.click()
  })
  await page.waitForSelector('.modal-content', { timeout: 3000 })
  await page.type('.modal-content input', 'Physics - 11B')
  // tick first student checkbox if present
  const cb = await page.$('.modal-content input[type=checkbox]')
  if (cb) await cb.click()
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.modal-content button')].find((x) => x.textContent.trim() === 'Save')
    b.click()
  })
  await page.waitForFunction(
    () => [...document.querySelectorAll('td')].some((t) => t.textContent.includes('Physics - 11B')),
    { timeout: 3000 },
  )
})

await step('add a user', async () => {
  await page.goto(BASE + '/admin/users', { waitUntil: 'networkidle0' })
  await page.evaluate(() => {
    ;[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Add User')).click()
  })
  await page.waitForSelector('.modal-content', { timeout: 3000 })
  const ins = await page.$$('.modal-content input')
  await ins[0].type('Test Student')
  await ins[1].type('teststudent@sms.edu')
  await ins[2].type('pass123')
  await page.evaluate(() => {
    ;[...document.querySelectorAll('.modal-content button')].find((x) => x.textContent.trim() === 'Save').click()
  })
  await page.waitForFunction(
    () => [...document.querySelectorAll('td')].some((t) => t.textContent.includes('teststudent@sms.edu')),
    { timeout: 3000 },
  )
})

await step('logout (the null-render race)', async () => {
  await page.evaluate(() => {
    ;[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Log out').click()
  })
  await page.waitForFunction(() => location.pathname === '/login', { timeout: 5000 })
})

console.log('\n==== ERRORS CAPTURED:', errors.length, '====')
errors.forEach((e) => console.log(' - ' + e))

await browser.close()
process.exit(errors.length ? 1 : 0)
