import React, { useEffect, useId, useRef, useState } from 'react'
import { Cookie as LinkIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../routes'
import { useI18n } from '../i18n/I18nProvider'
import { getCookiePreferences, hasSavedCookiePreferences, saveCookiePreferences } from '../analytics'

export default function CookieBanner(){
  const { copy } = useI18n()
  const t = copy.cookieBanner
  const [visible, setVisible] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [prefs, setPrefs] = useState(getCookiePreferences)
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const badgeRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocusToBadgeRef = useRef(false)
  const dialogTitleId = useId()
  const dialogDescriptionId = useId()
  const preferencesId = useId()

  useEffect(() => {
    if (!hasSavedCookiePreferences()) {
      setVisible(true)
    }
    setHasLoaded(true)
  }, [])

  useEffect(() => {
    if (!visible) return undefined

    const dialog = dialogRef.current
    if (!dialog) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    headingRef.current?.focus()

    return () => {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
      document.body.style.overflow = previousOverflow
    }
  }, [visible])

  useEffect(() => {
    if (visible || !hasLoaded || !restoreFocusToBadgeRef.current) return undefined

    const focusFrame = window.requestAnimationFrame(() => {
      badgeRef.current?.focus()
      restoreFocusToBadgeRef.current = false
    })

    return () => window.cancelAnimationFrame(focusFrame)
  }, [hasLoaded, visible])

  const handleSave = () => {
    saveCookiePreferences(prefs)
    setVisible(false)
  }

  const applyAll = (value: boolean) => {
    saveCookiePreferences({
      necessary: true,
      measurement: value,
      marketing: value,
    })
    setVisible(false)
  }

  if (!visible) {
    return hasLoaded ? (
      <button
        ref={badgeRef}
        type="button"
        aria-label={t.settings}
        className="bottom-5 left-5 z-[70] fixed bg-slate-900 shadow-lg px-3 py-2 rounded-full font-semibold text-white text-xs uppercase tracking-[0.2em] cookie-badge"
        onClick={() => {
          restoreFocusToBadgeRef.current = true
          setPrefs(getCookiePreferences())
          setVisible(true)
          setExpanded(false)
        }}
      >
        <span className="cookie-badge__icon" aria-hidden>
          <LinkIcon className="w-4 h-4" />
        </span>
      </button>
    ) : null
  }

  return (
    <dialog
      ref={dialogRef}
      className="cookie-dialog bg-white shadow-2xl p-4 sm:p-6 md:p-8 rounded-3xl"
      aria-modal="true"
      aria-labelledby={dialogTitleId}
      aria-describedby={dialogDescriptionId}
      onCancel={(event) => {
        event.preventDefault()
        setVisible(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled])',
        )).filter((control) => !control.closest('[hidden]'))
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && event.target === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && event.target === last) {
          event.preventDefault()
          first?.focus()
        }
      }}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-2">
          <Link
            className="inline-flex items-center min-h-8 font-semibold text-slate-700 underline underline-offset-4 text-sm"
            to={ROUTES.cookies}
            onClick={() => {
              restoreFocusToBadgeRef.current = false
              setVisible(false)
            }}
          >
            {t.fullPolicy}
          </Link>
          <h2
            ref={headingRef}
            id={dialogTitleId}
            className="font-bold text-slate-900 text-2xl md:text-3xl"
            tabIndex={-1}
          >
            {t.title}
          </h2>
        </div>
      </div>

      <p id={dialogDescriptionId} className="mt-4 text-slate-600 text-sm leading-relaxed">{t.intro}</p>

      <div className="flex flex-wrap gap-3 mt-6">
        <button className="btn-outline btn" onClick={() => applyAll(false)}>
          {t.rejectAll}
        </button>
        <button className="btn-outline btn" onClick={() => applyAll(true)}>
          {t.acceptAll}
        </button>
        <button className="btn-outline btn" aria-expanded={expanded} aria-controls={preferencesId} onClick={() => setExpanded(prev => !prev)}>
          {expanded ? t.hideDetails : t.showDetails}
        </button>
      </div>

      <div id={preferencesId} className="mt-8 pt-6 border-black/10 border-t" hidden={!expanded}>
          <h3 className="font-semibold text-slate-900 text-lg">{t.trackingTitle}</h3>
          <p className="mt-2 text-slate-600 text-sm leading-relaxed">{t.trackingIntro}</p>

          <div className="gap-4 grid mt-5">
            <div className="flex items-center justify-between gap-4 p-4 border border-black/10 rounded-2xl">
              <div>
                <p className="font-semibold text-slate-900">{t.categories.necessary.label}</p>
                <p className="mt-2 text-slate-600 text-sm">{t.categories.necessary.description}</p>
              </div>
              <span className="font-semibold text-slate-600 text-xs uppercase">{t.alwaysOn}</span>
            </div>

            {(['measurement', 'marketing'] as const).map((category) => {
              const inputId = `${dialogTitleId}-${category}`
              const descriptionId = `${inputId}-description`
              return (
                <div className="flex items-center justify-between gap-4 p-4 border border-black/10 rounded-2xl" key={category}>
                  <div>
                    <label className="font-semibold text-slate-900" htmlFor={inputId}>{t.categories[category].label}</label>
                    <p id={descriptionId} className="mt-2 text-slate-600 text-sm">{t.categories[category].description}</p>
                  </div>
                  <input
                    id={inputId}
                    className="cookie-dialog__checkbox"
                    type="checkbox"
                    aria-describedby={descriptionId}
                    checked={prefs[category]}
                    onChange={(event) => {
                      const checked = event.target.checked
                      setPrefs((previous) => ({ ...previous, [category]: checked }))
                    }}
                  />
                </div>
              )
            })}
          </div>

          <button className="btn btn-primary mt-6" onClick={handleSave}>
            {t.save}
          </button>
        </div>
    </dialog>
  )
}
