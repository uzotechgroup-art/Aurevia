import { useQuery } from '@tanstack/react-query';
import { getSupabaseClient, rows, rpc, transactionRows } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';
import type { Account, Transaction, Configuration } from '@/types/banking';
export function useBankingTable<T>(table: string) {
 const { user, sessionVersion } = useAuth(); const { pathname } = useLocation(); const staff = pathname.startsWith('/admin');
 return useQuery({ queryKey: [table, user?.id, staff, sessionVersion], queryFn: () => rows<T>(table, staff ? {} : { user_id: user!.id }), enabled: !!user, refetchInterval: 15000 });
}
export function useAccounts() {
 const { user, sessionVersion } = useAuth();
 return useQuery({ queryKey: ['balances', user?.id, sessionVersion], queryFn: () => rpc<Account[]>('my_account_summary'), enabled: !!user, refetchInterval: 15000 });
}
export function useTransactions() {
 const { user, sessionVersion } = useAuth();
 return useQuery({ queryKey: ['transactions', user?.id, sessionVersion], queryFn: () => transactionRows<Transaction>(), enabled: !!user, refetchInterval: 15000 });
}
export function useRole() {
 const { user, sessionVersion } = useAuth();
 return useQuery({ queryKey: ['role', user?.id, sessionVersion], queryFn: async () => { const { data, error } = await getSupabaseClient().from('staff_roles').select('role').eq('user_id', user!.id).maybeSingle(); if (error) throw new Error(error.message); return (data?.role as string | undefined) ?? null; }, enabled: !!user });
}
export function useConfiguration() {
 return useQuery({ queryKey: ['configuration'], queryFn: async () => { const { data, error } = await getSupabaseClient().from('platform_configuration').select('*'); if (error) throw new Error(error.message); return data as Configuration[]; }, refetchInterval: 30000 });
}
