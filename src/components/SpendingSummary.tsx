import { CATEGORY_LABEL } from '../api/categories'
import { formatEuros } from '../utils/money'
import type { CategorySummary, MonthSummary } from '../utils/summary'
import styles from './SpendingSummary.module.css'

export function SpendingSummary({ summary, monthName }: { summary: MonthSummary; monthName: string }) {
  const { totalCents, budgetCents, categories } = summary
  // the bar's full width is the budget, or the total if spending went past it
  const scale = Math.max(totalCents, budgetCents, 1)
  const leftCents = budgetCents - totalCents

  return (
    <section className={styles.summary} aria-labelledby="summary-heading">
      <h2 id="summary-heading" className={styles.heading}>
        Spent in {monthName}
      </h2>
      <p className={styles.total}>{formatEuros(totalCents)}</p>

      {budgetCents > 0 ? (
        <p className={styles.budgetLine} data-over={leftCents < 0 ? '' : undefined}>
          {leftCents >= 0
            ? `${formatEuros(leftCents)} left of your ${formatEuros(budgetCents)} budget`
            : `${formatEuros(-leftCents)} over your ${formatEuros(budgetCents)} budget`}
        </p>
      ) : (
        <p className={styles.budgetLine}>Set monthly budgets to see how much you have left.</p>
      )}

      {totalCents > 0 && (
        <div className={styles.bar} aria-hidden="true">
          {categories
            .filter((item) => item.spentCents > 0)
            .map((item) => (
              <span
                key={item.category}
                className={styles.segment}
                style={{
                  width: `${(item.spentCents / scale) * 100}%`,
                  background: `var(--cat-${item.category})`,
                }}
              />
            ))}
          {budgetCents > 0 && (
            <span className={styles.marker} style={{ left: `${(budgetCents / scale) * 100}%` }} />
          )}
        </div>
      )}

      {categories.length > 0 && (
        <table className={styles.table}>
          <caption className="visually-hidden">Spending by category in {monthName}</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Spent</th>
              <th scope="col">Budget</th>
              <th scope="col" className={styles.meterCell}>
                <span className="visually-hidden">Budget used</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map((item) => (
              <CategoryRow key={item.category} item={item} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

function CategoryRow({ item }: { item: CategorySummary }) {
  const { category, spentCents, limitCents } = item
  const ratio = limitCents ? spentCents / limitCents : null
  const over = ratio !== null && ratio > 1

  return (
    <tr data-over={over ? '' : undefined}>
      <th scope="row">
        <span className={styles.swatch} style={{ background: `var(--cat-${category})` }} aria-hidden="true" />
        {CATEGORY_LABEL[category]}
      </th>
      <td>{formatEuros(spentCents)}</td>
      <td className={styles.limit}>{limitCents ? formatEuros(limitCents) : 'None'}</td>
      <td className={styles.meterCell}>
        {ratio !== null && (
          <>
            <span className={styles.meter}>
              <span style={{ width: `${Math.min(ratio, 1) * 100}%` }} />
            </span>
            <span className={styles.percent}>{Math.round(ratio * 100)}%</span>
          </>
        )}
      </td>
    </tr>
  )
}
