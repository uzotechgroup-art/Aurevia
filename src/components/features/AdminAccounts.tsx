import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Landmark, DollarSign, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useBankingTable, useRole, postLocalMovement } from '@/hooks/useBanking';
import type { Account, CustomerProfile } from '@/types/banking';
import { money, toMinor, label } from '@/lib/format';
import AccountStatusForm from '@/components/forms/AccountStatusForm';
import QueryState from '@/components/features/QueryState';

function AdminUsdAdjustmentForm({
  account,
  onDone,
}: {
  account: Account;
  onDone: () => void;
}) {
  const client = useQueryClient();
  const [direction, setDirection] = useState<'deposit' | 'withdrawal'>('deposit');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');

  const mutation = useMutation({
    mutationFn: async () => {
      const minor = toMinor(amount);
      if (minor <= 0) throw new Error('Enter a valid USD amount greater than $0.00.');
      if (direction === 'withdrawal' && minor > Number(account.available_minor)) {
        throw new Error('Debit amount exceeds customer available USD balance.');
      }
      return postLocalMovement({
        userId: account.user_id,
        kind: direction,
        amountMinor: minor,
        description:
          memo.trim() ||
          (direction === 'deposit'
            ? 'Institutional USD Treasury Credit (Aurevia Desk)'
            : 'Institutional USD Wire Debit Adjustment'),
        reference: `ADM-${Date.now().toString().slice(-6)}`,
      });
    },
    onSuccess: async (ref) => {
      await client.invalidateQueries();
      toast.success(`USD ledger updated (${ref}).`);
      setAmount('');
      setMemo('');
      onDone();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
      className="mt-4 space-y-3 rounded-xl border border-line bg-cream/60 p-4"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[#1B4D2E]">
        Post Institutional USD Ledger Entry
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted">Entry Type</label>
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value as 'deposit' | 'withdrawal')}
            className="field text-sm"
          >
            <option value="deposit">Credit (+ USD Deposit)</option>
            <option value="withdrawal">Debit (- USD Adjustment)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted">Amount (USD $)</label>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="field font-mono text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-muted">Statement Description / Wire Memo</label>
        <input
          type="text"
          placeholder="e.g. Incoming Swiss Treasury Wire Credit (USD)"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="field text-sm"
        />
      </div>

      <button type="submit" disabled={mutation.isPending} className="button-primary w-full text-xs">
        {mutation.isPending ? 'Posting to USD ledger…' : 'Confirm & Post USD Entry'}
      </button>
    </form>
  );
}

export default function AdminAccounts() {
  const accounts = useBankingTable<Account>('accounts');
  const profiles = useBankingTable<CustomerProfile>('customer_profiles');
  const role = useRole();
  const [selectedStatusId, setSelectedStatusId] = useState('');
  const [selectedAdjustId, setSelectedAdjustId] = useState('');

  const canManage = ['super_admin', 'customer_manager', 'operations'].includes(role.data || '');

  return (
    <QueryState loading={accounts.isPending || profiles.isPending} error={accounts.error || profiles.error}>
      <div className="grid gap-6 xl:grid-cols-2">
        {accounts.data?.map((a) => {
          const holder =
            profiles.data?.find((p) => p.user_id === a.user_id)?.full_name || 'Private Client';
          const isActive = a.status === 'active';

          return (
            <article key={a.id} className="rounded-xl border border-line bg-paper p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E6F4EE] text-[#1B4D2E]">
                    <Landmark size={20} />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-ink">{holder}</h2>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      {a.account_number} · {a.account_type}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isActive ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
                  {label(a.status)}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 rounded-lg border border-line/70 bg-cream/40 p-4">
                <div>
                  <p className="text-xs text-muted">Available Balance (USD)</p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#1B4D2E]">
                    {money(a.available_minor, 'USD')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Ledger Balance (USD)</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-ink">
                    {money(a.ledger_minor, 'USD')}
                  </p>
                </div>
              </div>

              {canManage && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="button-primary flex-1 text-xs"
                    aria-expanded={selectedAdjustId === a.id}
                    onClick={() => {
                      setSelectedAdjustId(selectedAdjustId === a.id ? '' : a.id);
                      setSelectedStatusId('');
                    }}
                  >
                    <DollarSign size={15} />
                    {selectedAdjustId === a.id ? 'Close USD Entry' : 'Post USD Credit / Debit'}
                  </button>

                  <button
                    type="button"
                    className="button-secondary flex-1 text-xs"
                    aria-expanded={selectedStatusId === a.id}
                    onClick={() => {
                      setSelectedStatusId(selectedStatusId === a.id ? '' : a.id);
                      setSelectedAdjustId('');
                    }}
                  >
                    {selectedStatusId === a.id ? 'Close Status' : 'Manage Status'}
                  </button>
                </div>
              )}

              {selectedAdjustId === a.id && (
                <AdminUsdAdjustmentForm account={a} onDone={() => setSelectedAdjustId('')} />
              )}

              {selectedStatusId === a.id && <AccountStatusForm id={a.id} current={a.status} />}
            </article>
          );
        })}
      </div>

      {!accounts.data?.length && (
        <div className="rounded-xl border border-line bg-paper p-8 text-center text-sm text-muted">
          No active USD client accounts found. Approve a pending client application in the Approval Center to activate their USD account.
        </div>
      )}
    </QueryState>
  );
}
