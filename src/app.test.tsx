import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from './api/expenses'
import type { Expense } from './api/expenses'
import { renderApp } from './test/render'
import { currentMonth } from './utils/month'

// The data layer talks to Supabase; replace it so tests run without a network
vi.mock('./api/expenses', () => ({
  listExpenses: vi.fn(),
  getBudgets: vi.fn(),
  addExpense: vi.fn(),
  updateExpense: vi.fn(),
  deleteExpense: vi.fn(),
  saveBudgets: vi.fn(),
  seedDemoData: vi.fn(),
}))

const month = currentMonth()
const sample: Expense[] = [
  { id: '1', amountCents: 6420, description: 'Lidl weekly shop', category: 'food', spentOn: `${month}-01` },
  { id: '2', amountCents: 79500, description: 'Rent share', category: 'housing', spentOn: `${month}-01` },
]

const text = (value: string) => value.replace(/\s/g, ' ')

beforeEach(() => {
  vi.mocked(api.listExpenses).mockResolvedValue(sample)
  vi.mocked(api.getBudgets).mockResolvedValue({ food: 5000, housing: 80000 })
  vi.mocked(api.addExpense).mockResolvedValue()
  vi.mocked(api.updateExpense).mockResolvedValue()
  vi.mocked(api.deleteExpense).mockResolvedValue()
  vi.mocked(api.saveBudgets).mockResolvedValue()
})

describe('signed out', () => {
  it('sends visitors to the login page', async () => {
    renderApp('/', { signedIn: false })
    expect(await screen.findByRole('heading', { name: 'See where your money goes each month.' })).toBeInTheDocument()
  })

  it('starts the demo', async () => {
    const user = userEvent.setup()
    const { auth } = renderApp('/login', { signedIn: false })

    await user.click(screen.getByRole('button', { name: 'Try the demo' }))

    expect(auth.startDemo).toHaveBeenCalled()
  })
})

describe('dashboard', () => {
  it('shows the month total, what is left and categories over budget', async () => {
    renderApp('/')

    const summary = await screen.findByRole('region', { name: /^Spent in/ })
    expect(within(summary).getByText((content) => text(content) === '859,20 €')).toBeInTheDocument()
    expect(within(summary).getByText((content) => text(content) === '9,20 € over your 850,00 € budget')).toBeInTheDocument()

    const food = screen.getByRole('row', { name: /Food/ })
    expect(within(food).getByText('128%')).toBeInTheDocument()
  })

  it('adds an expense in cents', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await screen.findByText('Rent share')

    await user.type(screen.getByLabelText('Amount (€)'), '12,50')
    await user.type(screen.getByLabelText('Description'), 'Coffee')
    await user.selectOptions(screen.getByLabelText('Category'), 'fun')
    await user.click(screen.getByRole('button', { name: 'Add expense' }))

    await waitFor(() =>
      expect(api.addExpense).toHaveBeenCalledWith(
        expect.objectContaining({ amountCents: 1250, description: 'Coffee', category: 'fun' }),
        expect.anything(),
      ),
    )
  })

  it('explains what is wrong with the form instead of saving', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await screen.findByText('Rent share')

    await user.type(screen.getByLabelText('Amount (€)'), 'abc')
    await user.click(screen.getByRole('button', { name: 'Add expense' }))

    expect(screen.getByText('Enter an amount in euros, like 12,50')).toBeInTheDocument()
    expect(screen.getByText('Add a short description')).toBeInTheDocument()
    expect(api.addExpense).not.toHaveBeenCalled()
  })

  it('edits and deletes an expense from its dialog', async () => {
    const user = userEvent.setup()
    renderApp('/')

    await user.click(await screen.findByRole('button', { name: /Rent share/ }))
    const dialog = screen.getByRole('dialog', { name: 'Edit expense' })
    expect(within(dialog).getByLabelText('Amount (€)')).toHaveValue('795,00')

    await user.click(within(dialog).getByRole('button', { name: 'Delete expense' }))

    await waitFor(() => expect(api.deleteExpense).toHaveBeenCalledWith('2', expect.anything()))
  })

  it('opens an earlier month from the URL and can go back', async () => {
    const user = userEvent.setup()
    renderApp('/?month=2025-03')

    expect(await screen.findByRole('heading', { level: 1, name: 'March 2025' })).toBeInTheDocument()
    expect(api.listExpenses).toHaveBeenCalledWith('2025-03')

    await user.click(screen.getByRole('button', { name: 'Back to this month' }))

    expect(api.listExpenses).toHaveBeenLastCalledWith(month)
  })

  it('saves budgets, treating an empty field as no limit', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await screen.findByText('Rent share')

    await user.click(screen.getByRole('button', { name: 'Budgets' }))
    const dialog = screen.getByRole('dialog', { name: 'Monthly budgets' })
    await user.clear(within(dialog).getByLabelText('Food'))
    await user.type(within(dialog).getByLabelText('Fun'), '80')
    await user.click(within(dialog).getByRole('button', { name: 'Save budgets' }))

    await waitFor(() =>
      expect(api.saveBudgets).toHaveBeenCalledWith(
        expect.objectContaining({ food: undefined, housing: 80000, fun: 8000 }),
        expect.anything(),
      ),
    )
  })
})
