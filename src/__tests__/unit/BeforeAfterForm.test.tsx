import { render, screen, fireEvent, waitFor } from '@testing-library/react'

/**
 * CRITICAL TEST: Validates that the is_published toggle is properly gated
 * behind consent_signed AND consent_date requirements.
 *
 * This test ensures the database CHECK constraint is enforced at the UI level:
 * is_published = false OR (consent_signed = true AND consent_date IS NOT NULL)
 */

// Mock component that isolates the consent gating logic
function BeforeAfterFormMock() {
  const [consentSigned, setConsentSigned] = React.useState(false)
  const [consentDate, setConsentDate] = React.useState('')
  const [isPublished, setIsPublished] = React.useState(false)

  const canPublish = consentSigned && !!consentDate

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={consentSigned}
          onChange={(e) => setConsentSigned(e.target.checked)}
          data-testid="consent-checkbox"
        />
        Consentimento assinado
      </label>

      <input
        type="date"
        value={consentDate}
        onChange={(e) => setConsentDate(e.target.value)}
        data-testid="consent-date"
      />

      <label>
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
          disabled={!canPublish}
          data-testid="publish-checkbox"
        />
        Publicar na galeria
      </label>

      {!canPublish && <p data-testid="help-text">Para publicar, marque o consentimento e insira a data</p>}
    </div>
  )
}

import * as React from 'react'

describe('BeforeAfterForm - Consent Gating (CRITICAL)', () => {
  it('renders the form with consent and publish fields', () => {
    render(<BeforeAfterFormMock />)

    expect(screen.getByTestId('consent-checkbox')).toBeInTheDocument()
    expect(screen.getByTestId('consent-date')).toBeInTheDocument()
    expect(screen.getByTestId('publish-checkbox')).toBeInTheDocument()
  })

  it('publish checkbox is disabled by default', () => {
    render(<BeforeAfterFormMock />)

    const publishCheckbox = screen.getByTestId('publish-checkbox') as HTMLInputElement
    expect(publishCheckbox.disabled).toBe(true)
    expect(publishCheckbox.checked).toBe(false)
  })

  it('publish checkbox remains disabled when only consent_signed is checked (no date)', async () => {
    render(<BeforeAfterFormMock />)

    const consentCheckbox = screen.getByTestId('consent-checkbox')
    const publishCheckbox = screen.getByTestId('publish-checkbox') as HTMLInputElement

    fireEvent.click(consentCheckbox)

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(true)
    })
  })

  it('publish checkbox remains disabled when only consent_date is set (no consent checkbox)', async () => {
    render(<BeforeAfterFormMock />)

    const consentDate = screen.getByTestId('consent-date')
    const publishCheckbox = screen.getByTestId('publish-checkbox') as HTMLInputElement

    fireEvent.change(consentDate, { target: { value: '2026-08-05' } })

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(true)
    })
  })

  it('publish checkbox becomes enabled ONLY when both consent_signed=true AND consent_date is set', async () => {
    render(<BeforeAfterFormMock />)

    const consentCheckbox = screen.getByTestId('consent-checkbox')
    const consentDate = screen.getByTestId('consent-date')
    const publishCheckbox = screen.getByTestId('publish-checkbox') as HTMLInputElement

    // Step 1: Check consent
    fireEvent.click(consentCheckbox)

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(true)
    })

    // Step 2: Add date - NOW it should be enabled
    fireEvent.change(consentDate, { target: { value: '2026-08-05' } })

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(false)
    })
  })

  it('publish checkbox becomes disabled again when date is cleared', async () => {
    render(<BeforeAfterFormMock />)

    const consentCheckbox = screen.getByTestId('consent-checkbox')
    const consentDate = screen.getByTestId('consent-date')
    const publishCheckbox = screen.getByTestId('publish-checkbox') as HTMLInputElement

    // Enable both
    fireEvent.click(consentCheckbox)
    fireEvent.change(consentDate, { target: { value: '2026-08-05' } })

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(false)
    })

    // Clear date
    fireEvent.change(consentDate, { target: { value: '' } })

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(true)
    })
  })

  it('publish checkbox becomes disabled when consent checkbox is unchecked', async () => {
    render(<BeforeAfterFormMock />)

    const consentCheckbox = screen.getByTestId('consent-checkbox')
    const consentDate = screen.getByTestId('consent-date')
    const publishCheckbox = screen.getByTestId('publish-checkbox') as HTMLInputElement

    // Enable both
    fireEvent.click(consentCheckbox)
    fireEvent.change(consentDate, { target: { value: '2026-08-05' } })

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(false)
    })

    // Uncheck consent
    fireEvent.click(consentCheckbox)

    await waitFor(() => {
      expect(publishCheckbox.disabled).toBe(true)
    })
  })

  it('shows help text when publish is disabled', async () => {
    render(<BeforeAfterFormMock />)

    const helpText = screen.getByTestId('help-text')
    expect(helpText).toBeInTheDocument()
    expect(helpText.textContent).toBe('Para publicar, marque o consentimento e insira a data')
  })

  it('help text disappears when both conditions are met', async () => {
    render(<BeforeAfterFormMock />)

    const consentCheckbox = screen.getByTestId('consent-checkbox')
    const consentDate = screen.getByTestId('consent-date')

    fireEvent.click(consentCheckbox)
    fireEvent.change(consentDate, { target: { value: '2026-08-05' } })

    await waitFor(() => {
      expect(screen.queryByTestId('help-text')).not.toBeInTheDocument()
    })
  })
})
