import { isInServiceArea } from '@/lib/booking/serviceArea'

describe('isInServiceArea', () => {
  it('accepts São José dos Campos regardless of accents/case', () => {
    expect(isInServiceArea('São José dos Campos')).toBe(true)
    expect(isInServiceArea('sao jose dos campos')).toBe(true)
  })

  it('accepts Jacareí regardless of accents/case', () => {
    expect(isInServiceArea('Jacareí')).toBe(true)
    expect(isInServiceArea('jacarei')).toBe(true)
  })

  it('rejects a city outside the service area', () => {
    expect(isInServiceArea('Rio de Janeiro')).toBe(false)
  })

  it('rejects an empty city', () => {
    expect(isInServiceArea('')).toBe(false)
  })
})
