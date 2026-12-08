import React, { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import CookieBanner from '../components/CookieBanner'
import BackToTop from '../components/BackToTop'
import SkipLink from '../components/SkipLink'

export default function LegalLayout() {
  const { key } = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    mainRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [key])

  return (
    <div className="font-display">
      <SkipLink />
      <Header forceSticky />
      <main ref={mainRef} id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      <CookieBanner />
    </div>
  )
}
