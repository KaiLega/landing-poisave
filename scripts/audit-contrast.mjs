import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { preview } from 'vite'

const server = process.env.AUDIT_ORIGIN ? null : await preview({
  build: { outDir: process.env.AUDIT_BUILD_DIR ?? 'dist' },
  preview: { host: '127.0.0.1', port: 4179 },
})
const origin = server ? `http://127.0.0.1:${server.httpServer.address().port}` : new URL(process.env.AUDIT_ORIGIN).origin
const sharePath = '/p/AbCdEf123456'
const scope = process.env.AUDIT_CONTRAST_SCOPE ?? 'home'
const theme = process.env.AUDIT_THEME === 'high' ? 'high' : 'standard'
const mapTargets = [
  ['Map showcase label', '.goal-band__content > .section-kicker'],
  ['Map showcase title', '.goal-band__content > .heading'],
  ['Map showcase copy', '.goal-band__content > .section-lead'],
]
const targets = scope === 'share' ? [
  ['Shared-place privacy notice', '.share-pin-privacy-note'],
] : scope === 'language' ? [
  ['Header language option', 'header .language-selector__option[lang="es"] span'],
] : scope === 'french-hero' ? [
  ['French hero copy', '.hero-text'],
] : scope === 'legal' ? [
  ['Terms of use body', '.legal-document > .space-y-3:nth-child(4) > p'],
] : scope === 'map' ? mapTargets : [
  ['Header action', '.header-cta'],
  ['Hero title', '.hero-title'],
  ['Hero copy', '.hero-text'],
  ['Hero label', '.hero-floating-card--bottom span'],
  ['Banner text', '.banner-cta__description'],
  ['Banner label', '.banner-cta__eyebrow'],
  ['Premium promotion', '.plan-card--featured .plan-card__topline'],
  ['Premium price label', '.plan-card--featured .plan-card__price-term'],
  ['Premium price discount', '.plan-card--featured .plan-card__price-original'],
  ['FAQ question', '.faq-card__question'],
  ['FAQ answer', '.faq-card__answer:not([hidden])'],
  ['Contact placeholder', 'input[name="email"]', '::placeholder'],
  ['Contact name placeholder', 'input[name="name"]', '::placeholder'],
  ['Contact message placeholder', 'textarea[name="message"]', '::placeholder'],
  ...mapTargets,
]

let browser
const results = []
try {
  browser = await chromium.launch({ executablePath: process.env.AUDIT_CHROME_PATH })
  for (const width of scope === 'language' ? [1440] : [1440, 320]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce',
    })
    await context.addInitScript((theme) => {
      localStorage.setItem('poisave_cookie_consent', 'declined')
      localStorage.setItem('poisave_contrast', theme)
    }, theme)
    await context.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
    const page = await context.newPage()
    const path = {
      share: sharePath, 'french-hero': '/fr/', legal: '/#/terms-of-use',
    }[scope] ?? '/'
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
    await page.locator('#root:not([data-prerendered]) h1').waitFor()
    await page.evaluate(async () => { await document.fonts.ready })
    if (scope === 'language') await page.locator('header .language-selector__button:visible').click()
    await page.addStyleTag({ content: `
      [data-audit-hide-text], [data-audit-hide-text] * {
        -webkit-text-fill-color: transparent !important;
        text-shadow: none !important;
      }
      [data-audit-hide-text]::placeholder { -webkit-text-fill-color: transparent !important; }
      [data-audit-hide-element] { visibility: hidden !important; }
    ` })
    for (const [label, selector, pseudo] of targets) {
      const target = page.locator(selector).first()
      const sample = await target.evaluate(async (element, pseudo) => {
        element.scrollIntoView({ block: 'center', behavior: 'instant' })
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const style = getComputedStyle(element, pseudo)
        const color = (style.color.match(/[\d.]+/g) ?? []).map(Number)
        const opacity = Number(style.opacity)
        const threshold = parseFloat(style.fontSize) >= (Number(style.fontWeight) >= 700 ? 18.6667 : 24) ? 3 : 4.5
        const range = document.createRange()
        range.selectNodeContents(element)
        const rectangles = pseudo ? [element.getBoundingClientRect()] : Array.from(range.getClientRects())
        const bounds = element.getBoundingClientRect()
        const boxes = rectangles.map(({ left, top, right, bottom }) => {
          // Font metrics can extend beyond a line box and into adjacent labels.
          const insetX = pseudo ? 18 : 1
          const insetY = pseudo ? 14 : 1
          const x = Math.max(left, bounds.left) + insetX
          const y = Math.max(top, bounds.top) + insetY
          return {
            x, y, width: Math.min(right, bounds.right) - insetX - x,
            height: Math.min(bottom, bounds.bottom) - insetY - y,
          }
        }).filter(({ width, height }) => width > 1 && height > 1)
        element.setAttribute('data-audit-hide-text', '')
        if (element.matches('.hero-text, .goal-band__content > .heading, .goal-band__content > .section-lead')) {
          element.setAttribute('data-audit-hide-element', '')
        }
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return { color, opacity, threshold, boxes }
      }, pseudo ?? null)
      const png = await page.screenshot()
      const ratio = await page.evaluate(async ({ pixels, sample }) => {
        const bytes = Uint8Array.from(atob(pixels), (code) => code.charCodeAt(0))
        const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
        const canvas = new OffscreenCanvas(image.width, image.height)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0)
        const data = ctx.getImageData(0, 0, image.width, image.height).data
        const luminance = (rgb) => rgb.map((value) => {
          const channel = value / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0)
        let minimum = Infinity
        for (const { x, y, width, height } of sample.boxes) {
          for (let py = Math.max(0, Math.ceil(y)); py < Math.min(image.height, y + height); py += 2) {
            for (let px = Math.max(0, Math.ceil(x)); px < Math.min(image.width, x + width); px += 2) {
              const start = (py * image.width + px) * 4
              const bg = Array.from(data.subarray(start, start + 3))
              const alpha = (sample.color[3] ?? 1) * sample.opacity
              const fg = bg.map((channel, index) => channel * (1 - alpha) + sample.color[index] * alpha)
              const values = [luminance(bg), luminance(fg)].sort((a, b) => a - b)
              minimum = Math.min(minimum, (values[1] + 0.05) / (values[0] + 0.05))
            }
          }
        }
        return Number.isFinite(minimum) ? Number(minimum.toFixed(2)) : null
      }, { pixels: png.toString('base64'), sample })
      await target.evaluate((element) => {
        element.removeAttribute('data-audit-hide-text')
        element.removeAttribute('data-audit-hide-element')
      })
      results.push({ width, label, ratio, threshold: sample.threshold })
    }
    await context.close()
  }
} finally {
  await browser?.close()
  if (server) await new Promise((resolve) => server.httpServer.close(resolve))
  console.table(results)
  if (process.env.AUDIT_RESULTS) await writeFile(process.env.AUDIT_RESULTS, JSON.stringify(results, null, 2))
}
