import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { useLocation,useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { mfaSchema } from '@/lib/validations';
import { rpc } from '@/lib/api';
import { authDestination } from '@/lib/authDestination';
import FormField from '@/components/forms/FormField';
import QueryState from '@/components/features/QueryState';
interface Enrollment { id: string; qr: string; secret: string }
export default function MfaForm(){
 const {user,service}=useAuth();const navigate=useNavigate();const location=useLocation();const client=useQueryClient();const [enrollment,setEnrollment]=useState<Enrollment|null>(null);const [selected,setSelected]=useState('');
 const factors=useQuery({queryKey:['mfa-factors',user?.id],queryFn:()=>service.factors()});
 const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof mfaSchema>>({resolver:zodResolver(mfaSchema)});
 const enroll=useMutation({mutationFn:()=>service.enroll(),onSuccess:d=>{if(d&&'totp'in d)setEnrollment({id:d.id,qr:d.totp.qr_code,secret:d.totp.secret});},onError:(e:Error)=>toast.error(e.message)});
 const factor=enrollment?.id||factors.data?.totp.find(f=>f.id===selected)?.id||factors.data?.totp.find(f=>f.status==='verified')?.id;
 const verify=useMutation({mutationFn:async(v:z.infer<typeof mfaSchema>)=>{if(!factor)throw new Error('Set up an authenticator first.');await service.verify(factor,v.code);},onSuccess:async()=>{await client.invalidateQueries();void rpc('record_security_event',{p_event:'mfa_verified',p_device:navigator.userAgent}).catch((e:Error)=>toast.error(e.message));toast.success('Two-factor authentication verified.');const state=location.state as {from?:string}|null;navigate(authDestination(state?.from),{replace:true});},onError:(e:Error)=>toast.error(e.message)});
 return <QueryState loading={factors.isPending} error={factors.error}>{!factor?<><p className="mb-5 text-muted">Use an authenticator app to add a second layer of security. Required for outgoing transfers and staff access.</p><button className="button-primary" disabled={enroll.isPending} onClick={()=>enroll.mutate()}>Set up authenticator</button></>:<form className="space-y-5" onSubmit={handleSubmit(v=>verify.mutate(v))}>{enrollment&&<div className="rounded border border-line p-4"><p className="text-sm">Scan this QR code in your authenticator app. Keep your setup secret private.</p><img className="mx-auto my-4 h-48 w-48" src={enrollment.qr.startsWith('data:')?enrollment.qr:`data:image/svg+xml;utf8,${encodeURIComponent(enrollment.qr)}`} alt="Authenticator setup QR code"/><details><summary className="min-h-11 cursor-pointer text-sm">Manual setup key</summary><code className="break-all text-sm">{enrollment.secret}</code></details></div>}{!enrollment&&(factors.data?.totp.length||0)>1&&<FormField id="factor" label="Authenticator"><select id="factor" className="field" value={factor} onChange={event=>setSelected(event.target.value)}>{factors.data?.totp.map(item=><option key={item.id} value={item.id}>{item.friendly_name||'Authenticator app'}</option>)}</select></FormField>}<FormField id="code" label="Six-digit authenticator code" error={errors.code?.message}><input id="code" inputMode="numeric" maxLength={6} autoComplete="one-time-code" className="field" {...register('code')}/></FormField><button disabled={verify.isPending} className="button-primary w-full">Verify two-factor authentication</button></form>}</QueryState>;
}
