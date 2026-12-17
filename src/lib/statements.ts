import type { Transaction, Account } from '@/types/banking';
import { money, dateTime, label } from '@/lib/format';
import { statementSummary, type StatementSummary } from '@/lib/statementSummary';
import { toast } from 'sonner';
function saveBlob(content: string, name: string, type: string) {
 const url = URL.createObjectURL(new Blob([content], { type })); const link = document.createElement('a');
 link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function downloadCsv(transactions: Transaction[], account: Account) {
 const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
 const lines = [['Reference', 'Date', 'Account', 'Category', 'Description', 'Currency', 'Debit', 'Credit', 'Running balance'], ...transactions.map(t => [t.reference, dateTime(t.created_at), account.account_number, label(t.kind), t.description, t.currency, (Number(t.debit_minor) / 100).toFixed(2), (Number(t.credit_minor) / 100).toFixed(2), (Number(t.balance_minor) / 100).toFixed(2)])];
 saveBlob('\ufeff' + lines.map(line => line.map(value => escape(/^[\s]*[=+@-]/.test(value) ? `'${value}` : value)).join(',')).join('\r\n'), `aurevia-${account.account_number}.csv`, 'text/csv;charset=utf-8');
 toast.success('Selected ledger records exported.');
}
export async function downloadPdf(transactions: Transaction[], account: Account, holder: string, period: string, summary?: StatementSummary) {
 const { jsPDF } = await import('jspdf'); const doc = new jsPDF();
 const totals = summary || statementSummary(transactions, account.id);
 const header = () => { doc.setFontSize(18); doc.text('AUREVIA NATIONAL BANK', 16, 20); doc.setFontSize(10); doc.text(`Ledger statement | ${period}`, 16, 30); doc.text(doc.splitTextToSize(`${holder} | ${account.account_number} | ${account.currency}`, 175), 16, 38); };
 header(); doc.setFontSize(10);
 doc.text(`Opening balance: ${money(totals.openingMinor, account.currency)}    Closing balance: ${money(totals.closingMinor, account.currency)}`, 16, 55);
 doc.text(`Total credits: ${money(totals.creditsMinor, account.currency)}    Total debits: ${money(totals.debitsMinor, account.currency)}`, 16, 63);
 let y = 78;
 for (const transaction of [...totals.records].reverse()) {
  const description = doc.splitTextToSize(transaction.description, 175); const height = description.length * 5 + 26;
  if (y + height > 267) { doc.addPage(); header(); y = 57; }
  doc.setFontSize(9); doc.text(`${dateTime(transaction.created_at)} | ${transaction.reference}`, 16, y);
  doc.text(description, 16, y + 7);
  doc.text(`Debit ${money(transaction.debit_minor, transaction.currency)} | Credit ${money(transaction.credit_minor, transaction.currency)} | Balance ${money(transaction.balance_minor, transaction.currency)}`, 16, y + description.length * 5 + 15);
  y += height;
 }
 if (!totals.records.length) doc.text('No posted entries in this period. The opening balance is carried forward.', 16, y);
 const pages = doc.getNumberOfPages();
 for (let page = 1; page <= pages; page++) { doc.setPage(page); doc.setFontSize(8); doc.text('Posted ledger records only. Not institution-signed; pending requests are excluded.', 16, 282); doc.text(`Page ${page} of ${pages}`, 16, 289); }
 doc.save(`aurevia-${account.account_number}-${period.replace(/[^a-z0-9-]/gi, '-')}.pdf`); toast.success('Complete period statement downloaded.');
}
export async function downloadReceipt(transaction: Transaction) {
 await import('jspdf').then(({ jsPDF }) => {
  const doc = new jsPDF(); doc.setFontSize(22); doc.text('AUREVIA', 20, 25); doc.setFontSize(12);
  const fields = ['Posted ledger transaction receipt', `Reference: ${transaction.reference}`, `Date: ${dateTime(transaction.created_at)}`, `Category: ${label(transaction.kind)}`, `Amount: ${money(Number(transaction.credit_minor) || Number(transaction.debit_minor), transaction.currency)}`, `Direction: ${Number(transaction.credit_minor) > 0 ? 'Credit' : 'Debit'}`, 'Ledger status: Posted', `Description: ${transaction.description}`, 'This document is not an independent provider settlement confirmation.'];
  let y = 45; for (const field of fields) { const lines = doc.splitTextToSize(field, 165); doc.text(lines, 20, y); y += lines.length * 7 + 6; }
  doc.save(`${transaction.reference}.pdf`); toast.success('Posted transaction receipt downloaded.');
 }).catch((error: Error) => toast.error(`Receipt could not be generated: ${error.message}`));
}
