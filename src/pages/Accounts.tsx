import { useAccounts,useBankingTable } from '@/hooks/useBanking';
import type { Application } from '@/types/banking';
import PageHeading from '@/components/features/PageHeading';
import AccountCard from '@/components/features/AccountCard';
import OnboardingStatus from '@/components/features/OnboardingStatus';
import KycStatus from '@/components/features/KycStatus';
import QueryState from '@/components/features/QueryState';
import { money } from '@/lib/format';
export default function Accounts(){
 const accounts=useAccounts();const applications=useBankingTable<Application>('applications');const application=applications.data?.[0];
 return <><PageHeading title="Your accounts" description="Account details, authoritative balances, and compliance status."/><QueryState loading={accounts.isPending} error={accounts.error}>{accounts.data?.length?<div className="grid gap-6 lg:grid-cols-2">{accounts.data.map(account=><div key={account.id}><AccountCard account={account}/><div className="mt-4 flex flex-wrap justify-between gap-4 rounded border border-line bg-paper p-4 text-sm"><p>Pending deposits: <strong>{money(account.pending_deposits_minor,account.currency)}</strong></p><p>Reserved outgoing: <strong>{money(account.pending_outgoing_minor,account.currency)}</strong></p></div></div>)}</div>:<OnboardingStatus/>}</QueryState><QueryState error={applications.error}>{application&&<div className="mt-6"><KycStatus application={application}/></div>}</QueryState></>;
}
