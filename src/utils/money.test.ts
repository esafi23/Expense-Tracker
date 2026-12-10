import { describe, expect, it } from 'vitest'
import { centsToInput, formatEuros, parseEuros } from './money'

describe('parseEuros', () => {
  it('reads the ways people type amounts', () => {
    expect(parseEuros('12')).toBe(1200)
    expect(parseEuros('12,5')).toBe(1250)
    expect(parseEuros('12.50')).toBe(1250)
    expect(parseEuros('1 284,50 €')).toBe(128450)
    expect(parseEuros('0,10')).toBe(10)
  })

  it('rejects anything that is not a positive amount with at most two decimals', () => {
    for (const input of ['', '0', '-5', '12,505', 'abc', '1,2,3']) {
      expect(parseEuros(input)).toBeNull()
    }
  })
})

describe('formatting', () => {
  it('uses Finnish number formatting', () => {
    // Intl uses a no-break space before the euro sign
    expect(formatEuros(128450).replace(/\s/g, ' ')).toBe('1 284,50 €')
  })

  it('puts cents back into an input with a decimal comma', () => {
    expect(centsToInput(1250)).toBe('12,50')
  })
})
