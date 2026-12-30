import { chromium, expect, test } from '@playwright/test'
import { spawn } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const origin = process.env.AUDIT_ORIGIN ? new URL(process.env.AUDIT_ORIGIN).origin : `http://127.0.0.1:${process.env.AUDIT_PORT ?? 4177}`
const languages = ['en', 'fr', 'it', 'de', 'es']
const pages = ['', 'privacy-policy', 'terms-of-use', 'cookie-policy', 'delete-account']
const textSpacing = `
  * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
  p { margin-bottom: 2em !important; }
`

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url())
    return url.origin === origin ? route.continue() : route.abort()
  })
})

async function open(page, path = '/', saveConsent = true) {
  if (saveConsent) await page.addInitScript(() => localStorage.setItem('poisave_cookie_consent', 'declined'))
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#root:not([data-prerendered]) h1')).toBeVisible()
}

test('skip link moves focus to main without changing the route or navigating to another hash', async ({ page }) => {
  await open(page, '/fr/#/privacy-policy')
  const url = page.url()
  await page.keyboard.press('Shift+Tab')
  const skipLink = page.locator('.skip-link')
  await skipLink.focus()
  await expect(skipLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveURL(url)
})

test('Before/After exposes a visible keyboard focus ring and single-click endpoints', async ({ page }) => {
  await open(page)
  const slider = page.getByRole('slider')
  const handle = page.locator('.before-after__handle')
  const shadow = () => handle.evaluate(element => getComputedStyle(element, '::before').backgroundImage)
  await slider.focus()
  await expect(slider).toBeFocused()
  await expect(page.locator('.before-after')).toHaveCSS('outline-style', 'solid')
  expect(await shadow()).toMatch(/^linear-gradient\((90deg|to right),/)
  await page.keyboard.press('Home')
  await expect(slider).toHaveValue('0')
  expect(await shadow()).toBe('none')
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveValue('1')
  expect(await shadow()).toMatch(/^linear-gradient\((90deg|to right),/)
  await page.getByRole('button', { name: 'Show before' }).click()
  await expect(slider).toHaveValue('0')
  expect(await shadow()).toBe('none')
  await page.getByRole('button', { name: 'Show after' }).click()
  await expect(slider).toHaveValue('100')
  expect(await shadow()).toBe('none')
})

test('Before/After moves the divider and image edge together during a drag', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page)
  const slider = page.getByRole('slider')
  await slider.scrollIntoViewIfNeeded()
  const { x, y, width, height } = await slider.boundingBox()
  const centerY = y + height / 2

  await page.mouse.move(x + width / 2, centerY)
  await page.mouse.down()
  for (const fraction of [0.2, 0.8, 0.35]) {
    await page.mouse.move(x + width * fraction, centerY)
    const position = await slider.evaluate((range) => {
      const { left, width } = range.getBoundingClientRect()
      const handle = range.parentElement.querySelector('.before-after__handle')
      const after = range.parentElement.querySelector('.before-after__layer--after')
      const divider = handle.getBoundingClientRect()
      const rightInset = getComputedStyle(after).clipPath.match(/inset\(0px ([\d.]+)%/)
      return {
        range: range.valueAsNumber,
        divider: (divider.left + divider.width / 2 - left) / width * 100,
        imageEdge: rightInset ? 100 - Number(rightInset[1]) : null,
      }
    })
    expect(Math.abs(position.range - fraction * 100)).toBeLessThan(3)
    expect(position.divider).toBeCloseTo(position.range, 1)
    expect(position.imageEdge).toBe(position.range)
  }
  await page.mouse.up()
})

test('hidden back-to-top control is skipped and its activation returns focus to the header', async ({ page }) => {
  await open(page)
  const control = page.locator('.back-to-top')
  const navLink = page.locator('.primary-nav > a').first()
  await expect(control).toBeHidden()
  if (await navLink.isVisible()) await expect(navLink).toHaveCSS('color', 'rgb(255, 255, 255)')
  await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }))
  await expect(control).toBeVisible()
  if (await navLink.isVisible()) await expect(navLink).toHaveCSS('color', 'rgb(51, 65, 85)')
  await control.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#header-logo')).toBeFocused()
  await expect(control).toBeHidden()
})

