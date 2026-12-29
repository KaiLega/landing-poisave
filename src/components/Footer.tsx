import React, { type ReactNode } from 'react'
import { useLinkClickHandler, useLocation } from 'react-router-dom'
import { ROUTES } from '../routes'
import SectionLink from './SectionLink'
import LanguageSelector from './LanguageSelector'
import { useI18n } from '../i18n/I18nProvider'
import { getLocalizedHashRoute } from '../i18n/urls'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'

function FooterPageLink({ to, children }: { to: string; children: ReactNode }) {
  const { language } = useI18n()
  const navigate = useLinkClickHandler(to)
  return <a href={getLocalizedHashRoute(language, to)} onClick={navigate}>{children}</a>
}

export default function Footer(){
  const year = new Date().getFullYear()
  const { copy, language } = useI18n()
  const isHome = useLocation().pathname === ROUTES.home
  const navigateHome = useLinkClickHandler(ROUTES.home, { state: { scrollToTop: true } })
  const prefersReducedMotion = usePrefersReducedMotion()

  return (
    <footer className="border-black/5 border-t">
      <div className="footer-shell">
        <div className="footer-brand">
          <a
            href={isHome ? '#top' : getLocalizedHashRoute(language, ROUTES.home)}
            aria-label={isHome ? `PoiSave, ${copy.common.backToTop}` : undefined}
            onClick={(event) => {
              if (!isHome) {
                navigateHome(event)
                return
              }

              event.preventDefault()
              document.getElementById('header-logo')?.focus({ preventScroll: true })
              window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
            }}
          >
            <img src="/img/logo.png" className="footer-brand__logo" alt="PoiSave" width="600" height="180" loading="lazy" decoding="async" />
          </a>
          <div className="footer-brand__credit">
            <span className="footer-brand__copyright">© {year}</span>
            <a className="credit-link" href="https://yugaweb.com">{copy.footer.designedBy}</a>
          </div>
        </div>

        <nav className="footer-nav" aria-label={copy.common.footerNavigation}>
          <div className="footer-nav__links">
            <div className="footer-links">
              <SectionLink sectionId="how-it-works">{copy.nav.howItWorks}</SectionLink>
              <SectionLink sectionId="download">{copy.nav.download}</SectionLink>
              <SectionLink sectionId="faq">{copy.nav.faq}</SectionLink>
              <FooterPageLink to={ROUTES.deleteAccount}>{copy.footer.deleteAccount}</FooterPageLink>
            </div>

            <div className="footer-links footer-links--legal">
              <FooterPageLink to={ROUTES.terms}>{copy.footer.terms}</FooterPageLink>
              <FooterPageLink to={ROUTES.privacy}>{copy.footer.privacy}</FooterPageLink>
              <FooterPageLink to={ROUTES.cookies}>{copy.footer.cookies}</FooterPageLink>
            </div>
          </div>

          <LanguageSelector variant="footer" />
        </nav>
      </div>
    </footer>
  )
}
