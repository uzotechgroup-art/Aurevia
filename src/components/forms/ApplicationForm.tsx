import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { Link,useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { applicationSchema,type ApplicationInput } from '@/lib/validations';
import { rpc } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import FormField from '@/components/forms/FormField';
export default function ApplicationForm(){
 const {user}=useAuth();const navigate=useNavigate();const client=useQueryClient();
 const {register,handleSubmit,formState:{errors}}=useForm<ApplicationInput>({resolver:zodResolver(applicationSchema),defaultValues:{fullName:user?.username,email:user?.email,phone:'',accountType:'Personal Checking',terms:false}});
 const mutation=useMutation({mutationFn:(v:ApplicationInput)=>rpc<string>('submit_application',{p_full_name:v.fullName,p_phone:v.phone,p_account_type:v.accountType}),onSuccess:async()=>{await client.invalidateQueries();toast.success('Application submitted. Identity verification and compliance review are required before activation.');navigate('/bank');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="mt-6 space-y-5"><FormField id="fullName" label="Full legal name" error={errors.fullName?.message}><input id="fullName" autoComplete="name" className="field" {...register('fullName')}/></FormField><FormField id="email" label="Verified email address"><input id="email" type="email" readOnly className="field bg-cream" {...register('email')}/></FormField><FormField id="phone" label="Phone number (optional)" error={errors.phone?.message}><input id="phone" type="tel" autoComplete="tel" className="field" {...register('phone')}/></FormField><FormField id="accountType" label="Account interest"><select id="accountType" className="field" {...register('accountType')}><option>Personal Checking</option><option>Personal Savings</option><option>Business Banking</option></select></FormField><label className="flex min-h-11 items-start gap-3 text-sm leading-6"><input type="checkbox" className="mt-1 h-5 w-5" {...register('terms')}/><span>I accept the <Link className="underline" to="/legal/terms">applicable terms</Link> and consent to review of this application. Email verification is not identity verification.</span></label>{errors.terms&&<p role="alert" className="text-sm text-danger">{errors.terms.message}</p>}<button type="submit" disabled={mutation.isPending} className="button-primary w-full">{mutation.isPending?'Submitting…':'Submit account application'}</button><p className="text-sm leading-6 text-muted">Your application is stored securely in the backend. Account opening requires verified KYC and institutional authorization.</p></form>;
}
