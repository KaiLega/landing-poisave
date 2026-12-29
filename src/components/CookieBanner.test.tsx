// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COOKIE_CONSENT_STORAGE_KEY } from '../analytics'
import { GA_MEASUREMENT_ID } from '../config'
import { I18nProvider } from '../i18n/I18nProvider'
import Analytics from './Analytics'
import CookieBanner from './CookieBanner'

function renderBanner() {
  return render(
    <I18nProvider initialLanguage="en">
      <MemoryRouter>
        <Analytics />
        <CookieBanner />
      </MemoryRouter>
    </I18nProvider>,
  )
}

describe('CookieBanner accessibility', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState(null, '', '/')
  })

  it('opens as a modal dialog and moves focus to its heading', async () => {
    renderBanner()

    const dialog = await screen.findByRole('dialog')
    const heading = screen.getByRole('heading', { name: 'Your privacy preferences' })

    expect(dialog).toHaveAttribute('aria-modal', 'true')
    await waitFor(() => expect(heading).toHaveFocus())
  })

  it('closes with Escape and restores focus to the opener', async () => {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'declined')
    renderBanner()

    const opener = await screen.findByRole('button', { name: 'Cookie settings' })
    opener.focus()
    fireEvent.click(opener)
    await screen.findByRole('dialog')

    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cookie settings' })).toHaveFocus())
  })

  it('requires measurement consent even in debug mode and stops Analytics after revocation', async () => {
    window.history.replaceState(null, '', '/?ga_debug=1')
    renderBanner()
    const analyticsScript = () => document.querySelector<HTMLScriptElement>('script[src^="https://www.googletagmanager.com/gtag/js"]')
    const disableKey = `ga-disable-${GA_MEASUREMENT_ID}` as const
    const queuedCalls = () => window.dataLayer?.map((entry) => Array.from(entry as ArrayLike<unknown>)) ?? []
    const enableMeasurement = async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'Cookie settings' }))
      fireEvent.click(screen.getByRole('button', { name: /show details/i }))
      fireEvent.click(screen.getByRole('checkbox', { name: 'Measurement' }))
      fireEvent.click(screen.getByRole('button', { name: /save and continue/i }))
    }

    expect(analyticsScript()).toBeNull()
    fireEvent.click(await screen.findByRole('button', { name: /reject all/i }))
    expect(analyticsScript()).toBeNull()

    await enableMeasurement()
    const script = analyticsScript()!
    expect(script).toBeInTheDocument()
    expect(document.querySelector('script[src*="fbevents.js"]')).toBeNull()
    expect(queuedCalls()).toHaveLength(0)

    fireEvent.click(await screen.findByRole('button', { name: 'Cookie settings' }))
    fireEvent.click(screen.getByRole('button', { name: /reject all/i }))
    fireEvent.load(script)
    expect(window[disableKey]).toBe(true)
    expect(queuedCalls()).toHaveLength(0)

    await enableMeasurement()
    expect(window[disableKey]).toBe(false)
    expect(queuedCalls()).toContainEqual(['event', 'page_view', expect.objectContaining({ debug_mode: true })])

    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, 'declined')
    fireEvent(window, new StorageEvent('storage', { key: COOKIE_CONSENT_STORAGE_KEY }))
    expect(window[disableKey]).toBe(true)
    expect(queuedCalls().slice(-1)).toEqual([['consent', 'update', { analytics_storage: 'denied' }]])
    expect(queuedCalls().filter(([command]) => command === 'event')).toHaveLength(1)
  })

  it('requires fresh marketing consent and stops the pixel when consent is revoked', async () => {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify({ measurement: true, marketing: true }))
    const pixelScript = () => document.querySelector<HTMLScriptElement>('script[src="https://connect.facebook.net/en_US/fbevents.js"]')
    renderBanner()

    const openPreferences = async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'Cookie settings' }))
    }

    expect(pixelScript()).toBeNull()
    await openPreferences()
    fireEvent.click(screen.getByRole('button', { name: /accept all/i }))

    const script = pixelScript()!
    expect(script).toBeInTheDocument()
    const send = vi.fn()
    window.fbq!.callMethod = send

    await openPreferences()
    fireEvent.click(screen.getByRole('button', { name: /reject all/i }))
    fireEvent.load(script)
    expect(send).not.toHaveBeenCalled()

    await openPreferences()
    fireEvent.click(screen.getByRole('button', { name: /accept all/i }))
    expect(send.mock.calls).toEqual([
      ['consent', 'grant'],
      ['set', 'autoConfig', false, '1713974540448519'],
      ['init', '1713974540448519'],
      ['track', 'PageView'],
    ])

    await openPreferences()
    fireEvent.click(screen.getByRole('button', { name: /accept all/i }))
    expect(send).toHaveBeenCalledTimes(4)

    await openPreferences()
    fireEvent.click(screen.getByRole('button', { name: /reject all/i }))
    expect(send).toHaveBeenNthCalledWith(5, 'consent', 'revoke')
  })
})
