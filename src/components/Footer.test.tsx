// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { COOKIE_CONSENT_STORAGE_KEY } from '../analytics'
import App from '../App'
import Footer from './Footer'
import Header from './Header'

beforeEach(() => {
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'declined')
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    disconnect() {}
    unobserve() {}
  })
})

afterEach(() => {
  cleanup()
  localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('scrolls to the top and moves focus to the header when the footer logo is activated', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <I18nProvider initialLanguage="en">
      <MemoryRouter>
        <Header />
        <Footer />
      </MemoryRouter>
    </I18nProvider>,
  )

  fireEvent.click(screen.getByRole('link', { name: 'PoiSave, Back to top' }))

  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  expect(screen.getByRole('link', { name: 'poisave' })).toHaveFocus()
})

it('opens the localized homepage at the top when the footer logo is activated on a legal page', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <I18nProvider initialLanguage="it">
      <MemoryRouter initialEntries={['/privacy-policy']}>
        <App />
      </MemoryRouter>
    </I18nProvider>,
  )

  const logo = within(screen.getByRole('contentinfo')).getByRole('link', { name: 'PoiSave' })
  expect(logo).toHaveAttribute('href', '/it/#/')
  scrollTo.mockClear()
  fireEvent.click(logo)

  expect(screen.getByRole('link', { name: 'PoiSave, Torna in cima' })).toBeVisible()
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' })
  expect(screen.getByRole('link', { name: 'poisave' })).toHaveFocus()
})

it('opens each legal page at the top, including when its footer link is activated again', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  render(
    <I18nProvider initialLanguage="en">
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </I18nProvider>,
  )

  for (const name of ['Delete account', 'Terms of Use', 'Privacy Policy', 'Cookie Policy', 'Cookie Policy']) {
    scrollTo.mockClear()
    fireEvent.click(within(screen.getByRole('contentinfo')).getByRole('link', { name }))
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' })
    expect(screen.getByRole('main')).toHaveFocus()
  }
})

it.each(['/', '/privacy-policy'])('scrolls directly to the FAQ when activated from %s', async (path) => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const getBoundingClientRect = HTMLElement.prototype.getBoundingClientRect
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    return this.id === 'faq' ? new DOMRect(0, 450, 600, 800) : getBoundingClientRect.call(this)
  })

  const { container } = render(
    <I18nProvider initialLanguage="en">
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </I18nProvider>,
  )

  scrollTo.mockClear()
  fireEvent.click(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'FAQ' }))

  await waitFor(() => expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 450, behavior: 'smooth' }))
  expect(container.querySelector('#faq h2')).toHaveFocus()
})
