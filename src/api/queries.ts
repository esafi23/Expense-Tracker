import { queryOptions } from '@tanstack/react-query'
import type { MonthKey } from '../utils/month'
import { getBudgets, listExpenses } from './expenses'

export const expensesQuery = (month: MonthKey) =>
  queryOptions({
    queryKey: ['expenses', month],
    queryFn: () => listExpenses(month),
  })

export const budgetsQuery = () =>
  queryOptions({
    queryKey: ['budgets'],
    queryFn: getBudgets,
  })
