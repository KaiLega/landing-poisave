import { getCookiePreferences } from './analytics'

const META_PIXEL_ID = '1713974540448519'

type MetaPixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  push: (...args: unknown[]) => void
  queue: unknown[][]
  loaded: boolean
  version: string
  disablePushState: boolean
}

declare global {
  interface Window {
    fbq?: MetaPixel
    _fbq?: MetaPixel
  }
}

let script: HTMLScriptElement | undefined
let scriptLoaded = false
let initialized = false
let consentGranted = false
let currentPage: string
let lastTrackedPage: string | undefined

function loadMetaPixel() {
  if (script) return

  const fbq: MetaPixel = Object.assign(
    (...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue.push(args)
    },
    { queue: [], loaded: true, version: '2.0', disablePushState: true },
    { push: (...args: unknown[]) => fbq(...args) },
  )
  window.fbq = window._fbq = fbq

  const element = document.createElement('script')
  element.async = true
  element.src = 'https://connect.facebook.net/en_US/fbevents.js'
  element.addEventListener('load', () => {
    scriptLoaded = true
    trackMetaPageView(currentPage)
  }, { once: true })
  element.addEventListener('error', () => {
    element.remove()
    script = undefined
  }, { once: true })
  script = element
  document.head.appendChild(element)
}

export function trackMetaPageView(page: string) {
  currentPage = page
  if (!getCookiePreferences().marketing) {
    if (consentGranted) window.fbq?.('consent', 'revoke')
    consentGranted = false
    lastTrackedPage = undefined
    return
  }

  loadMetaPixel()
  const fbq = window.fbq
  if (!scriptLoaded || !fbq) return

  if (!consentGranted) {
    fbq('consent', 'grant')
    consentGranted = true
  }
  if (!initialized) {
    fbq('set', 'autoConfig', false, META_PIXEL_ID)
    fbq('init', META_PIXEL_ID)
    initialized = true
  }
  if (lastTrackedPage !== page) {
    fbq('track', 'PageView')
    lastTrackedPage = page
  }
}
