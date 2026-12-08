import React from 'react'
import type { ReactNode } from 'react'
import { useLinkClickHandler, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/I18nProvider'
import { getLocalizedHashRoute } from '../i18n/urls'
import { ROUTES, toSectionPath } from '../routes'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'
import { scrollToSection } from '../scrollToSection'

type SectionLinkProps = {
  sectionId: string
  className?: string
  children: ReactNode
  onClick?: () => void
}

export default function SectionLink({ sectionId, className, children, onClick }: SectionLinkProps) {
  const location = useLocation()
  const { language } = useI18n()
  const sectionPath = toSectionPath(sectionId)
  const navigateToSection = useLinkClickHandler(sectionPath)
  const prefersReducedMotion = usePrefersReducedMotion()

  return (
    <a
      href={getLocalizedHashRoute(language, sectionPath)}
      className={className}
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return

        onClick?.()

        if (location.pathname !== ROUTES.home) {
          navigateToSection(event)
          return
        }

        event.preventDefault()
        requestAnimationFrame(() => scrollToSection(sectionId, prefersReducedMotion))
      }}
    >
      {children}
    </a>
  )
}
