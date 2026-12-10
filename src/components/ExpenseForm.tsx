import { useId, useState, type FormEvent } from 'react'
import { CATEGORIES, CATEGORY_LABEL, isCategory, type Category } from '../api/categories'
import type { ExpenseInput } from '../api/expenses'
import { centsToInput, parseEuros } from '../utils/money'
import { today } from '../utils/month'
import styles from './ExpenseForm.module.css'

type Props = {
  initial?: ExpenseInput
  submitLabel: string
  onSubmit: (input: ExpenseInput) => Promise<void>
}

type Errors = Partial<Record<'amount' | 'description' | 'date' | 'form', string>>

export function ExpenseForm({ initial, submitLabel, onSubmit }: Props) {
  const id = useId()
  const [amount, setAmount] = useState(initial ? centsToInput(initial.amountCents) : '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? 'food')
  const [date, setDate] = useState(initial?.spentOn ?? today())
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const amountCents = parseEuros(amount)
    const next: Errors = {}
    if (amountCents === null) next.amount = 'Enter an amount in euros, like 12,50'
    if (description.trim() === '') next.description = 'Add a short description'
    if (!date) next.date = 'Pick a date'
    setErrors(next)
    if (Object.keys(next).length > 0 || amountCents === null) return

    setSaving(true)
    try {
      await onSubmit({ amountCents, description: description.trim(), category, spentOn: date })
      if (!initial) {
        // keep the category and date: people often add several expenses from the same day
        setAmount('')
        setDescription('')
      }
    } catch {
      setErrors({ form: "Couldn't save. Check your connection and try again." })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={`${id}-amount`}>Amount (€)</label>
        <input
          id={`${id}-amount`}
          className="input"
          inputMode="decimal"
          autoComplete="off"
          placeholder="12,50"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          aria-invalid={errors.amount ? true : undefined}
          aria-describedby={errors.amount ? `${id}-amount-error` : undefined}
        />
        {errors.amount && (
          <p id={`${id}-amount-error`} className="field-error">
            {errors.amount}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor={`${id}-description`}>Description</label>
        <input
          id={`${id}-description`}
          className="input"
          maxLength={80}
          placeholder="Groceries"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? `${id}-description-error` : undefined}
        />
        {errors.description && (
          <p id={`${id}-description-error`} className="field-error">
            {errors.description}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor={`${id}-category`}>Category</label>
        <select
          id={`${id}-category`}
          className="input"
          value={category}
          onChange={(event) => isCategory(event.target.value) && setCategory(event.target.value)}
        >
          {CATEGORIES.map((option) => (
            <option key={option} value={option}>
              {CATEGORY_LABEL[option]}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor={`${id}-date`}>Date</label>
        <input
          id={`${id}-date`}
          className="input"
          type="date"
          max={today()}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          aria-invalid={errors.date ? true : undefined}
        />
        {errors.date && <p className="field-error">{errors.date}</p>}
      </div>

      {errors.form && (
        <p className="field-error" role="alert">
          {errors.form}
        </p>
      )}

      <button type="submit" className="button" disabled={saving}>
        {saving ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
