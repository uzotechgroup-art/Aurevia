import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { rpc } from '@/lib/api';
import { ticketSchema } from '@/lib/validations';
import FormField from '@/components/forms/FormField';
export default function TicketForm(){
 const client=useQueryClient();const {register,handleSubmit,reset,formState:{errors}}=useForm<z.infer<typeof ticketSchema>>({resolver:zodResolver(ticketSchema),defaultValues:{category:'General inquiry'}});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof ticketSchema>)=>rpc('create_ticket',{p_subject:v.subject,p_category:v.category,p_body:v.body}),onSuccess:()=>{void client.invalidateQueries({queryKey:['support_tickets']});reset();toast.success('Support ticket created and stored securely.');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="space-y-5 rounded-lg border border-line bg-paper p-6"><h2 className="text-xl font-semibold">Start a conversation</h2><FormField id="subject" label="Subject" error={errors.subject?.message}><input id="subject" className="field" {...register('subject')}/></FormField><FormField id="category" label="Category"><select id="category" className="field" {...register('category')}><option>General inquiry</option><option>Account onboarding</option><option>Payment request</option><option>Security concern</option><option>Accessibility</option></select></FormField><FormField id="body" label="Your message" error={errors.body?.message}><textarea id="body" rows={4} className="field" {...register('body')}/></FormField><p className="text-sm leading-7 text-muted">Do not send passwords, verification codes, card security codes, or identity documents in messages.</p><button disabled={mutation.isPending} className="button-primary w-full">Create support ticket</button></form>;
}
