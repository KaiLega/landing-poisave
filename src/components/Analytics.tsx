import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { COOKIE_CONSENT_CHANGE_EVENT, COOKIE_CONSENT_STORAGE_KEY, hasMeasurementConsent, trackPageView, updateAnalyticsConsent } from '../analytics'
import { trackMetaPageView } from '../metaPixel'

export default function Analytics() {
  const location = useLocation()
  const pagePath = `${location.pathname}${location.search}`

  useEffect(() => {
    trackPageView(pagePath)
  }, [pagePath])

  useEffect(() => {
    const syncMetaPixel = () => trackMetaPageView(pagePath)
    const handleStorage = (event: StorageEvent) => {
      if (event.key === COOKIE_CONSENT_STORAGE_KEY || event.key === null) syncMetaPixel()
    }

    syncMetaPixel()
    window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, syncMetaPixel)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, syncMetaPixel)
      window.removeEventListener('storage', handleStorage)
    }
  }, [pagePath])

  useEffect(() => {
    const handleConsentChange = () => {
      if (hasMeasurementConsent()) {
        trackPageView(pagePath)
        return
      }

      updateAnalyticsConsent(false)
    }

    window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, handleConsentChange)
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, handleConsentChange)
  }, [pagePath])

  return null
}
