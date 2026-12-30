import { FormEvent, useId, useState } from 'react'
import { Mail } from 'lucide-react'
import { useLinkClickHandler } from 'react-router-dom'
import { CONTACT_EMAIL_DOMAIN, CONTACT_EMAIL_USER, CONTACT_FORM_ENDPOINT, RECAPTCHA_SITE_KEY } from '../config'
import { useI18n } from '../i18n/I18nProvider'
import { getRecaptchaToken } from '../recaptcha'
import { ROUTES } from '../routes'
import { getLocalizedHashRoute } from '../i18n/urls'

type SubmitStatus = 'idle' | 'sending' | 'success' | 'invalid' | 'error'
const contactFields = ['name', 'email', 'message'] as const
type ContactField = (typeof contactFields)[number]

export default function ContactSection() {
  const { copy, language } = useI18n()
  const contact = copy.home.contact
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({})
  const formId = useId()
  const contactEmail = `${CONTACT_EMAIL_USER}@${CONTACT_EMAIL_DOMAIN}`
  const openPrivacy = useLinkClickHandler(ROUTES.privacy)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const formData = new FormData(form)

    if (String(formData.get('company') ?? '')) {
      return
    }

    const validationErrors: Partial<Record<ContactField, string>> = {}
    for (const field of contactFields) {
      const input = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement
      const value = input.value.trim()
      if (!value) {
        validationErrors[field] = contact.requiredError
      } else if (field === 'email' && (input.validity.typeMismatch || !value.slice(value.lastIndexOf('@') + 1).includes('.'))) {
        validationErrors[field] = contact.emailError
      } else if (field === 'message' && new TextEncoder().encode(value.replace(/\r/g, '').split('\0').join('')).length < 10) {
        // The PHP endpoint measures the trimmed message in UTF-8 bytes.
        validationErrors[field] = contact.messageLengthError
      }
    }

    setErrors(validationErrors)
    const firstInvalid = contactFields.find((field) => validationErrors[field])
    if (firstInvalid) {
      setStatus('idle')
      window.requestAnimationFrame(() => document.getElementById(`${formId}-${firstInvalid}`)?.focus())
      return
    }

    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      message: String(formData.get('message') ?? ''),
      recaptchaToken: '',
    }

    if (!CONTACT_FORM_ENDPOINT) {
      const subject = encodeURIComponent('PoiSave contact request')
      const body = encodeURIComponent(`${payload.message}\n\n${payload.name}\n${payload.email}`)
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
      return
    }

    setStatus('sending')

    try {
      payload.recaptchaToken = await getRecaptchaToken('contact_form')

      const response = await fetch(CONTACT_FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.status === 422) {
        setStatus('invalid')
        return
      }
      if (!response.ok) {
        throw new Error('Contact request failed')
      }

      form.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="contact-section section">
      <div className="mx-auto px-4 max-w-6xl">
        <div className="contact-panel">
          <div className="contact-copy">
            <span className="section-kicker">{contact.kicker}</span>
            <h2 className="heading">{contact.title}</h2>
            <p className="section-lead">{contact.lead}</p>
            <a className="contact-mail" href={`mailto:${contactEmail}`}>
              <Mail className="w-5 h-5" aria-hidden="true" />
              <span className="contact-mail__address">{contactEmail}</span>
            </a>
          </div>

          <form className="contact-form" noValidate onSubmit={handleSubmit}>
            <input name="company" type="text" hidden tabIndex={-1} autoComplete="off" />
            <p className="contact-form__note">{contact.requiredNotice}</p>

            {contactFields.map((field) => {
              const id = `${formId}-${field}`
              const error = errors[field]
              const fieldProps = {
                id,
                name: field,
                placeholder: contact[`${field}Placeholder`],
                required: true,
                'aria-invalid': error ? true : undefined,
                'aria-describedby': error ? `${id}-error` : undefined,
              }
              return (
                <div className="contact-form__field" key={field}>
                  <label htmlFor={id}>{contact[`${field}Label`]}</label>
                  {field === 'message'
                    ? <textarea {...fieldProps} rows={5} />
                    : <input {...fieldProps} type={field === 'email' ? 'email' : 'text'} autoComplete={field} />}
                  {error && <p className="contact-form__field-error" id={`${id}-error`}>{error}</p>}
                </div>
              )
            })}

            <p className="contact-form__note">
              {contact.privacyNotice}{' '}
              {CONTACT_FORM_ENDPOINT && RECAPTCHA_SITE_KEY && <>{contact.captchaNotice}{' '}</>}
              <a className="underline underline-offset-4" href={getLocalizedHashRoute(language, ROUTES.privacy)} onClick={openPrivacy}>{copy.legal.privacy.title}</a>
            </p>

            <button className="btn btn-primary" type="submit" aria-disabled={status === 'sending' || undefined}>
              {status === 'sending' ? contact.sending : contact.submit}
            </button>

            {!CONTACT_FORM_ENDPOINT && <p className="contact-form__note">{contact.fallback}</p>}
            <div>
              <p className="contact-form__status" role="status" aria-atomic="true">
                {status === 'sending' ? contact.sending : status === 'success' ? contact.success : ''}
              </p>
              <p className="contact-form__status contact-form__status--error" role="alert" aria-atomic="true">
                {status === 'invalid' ? contact.invalidError : status === 'error' ? contact.error : ''}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
