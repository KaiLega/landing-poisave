import { Contrast } from 'lucide-react'
import { toggleContrast, useContrastMode } from '../contrastPreference'
import type { LanguageCode } from '../i18n/types'

const labels: Record<LanguageCode, string> = {
  en: 'High contrast',
  fr: 'Contraste élevé',
  it: 'Contrasto elevato',
  de: 'Hoher Kontrast',
  es: 'Alto contraste',
}

export default function ContrastToggle({ language }: { language: LanguageCode }) {
  const mode = useContrastMode()
  if (mode === null) return null
  const label = labels[language]

  return (
    <button
      type="button"
      className="contrast-toggle"
      title={label}
      aria-pressed={mode === 'high'}
      onClick={toggleContrast}
    >
      <Contrast aria-hidden="true" size={18} />
      <span className="contrast-toggle__label">{label}</span>
    </button>
  )
}
