import { formatPhoneBR } from '@/lib/utils/phoneMask'

describe('formatPhoneBR', () => {
  it('formats a full 11-digit mobile number', () => {
    expect(formatPhoneBR('11987654321')).toBe('(11) 98765-4321')
  })

  it('formats progressively while typing', () => {
    expect(formatPhoneBR('1')).toBe('(1')
    expect(formatPhoneBR('11')).toBe('(11')
    expect(formatPhoneBR('119876')).toBe('(11) 9876')
  })

  it('strips non-digit characters', () => {
    expect(formatPhoneBR('(11) 98765-4321')).toBe('(11) 98765-4321')
  })

  it('caps at 11 digits', () => {
    expect(formatPhoneBR('119876543219999')).toBe('(11) 98765-4321')
  })

  it('returns empty string for empty input', () => {
    expect(formatPhoneBR('')).toBe('')
  })
})
