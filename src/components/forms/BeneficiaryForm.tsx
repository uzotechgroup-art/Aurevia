import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { beneficiarySchema } from '@/lib/validations';
import { rpc } from '@/lib/api';
import FormField from '@/components/forms/FormField';
export default function BeneficiaryForm(){
 const client=useQueryClient();const {register,handleSubmit,reset,formState:{errors}}=useForm<z.infer<typeof beneficiarySchema>>({resolver:zodResolver(beneficiarySchema),defaultValues:{currency:'USD',bank:''}});
 const mutation=useMutation({mutationFn:(v:z.infer<typeof beneficiarySchema>)=>rpc('add_beneficiary',{p_name:v.name,p_destination:v.destination,p_bank:v.bank,p_currency:v.currency}),onSuccess:()=>{void client.invalidateQueries({queryKey:['beneficiaries']});reset();toast.success('Beneficiary saved. Independent provider verification is required before external payments.');},onError:(e:Error)=>toast.error(e.message)});
 return <form onSubmit={handleSubmit(v=>mutation.mutate(v))} className="space-y-5 rounded-lg border border-line bg-paper p-6"><h2 className="text-xl font-semibold">Add a beneficiary</h2>{([{key:'name',label:'Recipient name'},{key:'destination',label:'Account number or IBAN'},{key:'bank',label:'Bank name'}] as const).map(f=><FormField id={f.key} label={f.label} error={errors[f.key]?.message} key={f.key}><input id={f.key} className="field" {...register(f.key)}/></FormField>)}<FormField id="currency" label="Destination currency"><select id="currency" className="field" {...register('currency')}><option>USD</option><option>EUR</option><option>GBP</option></select></FormField><button disabled={mutation.isPending} className="button-primary w-full">Save beneficiary</button></form>;
}
