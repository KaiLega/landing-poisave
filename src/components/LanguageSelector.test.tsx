// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import LanguageSelector from './LanguageSelector'

it('keeps the language menu open within the selector and closes it when focus leaves', () => {
  render(
    <I18nProvider initialLanguage="en">
      <MemoryRouter>
        <a href="/#/privacy-policy">Privacy Policy</a>
        <LanguageSelector variant="footer" />
      </MemoryRouter>
    </I18nProvider>,
  )

  const trigger = screen.getByRole('button', { name: /select language/i })
  fireEvent.click(trigger)
  const language = screen.getByRole('link', { name: 'Italiano' })

  fireEvent.blur(trigger, { relatedTarget: language })
  expect(trigger).toHaveAttribute('aria-expanded', 'true')

  fireEvent.blur(language, { relatedTarget: screen.getByRole('link', { name: 'Privacy Policy' }) })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(language).not.toBeVisible()
})
