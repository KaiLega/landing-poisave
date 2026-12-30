import { expect, test } from '@playwright/test'

const storageKey = 'poisave_contrast'
const names = {
  en: 'High contrast',
  fr: 'Contraste élevé',
  it: 'Contrasto elevato',
  de: 'Hoher Kontrast',
  es: 'Alto contraste',
}

test.beforeEach(async ({ context, baseURL }) => {
  const origin = new URL(baseURL).origin
  await context.route('**/*', route => {
    return new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  })
})

async function open(page, path = '/', saveConsent = true) {
  if (saveConsent) await page.addInitScript(() => localStorage.setItem('poisave_cookie_consent', 'declined'))
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#root:not([data-prerendered]) h1')).toBeVisible()
}

async function reset(page) {
  await page.evaluate(key => localStorage.removeItem(key), storageKey)
  await page.reload({ waitUntil: 'domcontentloaded' })
}

async function expectReadableToggle(toggle) {
  const ratio = await toggle.evaluate(element => {
    const luminance = color => {
      const channels = color.match(/\d+/g).slice(0, 3).map(Number)
      return channels.reduce((sum, channel, index) => {
        const s = channel / 255
        return sum + [0.2126, 0.7152, 0.0722][index] * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
      }, 0)
    }
    const { color, backgroundColor } = getComputedStyle(element)
    const fg = luminance(color)
    const bg = luminance(backgroundColor)
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
  })
  expect(ratio).toBeGreaterThanOrEqual(4.5)
  const box = await toggle.boundingBox()
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
}

