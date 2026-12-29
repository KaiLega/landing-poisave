import { useI18n } from '../i18n/I18nProvider'

export default function SkipLink() {
  const { copy } = useI18n()

  return (
    <a className="skip-link" href="#main-content" onClick={(event) => {
      const main = document.getElementById('main-content')
      if (!main) return
      event.preventDefault()
      main.focus({ preventScroll: true })
      main.scrollIntoView({ block: 'start', behavior: 'instant' })
    }}>
      {copy.common.skipToContent}
    </a>
  )
}
