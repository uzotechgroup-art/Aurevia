import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authDestination } from '@/lib/authDestination';
import { toast } from 'sonner';
import { z } from 'zod';
import { loginSchema } from '@/lib/validations';
import { useAuth } from '@/hooks/useAuth';
import { rpc } from '@/lib/api';
import FormField from '@/components/forms/FormField';
import PasswordField from '@/components/forms/PasswordField';
export default function LoginForm() {
 const {user,loading,service,recovery}=useAuth();const navigate=useNavigate();const location=useLocation();
 const destination=authDestination((location.state as {from?:unknown}|null)?.from);
 const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof loginSchema>>({resolver:zodResolver(loginSchema)});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof loginSchema>)=>service.signIn(v.email,v.password),onSuccess:()=>{toast.success('Signed in securely.');void rpc('record_security_event',{p_event:'login',p_device:navigator.userAgent}).catch((e:Error)=>toast.error(e.message));},onError:(e:Error)=>toast.error(e.message)});
 useEffect(()=>{if(!loading&&user)navigate(recovery?'/reset-password':destination,{replace:true});},[user,loading,recovery,destination,navigate]);
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="space-y-5"><FormField id="email" label="Email address" error={errors.email?.message}><input id="email" type="email" autoComplete="email" className="field" {...register('email')}/></FormField><PasswordField id="password" label="Password" registration={register('password')} error={errors.password?.message}/><Link to="/forgot-password" className="inline-flex min-h-11 items-center text-sm font-medium">Forgot your password?</Link><button disabled={mutation.isPending} className="button-primary w-full">{mutation.isPending?'Signing in…':'Sign in securely'}</button><p className="text-center text-sm text-muted">New to Aurevia? <Link className="font-semibold text-navy underline" to="/register">Create your customer profile</Link></p></form>;
}
