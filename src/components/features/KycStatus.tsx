import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import type { Application } from '@/types/banking';
import { startProvider } from '@/lib/providers';
import { label } from '@/lib/format';
interface KycStatusProps { application: Application }
export default function KycStatus({application}:KycStatusProps){
 const mutation=useMutation({mutationFn:()=>startProvider('kyc',application.id),onSuccess:result=>{if(result.url)toast.info('Identity verification session created.');},onError:(e:Error)=>toast.error(e.message)});
 return <section className="rounded-lg border border-line bg-paper p-7"><ShieldCheck className="text-navy"/><h2 className="mt-4 text-xl font-semibold">Identity verification</h2><p className="mt-3 leading-7 text-muted">Status: {label(application.kyc_status)}. Only results independently verified with an approved provider can satisfy KYC. Uploaded receipts or email verification cannot substitute for these checks.</p>{application.kyc_status!=='verified'&&<><p className="mt-4 text-sm leading-7 text-muted">Institution setup required: approved KYC provider, API credentials, hosted verification flow, AML/sanctions configuration, and callback verification contract.</p><button disabled={mutation.isPending} className="button-secondary mt-5" onClick={()=>mutation.mutate()}>Check verification availability</button></>}</section>;
}
