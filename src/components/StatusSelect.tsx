import { InvoiceStatus } from '../types'

// "pending" maps to the underlying 'draft' status — an invoice that's been
// generated but isn't actively billed/overdue yet.
const OPTIONS: { value: InvoiceStatus; label: string }[] = [
  { value: 'draft', label: 'Në pritje' },
  { value: 'unpaid', label: 'Papaguar' },
  { value: 'paid', label: 'Paguar' },
]

interface Props {
  status: InvoiceStatus
  onChange: (status: InvoiceStatus) => void
  className?: string
}

const COLORS: Record<InvoiceStatus, string> = {
  draft: 'border-slate-300 text-ink/60',
  unpaid: 'border-amber-300 text-warn',
  partial: 'border-amber-300 text-warn',
  paid: 'border-emerald-300 text-good',
  overdue: 'border-red-300 text-bad',
}

export default function StatusSelect({ status, onChange, className = '' }: Props) {
  return (
    <select
      value={status}
      onChange={(e) => onChange(e.target.value as InvoiceStatus)}
      className={`text-xs font-medium rounded-full px-2.5 py-1 bg-white border cursor-pointer ${COLORS[status]} ${className}`}
    >
      {OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
      {/* keep overdue selectable too if it's already in that state, so it doesn't disappear from the list */}
      {status === 'overdue' && <option value="overdue">Overdue</option>}
      {status === 'partial' && <option value="partial">Partially paid</option>}
    </select>
  )
}
