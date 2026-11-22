/** "£4,950.00" from minor units. */
export const formatMoney = (amountMinor: number, currency: string) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amountMinor / 100)

/** "£295.00 per month", or the amount alone for a one-off payment. */
export const formatPrice = (amountMinor: number, currency: string, interval: 'month' | 'year' | null) =>
  interval ? `${formatMoney(amountMinor, currency)} per ${interval}` : formatMoney(amountMinor, currency)
