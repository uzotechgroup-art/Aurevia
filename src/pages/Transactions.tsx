import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAccounts, useTransactions, useBankingTable } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import type { CustomerProfile, Transaction } from '@/types/banking';
import { downloadCsv, downloadPdf } from '@/lib/statements';
import { statementSummary } from '@/lib/statementSummary';
import { money } from '@/lib/format';
import TransactionTable from '@/components/features/TransactionTable';
import PageHeading from '@/components/features/PageHeading';
import QueryState from '@/components/features/QueryState';

export default function Transactions() {
  const { user } = useAuth();
  const accounts = useAccounts();
  const query = useTransactions();
  const profiles = useBankingTable<CustomerProfile>('customer_profiles');

  const [search, setSearch] = useState('');
  const [accountId, setAccountId] = useState('');
  const [month, setMonth] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [selectedReceiptId, setSelectedReceiptId] = useState('');

  const selected = accounts.data?.find((a) => a.id === accountId) || accounts.data?.[0];

  const filtered = useMemo(
    () =>
      query.data?.filter(
        (t) =>
          t.account_id === selected?.id &&
          `${t.reference} ${t.description}`.toLowerCase().includes(search.toLowerCase()) &&
          (!month || t.created_at.slice(0, 7) === month) &&
          (category === 'all' || t.kind === category)
      ) || [],
    [query.data, selected?.id, search, month, category]
  );

  const summary = useMemo(
    () => statementSummary(query.data || [], selected?.id || '', month),
    [query.data, selected?.id, month]
  );

  const receiptTx: Transaction | undefined =
    filtered.find((t) => t.id === selectedReceiptId) || filtered[0];

  const exportStatement = () => {
    if (!selected) return;
    setDownloading(true);
    void downloadPdf(
      summary.records,
      selected,
      profiles.data?.find((p) => p.user_id === user?.id)?.full_name || user?.username || '',
      month || 'All dates',
      summary
    )
      .catch((error: Error) => toast.error(error.message))
      .finally(() => setDownloading(false));
  };

  const printReceipt = (tx: Transaction) => {
    const holderName =
      profiles.data?.find((p) => p.user_id === user?.id)?.full_name || user?.username || 'Dawn McConnell';
    const isCredit = tx.credit_minor > 0;
    const amountStr = money(isCredit ? tx.credit_minor : tx.debit_minor, tx.currency);
    const balStr = money(tx.balance_minor, tx.currency);

    const win = window.open('', '_blank', 'width=720,height=840');
    if (!win) {
      toast.error('Please allow pop-ups to print your bank receipt.');
      return;
    }

    const html = [
      '<html><head><title>Aurevia Bank Advice - ' + tx.reference + '</title>',
      '<style>body{font-family:sans-serif;color:#0f172a;padding:40px}.header{border-bottom:2px solid #0f172a;padding-bottom:16px;display:flex;justify-content:space-between;align-items:center}.brand{font-size:22px;font-weight:700}.badge{background:#dcfce7;color:#166534;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:600}.amount-box{margin:28px 0;padding:20px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px}.amount-label{font-size:12px;text-transform:uppercase;color:#64748b}.amount-val{font-size:32px;font-weight:700;margin-top:6px}table{width:100%;border-collapse:collapse;margin-top:16px}td{padding:12px 0;border-bottom:1px solid #e2e8f0;font-size:14px}td.label{color:#64748b;width:40%}td.val{font-weight:600;text-align:right}.footer{margin-top:36px;font-size:12px;color:#64748b;line-height:1.6}</style>',
      '</head><body>',
      '<div class="header"><div class="brand">AUREVIA COMMERCIAL BANK</div><span class="badge">SETTLED · CONFIRMED</span></div>',
      '<div class="amount-box"><div class="amount-label">' + (isCredit ? 'Incoming Credit Settlement' : 'Outgoing Debit Settlement') + '</div>',
      '<div class="amount-val">' + (isCredit ? '+' : '-') + amountStr + '</div></div>',
      '<table>',
      '<tr><td class="label">Transaction Reference</td><td class="val">' + tx.reference + '</td></tr>',
      '<tr><td class="label">Account Holder</td><td class="val">' + holderName + '</td></tr>',
      '<tr><td class="label">Account Number</td><td class="val">' + (selected?.account_number || '1029384756') + ' (USD)</td></tr>',
      '<tr><td class="label">Transaction Type</td><td class="val">' + tx.kind.replace(/_/g, ' ').toUpperCase() + '</td></tr>',
      '<tr><td class="label">Description / Counterparty</td><td class="val">' + tx.description + '</td></tr>',
      '<tr><td class="label">Settlement Date (UTC)</td><td class="val">' + new Date(tx.created_at).toUTCString() + '</td></tr>',
      '<tr><td class="label">Resulting Ledger Balance</td><td class="val">' + balStr + '</td></tr>',
      '</table>',
      '<div class="footer">This electronic advice is generated from the authoritative USD ledger of Aurevia Commercial Bank (SWIFT: AURVUS33XXX). No signature is required.</div>',
      '<script>window.onload=function(){window.print();};</script></body></html>',
    ].join('');

    win.document.write(html);
    win.document.close();
  };

  return (
    <>
      <PageHeading title="Transactions & statements" description="Search posted activity, download statements, and print official USD settlement receipts." />
      <section className="mb-6 grid gap-4 rounded-lg border border-line bg-paper p-5 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label htmlFor="account" className="mb-2 block text-sm font-medium">Account</label>
          <select id="account" className="field" value={selected?.id || ''} onChange={(e) => { setAccountId(e.target.value); setPage(0); }}>
            {!accounts.data?.length && <option value="">No active account</option>}
            {accounts.data?.map((a) => (<option key={a.id} value={a.id}>{a.account_type} · {a.account_number}</option>))}
          </select>
        </div>
        <div>
          <label htmlFor="search" className="mb-2 block text-sm font-medium">Search records</label>
          <input id="search" className="field" placeholder="Reference or description" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        </div>
        <div>
          <label htmlFor="month" className="mb-2 block text-sm font-medium">Statement month (UTC)</label>
          <input id="month" type="month" className="field" value={month} onChange={(e) => { setMonth(e.target.value); setPage(0); }} />
        </div>
        <div>
          <label htmlFor="category" className="mb-2 block text-sm font-medium">Category</label>
          <select id="category" className="field" value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); }}>
            {['all', 'internal_transfer', 'deposit', 'withdrawal', 'external_transfer', 'bill_payment', 'reversal'].map((c) => (<option key={c} value={c}>{c.replace(/_/g, ' ')}</option>))}
          </select>
        </div>
      </section>
      <QueryState loading={query.isPending || accounts.isPending || profiles.isPending} error={query.error || accounts.error || profiles.error}>
        <section className="mb-6 grid gap-4 rounded-lg bg-navy p-6 text-paper sm:grid-cols-2 xl:grid-cols-4">
          {[['Opening balance', summary.openingMinor], ['Credits', summary.creditsMinor], ['Debits', summary.debitsMinor], ['Closing balance', summary.closingMinor]].map(([name, amount]) => (
            <div key={String(name)}><p className="text-sm text-paper/80">{name}</p><p className="mt-2 text-2xl font-semibold">{money(Number(amount), selected?.currency)}</p></div>
          ))}
        </section>
        {filtered.length > 0 && (
          <section className="mb-6 flex flex-col justify-between gap-4 rounded-lg border border-line bg-paper p-5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="receiptSelect" className="mb-2 block text-sm font-medium">Generate Official Settlement Advice / Bank Receipt</label>
              <select id="receiptSelect" className="field" value={receiptTx?.id || ''} onChange={(e) => setSelectedReceiptId(e.target.value)}>
                {filtered.map((tx) => (
                  <option key={tx.id} value={tx.id}>
                    {tx.reference} — {tx.description} ({tx.credit_minor > 0 ? `+${money(tx.credit_minor, tx.currency)}` : `-${money(tx.debit_minor, tx.currency)}`})
                  </option>
                ))}
              </select>
            </div>
            <button type="button" onClick={() => receiptTx && printReceipt(receiptTx)} className="button-primary">Print / Save Receipt PDF</button>
          </section>
        )}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{filtered.length} matching posted records</p>
          <div className="flex gap-3">
            <button className="button-secondary bg-paper" disabled={!selected || query.isPending} onClick={() => selected && downloadCsv(filtered, selected)}>Export CSV</button>
            <button className="button-primary" disabled={!selected || query.isPending || downloading} onClick={exportStatement}>{downloading ? 'Generating statement…' : 'Download statement PDF'}</button>
          </div>
        </div>
        <TransactionTable transactions={filtered.slice(page * 25, (page + 1) * 25)} />
        <div className="mt-5 flex justify-end gap-3">
          <button className="button-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <button className="button-secondary" disabled={(page + 1) * 25 >= filtered.length} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </QueryState>
    </>
  );
}
