import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useBankingTable } from '@/hooks/useBanking';
import { supabase } from '@/lib/api';
import { dateTime } from '@/lib/format';
import type { Notification } from '@/types/banking';
import PageHeading from '@/components/features/PageHeading';
import QueryState from '@/components/features/QueryState';
export default function Notifications(){
 const query=useBankingTable<Notification>('notifications');const client=useQueryClient();
 const mutation=useMutation({mutationFn:async(id:string)=>{const {error}=await supabase.from('notifications').update({read_at:new Date().toISOString()}).eq('id',id);if(error)throw new Error(error.message);},onSuccess:()=>{void client.invalidateQueries({queryKey:['notifications']});toast.success('Notification marked as read.');},onError:(e:Error)=>toast.error(e.message)});
 return <><PageHeading title="Your notifications" description="Persistent account, support, application, and security updates."/><QueryState loading={query.isPending} error={query.error}><div className="space-y-4">{query.data?.map(n=><article className="rounded-lg border border-line bg-paper p-6" key={n.id}><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-lg font-semibold">{n.title}</h2>{!n.read_at&&<button disabled={mutation.isPending} className="button-secondary" onClick={()=>mutation.mutate(n.id)}>Mark as read</button>}</div><p className="mt-3 leading-7 text-muted">{n.body}</p><p className="mt-4 text-xs text-muted">{dateTime(n.created_at)} · {n.read_at?'Read':'Unread'}</p></article>)}{!query.data?.length&&<p className="rounded-lg border border-line bg-paper p-8 text-muted">No notifications yet.</p>}</div></QueryState></>;
}
