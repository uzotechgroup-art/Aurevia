import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { rpc } from '@/lib/api';
import FormField from '@/components/forms/FormField';
const schema=z.object({body:z.string().trim().min(1,'Write a message.').max(4000)});
interface ReplyFormProps { ticketId: string; closed: boolean }
export default function ReplyForm({ticketId,closed}:ReplyFormProps){
 const client=useQueryClient();const {register,handleSubmit,reset,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema)});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof schema>)=>rpc('reply_ticket',{p_ticket:ticketId,p_body:v.body}),onSuccess:()=>{void client.invalidateQueries({queryKey:['messages',ticketId]});reset();toast.success('Reply sent.');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="mt-6 space-y-4 border-t border-line pt-5"><FormField id="reply" label={closed?'Conversation resolved':'Reply'} error={errors.body?.message}><textarea id="reply" disabled={closed} className="field" rows={3} {...register('body')}/></FormField><button disabled={closed||mutation.isPending} className="button-primary">Send reply</button></form>;
}
