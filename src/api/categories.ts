export const CATEGORIES = ['food', 'housing', 'transport', 'shopping', 'health', 'fun', 'other'] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABEL: Record<Category, string> = {
  food: 'Food',
  housing: 'Housing',
  transport: 'Transport',
  shopping: 'Shopping',
  health: 'Health',
  fun: 'Fun',
  other: 'Other',
}

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value)
}
