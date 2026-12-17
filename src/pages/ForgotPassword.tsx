import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import AuthLayout from '@/components/layout/AuthLayout';
import FormField from '@/components/forms/FormField';
const schema=z.object({email:z.string().email()});
export default function ForgotPassword(){
 const {service}=useAuth();const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema)});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof schema>)=>service.recover(v.email),onSuccess:()=>toast.success('If this email has an account, password recovery instructions will be sent.'),onError:(e:Error)=>toast.error(e.message)});
 return <AuthLayout title="Recover your access" subtitle="Request a secure password recovery email."><form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="space-y-5"><FormField id="email" label="Registered email address" error={errors.email?.message}><input id="email" type="email" className="field" autoComplete="email" {...register('email')}/></FormField><button disabled={mutation.isPending} className="button-primary w-full">Send recovery email</button><Link to="/login" className="button-secondary w-full">Return to sign in</Link></form></AuthLayout>;
}
