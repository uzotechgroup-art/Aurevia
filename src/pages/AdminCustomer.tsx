import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useBanking';
import { rpc } from '@/lib/api';
import { dateTime, label } from '@/lib/format';
import type { CustomerDetail } from '@/types/customer';
import PageHeading from '@/components/features/PageHeading';
import QueryState from '@/components/features/QueryState';
import AccountCard from '@/components/features/AccountCard';
import TransactionTable from '@/components/features/TransactionTable';
import CustomerNoteForm from '@/components/forms/CustomerNoteForm';
export default function AdminCustomer() {
 const { id } = useParams(); const { user, sessionVersion } = useAuth(); const role = useRole();
 const query = useQuery({ queryKey: ['customer-detail', id, user?.id, sessionVersion], queryFn: () => rpc<CustomerDetail>('staff_customer_detail', { p_user: id }), enabled: !!id && !!user, refetchInterval: 15000 });
 const detail = query.data; const canNote = ['super_admin', 'customer_manager', 'operations', 'compliance', 'support'].includes(role.data || '');
 return <><Link to="/admin/customers" className="mb-4 inline-flex min-h-11 items-center font-semibold">Back to customer directory</Link><PageHeading title={detail?.profile.full_name || 'Customer record'} description="Authorized account review, application history, and confidential staff notes." /><QueryState loading={query.isPending} error={query.error}>{detail && <>
 <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]"><section className="rounded-lg border border-line bg-paper p-6"><h2 className="text-xl font-semibold">Customer details</h2><dl className="mt-5 space-y-4">{[['Email', detail.profile.email], ['Phone', detail.profile.phone || 'Not supplied'], ['Registered', dateTime(detail.profile.created_at)], ['Application', detail.application ? label(detail.application.status) : 'Not yet submitted'], ['Identity checks', detail.application ? label(detail.application.kyc_status) : 'Not started']].map(([name, value]) => <div key={name}><dt className="text-sm text-muted">{name}</dt><dd className="mt-1 break-words font-medium">{value}</dd></div>)}</dl><Link to="/admin/approvals" className="button-secondary mt-6">Review application queue</Link></section><section className="rounded-lg border border-line bg-paper p-6"><h2 className="text-xl font-semibold">Application history</h2><p className="mt-2 text-sm text-muted">Latest 50 review events.</p><ol className="mt-5 space-y-5">{detail.events.map(event => <li key={event.id} className="border-l-2 border-line pl-4"><h3 className="font-semibold">{label(event.action)}</h3><p className="mt-1 text-sm leading-7 text-muted">{event.comment}</p><time className="text-sm text-muted">{dateTime(event.created_at)}</time></li>)}</ol>{!detail.events.length && <p className="mt-5 text-muted">No application events yet.</p>}</section></div>
 <section className="mt-8"><h2 className="mb-4 text-xl font-semibold">Authoritative account balances</h2><div className="grid gap-5 xl:grid-cols-2">{detail.accounts.map(account => <AccountCard key={account.id} account={account} actions={false} />)}</div>{!detail.accounts.length && <p className="rounded-lg border border-line bg-paper p-6 text-muted">No financial account has been opened.</p>}<Link to="/admin/accounts" className="mt-3 inline-flex min-h-11 items-center font-semibold">Manage eligible account restrictions</Link></section>
 <section className="mt-8"><h2 className="mb-2 text-xl font-semibold">Recent posted transactions</h2><p className="mb-4 text-sm text-muted">Latest 100 entries, excluding pending requests.</p><TransactionTable transactions={detail.transactions} /></section>
 <section className="mt-8 rounded-lg border border-line bg-paper p-6"><h2 className="text-xl font-semibold">Confidential staff notes</h2><p className="mt-2 text-sm text-muted">Latest 100 notes. Customers cannot read these records.</p>{canNote && <CustomerNoteForm userId={id!} />}<ol className="mt-6 space-y-4">{detail.notes.map(note => <li key={note.id} className="border-t border-line pt-4"><p className="whitespace-pre-wrap break-words leading-7">{note.body}</p><p className="mt-2 text-sm text-muted">Staff record · {dateTime(note.created_at)}</p></li>)}</ol>{!detail.notes.length && <p className="mt-5 text-muted">No internal notes on record.</p>}</section>
 </>}</QueryState></>;
}
