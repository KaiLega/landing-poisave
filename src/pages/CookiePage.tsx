import React from 'react'
import LegalDocumentPage from '../components/LegalDocumentPage'
import { useI18n } from '../i18n/I18nProvider'
import { COOKIE_LAST_UPDATED } from '../config'

export default function CookiePage() {
  const { copy } = useI18n()

  return <LegalDocumentPage legalDocument={copy.legal.cookies} updatedOn={COOKIE_LAST_UPDATED} />
}