test('the carousel offers persistent pause and exposes the selected preview', async ({ page }) => {
  await open(page)
  const carousel = page.locator('.screenshots-shell')
  const play = carousel.getByRole('button', { name: 'Play slideshow' })
  await expect(play).toBeVisible()
  await play.click()
  await carousel.getByRole('button', { name: 'Pause slideshow' }).click()
  await carousel.getByRole('button', { name: /next/i }).click()
  const selected = carousel.locator('.carousel-dot[aria-current="true"]')
  await expect(selected).toHaveCount(1)
  const currentLabel = await selected.getAttribute('aria-label')
  await page.locator('#header-logo').focus()
  await page.mouse.move(0, 0)
  await expect(play).toHaveCount(1)
  await page.clock.install()
  await page.clock.fastForward(5000)
  await expect(selected).toHaveAttribute('aria-label', currentLabel)

  if (test.info().project.name === 'mobile-320') {
    await expect(carousel.locator('.carousel-slide[data-offset="2"]')).toBeHidden()
  }
})

test('cookie dialog keeps keyboard focus inside, restores the opener, and permits reading the policy', async ({ page }) => {
  await open(page, '/', false)
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused()
  await expect(page.locator('#header-logo')).not.toBeFocused()
  await page.locator('#header-logo').focus()
  await expect(page.locator('#header-logo')).not.toBeFocused()
  await dialog.getByRole('button', { name: /show details/i }).click()
  await expect(dialog.getByRole('checkbox', { name: 'Measurement' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Save and continue' }).focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('dialog :focus')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  const opener = page.getByRole('button', { name: 'Cookie settings' })
  await opener.click()
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.click()
  await dialog.getByRole('link', { name: /cookie policy/i }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Cookie Policy' })).toBeVisible()
  await expect(dialog).toBeHidden()
})

test('shared-place results give keyboard focus to feedback and the resolved heading', async ({ page }) => {
  let available = false
  await page.route('**/resolveSharedPin?*', (route) => route.fulfill({
    status: available ? 200 : 503,
    headers: { 'access-control-allow-origin': origin },
    json: {
      ok: true,
      pin: { title: 'Test location', categoryId: 'restaurant', coord: { latitude: 41.9, longitude: 12.5 } },
      expiresAt: '2099-12-01T12:00:00Z',
    },
  }))
  await open(page, '/p/AbCdEf123456')
  await page.locator('.share-pin-view-button').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Riprova' })).toBeFocused()
  available = true
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Test location' })).toBeFocused()
})

test('navigation and language disclosures close with Escape and restore focus', async ({ page }) => {
  await open(page, '/fr/')
  const mobile = test.info().project.name === 'mobile-320'
  const menu = page.locator('.mobile-menu-button')
  if (mobile) {
    await menu.focus()
    await page.keyboard.press('Enter')
    await expect(menu).toHaveAttribute('aria-expanded', 'true')
  }
  const language = page.locator(mobile ? '.mobile-nav .language-selector__button' : 'header .language-selector__button')
  await language.focus()
  await page.keyboard.press('Enter')
  await expect(language).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(page.locator('.language-selector__option:focus')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(language).toBeFocused()
  await expect(language).toHaveAttribute('aria-expanded', 'false')
  if (mobile) {
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
  }
})

test('FAQ questions use headings and retain keyboard focus when toggled', async ({ page }) => {
  await open(page)
  const question = page.locator('#faq h3 button').nth(1)
  await question.focus()
  await page.keyboard.press('Space')
  await expect(question).toHaveAttribute('aria-expanded', 'true')
  await expect(question).toBeFocused()
  await page.keyboard.press('Space')
  await expect(question).toHaveAttribute('aria-expanded', 'false')
})

test('contact form associates validation errors and announces send status', async ({ page }) => {
  await page.route('https://www.google.com/recaptcha/**', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.grecaptcha = { ready: fn => fn(), execute: () => Promise.resolve("audit") };',
  }))
  let status = 422
  let submissions = 0
  await page.route('https://www.yugaweb.com/poisave-contact/**', (route) => {
    const preflight = route.request().method() === 'OPTIONS'
    if (!preflight) submissions++
    return route.fulfill({
      status: preflight ? 204 : status,
      headers: {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'POST',
        'access-control-allow-headers': 'content-type',
      },
    })
  })
  await open(page)
  const form = page.locator('.contact-form')
  const send = form.locator('button[type="submit"]')
  const email = form.locator('input[name="email"]')
  const message = form.locator('textarea')
  await send.click()
  const name = form.locator('input[name="name"]')
  await expect(name).toBeFocused()
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(name).toHaveAccessibleDescription('Complete this field.')
  await name.fill('Test')
  await email.fill('test@localhost')
  await message.fill('  Test  ')
  await send.click()
  await expect(email).toHaveAccessibleDescription(/enter an email address/i)
  await email.fill('test@example.com')
  await send.click()
  await expect(message).toBeFocused()
  await expect(message).toHaveAccessibleDescription(/at least 10 characters/i)
  expect(submissions).toBe(0)
  await message.fill('Audit test')
  await send.click()
  await expect(form.getByRole('alert')).toHaveText(/check the email address and message/i)
  await expect(message).toHaveValue('Audit test')
  status = 503
  await send.click()
  await expect(form.getByRole('alert')).toHaveText(/something went wrong/i)
  status = 200
  await send.click()
  await expect(form.getByRole('status')).toHaveText(/message sent/i)
  await expect(name).toHaveValue('')
})

test('reflow, landmarks, headings and text spacing across locales and routes', async ({ page }) => {
  if (test.info().project.name === 'desktop') await page.setViewportSize({ width: 640, height: 600 })
  await page.addInitScript(() => localStorage.setItem('poisave_cookie_consent', 'declined'))

  for (const language of languages) {
    const root = language === 'en' ? '/' : `/${language}/`
    for (const route of pages) {
      await open(page, route ? `${root}#/${route}` : root, false)
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(page.getByRole('main')).toHaveCount(1)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await page.addStyleTag({ content: textSpacing })
      const failures = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth
        const selectors = 'h1, .legal-document, .site-header__inner > a, .contact-form, .carousel-controls'
        return [...document.querySelectorAll(selectors)]
          .filter((element) => {
            const rect = element.getBoundingClientRect()
            return rect.width && (rect.left < -1 || rect.right > viewport + 1 || element.scrollWidth > element.clientWidth + 2)
          })
          .map(({ className, tagName }) => className || tagName)
      })
      expect(failures, `${language}/${route}`).toEqual([])
    }
  }
})

async function traceFocus(page, key = 'Tab') {
  const visited = new Set()
  const obscured = new Set()
  const noOutline = new Set()
  for (let step = 0; step < 100; step++) {
    await page.keyboard.press(key)
    const focus = await page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body || !document.hasFocus()) return null
      const { left, right, top, bottom } = element.getBoundingClientRect()
      const points = [0.2, 0.5, 0.8]
      const visible = points.some((x) => points.some((y) => {
        const node = document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y)
        return node && element.contains(node)
      }))
      const indicator = element.matches('.before-after__range') ? element.parentElement : element
      const style = getComputedStyle(indicator)
      const key = `${element.tagName} ${element.getAttribute('aria-label') || element.textContent.trim().slice(0, 32)} ${element.className}`
      const position = Array.from(document.querySelectorAll('a, button, input, textarea, select, [tabindex]')).indexOf(element)
      const covering = document.elementFromPoint((left + right) / 2, (top + bottom) / 2)
      const hit = covering ? covering.outerHTML.slice(0, 130) : `outside viewport (y=${top}, focused=${element.matches(':focus')}, document=${document.hasFocus()})`
      return { position, key, visible, hit, outline: style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0 }
    })
    if (!focus || visited.has(focus.position)) break
    visited.add(focus.position)
    if (!focus.visible) obscured.add(`${focus.key} — ${focus.hit}`)
    if (!focus.outline) noOutline.add(focus.key)
  }
  return { visited: visited.size, obscured: [...obscured], noOutline: [...noOutline] }
}

