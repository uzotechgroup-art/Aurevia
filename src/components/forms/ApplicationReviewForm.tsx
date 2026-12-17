import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { rpc } from '@/lib/api';
import type { Application } from '@/types/banking';
import FormField from '@/components/forms/FormField';
const schema=z.object({decision:z.enum(['approved','rejected','information_required']),comment:z.string().trim().min(10).max(2000),confirmed:z.boolean().refine(Boolean,'Confirm this review decision.')});
interface ApplicationReviewFormProps { application: Application; allowed: boolean }
export default function ApplicationReviewForm({application,allowed}:ApplicationReviewFormProps){
 const client=useQueryClient();const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{decision:'information_required',confirmed:false}});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof schema>)=>rpc('review_application',{p_id:application.id,p_decision:v.decision,p_comment:v.comment}),onSuccess:()=>{void client.invalidateQueries();toast.success('Application decision recorded and customer notified.');},onError:(e:Error)=>toast.error(e.message)});
 if(!allowed)return <p className="mt-4 text-sm text-muted">Compliance or super-administrator permission is required to review.</p>;
 if(['approved','rejected'].includes(application.status))return <p className="mt-4 text-sm font-semibold">Final decision already recorded.</p>;
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="mt-6 space-y-4 border-t border-line pt-5"><FormField id={`decision-${application.id}`} label="Review decision"><select id={`decision-${application.id}`} className="field" {...register('decision')}><option value="information_required">Request additional information</option><option value="approved" disabled={application.kyc_status!=='verified'}>Approve (verified KYC required)</option><option value="rejected">Reject</option></select></FormField><FormField id={`comment-${application.id}`} label="Mandatory reviewer explanation" error={errors.comment?.message}><textarea id={`comment-${application.id}`} className="field" rows={3} {...register('comment')}/></FormField><label className="flex min-h-11 items-start gap-3 text-sm"><input className="h-5 w-5" type="checkbox" {...register('confirmed')}/>I confirm this authorized decision and its recorded explanation.</label>{errors.confirmed&&<p className="text-sm text-danger">{errors.confirmed.message}</p>}<button className="button-primary" disabled={mutation.isPending}>Record review decision</button></form>;
}
