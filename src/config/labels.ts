// Fixed bilingual UI labels for invoice templates (print + PDF).
// Format matches the client's convention: "Macedonian/Albanian"
export const LABELS = {
  invoiceTitle: 'Фактура - Пресметка број/Faturë - Llogaritje numër',
  issueDate: 'Дата/Data',
  dueDate: 'Рок на плаќање/Afati i pagesës',
  description: 'Опис/Përshkrimi',
  base: 'Основа/Baza',
  vat: 'ДДВ/TVSH',
  amount: 'Износ/Shuma',
  total: 'Вкупно/Gjithsej',
  outstandingBalance: 'Заостанат долг/Borxh i mbetur',

  // Payment slip
  transferConfirmation: 'Потврда за налог за пренос/Konfirmim për urdhër transferimi',
  paymentSlip: 'Уплатница/Fletëpagesa',
  payer: 'УПЛАТУВАЧ/PAGUESI',
  recipient: 'ПРИМАЧ/MARRËSI',
  payerName: 'Име и презиме/Назив и седиште на уплатувач/Emri e mbiemri/Emërtimi dhe selia e paguesit',
  address: 'Адреса/Adresa',
  amountMkd: 'Износ (МКД)/Shuma (MKD)',
  refCredit: 'Повикување на број - одобрување/Referenca - kreditim',
  refDebit: 'Повикување на број - задолжување/Referenca - debitim',
  purpose: 'Цел на дознака/Qëllimi i pagesës',
  recipientName: 'Назив и седиште на примач/Emërtimi dhe selia e marrësit',
  recipientBank: 'Банка на примач/Banka e marrësit',
  transactionAccount: 'Трансакциска сметка/Llogaria e transaksionit',
} as const

/** Splits a "mk/sq" label into its two halves for layouts that stack them. */
export function splitLabel(label: string): [string, string] {
  const [mk, sq] = label.split('/')
  return [mk, sq]
}

/** Combines a Macedonian value and optional Albanian value into "mk/sq" or just "mk". */
export function bilingual(mk: string, sq?: string | null): string {
  return sq && sq.trim() ? `${mk}/${sq}` : mk
}
