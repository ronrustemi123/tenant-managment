import { InvoiceItem } from '../types'

/** Generates a human-readable invoice number, e.g. 2026-07-0001 */
export function generateInvoiceNumber(periodStart: Date, sequence: number): string {
  const year = periodStart.getFullYear()
  const month = String(periodStart.getMonth() + 1).padStart(2, '0')
  const seq = String(sequence).padStart(4, '0')
  return `${year}-${month}-${seq}`
}

export function formatMoney(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function computeTotals(items: Pick<InvoiceItem, 'amount' | 'vat_rate'>[]) {
  const subtotal = items.reduce((sum, i) => sum + i.amount, 0)
  const vat_total = items.reduce((sum, i) => sum + i.amount * (i.vat_rate / 100), 0)
  const total = subtotal + vat_total
  return {
    subtotal: round2(subtotal),
    vat_total: round2(vat_total),
    total: round2(total),
  }
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function firstAndLastOfMonth(year: number, month0: number) {
  const start = new Date(year, month0, 1)
  const end = new Date(year, month0 + 1, 0)
  return { start, end }
}

export function toISODate(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
