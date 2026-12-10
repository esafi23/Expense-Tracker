import { CATEGORIES, CATEGORY_LABEL, type Category } from '../api/categories'
import type { Budgets, Expense } from '../api/expenses'

export type CategorySummary = {
  category: Category
  spentCents: number
  limitCents: number | null
}

export type MonthSummary = {
  totalCents: number
  budgetCents: number
  categories: CategorySummary[]
}

/** Totals per category, biggest first. Categories with a budget show up even when nothing is spent. */
export function summarize(expenses: Expense[], budgets: Budgets): MonthSummary {
  const spent = new Map<Category, number>()
  for (const expense of expenses) {
    spent.set(expense.category, (spent.get(expense.category) ?? 0) + expense.amountCents)
  }

  const categories = CATEGORIES.filter((category) => spent.has(category) || budgets[category] !== undefined)
    .map((category) => ({
      category,
      spentCents: spent.get(category) ?? 0,
      limitCents: budgets[category] ?? null,
    }))
    .sort((a, b) => b.spentCents - a.spentCents)

  return {
    totalCents: categories.reduce((sum, item) => sum + item.spentCents, 0),
    budgetCents: Object.values(budgets).reduce((sum, cents) => sum + (cents ?? 0), 0),
    categories,
  }
}

/** Expenses grouped by date, newest day first, keeping the order inside each day. */
export function groupByDay(expenses: Expense[]) {
  const days = new Map<string, Expense[]>()
  for (const expense of expenses) {
    days.set(expense.spentOn, [...(days.get(expense.spentOn) ?? []), expense])
  }
  return [...days.entries()].sort(([a], [b]) => b.localeCompare(a))
}

/** CSV that opens correctly in Excel with Finnish settings: semicolons and decimal commas. */
export function toCsv(expenses: Expense[]) {
  const escape = (value: string) => (/[";\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value)
  const rows = expenses.map((expense) =>
    [
      expense.spentOn,
      escape(expense.description),
      CATEGORY_LABEL[expense.category],
      (expense.amountCents / 100).toFixed(2).replace('.', ','),
    ].join(';'),
  )
  return ['Date;Description;Category;Amount (EUR)', ...rows].join('\n')
}
