import { monthRange, shiftMonth, type MonthKey } from '../utils/month'
import type { Category } from './categories'
import { supabase } from './supabase'

export type Expense = {
  id: string
  amountCents: number
  description: string
  category: Category
  spentOn: string
}

export type ExpenseInput = Omit<Expense, 'id'>

export type Budgets = Partial<Record<Category, number>>

type ExpenseRow = {
  id: string
  amount_cents: number
  description: string
  category: Category
  spent_on: string
}

const toExpense = (row: ExpenseRow): Expense => ({
  id: row.id,
  amountCents: row.amount_cents,
  description: row.description,
  category: row.category,
  spentOn: row.spent_on,
})

const toRow = (input: ExpenseInput) => ({
  amount_cents: input.amountCents,
  description: input.description,
  category: input.category,
  spent_on: input.spentOn,
})

export async function listExpenses(month: MonthKey): Promise<Expense[]> {
  const { from, to } = monthRange(month)
  const { data, error } = await supabase
    .from('expenses')
    .select('id, amount_cents, description, category, spent_on')
    .gte('spent_on', from)
    .lte('spent_on', to)
    .order('spent_on', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map(toExpense)
}

export async function addExpense(input: ExpenseInput) {
  // user_id is filled in by the database from the signed-in user
  const { error } = await supabase.from('expenses').insert(toRow(input))
  if (error) throw error
}

export async function updateExpense(id: string, input: ExpenseInput) {
  const { error } = await supabase.from('expenses').update(toRow(input)).eq('id', id)
  if (error) throw error
}

export async function deleteExpense(id: string) {
  const { error } = await supabase.from('expenses').delete().eq('id', id)
  if (error) throw error
}

export async function getBudgets(): Promise<Budgets> {
  const { data, error } = await supabase.from('budgets').select('category, monthly_limit_cents')
  if (error) throw error
  return Object.fromEntries(data.map((row) => [row.category, row.monthly_limit_cents]))
}

/** Saves the given limits and removes the categories that were cleared. */
export async function saveBudgets(budgets: Budgets) {
  const entries = Object.entries(budgets) as [Category, number | undefined][]
  const toSave = entries.filter(([, cents]) => cents !== undefined).map(([category, cents]) => ({
    category,
    monthly_limit_cents: cents as number,
  }))
  const toClear = entries.filter(([, cents]) => cents === undefined).map(([category]) => category)

  if (toSave.length > 0) {
    const { error } = await supabase.from('budgets').upsert(toSave, { onConflict: 'user_id,category' })
    if (error) throw error
  }
  if (toClear.length > 0) {
    const { error } = await supabase.from('budgets').delete().in('category', toClear)
    if (error) throw error
  }
}

/** Fills a fresh demo account with two months of believable data. */
export async function seedDemoData(month: MonthKey) {
  const last = shiftMonth(month, -1)
  const day = (key: MonthKey, dayOfMonth: number) => `${key}-${String(dayOfMonth).padStart(2, '0')}`
  const todayOfMonth = new Date().getDate()
  const thisMonth = (dayOfMonth: number) => day(month, Math.min(dayOfMonth, todayOfMonth))

  const sample: ExpenseInput[] = [
    { amountCents: 79500, description: 'Rent share', category: 'housing', spentOn: thisMonth(1) },
    { amountCents: 6420, description: 'Lidl weekly shop', category: 'food', spentOn: thisMonth(2) },
    { amountCents: 6000, description: 'HSL monthly ticket', category: 'transport', spentOn: thisMonth(2) },
    { amountCents: 1290, description: 'Lunch at Unicafe', category: 'food', spentOn: thisMonth(4) },
    { amountCents: 3990, description: 'Gym membership', category: 'health', spentOn: thisMonth(5) },
    { amountCents: 5875, description: 'K-Citymarket groceries', category: 'food', spentOn: thisMonth(8) },
    { amountCents: 2400, description: 'Cinema with friends', category: 'fun', spentOn: thisMonth(9) },
    { amountCents: 4999, description: 'Winter gloves', category: 'shopping', spentOn: thisMonth(10) },
    { amountCents: 3260, description: 'Prisma groceries', category: 'food', spentOn: thisMonth(11) },
    { amountCents: 1850, description: 'Pharmacy', category: 'health', spentOn: thisMonth(12) },
    { amountCents: 79500, description: 'Rent share', category: 'housing', spentOn: day(last, 1) },
    { amountCents: 6000, description: 'HSL monthly ticket', category: 'transport', spentOn: day(last, 1) },
    { amountCents: 21480, description: 'Groceries', category: 'food', spentOn: day(last, 14) },
    { amountCents: 8900, description: 'Concert ticket', category: 'fun', spentOn: day(last, 20) },
    { amountCents: 3990, description: 'Gym membership', category: 'health', spentOn: day(last, 5) },
  ]

  const { error } = await supabase.from('expenses').insert(sample.map(toRow))
  if (error) throw error

  await saveBudgets({ food: 35000, housing: 80000, transport: 6000, shopping: 5000, health: 6000, fun: 8000 })
}
