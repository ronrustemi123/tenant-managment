import { Invoice, Property, Unit } from '../types'
import { formatMoney } from '../lib/invoice'
import { COMPANY } from '../config/company'
import { LABELS, bilingual } from '../config/labels'
import PaymentSlipView from './PaymentSlipView'

interface Props {
  invoice: Invoice
  unit: Unit
  property: Property
}

export default function InvoicePrintView({ invoice, unit, property }: Props) {
  return (
    <div data-print-area className="bg-white mx-auto max-w-[210mm] p-10 text-ink font-sans text-sm">
      {/* Company header */}
      <div className="flex justify-between items-start pb-4">
        <div className="text-xs leading-relaxed text-ink/70">
          <p className="font-semibold text-ink">{COMPANY.legalName}</p>
          <p>{COMPANY.legalNote}</p>
          <p className="mt-1">{COMPANY.address}</p>
          <p>{COMPANY.phones}</p>
          <p className="text-accent">{COMPANY.email}</p>
          <p className="text-accent">{COMPANY.website}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tracking-tight text-accent leading-none">{COMPANY.name}</p>
          <p className="text-[10px] uppercase tracking-[0.15em] text-accent/70 mt-1">{COMPANY.tagline}</p>
        </div>
      </div>
      <div className="border-t-2 border-accent/30 mb-6" />

      {/* Invoice meta + client */}
      <div className="grid grid-cols-2 gap-8 mb-6">
        <div>
          <p className="text-sm">
            <span className="font-semibold">{LABELS.invoiceTitle}</span>{' '}
            <span className="font-mono font-semibold">{invoice.invoice_number}</span>
          </p>
          <div className="mt-3 space-y-1">
            <MetaRow label={LABELS.issueDate} value={invoice.issue_date} />
            <MetaRow label={LABELS.dueDate} value={invoice.due_date} />
          </div>
        </div>
        <div className="border border-ink/20 rounded-md px-4 py-3 text-center self-start">
          <p className="font-medium">{unit.tenant_name}</p>
          <p className="text-ink/60 text-xs mt-0.5">
            {unit.address_line} {unit.unit_number && `бр${unit.unit_number}`}
          </p>
        </div>
      </div>

      {/* Line items */}
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y border-ink/70 text-[11px] leading-tight">
            <th className="text-left py-1.5 font-semibold">{LABELS.description}</th>
            <th className="text-right py-1.5 font-semibold w-24">{LABELS.base}</th>
            <th className="text-right py-1.5 font-semibold w-20">{LABELS.vat}</th>
            <th className="text-right py-1.5 font-semibold w-24">{LABELS.amount}</th>
          </tr>
        </thead>
        <tbody>
          {(invoice.items ?? []).map((item) => (
            <tr key={item.id} className="border-b border-slate-100">
              <td className="py-1.5">{bilingual(item.description, item.description_sq)}</td>
              <td className="py-1.5 text-right font-mono">{formatMoney(item.amount)}</td>
              <td className="py-1.5 text-right font-mono text-ink/60">{item.vat_rate.toFixed(2)}%</td>
              <td className="py-1.5 text-right font-mono">{formatMoney(item.amount + item.vat_amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mt-4">
        <div className="w-64 space-y-1">
          <TotalRow label={LABELS.base} value={invoice.subtotal} />
          <TotalRow label={LABELS.vat} value={invoice.vat_total} />
          <div className="flex justify-between pt-2 border-t-2 border-ink/80 font-bold text-base">
            <span>{LABELS.total}</span>
            <span className="font-mono">{formatMoney(invoice.total)}</span>
          </div>
          {invoice.outstanding_balance > 0 && (
            <div className="flex justify-between pt-2 text-bad text-xs">
              <span>{LABELS.outstandingBalance}</span>
              <span className="font-mono">{formatMoney(invoice.outstanding_balance)}</span>
            </div>
          )}
        </div>
      </div>

      <PaymentSlipView invoice={invoice} unit={unit} />
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="text-xs">
      <span className="text-ink/50">{label}: </span>
      <span className="font-medium">{value}</span>
    </p>
  )
}

function TotalRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between text-ink/70 text-sm">
      <span>{label}</span>
      <span className="font-mono">{formatMoney(value)}</span>
    </div>
  )
}
