import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useAccounts, useTransactions, useBankingTable } from '@/hooks/useBanking';
import type { Notification, CustomerProfile } from '@/types/banking';
import { money } from '@/lib/format';
import PageHeading from '@/components/features/PageHeading';
import AccountCard from '@/components/features/AccountCard';
import OnboardingStatus from '@/components/features/OnboardingStatus';
import TransactionTable from '@/components/features/TransactionTable';
import QueryState from '@/components/features/QueryState';

export default function Dashboard() {
  const { user } = useAuth();
  const accounts = useAccounts();
  const tx = useTransactions();
  const notifications = useBankingTable<Notification>('notifications');
  const profiles = useBankingTable<CustomerProfile>('customer_profiles');
  const [showCard, setShowCard] = useState(false);
  const [frozen, setFrozen] = useState(false);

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
    <>
      <PageHeading title={`Welcome, ${holder.split(' ')[0]}`} description="Your accounts, corporate card, activity, and next steps, in one considered view." />
      <QueryState loading={accounts.isPending} error={accounts.error}>
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          {first ? <AccountCard featured account={first} /> : <OnboardingStatus />}
          <section className="rounded-lg border border-line bg-paper p-6 sm:p-7">
            <p className="eyebrow text-muted">THIS MONTH · {currency}</p>
            <h2 className="mt-3 text-xl font-semibold">Your money in motion</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                { title: 'Income', amount: income, Icon: ArrowDownLeft, tone: 'text-emerald-700' },
                { title: 'Expenditure', amount: expenditure, Icon: ArrowUpRight, tone: 'text-navy' },
              ].map(({ title, amount, Icon, tone }) => (
                <div key={title} className="min-w-0 rounded-md border border-line/70 bg-cream/30 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted">{title}</p>
                    <Icon size={20} className={tone} />
                  </div>
                  <p className="mt-2 truncate text-xl font-semibold tabular-nums sm:text-2xl" title={money(amount, currency)}>
                    {money(amount, currency)}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-7 text-muted">Calculated from posted {currency} entries. Pending requests do not change your ledger balance.</p>
            <Link to="/bank/security" className="mt-6 flex min-h-11 items-center gap-3 border-t border-line pt-4 text-sm font-semibold">
              <ShieldCheck size={19} />Review your security settings<ArrowRight size={17} />
            </Link>
          </section>
        </div>
      </QueryState>

      <section className="mt-8 rounded-lg border border-line bg-paper p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-navy">VIRTUAL &amp; CORPORATE CARD</p>
            <h2 className="mt-1 text-xl font-semibold">Aurevia Treasury Visa Commercial (USD)</h2>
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
            <p className="mt-7 font-mono text-xl tracking-widest sm:text-2xl">{showCard ? '4532  8910  4472  9018' : '••••  ••••  ••••  9018'}</p>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 text-xs">
              <div><p className="uppercase text-paper/60">Cardholder</p><p className="mt-1 font-semibold uppercase tracking-wider">{holder}</p></div>
              <div><p className="uppercase text-paper/60">Expires</p><p className="mt-1 font-mono font-semibold">{showCard ? '09/29' : '••/••'}</p></div>
              <div><p className="uppercase text-paper/60">CVV</p><p className="mt-1 font-mono font-semibold">{showCard ? '842' : '•••'}</p></div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-cream/40 p-5 text-sm">
            <div className="space-y-2">
              <p className="text-muted">Linked Account: <strong className="text-navy">Business Banking · {first?.account_number || '1029384756'}</strong></p>
              <p className="text-muted">International FX Fee: <strong className="text-navy">0.00% USD</strong></p>
              <p className="text-muted">SWIFT / BIC: <strong className="font-mono text-navy">AURVUS33XXX</strong></p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setShowCard((p) => !p)} className="button-secondary flex-1">{showCard ? 'Hide details' : 'Reveal details'}</button>
              <button type="button" onClick={() => setFrozen((p) => { const n = !p; toast.success(n ? 'USD card frozen.' : 'USD card active.'); return n; })} className="button-primary flex-1">{frozen ? 'Unfreeze card' : 'Freeze card'}</button>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent activity</h2>
            <Link to="/bank/transactions" className="flex min-h-11 items-center gap-2 text-sm font-semibold">View all<ArrowRight size={16} /></Link>
          </div>
          <QueryState loading={tx.isPending} error={tx.error}>
            <TransactionTable compact transactions={tx.data?.slice(0, 5) || []} />
          </QueryState>
        </section>
        <section className="rounded-lg border border-line bg-paper p-6">
          <h2 className="text-xl font-semibold">Your updates</h2>
          <QueryState loading={notifications.isPending} error={notifications.error}>
            {notifications.data?.slice(0, 4).map((n) => (
              <div key={n.id} className="border-b border-line py-4">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{n.body}</p>
              </div>
            ))}
            {!notifications.data?.length && <p className="mt-5 text-sm text-muted">No notifications yet.</p>}
          </QueryState>
          <Link to="/bank/notifications" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">All notifications<ArrowRight size={16} /></Link>
        </section>
      </div>
    </>
  );
}
