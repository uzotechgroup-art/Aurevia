import { Link } from 'react-router-dom';
import {
  UsersRound,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowLeftRight,
  MessageSquare,
  ArrowUpRight,
  DollarSign,
} from 'lucide-react';
import { useBankingTable } from '@/hooks/useBanking';
import type { Application, CustomerProfile, Account, Operation, Ticket } from '@/types/banking';
import { money } from '@/lib/format';
import QueryState from '@/components/features/QueryState';

export default function AdminOverview() {
  const profiles = useBankingTable<CustomerProfile>('customer_profiles');
  const apps = useBankingTable<Application>('applications');
  const accounts = useBankingTable<Account>('accounts');
  const operations = useBankingTable<Operation>('operation_requests');
  const tickets = useBankingTable<Ticket>('support_tickets');

  const totalUsdLiquidityMinor =
    accounts.data?.reduce((sum, acc) => sum + Number(acc.available_minor || 0), 0) ?? 0;

  const metrics = [
    {
      title: 'Private client profiles',
      count: profiles.data?.length ?? 0,
      path: '/admin/customers',
      Icon: UsersRound,
      badge: 'bg-emerald-100 text-[#1B4D2E]',
    },
    {
      title: 'Pending KYC applications',
      count: apps.data?.filter((a) => a.status === 'submitted').length ?? 0,
      path: '/admin/approvals',
      Icon: Clock,
      badge: 'bg-amber-100 text-amber-800',
    },
    {
      title: 'Approved USD clients',
      count: apps.data?.filter((a) => a.status === 'approved').length ?? 0,
      path: '/admin/approvals',
      Icon: CheckCircle2,
      badge: 'bg-emerald-100 text-emerald-800',
    },
    {
      title: 'Restricted / frozen accounts',
      count: accounts.data?.filter((a) => a.status !== 'active').length ?? 0,
      path: '/admin/accounts',
      Icon: AlertTriangle,
      badge: 'bg-rose-100 text-rose-800',
    },
    {
      title: 'Unsettled USD requests',
      count: operations.data?.filter((o) => !['posted', 'rejected', 'reversed'].includes(o.status)).length ?? 0,
      path: '/admin/operations',
      Icon: ArrowLeftRight,
      badge: 'bg-sky-100 text-sky-800',
    },
    {
      title: 'Open support tickets',
      count: tickets.data?.filter((t) => t.status === 'open').length ?? 0,
      path: '/admin/support',
      Icon: MessageSquare,
      badge: 'bg-purple-100 text-purple-800',
    },
  ];

  return (
    <QueryState
      loading={
        profiles.isPending ||
        apps.isPending ||
        accounts.isPending ||
        operations.isPending ||
        tickets.isPending
      }
      error={profiles.error || apps.error || accounts.error || operations.error || tickets.error}
    >
      <div className="space-y-6">
        <section className="grid gap-6 rounded-2xl bg-[#1B4D2E] p-7 text-white shadow-md lg:grid-cols-[1.5fr_1fr] lg:items-center lg:p-9">
          <div>
            <p className="eyebrow text-[#E5C16C]">SWISS GOVERNANCE · USD TREASURY</p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
              Precision oversight across every USD account.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80">
              Review private client onboarding, authorize USD account activations, monitor wire settlements, and manage institutional support from one audited console.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/admin/approvals" className="button-primary">
                Open Approval Center
                <ArrowUpRight size={17} />
              </Link>
              <Link
                to="/admin/accounts"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15"
              >
                Manage USD Accounts
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-[#133821] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                TOTAL CLIENT USD LIQUIDITY
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B08D3C]/20 text-[#E5C16C]">
                <DollarSign size={18} />
              </span>
            </div>
            <p className="mt-3 break-words text-3xl font-bold tabular-nums text-[#E5C16C] sm:text-4xl">
              {money(totalUsdLiquidityMinor, 'USD')}
            </p>
            <p className="mt-2 text-xs text-white/70">
              Across {accounts.data?.length ?? 0} active &amp; managed USD ledger accounts
            </p>
          </div>
        </section>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map(({ title, count, path, Icon, badge }) => (
            <Link
              key={title}
              to={path}
              className="group rounded-xl border border-line bg-paper p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#1B4D2E]/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted">{title}</p>
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${badge}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-3 text-4xl font-bold tabular-nums text-ink">{count}</p>
              <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4D2E] group-hover:underline">
                View records
                <ArrowUpRight size={15} />
              </p>
            </Link>
          ))}
        </div>
      </div>
    </QueryState>
  );
}
