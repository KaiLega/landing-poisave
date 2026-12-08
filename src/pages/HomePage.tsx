import React, { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import TrackShowcase from '../components/TrackShowcase'
import BannerCTA from '../components/BannerCTA'
import HowItWorksSection from '../components/HowItWorksSection'
import HeroSection from '../components/HeroSection'
import DiscoverSection from '../components/DiscoverSection'
import CollectorsSection from '../components/CollectorsSection'
import FeaturesOverviewSection from '../components/FeaturesOverviewSection'
import PricingSection from '../components/PricingSection'
import BeforeAfter from '../components/BeforeAfter'
import AppPreviewSection from '../components/AppPreviewSection'
import FAQSection from '../components/FAQSection'
import ContactSection from '../components/ContactSection'
import { useI18n } from '../i18n/I18nProvider'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'
import { scrollToSection } from '../scrollToSection'

const TRACK_SHOWCASE_VARIANT: 'bleed' | 'panel' = 'bleed'

export default function HomePage() {
  const location = useLocation()
  const { copy } = useI18n()
  const home = copy.home
  const prefersReducedMotion = usePrefersReducedMotion()
  const scrollToTop = location.state?.scrollToTop === true

  useLayoutEffect(() => {
    if (!scrollToTop) return

    document.getElementById('header-logo')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.key, scrollToTop])

  useEffect(() => {
    const section = new URLSearchParams(location.search).get('section')
    if (!section) return

    const frame = requestAnimationFrame(() => scrollToSection(section, prefersReducedMotion))
    return () => cancelAnimationFrame(frame)
  }, [location.search, prefersReducedMotion])

  return (
    <>
      <div className="hero-discover-stack">
        <HeroSection benefits={home.hero.benefits} />
        <DiscoverSection highlights={home.discover.highlights} />
      </div>

      <HowItWorksSection steps={home.howItWorks.steps} />

      <BannerCTA
        eyebrow={home.bannerCta.eyebrow}
        title={home.bannerCta.title}
        description={home.bannerCta.description}
        sectionId="download"
        buttonLabel={home.bannerCta.buttonLabel}
      />

      <div className="story-map-flow">
        <BeforeAfter />

        <CollectorsSection />

        <AppPreviewSection slides={home.carousel.slides} />
      </div>

      <TrackShowcase variant={TRACK_SHOWCASE_VARIANT} />

      <div className="feature-pricing-contact-flow">
        <FeaturesOverviewSection />

        <PricingSection plans={home.pricing.plans} />

        <ContactSection />
      </div>

      <FAQSection items={home.faq.items} />
    </>
  )
}
