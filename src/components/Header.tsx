import React, { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import SectionLink from './SectionLink'
import { ROUTES } from '../routes'
import LanguageSelector from './LanguageSelector'
import ContrastToggle from './ContrastToggle'
import { useI18n } from '../i18n/I18nProvider'
import { getLocalizedPath } from '../i18n/urls'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'

type HeaderProps = {
  forceSticky?: boolean
}

export default function Header({ forceSticky = false }: HeaderProps){
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const mobileMenuId = useId()
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const { copy, language } = useI18n()
  const location = useLocation()
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined

    const layout = window.matchMedia('(min-width: 1100px)')
    const closeOnResize = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMobileMenuOpen(false)
    }
    const handleOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setIsMobileMenuOpen(false)
    }
    layout.addEventListener('change', closeOnResize)
    document.addEventListener('pointerdown', handleOutsidePointer)
    return () => {
      layout.removeEventListener('change', closeOnResize)
      document.removeEventListener('pointerdown', handleOutsidePointer)
    }
  }, [isMobileMenuOpen])

  const items = [
    {sectionId: 'how-it-works', label: copy.nav.howItWorks},
    {sectionId: 'app-preview', label: copy.nav.appPreview},
    {sectionId: 'features', label: copy.nav.features},
    {sectionId: 'download', label: copy.nav.download},
    {sectionId: 'contact', label: copy.nav.contact},
    {sectionId: 'faq', label: copy.nav.faq}
  ]
  const showSticky = forceSticky || isScrolled || isMobileMenuOpen
  const mobileLinkClass = 'mobile-nav__link'
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
    setIsMobileMenuOpen(false)
  }

  return (
    <header
      ref={headerRef}
      className={`site-header fixed top-0 left-0 right-0 z-40 ${showSticky ? 'nav-blur' : 'site-header--resting'}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsMobileMenuOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isMobileMenuOpen) return
        event.preventDefault()
        setIsMobileMenuOpen(false)
        menuButtonRef.current?.focus()
      }}
    >
      <div className="site-header__inner flex justify-between items-center mx-auto px-4 max-w-6xl">
        <a
          href={getLocalizedPath(language)}
          id="header-logo"
          className="flex items-center gap-2 font-semibold header-brand"
          onClick={(event) => {
            if (location.pathname !== ROUTES.home) return

            event.preventDefault()
            scrollToTop()
          }}
        >
          <img
            src={showSticky ? "/img/logo.png" : "/img/poisave-logo-horizontal-light.png"}
            className="header-brand__img"
            alt="poisave"
            width={showSticky ? 600 : 2426}
            height={showSticky ? 180 : 647}
            decoding="async"
          />
        </a>
        <nav className="primary-nav items-center font-medium text-base" aria-label={copy.common.primaryNavigation}>
          {items.map(it => (
            <SectionLink
              key={it.sectionId}
              sectionId={it.sectionId}
            >
              {it.label}
            </SectionLink>
          ))}
        </nav>
        <SectionLink sectionId="download" className={`btn header-cta ${showSticky ? 'btn-primary' : 'btn-glass text-white'}`}>{copy.nav.getApp}</SectionLink>
        <div className="header-preferences">
          <div className="header-preferences__language"><LanguageSelector isLight={!showSticky} /></div>
          <ContrastToggle language={language} />
          <button
            ref={menuButtonRef}
            type="button"
            className={`mobile-menu-button ${showSticky ? 'mobile-menu-button--sticky' : 'mobile-menu-button--resting'}`}
            aria-label={isMobileMenuOpen ? copy.common.closeMenu : copy.common.openMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls={mobileMenuId}
            onClick={() => setIsMobileMenuOpen((current) => !current)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

        <div id={mobileMenuId} className="mobile-nav" hidden={!isMobileMenuOpen}>
          {isMobileMenuOpen && (
          <nav className="mobile-nav__panel" aria-label={copy.common.mobileNavigation}>
            {items.map((item) => (
              <SectionLink
              key={item.sectionId}
              sectionId={item.sectionId}
              className={mobileLinkClass}
              onClick={() => setIsMobileMenuOpen(false)}
            >
                {item.label}
            </SectionLink>
            ))}
            <div className="mobile-nav__footer">
              <LanguageSelector variant="footer" />
            </div>
          </nav>
          )}
        </div>
    </header>
  )
}
