import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
const requirements: Record<string,string[]> = {
 kyc: ['Approved KYC provider identity and API documentation','Server-side sandbox credentials','Hosted verification flow and authenticated outcome retrieval','AML and sanctions-screening policy'],
 bank_transfer: ['Approved bank transfer provider and institution authorization','Server-side provider credentials','Beneficiary verification and fee quotation API','Idempotent dispatch and independently verified settlement contract'],
 card_deposit: ['Approved card processor and merchant account','Hosted checkout contract and server-side credentials','Independent settlement verification API'],
 bill_payment: ['Approved bill payment provider and biller catalog','Fee and scheduling contracts','Server-side credentials and independent settlement verification'],
};
Deno.serve(async(req: Request) => {
 if (req.method === 'OPTIONS') return new Response(null,{headers:corsHeaders});
 const respond=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
 if(req.method !== 'POST')return respond(405,{error:'POST required'});
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');
 if(!token)return respond(401,{error:'Sign in required'});
 const client=createClient(Deno.env.get('SUPABASE_URL')??'',Deno.env.get('SUPABASE_ANON_KEY')??'',{global:{headers:{Authorization:`Bearer ${token}`}}});
 const {data:{user},error}=await client.auth.getUser(token);
 if(error||!user)return respond(401,{error:'Your session is invalid. Sign in again.'});
 const body=await req.json().catch(()=>null) as {action?:string;reference?:string}|null;
 if(!body?.action||!requirements[body.action]||typeof body.reference!=='string')return respond(400,{error:'Valid action and request reference required'});
 const table=body.action==='kyc'?'applications':'operation_requests';
 const {data:record,error:recordError}=await client.from(table).select('id,user_id').eq('id',body.reference).eq('user_id',user.id).maybeSingle();
 if(recordError||!record)return respond(404,{error:'Your request was not found'});
 console.log('Provider configuration checked',{action:body.action});
 // A concrete authorized adapter must be implemented after the institution supplies its API contract.
 // Never change KYC or financial status here based on client claims or uploaded references.
 return respond(503,{error:`Approved ${body.action.replaceAll('_',' ')} provider is not configured. Supply the provider identity, API documentation, server-side credentials, and independent verification contract.`,required:requirements[body.action],configured:false});
});
