import { chromium } from '@playwright/test'
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import { preview } from 'vite'
import { createContrastReview } from './contrast-review.mjs'

const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']
const locales = ['en', 'fr', 'it', 'de', 'es']
const legalRoutes = ['privacy-policy', 'terms-of-use', 'cookie-policy', 'delete-account']
const widths = [1440, 320]
const consentKey = 'poisave_cookie_consent'
const theme = process.env.AUDIT_THEME === 'high' ? 'high' : 'standard'
const sharedPinPath = '/p/AbCdEf123456'

function localizedPath(language, route = '') {
  const root = language === 'en' ? '/' : `/${language}/`
  return route ? `${root}#/${route}` : root
}

const server = process.env.AUDIT_ORIGIN ? null : await preview({
  build: { outDir: process.env.AUDIT_BUILD_DIR ?? 'dist' },
  preview: { host: '127.0.0.1', port: 4175 },
})
const origin = server ? `http://127.0.0.1:${server.httpServer.address().port}` : new URL(process.env.AUDIT_ORIGIN).origin
const results = []
const contrast = process.env.AUDIT_CONTRAST_REVIEW ? createContrastReview() : null
let browser

try {
  browser = await chromium.launch({ executablePath: process.env.AUDIT_CHROME_PATH })
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width === 320 ? 720 : 900 },
      isMobile: width === 320,
      hasTouch: width === 320,
      reducedMotion: 'reduce',
      storageState: {
        cookies: [],
        origins: [{ origin, localStorage: [{ name: 'poisave_contrast', value: theme }] }],
      },
    })
    let shareOutcome = 200
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.pathname.endsWith('/resolveSharedPin')) {
        await route.fulfill({
          status: shareOutcome,
          headers: { 'Access-Control-Allow-Origin': '*' },
          json: {
            ok: true,
            pin: { title: 'Test location', categoryId: 'restaurant', coord: { latitude: 41.9, longitude: 12.5 }, address: 'Via di prova 1' },
            expiresAt: '2099-12-01T12:00:00Z',
          },
        })
      } else if (url.origin === origin) await route.continue()
      else await route.abort()
    })
    const page = await context.newPage()

    async function open(path, language, consent = 'declined') {
      const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
      if (response && !response.ok() && response.status() !== 404) throw new Error(`${path}: HTTP ${response.status()}`)
      const previous = await page.evaluate((key) => localStorage.getItem(key), consentKey)
      if (previous !== consent) {
        await page.evaluate(([key, value]) => {
          if (value === null) localStorage.removeItem(key)
          else localStorage.setItem(key, value)
        }, [consentKey, consent])
        await page.reload({ waitUntil: 'domcontentloaded' })
      }
      await page.locator('#root:not([data-prerendered]) h1').waitFor()
      await page.waitForFunction((lang) => document.documentElement.lang === lang, language)
      if (theme === 'high' || await page.locator('.contrast-toggle').count()) {
        await page.waitForFunction((theme) => document.documentElement.dataset.contrast === theme, theme)
      }
      await page.addScriptTag({ path: axePath })
    }

    async function scan(path, state) {
      const result = await page.evaluate(async (rules) => {
        const result = await window.axe.run({ runOnly: { type: 'tag', values: rules } })
        return {
          violations: result.violations.map(({ id, impact, nodes }) => ({
            id, impact, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
          })),
          incomplete: result.incomplete.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
          passedRules: result.passes.length,
        }
      }, tags)
      results.push({ width, path, state, ...result })
      if (contrast) {
        await contrast.collect(page, results.at(-1))
        if (results.length % 10 === 0) console.log(`Contrast review: ${results.length} scans processed`)
      }
    }

    for (const language of locales) {
      for (const route of ['', ...legalRoutes]) {
        const path = localizedPath(language, route)
        await open(path, language)
        await scan(path, 'default')
      }

      const home = localizedPath(language)
      await open(home, language, null)
      await page.getByRole('dialog').waitFor()
      await scan(home, 'cookie banner')
      await page.getByRole('dialog').locator('button[aria-expanded]').click()
      await scan(home, 'cookie preferences')

      await open(home, language)
      await page.locator('.cookie-badge').waitFor()
      if (width === 320) {
        await page.locator('.mobile-menu-button').click()
        await scan(home, 'mobile navigation')
        await page.locator('.mobile-nav .language-selector__button').click()
      } else {
        await page.locator('header .language-selector__button').first().click()
      }
      await scan(home, 'language selector')
    }

    for (const path of ['/404.html', '/p/invalid', sharedPinPath]) {
      await open(path, 'it')
      await scan(path, 'default')
    }
    for (const [status, state, selector] of [
      [503, 'resolver error', '.share-pin-status'],
      [410, 'expired link', '#expired-link-title'],
      [200, 'resolved link', '#resolved-pin-title'],
    ]) {
      shareOutcome = status
      await open(sharedPinPath, 'it')
      await page.locator('.share-pin-view-button').click()
      await page.locator(selector).waitFor()
      await scan(sharedPinPath, state)
    }

    await context.close()
  }
} finally {
  await browser?.close()
  if (server) await new Promise((resolve) => server.httpServer.close(resolve))
  const summary = results.reduce((totals, row) => {
    for (const rule of row.violations) {
      totals[rule.id] = (totals[rule.id] ?? 0) + rule.nodes.length
    }
    return totals
  }, {})
  console.log(JSON.stringify({ cases: results.length, summary }, null, 2))
  if (process.env.AUDIT_RESULTS) await writeFile(process.env.AUDIT_RESULTS, JSON.stringify(results, null, 2))
  if (contrast) {
    const review = contrast.summary()
    await writeFile(process.env.AUDIT_CONTRAST_REVIEW, JSON.stringify(review, null, 2))
    console.log(JSON.stringify({
      occurrences: review.occurrences, distinctSelectors: review.distinctSelectors, groups: review.groups.length,
      unclassifiedSelectors: review.unclassified.length, screenshotFailures: review.screenshotFailures.length,
    }))
  }
}

if (results.some(({ violations }) => violations.length) && !process.env.AUDIT_BASELINE) process.exitCode = 1
