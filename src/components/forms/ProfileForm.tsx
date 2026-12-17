import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { profileSchema } from '@/lib/validations';
import { rpc } from '@/lib/api';
import type { CustomerProfile } from '@/types/banking';
import FormField from '@/components/forms/FormField';
interface ProfileFormProps { profile: CustomerProfile }
export default function ProfileForm({profile}:ProfileFormProps){
 const client=useQueryClient();const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof profileSchema>>({resolver:zodResolver(profileSchema),defaultValues:{name:profile.full_name,phone:profile.phone}});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof profileSchema>)=>rpc('update_customer_profile',{p_name:v.name,p_phone:v.phone}),onSuccess:()=>{void client.invalidateQueries({queryKey:['customer_profiles']});toast.success('Permitted profile details updated and audited.');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="space-y-5"><FormField id="name" label="Full legal name" error={errors.name?.message}><input id="name" className="field" {...register('name')}/></FormField><FormField id="phone" label="Phone number" error={errors.phone?.message}><input id="phone" type="tel" className="field" {...register('phone')}/></FormField><p className="text-sm leading-7 text-muted">Verified legal-name changes require compliance review. Contact support for restricted changes.</p><button disabled={mutation.isPending} className="button-primary">Save profile details</button></form>;
}
