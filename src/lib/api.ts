import { createClient } from '@supabase/supabase-js';
const backendUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const clientKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
export const backendConfigured = /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(backendUrl) && !!clientKey;
export const supabase = backendConfigured ? createClient(backendUrl, clientKey, {
 auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : undefined;
export function getSupabaseClient() {
 if (!supabase) throw new Error('The platform-managed backend connection is missing. Check OnSpace Cloud and rebuild.');
 return supabase;
}
export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
 const { data, error } = await getSupabaseClient().rpc(name, args);
 if (error) throw new Error(error.message);
 return data as T;
}
export async function rows<T>(table: string, filters: Record<string, string> = {}, ascending = false): Promise<T[]> {
 const client = getSupabaseClient(); const pageSize = 250; const result = new Map<string, T>();
 const primary = ['customer_profiles', 'staff_roles'].includes(table) ? 'user_id' : 'id';
 for (let offset = 0; ; offset += pageSize) {
  let query = client.from(table).select('*').order('created_at', { ascending }).order(primary, { ascending }).range(offset, offset + pageSize - 1);
  for (const [column, value] of Object.entries(filters)) query = query.eq(column, value);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  for (const row of data || []) result.set(String(row[primary]), row as T);
  if (!data || data.length < pageSize) break;
 }
 return [...result.values()];
}
export async function transactionRows<T extends { id: string }>(): Promise<T[]> {
 const result = new Map<string, T>(); const pageSize = 250;
 for (let offset = 0; ; offset += pageSize) {
  const page = await rpc<T[]>('my_transaction_page', { p_offset: offset, p_limit: pageSize });
  for (const row of page) result.set(row.id, row);
  if (page.length < pageSize) break;
 }
 return [...result.values()];
}
