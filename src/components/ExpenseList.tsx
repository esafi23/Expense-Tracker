import { CATEGORY_LABEL } from '../api/categories'
import type { Expense } from '../api/expenses'
import { formatEuros } from '../utils/money'
import { dayLabel } from '../utils/month'
import { groupByDay } from '../utils/summary'
import styles from './ExpenseList.module.css'

type Props = {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
}

export function ExpenseList({ expenses, onEdit }: Props) {
  return (
    <div className={styles.days}>
      {groupByDay(expenses).map(([date, items]) => (
        <section key={date} aria-labelledby={`day-${date}`}>
          <h3 id={`day-${date}`} className={styles.day}>
            <span>{dayLabel(date)}</span>
            {items.length > 1 && <span>{formatEuros(items.reduce((sum, item) => sum + item.amountCents, 0))}</span>}
          </h3>
          <ul className={styles.list}>
            {items.map((expense) => (
              <li key={expense.id}>
                <button type="button" className={styles.row} onClick={() => onEdit(expense)}>
                  <span
                    className={styles.swatch}
                    style={{ background: `var(--cat-${expense.category})` }}
                    aria-hidden="true"
                  />
                  <span className={styles.text}>
                    <span className={styles.description}>{expense.description}</span>
                    <span className={styles.category}>{CATEGORY_LABEL[expense.category]}</span>
                  </span>
                  <span className={styles.amount}>{formatEuros(expense.amountCents)}</span>
                  <span className="visually-hidden">, edit</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
