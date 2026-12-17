import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useOtpCooldown } from '@/hooks/useOtpCooldown';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { otpSchema, type RegistrationInput } from '@/lib/validations';
import FormField from '@/components/forms/FormField';
interface EmailVerificationProps { details: RegistrationInput }
export default function EmailVerification({details}:EmailVerificationProps) {
 const {service}=useAuth();const navigate=useNavigate();const [emailVerified,setEmailVerified]=useState(false);const cooldown=useOtpCooldown(60);
 const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof otpSchema>>({resolver:zodResolver(otpSchema)});
 const verify=useMutation({mutationFn:async(v:z.infer<typeof otpSchema>)=>{if(!emailVerified){await service.verifyEmail(details.email,v.token);setEmailVerified(true);}await service.finishRegistration(details.email,details.password,details.fullName);},onSuccess:()=>{toast.success('Email verified and customer login created. Complete your onboarding next.');navigate('/apply',{replace:true});},onError:(e:Error)=>toast.error(e.message)});
 const resend=useMutation({mutationFn:()=>service.sendOtp(details.email),onSuccess:()=>{cooldown.restart();toast.success('A new verification email was requested.');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>verify.mutate(v))} className="space-y-5"><p className="leading-7 text-muted">Enter the four-digit code sent to <strong className="text-ink">{details.email}</strong>. The code expires in one hour. Email verification does not replace identity verification.</p><FormField id="token" label="Email verification code" error={errors.token?.message}><input id="token" inputMode="numeric" autoComplete="one-time-code" maxLength={4} readOnly={emailVerified} className="field tracking-[.4em]" {...register('token')}/></FormField>{emailVerified&&<p role="status" className="text-sm text-success">Email verified. You can retry completing your customer profile without requesting another code.</p>}<button className="button-primary w-full" disabled={verify.isPending}>{verify.isPending?'Verifying…':'Verify email and create login'}</button><button type="button" className="button-secondary w-full" disabled={resend.isPending||verify.isPending||emailVerified||cooldown.remaining>0} onClick={()=>resend.mutate()}>{cooldown.remaining>0?`Resend available in ${cooldown.remaining}s`:'Resend verification code'}</button></form>;
}
