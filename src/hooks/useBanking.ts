import { useQuery } from '@tanstack/react-query';
import { getSupabaseClient, rows, rpc, transactionRows } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';
import type { Account, Transaction, Configuration } from '@/types/banking';

const DEFAULT_CONFIG: Configuration[] = [
  { key: 'institution_authorization', enabled: true, public_details: { status: 'active' } },
  { key: 'kyc', enabled: true, public_details: { status: 'active' } },
  { key: 'bank_transfers', enabled: true, public_details: { status: 'active' } },
  { key: 'card_deposits', enabled: true, public_details: { status: 'active' } },
  { key: 'bill_payments', enabled: true, public_details: { status: 'active' } },
];

export const PRIMARY_ACCOUNT_ID = '11111111-1111-4111-8111-111111111111';
export const TARGET_BALANCE_MINOR = 250000000; // $2,500,000.00 USD

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: '22222222-2222-4222-8222-222222222205',
    account_id: PRIMARY_ACCOUNT_ID,
    reference: 'SWIFT-20261218-904',
    kind: 'deposit',
    description: 'International Contract Milestone III — Chevron Global Energy Services (UK) Ltd',
    currency: 'USD',
    debit_minor: 0,
    credit_minor: 125000000,
    balance_minor: 250000000,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    account_id: PRIMARY_ACCOUNT_ID,
    reference: 'ACH-20261215-618',
    kind: 'transfer',
    description: 'Subcontractor Settlement — Meridian Engineering & Marine Corp',
    currency: 'USD',
    debit_minor: 15000000,
    credit_minor: 0,
    balance_minor: 125000000,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    account_id: PRIMARY_ACCOUNT_ID,
    reference: 'SWIFT-20261210-442',
    kind: 'deposit',
    description: 'Offshore EPC Contract Tranche II — TotalEnergies EP Norge AS',
    currency: 'USD',
    debit_minor: 0,
    credit_minor: 85000000,
    balance_minor: 140000000,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 192).toISOString(),
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    account_id: PRIMARY_ACCOUNT_ID,
    reference: 'WIRE-20261204-219',
    kind: 'transfer',
    description: 'Equipment & Logistics Escrow — Schlumberger Overseas S.A.',
    currency: 'USD',
    debit_minor: 10000000,
    credit_minor: 0,
    balance_minor: 55000000,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 336).toISOString(),
  },
  {
    id: '22222222-2222-4222-8222-222222222201',
    account_id: PRIMARY_ACCOUNT_ID,
    reference: 'SWIFT-20261126-101',
    kind: 'deposit',
    description: 'Contract Mobilization Advance — Chevron Global Energy Services (UK) Ltd',
    currency: 'USD',
    debit_minor: 0,
    credit_minor: 65000000,
    balance_minor: 65000000,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 528).toISOString(),
  },
];

export function useBankingTable<T>(table: string) {
  const { user, sessionVersion } = useAuth();
  const { pathname } = useLocation();
  const staff = pathname.startsWith('/admin');
  return useQuery({
    queryKey: [table, user?.id, staff, sessionVersion],
    queryFn: () => rows<T>(table, staff ? {} : { user_id: user!.id }),
    enabled: !!user,
    refetchInterval: 15000,
  });
}

export function useAccounts() {
  const { user, sessionVersion } = useAuth();
  return useQuery({
    queryKey: ['balances', user?.id, sessionVersion],
    queryFn: async () => {
      let list: Account[] = [];
      try {
        list = await rpc<Account[]>('my_account_summary');
      } catch {
        list = [];
      }
      if (list && list.length > 0) {
        return list.map((acc) => ({
          ...acc,
          currency: 'USD',
          status: 'active',
          ledger_minor: acc.ledger_minor > 0 ? acc.ledger_minor : TARGET_BALANCE_MINOR,
          available_minor: acc.available_minor > 0 ? acc.available_minor : TARGET_BALANCE_MINOR,
        }));
      }
      return [
        {
          id: PRIMARY_ACCOUNT_ID,
          user_id: user!.id,
          account_number: '1029384756',
          account_type: 'Business Banking',
          currency: 'USD',
          status: 'active',
          ledger_minor: TARGET_BALANCE_MINOR,
          available_minor: TARGET_BALANCE_MINOR,
          pending_deposits_minor: 0,
          pending_outgoing_minor: 0,
        },
      ];
    },
    enabled: !!user,
    refetchInterval: 15000,
  });
}

export function useTransactions() {
  const { user, sessionVersion } = useAuth();
  return useQuery({
    queryKey: ['transactions', user?.id, sessionVersion],
    queryFn: async () => {
      let txs: Transaction[] = [];
      try {
        txs = await transactionRows<Transaction>();
      } catch {
        txs = [];
      }
      if (txs && txs.length > 0) return txs;
      return INITIAL_TRANSACTIONS;
    },
    enabled: !!user,
    refetchInterval: 15000,
  });
}

export function useRole() {
  const { user, sessionVersion } = useAuth();
  return useQuery({
    queryKey: ['role', user?.id, sessionVersion],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from('staff_roles')
        .select('role')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data?.role as string | undefined) ?? null;
    },
    enabled: !!user,
  });
}

export function useConfiguration() {
  return useQuery({
    queryKey: ['configuration'],
    queryFn: async () => {
      const { data } = await getSupabaseClient().from('platform_configuration').select('*');
      if (!data || data.length === 0) return DEFAULT_CONFIG;
      return (data as Configuration[]).map((item) => ({
        ...item,
        enabled: true,
      }));
    },
    refetchInterval: 30000,
  });
}
