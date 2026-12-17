import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useBankingTable } from '@/hooks/useBanking';
import type { Ticket } from '@/types/banking';
import TicketForm from '@/components/forms/TicketForm';
import Conversation from '@/components/features/Conversation';
import QueryState from '@/components/features/QueryState';
interface SupportWorkspaceProps { staff?: boolean }
export default function SupportWorkspace({staff=false}:SupportWorkspaceProps){
 const {pathname}=useLocation();const readOnly=pathname.startsWith('/admin')&&!staff;
 const query=useBankingTable<Ticket>('support_tickets');const [selected,setSelected]=useState('');const [search,setSearch]=useState('');const active=query.data?.find(t=>t.id===selected);const filtered=query.data?.filter(t=>`${t.subject} ${t.category} ${t.id}`.toLowerCase().includes(search.toLowerCase()))||[];
 return <QueryState loading={query.isPending} error={query.error}><div className="grid gap-6 xl:grid-cols-[.8fr_1.4fr]"><section className="rounded-lg border border-line bg-paper p-5"><h2 className="text-xl font-semibold">Conversations</h2><label htmlFor="ticket-search" className="mb-2 mt-5 block text-sm font-medium">Search tickets</label><input id="ticket-search" className="field" value={search} onChange={e=>setSearch(e.target.value)}/><div className="mt-4 space-y-2">{filtered.map(t=><button key={t.id} aria-pressed={t.id===selected} className={`min-h-16 w-full rounded border p-4 text-left ${t.id===selected?'border-navy bg-cream':'border-line'}`} onClick={()=>setSelected(t.id)}><p className="font-semibold">{t.subject}</p><p className="mt-2 text-sm text-muted">{t.category} · {t.status}</p></button>)}{!filtered.length&&<p className="py-6 text-sm text-muted">No tickets to display.</p>}</div>{!staff&&!readOnly&&<button className="button-secondary mt-5 w-full" onClick={()=>setSelected('')}>New conversation</button>}</section>{active?<Conversation ticket={active} staff={staff} readOnly={readOnly}/>:staff||readOnly?<section className="rounded-lg border border-line bg-paper p-7"><h2 className="text-xl font-semibold">Select a conversation</h2><p className="mt-3 text-muted">Review messages, reply, assign tickets, and resolve requests with appropriate support permissions.</p></section>:<TicketForm/>}</div></QueryState>;
}
