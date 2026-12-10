const euros = new Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR' })

/** 128450 -> "1 284,50 €" (Finnish formatting) */
export function formatEuros(cents: number) {
  return euros.format(cents / 100)
}

/**
 * Reads what people type into an amount field: "12", "12,5", "12.50", "1 284,50".
 * Returns cents, or null when the text isn't a positive amount with at most two decimals.
 */
export function parseEuros(input: string): number | null {
  const normalized = input.trim().replace(/[\s €]/g, '').replace(',', '.')

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null

  const cents = Math.round(Number(normalized) * 100)
  return cents > 0 ? cents : null
}

/** 1250 -> "12,50" for putting an amount back into an input */
export function centsToInput(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',')
}
