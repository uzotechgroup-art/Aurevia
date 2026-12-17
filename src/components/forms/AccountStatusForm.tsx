import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { rpc } from '@/lib/api';
import FormField from '@/components/forms/FormField';
const schema=z.object({status:z.enum(['active','suspended','disabled']),reason:z.string().trim().min(10).max(2000),confirmed:z.boolean().refine(Boolean,'Confirm the account action.')});
interface AccountStatusFormProps { id: string; current: string }
export default function AccountStatusForm({id,current}:AccountStatusFormProps){
 const client=useQueryClient();const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{status:current as 'active'|'suspended'|'disabled',confirmed:false}});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof schema>)=>rpc('set_account_status',{p_id:id,p_status:v.status,p_reason:v.reason}),onSuccess:()=>{void client.invalidateQueries();toast.success('Account status updated, audited, and customer notified.');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="mt-5 space-y-4"><FormField id={`status-${id}`} label="Account status"><select id={`status-${id}`} className="field" {...register('status')}><option>active</option><option>suspended</option><option>disabled</option></select></FormField><FormField id={`reason-${id}`} label="Mandatory explanation" error={errors.reason?.message}><textarea id={`reason-${id}`} className="field" rows={2} {...register('reason')}/></FormField><label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="h-5 w-5" {...register('confirmed')}/>I confirm this authorized account restriction action.</label>{errors.confirmed&&<p className="text-sm text-danger">{errors.confirmed.message}</p>}<button disabled={mutation.isPending} className="button-secondary">Update account status</button></form>;
}
