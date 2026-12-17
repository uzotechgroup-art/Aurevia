import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { rpc } from '@/lib/api';
import { resetSchema } from '@/lib/validations';
import PasswordField from '@/components/forms/PasswordField';
export default function ResetPasswordForm(){
 const {service}=useAuth(); const {register,handleSubmit,reset,formState:{errors}}=useForm<z.infer<typeof resetSchema>>({resolver:zodResolver(resetSchema)});
 const mutation=useMutation({mutationFn:async(v:z.infer<typeof resetSchema>)=>{await service.changePassword(v.password);await rpc('record_security_event',{p_event:'password_changed',p_device:navigator.userAgent}).catch((error:Error)=>toast.warning(`Password changed, but the activity record could not be saved: ${error.message}`));await service.logout(true);},onSuccess:()=>{reset();toast.success('Password updated. Sign in again with your new password.');},onError:(e:Error)=>toast.error(e.message)});
 return <form className="space-y-5" onSubmit={handleSubmit(v=>mutation.mutate(v))}><PasswordField id="password" label="New password" autoComplete="new-password" registration={register('password')} error={errors.password?.message}/><PasswordField id="confirmPassword" label="Confirm new password" autoComplete="new-password" registration={register('confirmPassword')} error={errors.confirmPassword?.message}/><p className="text-sm text-muted">Use at least 12 characters with uppercase, lowercase, and a number. All sessions will be signed out.</p><button disabled={mutation.isPending} className="button-primary w-full">Update password securely</button></form>;
}