test('keyboard focus stays perceptible and at least partially exposed along the home focus order', async ({ page }) => {
  await open(page)
  const forward = await traceFocus(page)
  expect(forward.visited).toBeGreaterThan(20)
  expect(forward).toMatchObject({ obscured: [], noOutline: [] })
  if (!await page.evaluate(() => document.hasFocus())) await page.bringToFront()
  await page.locator('.cookie-badge').focus()
  const backward = await traceFocus(page, 'Shift+Tab')
  expect(backward.visited).toBeGreaterThan(20)
  expect(backward).toMatchObject({ obscured: [], noOutline: [] })
})

test('legal, 404 and shared-link routes expose their keyboard focus order', async ({ page }) => {
  test.setTimeout(120_000)
  const inputs = [
    ...languages.flatMap(language => pages.slice(1).map(route => `${language === 'en' ? '/' : `/${language}/`}#/${route}`)),
    '/404.html', '/p/invalid', '/p/AbCdEf123456',
  ]
  for (const path of inputs) {
    await open(page, path)
    if (path.includes('#')) await page.locator('main').evaluate(main => main.blur())
    const result = await traceFocus(page)
    expect(result.visited, path).toBeGreaterThanOrEqual(2)
    expect(result, path).toMatchObject({ obscured: [], noOutline: [] })
  }
})

