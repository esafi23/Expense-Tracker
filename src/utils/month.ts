/** A month as "2026-12". Dates are "2026-12-11", matching Postgres `date`. */
export type MonthKey = string

const pad = (value: number) => String(value).padStart(2, '0')

export function toDateString(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function today() {
  return toDateString(new Date())
}

export function currentMonth(): MonthKey {
  return today().slice(0, 7)
}

export function isMonthKey(value: string | null): value is MonthKey {
  return value !== null && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

/** First and last day of the month, both included. */
export function monthRange(month: MonthKey) {
  const [year, monthIndex] = month.split('-').map(Number)
  const lastDay = new Date(year, monthIndex, 0).getDate()
  return { from: `${month}-01`, to: `${month}-${pad(lastDay)}` }
}

export function shiftMonth(month: MonthKey, by: number): MonthKey {
  const [year, monthIndex] = month.split('-').map(Number)
  const date = new Date(year, monthIndex - 1 + by, 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

export function monthLabel(month: MonthKey) {
  const [year, monthIndex] = month.split('-').map(Number)
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(year, monthIndex - 1, 1))
}

/** "2026-12-11" -> "Friday 11 December" */
export function dayLabel(date: string) {
  const [year, monthIndex, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(year, monthIndex - 1, day),
  )
}
