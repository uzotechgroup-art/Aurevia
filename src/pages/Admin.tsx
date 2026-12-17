import { useParams } from 'react-router-dom';
import { useRole,useBankingTable } from '@/hooks/useBanking';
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
const TITLES:Record<string,string>={overview:'Operational overview',customers:'Customer directory',approvals:'Central approval center',accounts:'Account management',operations:'Financial operations',support:'Support management',audit:'Audit & security',configuration:'Provider configuration'};
export default function Admin(){const {section='overview'}=useParams();const role=useRole();const operations=useBankingTable<Operation>('operation_requests');if(!TITLES[section])return <NotFound/>;return <><PageHeading eyebrow="AUREVIA · PRIVATE ADMINISTRATION" title={TITLES[section]} description="Live backend records with server-enforced permissions and audited decisions."/>{section==='overview'&&<AdminOverview/>}{section==='customers'&&<AdminCustomers/>}{section==='approvals'&&<AdminApplications/>}{section==='accounts'&&<AdminAccounts/>}{section==='operations'&&<QueryState loading={operations.isPending} error={operations.error}><OperationHistory operations={operations.data||[]}/><p className="mt-5 text-sm leading-7 text-muted">Settlement and financial posting require independently verified provider events. Staff cannot directly credit balances or invent payment confirmations.</p></QueryState>}{section==='support'&&<SupportWorkspace staff={['super_admin','support'].includes(role.data||'')}/>}{section==='audit'&&<AdminAudit/>}{section==='configuration'&&<ProviderConfiguration/>}</>;}