async function expectMinimumTarget(locator) {
  for (const target of await locator.all()) {
    if (!await target.isVisible()) continue
    const box = await target.boundingBox()
    expect(Math.min(box.width, box.height), await target.getAttribute('class')).toBeGreaterThanOrEqual(24)
  }
}

test('landscape retains menu, dialog and minimum-sized controls', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 320 })
  await open(page, '/fr/', false)
  expect(await page.evaluate(() => matchMedia('(orientation: landscape)').matches)).toBe(true)
  const dialog = page.getByRole('dialog')
  await dialog.locator('button[aria-expanded]').click()
  const save = dialog.getByRole('button').last()
  await save.focus()
  await expect(save).toBeInViewport()
  await expectMinimumTarget(dialog.locator('button, input'))
  await page.keyboard.press('Escape')
  const menu = page.locator('.mobile-menu-button')
  await menu.focus()
  await page.keyboard.press('Enter')
  const language = page.locator('.mobile-nav .language-selector__button')
  await language.focus()
  await page.keyboard.press('Enter')
  const options = page.locator('.mobile-nav .language-selector__option')
  for (const option of await options.all()) {
    await page.keyboard.press('Tab')
    await expect(option).toBeFocused()
    await expect(option).toBeInViewport({ ratio: 0.5 })
  }
  await expectMinimumTarget(page.locator('.mobile-menu-button, .mobile-nav a, .language-selector__button, .carousel-dot, .carousel-button, .carousel-rotation, .cookie-badge'))
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})

test('forced colors preserves comparison focus, carousel and native cookie controls', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await open(page, '/', false)
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true)
  const dialog = page.getByRole('dialog')
  await dialog.locator('button[aria-expanded]').click()
  const checkbox = dialog.getByRole('checkbox', { name: 'Measurement' })
  await checkbox.focus()
  await page.keyboard.press('Space')
  await expect(checkbox).toBeChecked()
  await page.keyboard.press('Escape')
  const slider = page.getByRole('slider')
  await slider.focus()
  await expect(page.locator('.before-after')).toHaveCSS('outline-style', 'solid')
  await expect(page.locator('.before-after')).toHaveCSS('outline-width', '3px')
  await page.keyboard.press('End')
  await expect(slider).toHaveValue('100')
  const next = page.locator('.carousel-button--right')
  await next.focus()
  await expect(next).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page.locator('.carousel-dot').nth(1)).toHaveAttribute('aria-current', 'true')
  const markers = await page.locator('.carousel-dot').evaluateAll(dots => {
    return dots.map(dot => {
      const style = getComputedStyle(dot, '::before')
      return { fill: style.backgroundColor, border: style.borderTopWidth }
    })
  })
  expect(markers[1].fill).not.toBe(markers[0].fill)
  expect(markers[0].border).toBe('2px')
})

