import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { COOKIE_CONSENT_CHANGE_EVENT, COOKIE_CONSENT_STORAGE_KEY, trackPageView } from '../analytics'
import { trackMetaPageView } from '../metaPixel'

export default function Analytics() {
  const location = useLocation()
  const pagePath = `${location.pathname}${location.search}`

  useEffect(() => {
    const syncTracking = () => {
      trackPageView(pagePath)
      trackMetaPageView(pagePath)
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key === COOKIE_CONSENT_STORAGE_KEY || event.key === null) syncTracking()
    }

    syncTracking()
    window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, syncTracking)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, syncTracking)
      window.removeEventListener('storage', handleStorage)
    }
  }, [pagePath])

  return null
}
