import { Document, Page, Text, View, StyleSheet, pdf, Font } from '@react-pdf/renderer'
import { Invoice, Property, Unit } from '../types'
import { formatMoney } from './invoice'
import { COMPANY } from '../config/company'
import notoSansUrl from '../assets/NotoSans.ttf'
import { LABELS, bilingual } from '../config/labels'

// Helvetica (the @react-pdf/renderer default) has no Cyrillic glyphs, so we
// register Noto Sans, which does. Weights matter: regular + bold covers
// everything used below.
Font.register({
  family: 'Noto Sans',
  src: notoSansUrl,
})

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Noto Sans', color: '#1C2B3A' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 16 },
  companyBlock: { fontSize: 8, lineHeight: 1.5, color: '#4A5A6A' },
  companyLegalName: { fontFamily: 'Noto Sans', fontWeight: 700, color: '#1C2B3A', marginBottom: 2 },
  companyName: { fontSize: 20, fontWeight: 700, color: '#2B6CB0', textAlign: 'right' },
  companyTagline: { fontSize: 8, color: '#2B6CB0', textAlign: 'right', letterSpacing: 1, marginTop: 2 },
  divider: { borderTopWidth: 2, borderColor: '#DDE3E9', marginBottom: 20 },
  metaGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  invoiceLabel: { fontSize: 10 },
  invoiceNumber: { fontFamily: 'Noto Sans', fontWeight: 700 },
  metaLabel: { fontSize: 8, color: '#8A96A3' },
  metaValue: { fontWeight: 700 },
  clientBox: { borderWidth: 1, borderColor: '#DDE3E9', borderRadius: 4, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center', width: 220 },
  clientName: { fontWeight: 700 },
  clientAddress: { fontSize: 8, color: '#6B7A8A', marginTop: 2, textAlign: 'center' },
  label: { fontSize: 8, textTransform: 'uppercase', color: '#8A96A3' },
  table: { marginTop: 4 },
  tableHeaderRow: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#1C2B3A', paddingVertical: 5 },
  tableRow: { flexDirection: 'row', borderBottomWidth: 0.5, borderColor: '#EEF1F4', paddingVertical: 6 },
  colDesc: { flex: 1 },
  colBase: { width: 70, textAlign: 'right' },
  colVat: { width: 55, textAlign: 'right' },
  colAmount: { width: 70, textAlign: 'right' },
  totalsBlock: { alignSelf: 'flex-end', width: 220, marginTop: 12 },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2, color: '#4A5A6A' },
  grandTotalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1.5, borderColor: '#1C2B3A' },
})

interface Props {
  invoice: Invoice
  unit: Unit
  property: Property
}

