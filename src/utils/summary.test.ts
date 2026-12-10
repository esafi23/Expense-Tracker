import { describe, expect, it } from 'vitest'
import type { Expense } from '../api/expenses'
import { groupByDay, summarize, toCsv } from './summary'

const expense = (id: string, amountCents: number, category: Expense['category'], spentOn: string, description = id): Expense => ({
  id,
  amountCents,
  category,
  spentOn,
  description,
})

const expenses = [
  expense('a', 6420, 'food', '2026-12-11'),
  expense('b', 79500, 'housing', '2026-12-01'),
  expense('c', 1290, 'food', '2026-12-11'),
]

describe('summarize', () => {
  it('totals per category, biggest first, and keeps budgeted categories with no spending', () => {
    const summary = summarize(expenses, { food: 5000, fun: 8000 })

    expect(summary.totalCents).toBe(87210)
    expect(summary.budgetCents).toBe(13000)
    expect(summary.categories).toEqual([
      { category: 'housing', spentCents: 79500, limitCents: null },
      { category: 'food', spentCents: 7710, limitCents: 5000 },
      { category: 'fun', spentCents: 0, limitCents: 8000 },
    ])
  })
})

describe('groupByDay', () => {
  it('groups by date with the newest day first', () => {
    expect(groupByDay(expenses).map(([day, items]) => [day, items.map((item) => item.id)])).toEqual([
      ['2026-12-11', ['a', 'c']],
      ['2026-12-01', ['b']],
    ])
  })
})

describe('toCsv', () => {
  it('writes Excel-friendly CSV for Finnish settings and quotes awkward text', () => {
    const csv = toCsv([expense('x', 1250, 'food', '2026-12-11', 'Lunch; "pizza"')])

    expect(csv).toBe('Date;Description;Category;Amount (EUR)\n2026-12-11;"Lunch; ""pizza""";Food;12,50')
  })
})
