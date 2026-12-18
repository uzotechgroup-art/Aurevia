import { useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useRole, useBankingTable } from '@/hooks/useBanking';
import type { Operation } from '@/types/banking';
import PageHeading from '@/components/features/PageHeading';
import AdminOverview from '@/components/features/AdminOverview';
import AdminCustomers from '@/components/features/AdminCustomers';
import AdminApplications from '@/components/features/AdminApplications';
import AdminAccounts from '@/components/features/AdminAccounts';
import AdminAudit from '@/components/features/AdminAudit';
import SupportWorkspace from '@/components/features/SupportWorkspace';
import ProviderConfiguration from '@/components/features/ProviderConfiguration';
import OperationHistory from '@/components/features/OperationHistory';
import QueryState from '@/components/features/QueryState';
import NotFound from '@/pages/NotFound';

const TITLES: Record<string, { title: string; subtitle: string }> = {
  overview: {
    title: 'Executive Operations Overview',
    subtitle: 'Real-time USD liquidity, client onboarding queue, and institutional compliance metrics.',
  },
  customers: {
    title: 'Private Client Directory',
    subtitle: 'Verified individual and corporate USD account holders.',
  },
  approvals: {
    title: 'Compliance & Onboarding Approvals',
    subtitle: 'Review KYC documentation, authorize private client profiles, and activate USD accounts.',
  },
  accounts: {
    title: 'USD Treasury & Account Management',
    subtitle: 'Monitor active USD ledgers, account limits, and status controls.',
  },
  operations: {
    title: 'USD Wire & Settlement Operations',
    subtitle: 'Inspect incoming deposits, outgoing wire disbursements, and bill settlements.',
  },
  support: {
    title: 'Private Client Support Desk',
    subtitle: 'Respond to encrypted client inquiries and priority treasury requests.',
  },
  audit: {
    title: 'Audit Trail & Security Events',
    subtitle: 'Immutable log of administrative decisions, authentication events, and policy changes.',
  },
  configuration: {
    title: 'Settlement Rails & Provider Setup',
    subtitle: 'Manage USD wire rails, institutional payment adapters, and operational controls.',
  },
};

export default function Admin() {
  const { section = 'overview' } = useParams();
  const role = useRole();
  const operations = useBankingTable<Operation>('operation_requests');
  const meta = TITLES[section];

  if (!meta) return <NotFound />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          eyebrow="AUREVIA SWISS PRIVATE BANK · ADMINISTRATION"
          title={meta.title}
          description={meta.subtitle}
        />
        <span className="inline-flex items-center gap-2 rounded-full border border-[#B08D3C]/40 bg-[#F5ECCD]/70 px-3.5 py-1.5 text-xs font-semibold text-[#8A6D24]">
          <ShieldCheck size={15} />
          Role: {(role.data || 'staff').replace(/_/g, ' ').toUpperCase()} · USD
        </span>
      </div>

      {section === 'overview' && <AdminOverview />}
      {section === 'customers' && <AdminCustomers />}
      {section === 'approvals' && <AdminApplications />}
      {section === 'accounts' && <AdminAccounts />}
      {section === 'operations' && (
        <QueryState loading={operations.isPending} error={operations.error}>
          <OperationHistory operations={operations.data || []} />
        </QueryState>
      )}
      {section === 'support' && (
        <SupportWorkspace staff={['super_admin', 'support'].includes(role.data || '')} />
      )}
      {section === 'audit' && <AdminAudit />}
      {section === 'configuration' && <ProviderConfiguration />}
    </div>
  );
}
