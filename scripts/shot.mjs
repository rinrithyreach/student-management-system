import puppeteer from 'puppeteer-core'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const BASE = 'http://localhost:5173'

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--window-size=1280,900'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 900 })

const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()) })
page.on('pageerror', (e) => errors.push('PAGEERR: ' + e.message))

const clickByText = (text) =>
  page.evaluate((t) => {
    const b = [...document.querySelectorAll('button, a')].find((x) => x.textContent.trim().includes(t))
    if (!b) throw new Error('no button: ' + t)
    b.click()
  }, text)

async function openModalShot(url, openText, file) {
  await page.goto(BASE + url, { waitUntil: 'networkidle0' })
  await clickByText(openText)
  await page.waitForSelector('.modal-content', { timeout: 3000 })
  await new Promise((r) => setTimeout(r, 250))
  const bg = await page.evaluate(
    () => getComputedStyle(document.querySelector('.modal-content')).backgroundColor,
  )
  await page.screenshot({ path: 'scripts/' + file })
  console.log(`${file.padEnd(22)} modal-content bg = ${bg}`)
  // close
  await page.evaluate(() => {
    const b = document.querySelector('.modal .btn-close')
    if (b) b.click()
  })
  await new Promise((r) => setTimeout(r, 150))
}

await page.goto(BASE + '/login', { waitUntil: 'networkidle0' })
await page.evaluate(() => localStorage.clear())
await page.goto(BASE + '/login', { waitUntil: 'networkidle0' })
await page.type('input[type=email]', 'admin@sms.edu')
await page.type('input[type=password]', 'admin123')
await page.click('button[type=submit]')
await page.waitForFunction(() => location.pathname.startsWith('/admin'), { timeout: 5000 })

await openModalShot('/admin/users', 'Add User', 'users-create.png')
await openModalShot('/admin/users', 'Edit', 'users-edit.png')
await openModalShot('/admin/subjects', 'Create Subject', 'subjects-create.png')
await openModalShot('/admin/subjects', 'Edit', 'subjects-edit.png')
await openModalShot('/admin/classes', 'Create Class', 'classes-create.png')
await openModalShot('/admin/classes', 'Edit', 'classes-edit.png')

console.log('--- ERRORS:', errors.length, '---')
errors.forEach((e) => console.log(e))
await browser.close()
