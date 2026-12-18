import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownLeft, ArrowRight, ShieldCheck, Bell, ReceiptText, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useAccounts, useTransactions, useBankingTable } from '@/hooks/useBanking';
import type { Notification, CustomerProfile, Transaction } from '@/types/banking';
import { money } from '@/lib/format';
import PageHeading from '@/components/features/PageHeading';
import AccountCard, { BALANCE_HIDDEN_KEY } from '@/components/features/AccountCard';
import OnboardingStatus from '@/components/features/OnboardingStatus';
import QueryState from '@/components/features/QueryState';

function RecentActivityCard({ items, hideBalance }: { items: Transaction[]; hideBalance: boolean }) {
  return (
    <div className="divide-y divide-line">
      {items.slice(0, 4).map((item) => {
        const isCredit = Number(item.credit_minor) > 0;
        const amount = isCredit ? Number(item.credit_minor) : Number(item.debit_minor);
        return (
          <div key={item.id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="font-medium text-navy">{item.description}</p>
              <p className="mt-1 text-xs text-muted">
                {new Date(item.created_at).toLocaleDateString()} · {item.reference || item.kind}
              </p>
            </div>
            <p className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${isCredit ? 'text-emerald-700' : 'text-navy'}`}>
              {hideBalance ? '••••••' : `${isCredit ? '+' : '-'}${money(amount, item.currency)}`}
            </p>
          </div>
        );
      })}
      {!items.length && <p className="py-6 text-sm text-muted">No recent transactions.</p>}
    </div>
  );
}

function UpdatesCard({ items }: { items: Notification[] }) {
  return (
    <div className="divide-y divide-line">
      {items.slice(0, 3).map((item) => (
        <div key={item.id} className="py-4">
          <p className="text-sm font-semibold text-navy">{item.title}</p>
          <p className="mt-1.5 break-words text-sm leading-6 text-muted">{item.body}</p>
        </div>
      ))}
      {!items.length && <p className="py-6 text-sm text-muted">No notifications yet.</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const accounts = useAccounts();
  const tx = useTransactions();
  const notifications = useBankingTable<Notification>('notifications');
  const profiles = useBankingTable<CustomerProfile>('customer_profiles');
  const [showCard, setShowCard] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [hideBalance, setHideBalance] = useState<boolean>(() => {
    try {
      return localStorage.getItem(BALANCE_HIDDEN_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleBalance = () => {
    const next = !hideBalance;
    setHideBalance(next);
    try {
      localStorage.setItem(BALANCE_HIDDEN_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const first = accounts.data?.[0];
  const currency = first?.currency || 'USD';
  const holder = profiles.data?.find((p) => p.user_id === user?.id)?.full_name || user?.username || 'Dawn McConnell';
  const month = new Date();
  month.setDate(1);
  month.setHours(0, 0, 0, 0);
  const monthly = tx.data?.filter((t) => new Date(t.created_at) >= month && t.currency === currency) ?? [];
  const income = monthly.reduce((sum, t) => sum + Number(t.credit_minor), 0);
  const expenditure = monthly.reduce((sum, t) => sum + Number(t.debit_minor), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading
          title={`Welcome, ${holder.split(' ')[0]}`}
          description="Your accounts, corporate card, and key activity at a glance."
        />
        <button
          type="button"
          onClick={toggleBalance}
          className="button-secondary inline-flex items-center gap-2 text-xs"
        >
          {hideBalance ? <Eye size={16} /> : <EyeOff size={16} />}
          {hideBalance ? 'Show balances' : 'Hide balances'}
        </button>
      </div>

      <QueryState loading={accounts.isPending} error={accounts.error}>
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          {first ? (
            <AccountCard
              featured
              account={first}
              hideBalance={hideBalance}
              onToggleHide={toggleBalance}
            />
          ) : (
            <OnboardingStatus />
          )}
          <section className="min-w-0 rounded-lg border border-line bg-paper p-6 sm:p-7">
            <p className="eyebrow text-muted">THIS MONTH · {currency}</p>
            <h2 className="mt-3 text-xl font-semibold">Your money in motion</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { title: 'Income', amount: income, Icon: ArrowDownLeft, tone: 'text-emerald-700' },
                { title: 'Expenditure', amount: expenditure, Icon: ArrowUpRight, tone: 'text-navy' },
              ].map(({ title, amount, Icon, tone }) => (
                <div key={title} className="min-w-0 rounded-md border border-line/70 bg-cream/30 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted">{title}</p>
                    <Icon size={20} className={tone} />
                  </div>
                  <p className="mt-2 break-words text-xl font-semibold tabular-nums sm:text-2xl">
                    {hideBalance ? '••••••••' : money(amount, currency)}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-6 text-muted">
              Calculated from posted {currency} entries. Pending requests do not change your ledger balance.
            </p>
            <Link to="/bank/security" className="mt-6 flex min-h-11 items-center gap-3 border-t border-line pt-4 text-sm font-semibold">
              <ShieldCheck size={19} />Review your security settings<ArrowRight size={17} />
            </Link>
          </section>
        </div>
      </QueryState>

      <section className="min-w-0 rounded-lg border border-line bg-paper p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-navy">VIRTUAL &amp; CORPORATE CARD</p>
            <h2 className="mt-1 text-xl font-semibold">Aurevia Treasury Visa Commercial ({currency})</h2>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${frozen ? 'bg-danger/10 text-danger' : 'bg-emerald-100 text-emerald-800'}`}>
            {frozen ? 'Frozen' : 'Active · $250,000/day limit'}
          </span>
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className={`rounded-xl p-6 text-paper shadow-md transition-opacity ${frozen ? 'bg-slate-700 opacity-75' : 'bg-navy'}`}>
            <div className="flex items-center justify-between">
              <span className="font-display text-lg tracking-wide text-gold">AUREVIA TREASURY</span>
              <span className="text-xs uppercase tracking-widest text-paper/70">VISA COMMERCIAL</span>
            </div>
            <p className="mt-7 font-mono text-lg tracking-widest sm:text-2xl">
              {showCard ? '4532  8910  4472  9018' : '••••  ••••  ••••  9018'}
            </p>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 text-xs">
              <div><p className="uppercase text-paper/60">Cardholder</p><p className="mt-1 font-semibold uppercase tracking-wider">{holder}</p></div>
              <div><p className="uppercase text-paper/60">Expires</p><p className="mt-1 font-mono font-semibold">{showCard ? '09/29' : '••/••'}</p></div>
              <div><p className="uppercase text-paper/60">CVV</p><p className="mt-1 font-mono font-semibold">{showCard ? '842' : '•••'}</p></div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-cream/40 p-5 text-sm">
            <div className="space-y-2">
              <p className="text-muted">Linked Account: <strong className="text-navy">Business Banking · {first?.account_number || '1029384756'}</strong></p>
              <p className="text-muted">International FX Fee: <strong className="text-navy">0.00% {currency}</strong></p>
              <p className="text-muted">SWIFT / BIC: <strong className="font-mono text-navy">AURVUS33XXX</strong></p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setShowCard((p) => !p)} className="button-secondary flex-1">{showCard ? 'Hide details' : 'Reveal details'}</button>
              <button type="button" onClick={() => setFrozen((p) => { const n = !p; toast.success(n ? 'USD card frozen.' : 'USD card active.'); return n; })} className="button-primary flex-1">{frozen ? 'Unfreeze card' : 'Freeze card'}</button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="min-w-0 rounded-lg border border-line bg-paper p-6">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <ReceiptText size={20} className="text-navy" />
              <h2 className="text-xl font-semibold">Recent activity</h2>
            </div>
            <Link to="/bank/transactions" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-navy">
              View all<ArrowRight size={16} />
            </Link>
          </div>
          <QueryState loading={tx.isPending} error={tx.error}>
            <RecentActivityCard items={tx.data || []} hideBalance={hideBalance} />
          </QueryState>
        </section>
        <section className="min-w-0 rounded-lg border border-line bg-paper p-6">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <Bell size={20} className="text-navy" />
              <h2 className="text-xl font-semibold">Your updates</h2>
            </div>
            <Link to="/bank/notifications" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-navy">
              All updates<ArrowRight size={16} />
            </Link>
          </div>
          <QueryState loading={notifications.isPending} error={notifications.error}>
            <UpdatesCard items={notifications.data || []} />
          </QueryState>
        </section>
      </div>
    </div>
  );
}