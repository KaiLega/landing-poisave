import { GA_MEASUREMENT_ID } from './config'

export const COOKIE_CONSENT_STORAGE_KEY = 'poisave_cookie_consent'
export const COOKIE_CONSENT_CHANGE_EVENT = 'poisave:cookie-consent-change'

type CookiePreferences = {
  necessary: true
  measurement: boolean
  marketing: boolean
}

const MARKETING_CONSENT_VERSION = 1

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    [key: `ga-disable-${string}`]: boolean | undefined
  }
}

const GOOGLE_ANALYTICS_DISABLE_KEY = `ga-disable-${GA_MEASUREMENT_ID}` as const
let script: HTMLScriptElement | undefined
let scriptLoaded = false
let initialized = false
let currentPage: string
let lastTrackedPage: string | undefined
let volatileConsent: string | null = null

function getStoredConsent() {
  if (typeof window === 'undefined') return null
  if (volatileConsent !== null) return volatileConsent
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)
  } catch {
    return null
  }
}

export function hasSavedCookiePreferences() {
  return getStoredConsent() !== null
}

function isAnalyticsDebugMode() {
  if (typeof window === 'undefined') return false

  const params = new URLSearchParams(window.location.search)

  return params.get('ga_debug') === '1' || params.has('gtm_debug')
}

export function getCookiePreferences(): CookiePreferences {
  const storedConsent = getStoredConsent()
  const defaults: CookiePreferences = {
    necessary: true,
    measurement: storedConsent === 'accepted',
    marketing: false,
  }
  if (!storedConsent || storedConsent === 'accepted' || storedConsent === 'declined') return defaults

  try {
    const saved = JSON.parse(storedConsent) as (Partial<CookiePreferences> & { marketingVersion?: number }) | null
    return {
      necessary: true,
      measurement: saved?.measurement === true,
      marketing: saved?.marketingVersion === MARKETING_CONSENT_VERSION && saved.marketing === true,
    }
  } catch {
    return defaults
  }
}

export function saveCookiePreferences(preferences: CookiePreferences) {
  const consent = JSON.stringify({
    ...preferences,
    marketingVersion: MARKETING_CONSENT_VERSION,
  })
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, consent)
    volatileConsent = null
  } catch {
    volatileConsent = consent
  }
  window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGE_EVENT))
}

function loadGoogleAnalytics() {
  if (script) return

  window.dataLayer = window.dataLayer ?? []
  window.gtag = function () {
    // Keep the command format used by the Google tag snippet.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments)
  }

  const element = document.createElement('script')
  element.async = true
  element.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  element.addEventListener('load', () => {
    scriptLoaded = true
    trackPageView(currentPage)
  }, { once: true })
  element.addEventListener('error', () => {
    element.remove()
    script = undefined
  }, { once: true })
  script = element
  document.head.appendChild(element)
}

export function trackPageView(path: string) {
  if (!GA_MEASUREMENT_ID) return
  currentPage = path
  if (!getCookiePreferences().measurement) {
    window[GOOGLE_ANALYTICS_DISABLE_KEY] = true
    if (initialized && lastTrackedPage !== undefined) {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
    }
    lastTrackedPage = undefined
    return
  }

  window[GOOGLE_ANALYTICS_DISABLE_KEY] = false
  loadGoogleAnalytics()
  const gtag = window.gtag
  if (!scriptLoaded || !gtag || lastTrackedPage === path) return

  if (!initialized) {
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
    gtag('js', new Date())
    gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    initialized = true
  } else if (lastTrackedPage === undefined) {
    gtag('consent', 'update', { analytics_storage: 'granted' })
  }

  lastTrackedPage = path
  gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: path,
    debug_mode: isAnalyticsDebugMode(),
  })
}
