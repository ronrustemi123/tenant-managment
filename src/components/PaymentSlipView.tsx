import { Invoice, Unit } from '../types'
import { formatMoney } from '../lib/invoice'
import { COMPANY } from '../config/company'
import { LABELS } from '../config/labels'

interface Props {
  invoice: Invoice
  unit: Unit
}

function periodLabel(periodStart: string): string {
  const [year, month] = periodStart.split('-')
  return `${month}.${year}`
}

export default function PaymentSlipView({ invoice, unit }: Props) {
  const reference = invoice.invoice_number

  return (
    <div className="mt-10 pt-6 border-t border-dashed border-ink/30 text-xs">
      <div className="text-[11px] text-ink/70 space-y-0.5 mb-4">
        <p className="font-medium">{COMPANY.paymentTermsNote}</p>
        <p>{COMPANY.disputeNote}</p>
        <p>{COMPANY.latePaymentNote}</p>
      </div>

      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-ink/50 mb-1">
        <span>{LABELS.transferConfirmation}</span>
        <span>{LABELS.paymentSlip}</span>
      </div>

      <div className="grid grid-cols-2 gap-6 border border-ink/20">
        <div className="p-3 border-r border-ink/20 space-y-2">
          <p className="text-center font-semibold text-[11px]">{LABELS.payer}</p>
          <Field label={LABELS.payerName} value={unit.tenant_name} />
          <Field label={LABELS.address} value={unit.address_line ?? ''} />
          <div className="grid grid-cols-2 gap-2">
            <Field label={LABELS.amountMkd} value={formatMoney(invoice.total)} mono />
            <Field label={LABELS.refCredit} value={reference} mono />
          </div>
          <Field label={LABELS.refDebit} value={reference} mono />
          <Field
            label={LABELS.purpose}
            value={`Одржување на зграда за месец ${periodLabel(invoice.period_start)}`}
          />
        </div>

        <div className="p-3 space-y-2">
          <p className="text-center font-semibold text-[11px]">{LABELS.recipient}</p>
          <Field label={LABELS.recipientName} value={`${COMPANY.legalName}, ${COMPANY.address}`} />
          <Field label={LABELS.recipientBank} value={COMPANY.bankName} />
          <Field label={LABELS.transactionAccount} value={COMPANY.transactionAccount} mono />
          <Field label={LABELS.amountMkd} value={formatMoney(invoice.total)} mono />
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-[9px] text-ink/40 uppercase tracking-wide leading-tight">{label}</p>
      <p className={`border-b border-ink/20 pb-0.5 ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  )
}
