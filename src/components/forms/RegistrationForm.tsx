import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { registrationSchema,type RegistrationInput } from '@/lib/validations';
import FormField from '@/components/forms/FormField';
import PasswordField from '@/components/forms/PasswordField';
import EmailVerification from '@/components/forms/EmailVerification';
export default function RegistrationForm() {
 const [details,setDetails]=useState<RegistrationInput|null>(null); const {service}=useAuth();
 const {register,handleSubmit,formState:{errors}}=useForm<RegistrationInput>({resolver:zodResolver(registrationSchema),defaultValues:{terms:false}});
 const mutation=useMutation({mutationFn:async(v:RegistrationInput)=>{await service.sendOtp(v.email);return v;},onSuccess:v=>{setDetails(v);toast.success('Check your email for the verification code.');},onError:(e:Error)=>toast.error(e.message)});
 if(details)return <EmailVerification details={details}/>;
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="space-y-5"><FormField id="fullName" label="Full legal name" error={errors.fullName?.message}><input id="fullName" autoComplete="name" className="field" {...register('fullName')}/></FormField><FormField id="email" label="Email address" error={errors.email?.message}><input id="email" type="email" autoComplete="email" className="field" {...register('email')}/></FormField><PasswordField id="password" label="Password" autoComplete="new-password" registration={register('password')} error={errors.password?.message}/><p className="text-sm text-muted">At least 12 characters, including uppercase, lowercase, and a number.</p><PasswordField id="confirmPassword" label="Confirm password" autoComplete="new-password" registration={register('confirmPassword')} error={errors.confirmPassword?.message}/><label className="flex min-h-11 items-start gap-3 text-sm leading-6"><input type="checkbox" className="mt-1 h-5 w-5" {...register('terms')}/><span>I accept the <Link to="/legal/terms" className="underline">terms</Link> and acknowledge the <Link to="/legal/privacy" className="underline">privacy notice</Link>. Creating a login does not open a financial account.</span></label>{errors.terms&&<p role="alert" className="text-sm text-danger">{errors.terms.message}</p>}<button className="button-primary w-full" disabled={mutation.isPending}>{mutation.isPending?'Sending code…':'Continue with email verification'}</button><p className="text-center text-sm">Already registered? <Link to="/login" className="font-semibold underline">Sign in</Link></p></form>;
}
