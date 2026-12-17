import { useQuery,useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { rows,rpc } from '@/lib/api';
import type { Ticket,Message } from '@/types/banking';
import { dateTime } from '@/lib/format';
import ReplyForm from '@/components/forms/ReplyForm';
import QueryState from '@/components/features/QueryState';
interface ConversationProps { ticket: Ticket; staff?: boolean; readOnly?: boolean }
export default function Conversation({ticket,staff=false,readOnly=false}:ConversationProps){
 const {user}=useAuth();const client=useQueryClient();
 const query=useQuery({queryKey:['messages',ticket.id,user?.id],queryFn:()=>rows<Message>('support_messages',{ticket_id:ticket.id},true),refetchInterval:5000});
 const manage=useMutation({mutationFn:(values:{status:string;priority:string})=>rpc('manage_ticket',{p_ticket:ticket.id,p_status:values.status,p_priority:values.priority}),onSuccess:()=>{void client.invalidateQueries({queryKey:['support_tickets']});toast.success('Ticket updated and assigned to you.');},onError:(e:Error)=>toast.error(e.message)});
 return <section className="rounded-lg border border-line bg-paper p-6"><div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-semibold">{ticket.subject}</h2><span className="text-sm text-muted">{ticket.status} · {ticket.priority} priority</span></div><p className="mt-2 text-xs text-muted">{ticket.category} · {dateTime(ticket.created_at)}</p>{staff&&<div className="mt-4 flex flex-wrap gap-3"><button className="button-secondary" disabled={manage.isPending} onClick={()=>manage.mutate({status:ticket.status==='open'?'resolved':'open',priority:ticket.priority})}>{ticket.status==='open'?'Resolve ticket':'Reopen ticket'}</button><button className="button-secondary" disabled={manage.isPending} onClick={()=>manage.mutate({status:ticket.status,priority:ticket.priority==='high'?'normal':'high'})}>Assign to me · {ticket.priority==='high'?'Normal':'High'} priority</button></div>}<QueryState loading={query.isPending} error={query.error}><div aria-live="polite" className="mt-6 max-h-[520px] space-y-4 overflow-y-auto">{query.data?.map(message=><article key={message.id} className={`max-w-[90%] rounded-lg p-4 ${message.sender_id===user?.id?'ml-auto bg-navy text-paper':'border border-line bg-cream'}`}><p className="text-xs font-semibold">{message.sender_id===user?.id?'You':message.sender_id===ticket.user_id?'Customer':'Support team'}</p><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{message.body}</p><time className="mt-2 block text-xs opacity-80">{dateTime(message.created_at)}</time></article>)}</div></QueryState><ReplyForm key={ticket.id} ticketId={ticket.id} closed={readOnly||ticket.status==='resolved'}/><p className="mt-3 text-xs text-muted">Messages are persisted and checked for updates every five seconds.</p></section>;
}
