import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import {
  addExpense,
  deleteExpense,
  saveBudgets,
  updateExpense,
  type Budgets,
  type Expense,
  type ExpenseInput,
} from '../api/expenses'
import { budgetsQuery, expensesQuery } from '../api/queries'
import { useAuth } from '../auth/context'
import { BudgetsForm } from '../components/BudgetsForm'
import { Dialog } from '../components/Dialog'
import { ExpenseForm } from '../components/ExpenseForm'
import { ExpenseList } from '../components/ExpenseList'
import { SpendingSummary } from '../components/SpendingSummary'
import { currentMonth, isMonthKey, monthLabel, shiftMonth } from '../utils/month'
import { summarize, toCsv } from '../utils/summary'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('month')
  const month = isMonthKey(requested) ? requested : currentMonth()
  const isCurrentMonth = month === currentMonth()

  const { isDemo, signOut } = useAuth()
  const queryClient = useQueryClient()
  const expenses = useQuery(expensesQuery(month))
  const budgets = useQuery(budgetsQuery())

  const [editing, setEditing] = useState<Expense | null>(null)
  const [budgetsOpen, setBudgetsOpen] = useState(false)

  // an expense can move to another month when its date changes, so refresh every cached month
  const refreshExpenses = () => queryClient.invalidateQueries({ queryKey: ['expenses'] })

  const add = useMutation({ mutationFn: addExpense, onSuccess: refreshExpenses })
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ExpenseInput }) => updateExpense(id, input),
    onSuccess: refreshExpenses,
  })
  const remove = useMutation({ mutationFn: deleteExpense, onSuccess: refreshExpenses })
  const setBudgets = useMutation({
    mutationFn: saveBudgets,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['budgets'] }),
  })

  const goToMonth = (next: string) => setParams(next === currentMonth() ? {} : { month: next })

  const downloadCsv = () => {
    if (!expenses.data) return
    const blob = new Blob(['﻿' + toCsv(expenses.data)], { type: 'text/csv;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `expenses-${month}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const loading = expenses.isPending || budgets.isPending
  const failed = expenses.isError || budgets.isError
  const summary = expenses.data && budgets.data ? summarize(expenses.data, budgets.data) : null

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.wordmark}>
          Kukkaro
        </Link>
        {isDemo && <span className={styles.demoBadge}>Demo account</span>}
        <div className={styles.headerActions}>
          <button type="button" className="button" data-variant="quiet" onClick={() => setBudgetsOpen(true)}>
            Budgets
          </button>
          <button type="button" className="button" data-variant="quiet" onClick={() => void signOut()}>
            {isDemo ? 'End demo' : 'Sign out'}
          </button>
        </div>
      </header>

      <nav className={styles.monthNav} aria-label="Month">
        <button
          type="button"
          className={styles.arrow}
          onClick={() => goToMonth(shiftMonth(month, -1))}
          aria-label={`Previous month, ${monthLabel(shiftMonth(month, -1))}`}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </button>
        <h1 className={styles.month} aria-live="polite">
          {monthLabel(month)}
        </h1>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => goToMonth(shiftMonth(month, 1))}
          disabled={isCurrentMonth}
          aria-label={`Next month, ${monthLabel(shiftMonth(month, 1))}`}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </button>
        {!isCurrentMonth && (
          <button type="button" className={styles.thisMonth} onClick={() => goToMonth(currentMonth())}>
            Back to this month
          </button>
        )}
      </nav>

      <div className={styles.layout}>
        <aside className={styles.add} aria-labelledby="add-heading">
          <h2 id="add-heading">Add an expense</h2>
          <ExpenseForm submitLabel="Add expense" onSubmit={(input) => add.mutateAsync(input)} />
        </aside>

        <main className={styles.main}>
          {failed ? (
            <div className={styles.message} role="alert">
              <p>Couldn't load your expenses.</p>
              <button
                type="button"
                className="button"
                data-variant="quiet"
                onClick={() => {
                  void expenses.refetch()
                  void budgets.refetch()
                }}
              >
                Try again
              </button>
            </div>
          ) : loading || !summary ? (
            <div className={styles.skeleton} aria-label="Loading" />
          ) : (
            <>
              <SpendingSummary summary={summary} monthName={monthLabel(month).split(' ')[0]} />

              <section className={styles.expenses} aria-labelledby="expenses-heading">
                <div className={styles.expensesHeader}>
                  <h2 id="expenses-heading">Expenses</h2>
                  {expenses.data.length > 0 && (
                    <button type="button" className="button" data-variant="quiet" onClick={downloadCsv}>
                      Download CSV
                    </button>
                  )}
                </div>
                {expenses.data.length === 0 ? (
                  <p className={styles.empty}>
                    No expenses in {monthLabel(month)}.{' '}
                    {isCurrentMonth ? 'Add your first one with the form.' : 'Pick another month or add one with its date.'}
                  </p>
                ) : (
                  <ExpenseList expenses={expenses.data} onEdit={setEditing} />
                )}
              </section>
            </>
          )}
        </main>
      </div>

      <Dialog title="Edit expense" open={editing !== null} onClose={() => setEditing(null)}>
        {editing && (
          <>
            <ExpenseForm
              initial={editing}
              submitLabel="Save changes"
              onSubmit={async (input) => {
                await update.mutateAsync({ id: editing.id, input })
                setEditing(null)
              }}
            />
            <button
              type="button"
              className={`button ${styles.delete}`}
              data-variant="danger"
              onClick={async () => {
                await remove.mutateAsync(editing.id)
                setEditing(null)
              }}
            >
              Delete expense
            </button>
          </>
        )}
      </Dialog>

      <Dialog title="Monthly budgets" open={budgetsOpen} onClose={() => setBudgetsOpen(false)}>
        {budgets.data && (
          <BudgetsForm
            budgets={budgets.data}
            onSubmit={async (next: Budgets) => {
              await setBudgets.mutateAsync(next)
              setBudgetsOpen(false)
            }}
          />
        )}
      </Dialog>
    </div>
  )
}
