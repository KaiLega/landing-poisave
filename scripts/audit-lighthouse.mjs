import { launch } from 'chrome-launcher'
import lighthouse from 'lighthouse'
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { preview } from 'vite'

const server = process.env.AUDIT_ORIGIN ? null : await preview({
  build: { outDir: process.env.AUDIT_BUILD_DIR ?? 'dist' },
  preview: { host: '127.0.0.1', port: 4176 },
})
const origin = server ? `http://127.0.0.1:${server.httpServer.address().port}` : new URL(process.env.AUDIT_ORIGIN).origin
const routes = [
  '/', '/fr/', '/it/', '/de/', '/es/',
  '/fr/#/privacy-policy', '/es/#/terms-of-use', '/de/#/cookie-policy', '/#/delete-account',
  '/404.html', '/p/AbCdEf123456',
]
const results = []
let chrome

try {
  chrome = await launch({
    chromePath: process.env.AUDIT_CHROME_PATH,
    chromeFlags: ['--headless=new', '--disable-gpu', `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE ${new URL(origin).hostname}`],
  })
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`)
  const context = browser.contexts()[0]
  const page = await context.newPage()
  const setupUrl = origin + '/__accessibility_audit_setup'
  await page.route(setupUrl, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Accessibility audit setup</title>' }))
  await page.goto(setupUrl, { waitUntil: 'domcontentloaded' })
  await page.evaluate((theme) => {
    localStorage.setItem('poisave_cookie_consent', 'declined')
    localStorage.setItem('poisave_contrast', theme)
  }, process.env.AUDIT_THEME === 'high' ? 'high' : 'standard')
  await page.close()

  for (const formFactor of ['desktop', 'mobile']) {
    for (const path of routes) {
      const { lhr } = await lighthouse(origin + path, {
        port: chrome.port,
        onlyCategories: ['accessibility'],
        formFactor,
        screenEmulation: formFactor === 'desktop'
          ? { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false }
          : { mobile: true, width: 390, height: 844, deviceScaleFactor: 2, disabled: false },
        disableStorageReset: true,
        throttlingMethod: 'provided',
        logLevel: 'error',
      })
      if (lhr.runtimeError) {
        results.push({ path, formFactor, score: null, runtimeError: lhr.runtimeError.message })
        continue
      }
      const score = lhr.categories.accessibility.score
      const failures = Object.values(lhr.audits).filter(({ score }) => score === 0).map(({ id }) => id)
      results.push({ path, formFactor, score, failures })
    }
  }
} finally {
  await chrome?.kill()
  if (server) await new Promise((resolve) => server.httpServer.close(resolve))
  console.log(JSON.stringify(results, null, 2))
  if (process.env.AUDIT_RESULTS) await writeFile(process.env.AUDIT_RESULTS, JSON.stringify(results, null, 2))
}
