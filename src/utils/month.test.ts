import { describe, expect, it } from 'vitest'
import { isMonthKey, monthLabel, monthRange, shiftMonth } from './month'

describe('month helpers', () => {
  it('finds the first and last day, including leap years', () => {
    expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
  })

  it('moves across year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })

  it('only accepts real months from the URL', () => {
    expect(isMonthKey('2026-11')).toBe(true)
    expect(isMonthKey('2026-13')).toBe(false)
    expect(isMonthKey(null)).toBe(false)
  })

  it('labels months in English', () => {
    expect(monthLabel('2026-12')).toBe('December 2026')
  })
})