test('locale and app store links expose the high-contrast keyboard outline', async ({ page }) => {
  await open(page)
  const menu = page.locator('.mobile-menu-button')
  if (await menu.isVisible()) await menu.click()
  const language = page.locator('header .language-selector__button:visible')
  await language.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  const option = page.locator('.language-selector__option:focus')
  await expect(option).toHaveCSS('outline-color', 'rgb(76, 45, 216)')
  await page.keyboard.press('Escape')
  if (await menu.isVisible()) await page.keyboard.press('Escape')
  const store = page.locator('.store-row__button').first()
  await store.focus()
  await expect(store).toHaveCSS('outline-color', 'rgb(76, 45, 216)')
})

for (const zoom of [2, 4]) {
  test(`${zoom * 100} percent desktop browser zoom retains navigation and legal content`, async () => {
    test.skip(test.info().project.name !== 'desktop', 'Desktop browser zoom uses a temporary Chromium profile.')
    test.setTimeout(90_000)
    const profile = test.info().outputPath('zoom-profile')
    await mkdir(join(profile, 'Default'), { recursive: true })
    const zoomLevel = Math.log(zoom) / Math.log(1.2)
    await writeFile(join(profile, 'Default', 'Preferences'), JSON.stringify({
      partition: { default_zoom_level: { x: zoomLevel } },
    }))
    const chrome = spawn(process.env.AUDIT_CHROME_PATH ?? chromium.executablePath(), [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
      '--window-size=1280,900', '--force-device-scale-factor=1', '--disable-background-networking',
      '--no-first-run', '--no-default-browser-check', 'about:blank',
    ], { windowsHide: true, stdio: 'ignore' })
    let spawnError
    chrome.once('error', error => { spawnError = error })
    let browser
    try {
      let port
      await expect.poll(async () => {
        if (spawnError) throw spawnError
        const debugEndpoint = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')
        port = Number(debugEndpoint.split('\n')[0])
        return port
      }, { timeout: 15_000 }).toBeGreaterThan(0)
      browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 10_000 })
      const [context] = browser.contexts()
      await context.route('**/*', (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
      const [page] = context.pages()
      page.setDefaultNavigationTimeout(30_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      if (process.env.AUDIT_THEME === 'high') {
        await page.addInitScript(() => localStorage.setItem('poisave_contrast', 'high'))
      }
      await open(page, `${origin}/de/#/privacy-policy`)
      if (process.env.AUDIT_THEME === 'high') {
        await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high')
      }
      const { pixelRatio, width } = await page.evaluate(() => ({ pixelRatio: devicePixelRatio, width: innerWidth }))
      expect(pixelRatio).toBeCloseTo(zoom, 1)
      expect(width).toBeGreaterThanOrEqual(Math.floor(1260 / zoom))
      expect(width).toBeLessThanOrEqual(Math.ceil(1280 / zoom))
      await expect(page.getByRole('main')).toBeVisible()
      await expect(page.locator('.mobile-menu-button')).toBeVisible()
      await page.locator('.mobile-menu-button').click()
      await expect(page.locator('.mobile-nav__panel')).toBeVisible()
      expect(await page.locator('.legal-document').evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1)
    } finally {
      chrome.kill()
      if (browser?.isConnected()) {
        let closeDeadline
        try {
          await Promise.race([
            browser.close().catch(() => undefined),
            new Promise(resolve => { closeDeadline = setTimeout(resolve, 3000) }),
          ])
        } finally {
          clearTimeout(closeDeadline)
        }
      }
    }
  })
}
