import { useId, useState, type FormEvent } from 'react'
import { CATEGORIES, CATEGORY_LABEL, type Category } from '../api/categories'
import type { Budgets } from '../api/expenses'
import { centsToInput, parseEuros } from '../utils/money'
import styles from './BudgetsForm.module.css'

type Props = {
  budgets: Budgets
  onSubmit: (budgets: Budgets) => Promise<void>
}

export function BudgetsForm({ budgets, onSubmit }: Props) {
  const id = useId()
  const [values, setValues] = useState<Record<Category, string>>(
    () =>
      Object.fromEntries(
        CATEGORIES.map((category) => [category, budgets[category] ? centsToInput(budgets[category]) : '']),
      ) as Record<Category, string>,
  )
  const [invalid, setInvalid] = useState<Category[]>([])
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const next: Budgets = {}
    const bad: Category[] = []
    for (const category of CATEGORIES) {
      const text = values[category].trim()
      if (text === '') {
        next[category] = undefined // an empty field removes that budget
        continue
      }
      const cents = parseEuros(text)
      if (cents === null) bad.push(category)
      else next[category] = cents
    }

    setInvalid(bad)
    if (bad.length > 0) return

    setSaving(true)
    setFailed(false)
    try {
      await onSubmit(next)
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className={styles.intro}>Monthly limit per category, in euros. Leave a field empty for no limit.</p>

      <div className={styles.grid}>
        {CATEGORIES.map((category) => {
          const isInvalid = invalid.includes(category)
          return (
            <div key={category} className={styles.row}>
              <label htmlFor={`${id}-${category}`}>
                <span className={styles.swatch} style={{ background: `var(--cat-${category})` }} aria-hidden="true" />
                {CATEGORY_LABEL[category]}
              </label>
              <input
                id={`${id}-${category}`}
                className="input"
                inputMode="decimal"
                placeholder="No limit"
                value={values[category]}
                onChange={(event) => setValues({ ...values, [category]: event.target.value })}
                aria-invalid={isInvalid ? true : undefined}
              />
            </div>
          )
        })}
      </div>

      {invalid.length > 0 && (
        <p className="field-error" role="alert">
          Check the {invalid.map((category) => CATEGORY_LABEL[category]).join(', ')} amount. Use a number like 250 or
          250,50.
        </p>
      )}
      {failed && (
        <p className="field-error" role="alert">
          Couldn't save the budgets. Try again.
        </p>
      )}

      <button type="submit" className={`button ${styles.save}`} disabled={saving}>
        {saving ? 'Saving…' : 'Save budgets'}
      </button>
    </form>
  )
}
