import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/api';
interface ProviderResponse { url?: string; error?: string; required?: string[] }
export async function startProvider(action: string, reference: string): Promise<ProviderResponse> {
 const {data,error}=await supabase.functions.invoke('provider-gateway',{body:{action,reference}});
 if(error){
  if(error instanceof FunctionsHttpError){const text=await error.context.text();let message=text;try{const body=JSON.parse(text) as ProviderResponse;message=body.error||text;}catch{message='Provider configuration is unavailable. Contact the institution.';}throw new Error(message);}
  throw new Error(error.message);
 }
 if(data?.error)throw new Error(data.error);
 return data as ProviderResponse;
}