test('G174 switch is readable in both modes and preserves current page and form state', async ({ page }) => {
  await open(page)
  await reset(page)
  const toggle = page.getByRole('button', { name: names.en })
  const hero = page.locator('.hero-seven')
  const downloadBanner = page.locator('.banner-cta')
  const faq = page.locator('.faq-section')
  const premium = page.locator('.plan-card--featured')
  const field = page.locator('.contact-form input[name="name"]')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(hero).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(hero).toHaveCSS('background-image', /^url\(/)
  await expect(downloadBanner).toHaveCSS('background-position', '50% 50%')
  await expect(downloadBanner).toHaveCSS('animation-name', 'none')
  await expect(faq).toHaveCSS('background-position', '50% 50%')
  await expect(faq).toHaveCSS('animation-name', 'none')
  await expect(faq.locator('.section-kicker')).toHaveCSS('border-top-color', 'rgba(255, 255, 255, 0.24)')
  await expect(premium).toHaveCSS('background-image', /rgba\(34, 19, 72, 0\.82\)/)
  await expectReadableToggle(toggle)
  const contents = await page.locator('main').innerText()
  const actions = await page.locator('main a').evaluateAll(links => links.map(link => link.getAttribute('href')))
  await field.fill('Contrast test draft')
  await page.keyboard.press('Tab')
  await toggle.focus()
  await expect(toggle).toHaveCSS('outline-width', '3px')
  await page.keyboard.press('Space')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
  await expect(hero).toHaveCSS('background-color', 'rgb(38, 23, 71)')
  await expect(hero).toHaveCSS('background-image', /^linear-gradient/)
  await expect(downloadBanner).toHaveCSS('background-position', '0% 0%')
  await expect(faq).toHaveCSS('background-position', '0% 0%')
  await expect(faq.locator('.section-kicker')).toHaveCSS('border-top-color', 'rgb(205, 189, 247)')
  await expect(premium).toHaveCSS('background-image', /rgb\(34, 19, 72\)/)
  await expectReadableToggle(toggle)
  await expect(field).toHaveValue('Contrast test draft')
  expect(await page.locator('main').innerText()).toBe(contents)
  expect(await page.locator('main a').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(actions)
  await page.keyboard.press('Enter')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(hero).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(hero).toHaveCSS('background-image', /^url\(/)
})

test('section gradients run once for five seconds and stay still in High Contrast', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference', contrast: 'no-preference', forcedColors: 'none' })
  await open(page)
  await reset(page)
  const sections = page.locator('.banner-cta, .faq-section')

  for (const section of await sections.all()) {
    await expect(section).toHaveCSS('animation-name', 'none')
    await section.scrollIntoViewIfNeeded()
    await expect(section).toHaveCSS('animation-name', 'section-gradient-sweep')
    const timing = await section.evaluate(element => {
      const animation = element.getAnimations()[0]
      const { duration, iterations, endTime } = animation.effect.getComputedTiming()
      animation.finish()
      return { duration, iterations, endTime }
    })
    expect(timing).toEqual({ duration: 5000, iterations: 1, endTime: 5000 })
    await expect(section).not.toHaveAttribute('data-gradient-sweep', 'true')
    await expect(section).toHaveCSS('background-position', '50% 50%')
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await section.scrollIntoViewIfNeeded()
    await expect(section).toHaveCSS('animation-name', 'none')
  }

  await page.getByRole('button', { name: names.en }).click()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
  for (const section of await sections.all()) {
    await section.scrollIntoViewIfNeeded()
    await expect(section).toHaveCSS('animation-name', 'none')
    await expect(section).toHaveCSS('background-position', '0% 0%')
  }
})

test('C29 choice persists through legal navigation and all five language selections', async ({ page }) => {
  test.setTimeout(90_000)
  await open(page)
  await reset(page)
  await page.getByRole('button', { name: names.en }).click()
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
  await page.locator('footer').getByRole('link', { name: 'Terms of Use' }).click()
  await expect(page).toHaveURL(/#\/terms-of-use$/)
  for (const code of ['fr', 'it', 'de', 'es', 'en']) {
    const menu = page.locator('.mobile-menu-button')
    if (await menu.isVisible()) await menu.click()
    await page.locator('header .language-selector__button:visible').click()
    await page.locator(`header .language-selector__option[lang="${code}"]:visible`).click()
    await expect(page).toHaveURL(/#\/terms-of-use$/)
    await expect(page.locator('html')).toHaveAttribute('lang', code)
    await expect(page.getByRole('button', { name: names[code] })).toHaveAttribute('aria-pressed', 'true')
  }
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('button', { name: names.en })).toHaveAttribute('aria-pressed', 'true')
  for (const path of ['/404.html', '/p/AbCdEf123456']) {
    await open(page, path)
    await expect(page.getByRole('button', { name: names.it })).toHaveAttribute('aria-pressed', 'true')
  }
})

test('system contrast is followed until an explicit choice and forced colors remains enabled', async ({ page }) => {
  test.setTimeout(60_000)
  await page.emulateMedia({ contrast: 'more' })
  await open(page)
  await reset(page)
  const toggle = page.getByRole('button', { name: names.en })
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBeNull()
  await page.emulateMedia({ contrast: 'no-preference' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false', { timeout: 15_000 })
  await page.emulateMedia({ contrast: 'more' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await page.emulateMedia({ forcedColors: 'active' })
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true)
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.focus()
  await page.keyboard.press('Space')
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(toggle).toHaveCSS('border-top-style', 'double')
  await expect(toggle).toBeFocused()
})

test('first-visit cookie dialog offers the same switch inside its keyboard focus boundary', async ({ page }) => {
  await open(page, '/', false)
  const dialog = page.getByRole('dialog')
  const toggle = dialog.getByRole('button', { name: names.en })
  const policy = dialog.getByRole('link', { name: /cookie policy/i })
  await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused()
  const initial = await toggle.getAttribute('aria-pressed')
  await page.keyboard.press('Tab')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveCSS('outline-width', '3px')
  await page.keyboard.press('Tab')
  await expect(policy).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-pressed', initial === 'true' ? 'false' : 'true')
  await expect(toggle).toBeFocused()
  await expectReadableToggle(toggle)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  const headerToggle = page.getByRole('button', { name: names.en })
  await expect(headerToggle).toHaveAttribute('aria-pressed', initial === 'true' ? 'false' : 'true')
  await headerToggle.click()
  await page.getByRole('button', { name: 'Cookie settings' }).click()
  await expect(toggle).toHaveAttribute('aria-pressed', initial)
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(initial === 'true' ? 'high' : 'standard')
})

test('cookie title, contrast control and policy fit in all five locales', async ({ page }) => {
  test.setTimeout(60_000)
  for (const [locale, label] of Object.entries(names)) {
    await open(page, locale === 'en' ? '/' : `/${locale}/`, false)
    const dialog = page.getByRole('dialog')
    const toggle = dialog.getByRole('button', { name: label })
    await expect(toggle).toBeVisible()
    await page.addStyleTag({ content: 'dialog * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }' })
    const { header, heading, button, policy } = await dialog.locator('.cookie-dialog__header').evaluate(async element => {
      await document.fonts.ready
      return {
        header: element.getBoundingClientRect().toJSON(),
        heading: element.querySelector('h2').getBoundingClientRect().toJSON(),
        button: element.querySelector('button').getBoundingClientRect().toJSON(),
        policy: element.querySelector('a').getBoundingClientRect().toJSON(),
      }
    })
    expect(policy.y, locale).toBeGreaterThanOrEqual(heading.y + heading.height - 1)
    expect(Math.abs(policy.x - heading.x), locale).toBeLessThan(1)
    expect(policy.x + policy.width, locale).toBeLessThanOrEqual(header.x + header.width + 1)
    expect(button.x + button.width, locale).toBeLessThanOrEqual(header.x + header.width + 1)
    if (page.viewportSize().width >= 640) {
      expect(button.x, locale).toBeGreaterThanOrEqual(heading.x + heading.width)
      expect(Math.abs(button.x + button.width - header.x - header.width), locale).toBeLessThan(1)
      expect(button.y, locale).toBeLessThan(heading.y + heading.height)
      expect(button.y + button.height, locale).toBeGreaterThan(heading.y)
    } else {
      expect(button.y, locale).toBeGreaterThanOrEqual(heading.y + heading.height - 1)
      expect(policy.y, locale).toBeGreaterThanOrEqual(button.y + button.height - 1)
    }
    await expectReadableToggle(toggle)
  }
})