export function InvoicePdfDocument({ invoice, unit }: Props) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Company header */}
        <View style={styles.headerRow}>
          <View style={styles.companyBlock}>
            <Text style={styles.companyLegalName}>{COMPANY.legalName}</Text>
            <Text>{COMPANY.legalNote}</Text>
            <Text style={{ marginTop: 4 }}>{COMPANY.address}</Text>
            <Text>{COMPANY.phones}</Text>
            <Text>{COMPANY.email}</Text>
            <Text>{COMPANY.website}</Text>
          </View>
          <View>
            <Text style={styles.companyName}>{COMPANY.name}</Text>
            <Text style={styles.companyTagline}>{COMPANY.tagline}</Text>
          </View>
        </View>
        <View style={styles.divider} />

        {/* Invoice meta + client */}
        <View style={styles.metaGrid}>
          <View>
            <Text style={styles.invoiceLabel}>
              Фактура - Пресметка број <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
            </Text>
            <View style={{ marginTop: 8 }}>
              <Text style={styles.metaLabel}>Дата: <Text style={styles.metaValue}>{invoice.issue_date}</Text></Text>
              <Text style={[styles.metaLabel, { marginTop: 3 }]}>
                Рок на плаќање: <Text style={styles.metaValue}>{invoice.due_date}</Text>
              </Text>
            </View>
          </View>
          <View style={styles.clientBox}>
            <Text style={styles.clientName}>{unit.tenant_name}</Text>
            <Text style={styles.clientAddress}>
              {unit.address_line} {unit.unit_number ? `бр${unit.unit_number}` : ''}
            </Text>
          </View>
        </View>

        {/* Line items */}
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.colDesc, styles.label]}>{LABELS.description}</Text>
            <Text style={[styles.colBase, styles.label]}>{LABELS.base}</Text>
            <Text style={[styles.colVat, styles.label]}>{LABELS.vat}</Text>
            <Text style={[styles.colAmount, styles.label]}>{LABELS.amount}</Text>
          </View>
          {(invoice.items ?? []).map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{bilingual(item.description, item.description_sq)}</Text>
              <Text style={styles.colBase}>{formatMoney(item.amount)}</Text>
              <Text style={styles.colVat}>{item.vat_rate.toFixed(2)}%</Text>
              <Text style={styles.colAmount}>{formatMoney(item.amount + item.vat_amount)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text>{LABELS.base}</Text>
            <Text>{formatMoney(invoice.subtotal)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text>{LABELS.vat}</Text>
            <Text>{formatMoney(invoice.vat_total)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={{ fontWeight: 700 }}>{LABELS.total}</Text>
            <Text style={{ fontWeight: 700 }}>{formatMoney(invoice.total)}</Text>
          </View>
          {invoice.outstanding_balance > 0 && (
            <View style={styles.totalsRow}>
              <Text style={{ color: '#B3261E' }}>Заостанат долг</Text>
              <Text style={{ color: '#B3261E' }}>{formatMoney(invoice.outstanding_balance)}</Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 30, paddingTop: 12, borderTopWidth: 1, borderColor: '#DDE3E9', borderStyle: 'dashed' }}>
          <Text style={{ fontSize: 8, color: '#4A5A6A', marginBottom: 2 }}>{COMPANY.paymentTermsNote}</Text>
          <Text style={{ fontSize: 8, color: '#4A5A6A', marginBottom: 2 }}>{COMPANY.disputeNote}</Text>
          <Text style={{ fontSize: 8, color: '#4A5A6A', marginBottom: 10 }}>{COMPANY.latePaymentNote}</Text>

          <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: '#DDE3E9' }}>
            <View style={{ flex: 1, padding: 8, borderRightWidth: 1, borderColor: '#DDE3E9' }}>
              <Text style={{ fontSize: 8, fontWeight: 700, textAlign: 'center', marginBottom: 6 }}>УПЛАТУВАЧ</Text>
              <PdfField label="Име и презиме" value={unit.tenant_name} />
              <PdfField label="Адреса" value={unit.address_line ?? ''} />
              <PdfField label="Износ (МКД)" value={formatMoney(invoice.total)} />
              <PdfField label="Повикување на број" value={invoice.invoice_number} />
              <PdfField
                label="Цел на дознака"
                value={`Одржување на зграда за месец ${invoice.period_start.split('-')[1]}.${invoice.period_start.split('-')[0]}`}
              />
            </View>
            <View style={{ flex: 1, padding: 8 }}>
              <Text style={{ fontSize: 8, fontWeight: 700, textAlign: 'center', marginBottom: 6 }}>ПРИМАЧ</Text>
              <PdfField label="Назив и седиште" value={`${COMPANY.legalName}, ${COMPANY.address}`} />
              <PdfField label="Банка" value={COMPANY.bankName} />
              <PdfField label="Трансакциска сметка" value={COMPANY.transactionAccount} />
              <PdfField label="Износ (МКД)" value={formatMoney(invoice.total)} />
            </View>
          </View>
        </View>
      </Page>
    </Document>
  )
}

/** Generates a PDF blob and triggers a browser download. */
export async function downloadInvoicePdf(props: Props) {
  const blob = await pdf(<InvoicePdfDocument {...props} />).toBlob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `invoice-${props.invoice.invoice_number}.pdf`
  a.click()
  URL.revokeObjectURL(url)
}

function PdfField({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ marginBottom: 5 }}>
      <Text style={{ fontSize: 6, color: '#8A96A3', textTransform: 'uppercase' }}>{label}</Text>
      <Text style={{ fontSize: 8, borderBottomWidth: 0.5, borderColor: '#DDE3E9', paddingBottom: 1 }}>{value}</Text>
    </View>
  )
}
