import { InvoiceStatus } from '../types'

const STYLES: Record<InvoiceStatus, string> = {
  draft: 'bg-slate-100 text-ink/60',
  unpaid: 'bg-amber-50 text-warn',
  partial: 'bg-amber-50 text-warn',
  paid: 'bg-emerald-50 text-good',
  overdue: 'bg-red-50 text-bad',
}

const LABELS: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  unpaid: 'Papaguar',
  partial: 'Partially paid',
  paid: 'Paguar',
  overdue: 'Overdue',
}

export default function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  )
}
