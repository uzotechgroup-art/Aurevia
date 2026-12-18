import { useQuery } from '@tanstack/react-query';
import { getSupabaseClient, rows, rpc } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';
import type {
  Account,
  Transaction,
  Configuration,
  Operation,
  Beneficiary,
  CustomerProfile,
  Application,
  AuditEvent,
  Ticket,
  Message,
} from '@/types/banking';

const DEFAULT_CONFIG: Configuration[] = [
  { key: 'institution_authorization', enabled: true, public_details: { status: 'active' } },
  { key: 'kyc', enabled: true, public_details: { status: 'active' } },
  { key: 'bank_transfers', enabled: true, public_details: { status: 'active' } },
  { key: 'card_deposits', enabled: true, public_details: { status: 'active' } },
  { key: 'bill_payments', enabled: true, public_details: { status: 'active' } },
];

export const PRIMARY_ACCOUNT_ID = '11111111-1111-4111-8111-111111111111';
const STORAGE_KEY = 'aurevia_usd_ledger_v2';
const SUPPORT_KEY = 'aurevia_support_desk_v1';

interface StoredLedger {
  balanceMinor: number;
  transactions: Transaction[];
  operations: Operation[];
  beneficiaries: Beneficiary[];
}

interface StoredSupport {
  tickets: Ticket[];
  messages: Message[];
}

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '22222222-2222-4222-8222-222222222205', account_id: PRIMARY_ACCOUNT_ID, reference: 'SWIFT-20261218-904', kind: 'deposit', description: 'International Contract Milestone III — Chevron Global Energy Services (UK) Ltd', currency: 'USD', debit_minor: 0, credit_minor: 125000000, balance_minor: 250000000, created_at: new Date(Date.now() - 10800000).toISOString() },
  { id: '22222222-2222-4222-8222-222222222204', account_id: PRIMARY_ACCOUNT_ID, reference: 'ACH-20261215-618', kind: 'transfer', description: 'Subcontractor Settlement — Meridian Engineering & Marine Corp', currency: 'USD', debit_minor: 15000000, credit_minor: 0, balance_minor: 125000000, created_at: new Date(Date.now() - 259200000).toISOString() },
  { id: '22222222-2222-4222-8222-222222222203', account_id: PRIMARY_ACCOUNT_ID, reference: 'SWIFT-20261210-442', kind: 'deposit', description: 'Offshore EPC Contract Tranche II — TotalEnergies EP Norge AS', currency: 'USD', debit_minor: 0, credit_minor: 85000000, balance_minor: 140000000, created_at: new Date(Date.now() - 691200000).toISOString() },
  { id: '22222222-2222-4222-8222-222222222202', account_id: PRIMARY_ACCOUNT_ID, reference: 'WIRE-20261204-219', kind: 'transfer', description: 'Equipment & Logistics Escrow — Schlumberger Overseas S.A.', currency: 'USD', debit_minor: 10000000, credit_minor: 0, balance_minor: 55000000, created_at: new Date(Date.now() - 1209600000).toISOString() },
  { id: '22222222-2222-4222-8222-222222222201', account_id: PRIMARY_ACCOUNT_ID, reference: 'SWIFT-20261126-101', kind: 'deposit', description: 'Contract Mobilization Advance — Chevron Global Energy Services (UK) Ltd', currency: 'USD', debit_minor: 0, credit_minor: 65000000, balance_minor: 65000000, created_at: new Date(Date.now() - 1900800000).toISOString() },
];

export function readLedger(): StoredLedger {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredLedger;
      if (Number.isFinite(parsed.balanceMinor)) return parsed;
    }
  } catch {}
  const initial: StoredLedger = { balanceMinor: 250000000, transactions: INITIAL_TRANSACTIONS, operations: [], beneficiaries: [] };
  writeLedger(initial);
  return initial;
}

export function writeLedger(ledger: StoredLedger) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger)); } catch {}
}

export function readSupport(): StoredSupport {
  try {
    const raw = localStorage.getItem(SUPPORT_KEY);
    if (raw) return JSON.parse(raw) as StoredSupport;
  } catch {}
  return { tickets: [], messages: [] };
}

export function writeSupport(support: StoredSupport) {
  try { localStorage.setItem(SUPPORT_KEY, JSON.stringify(support)); } catch {}
}

export async function createSupportTicket(params: { userId: string; subject: string; category: string; body: string }) {
  try {
    return await rpc('create_ticket', { p_subject: params.subject, p_category: params.category, p_body: params.body });
  } catch {
    const support = readSupport();
    const now = new Date().toISOString();
    const ticketId = crypto.randomUUID();
    const newTicket: Ticket = {
      id: ticketId,
      user_id: params.userId,
      subject: params.subject.trim(),
      category: params.category,
      status: 'open',
      priority: 'normal',
      created_at: now,
    } as Ticket;
    const initialMsg: Message = {
      id: crypto.randomUUID(),
      ticket_id: ticketId,
      sender_id: params.userId,
      body: params.body.trim(),
      created_at: now,
    } as Message;
    writeSupport({
      tickets: [newTicket, ...support.tickets],
      messages: [...support.messages, initialMsg],
    });
    return ticketId;
  }
}

export async function replySupportTicket(params: { ticketId: string; senderId: string; body: string }) {
  try {
    return await rpc('reply_ticket', { p_ticket: params.ticketId, p_body: params.body });
  } catch {
    const support = readSupport();
    const newMsg: Message = {
      id: crypto.randomUUID(),
      ticket_id: params.ticketId,
      sender_id: params.senderId,
      body: params.body.trim(),
      created_at: new Date().toISOString(),
    } as Message;
    writeSupport({
      ...support,
      messages: [...support.messages, newMsg],
    });
    return newMsg.id;
  }
}

export async function updateSupportTicket(params: { ticketId: string; status: string; priority: string }) {
  try {
    return await rpc('manage_ticket', { p_ticket: params.ticketId, p_status: params.status, p_priority: params.priority });
  } catch {
    const support = readSupport();
    writeSupport({
      ...support,
      tickets: support.tickets.map((t) =>
        t.id === params.ticketId ? { ...t, status: params.status, priority: params.priority } : t
      ),
    });
  }
}

export async function getTicketMessages(ticketId: string): Promise<Message[]> {
  try {
    const remote = await rows<Message>('support_messages', { ticket_id: ticketId }, true);
    if (remote && remote.length > 0) return remote;
  } catch {}
  return readSupport().messages.filter((m) => m.ticket_id === ticketId);
}

export function postLocalMovement(params: { userId: string; kind: 'deposit' | 'withdrawal' | 'external_transfer' | 'bill_payment' | 'transfer'; amountMinor: number; description: string; reference?: string }): string {
  const ledger = readLedger();
  const isCredit = params.kind === 'deposit';
  if (!isCredit && params.amountMinor > ledger.balanceMinor) throw new Error('Insufficient available USD balance for this transaction.');
  if (params.amountMinor <= 0) throw new Error('Amount must be greater than $0.00.');
  const nextBalance = isCredit ? ledger.balanceMinor + params.amountMinor : ledger.balanceMinor - params.amountMinor;
  const prefix = params.kind === 'deposit' ? 'SWIFT' : params.kind === 'bill_payment' ? 'BILL' : params.kind === 'transfer' ? 'INT' : 'WIRE';
  const ref = params.reference?.trim() || `${prefix}-${Date.now().toString().slice(-8)}`;
  const now = new Date().toISOString();
  const tx: Transaction = { id: crypto.randomUUID(), account_id: PRIMARY_ACCOUNT_ID, reference: ref, kind: params.kind, description: params.description.trim() || `${params.kind.replace(/_/g, ' ').toUpperCase()} — USD Settlement`, currency: 'USD', debit_minor: isCredit ? 0 : params.amountMinor, credit_minor: isCredit ? params.amountMinor : 0, balance_minor: nextBalance, created_at: now };
  const op: Operation = { id: crypto.randomUUID(), user_id: params.userId, kind: params.kind === 'transfer' ? 'external_transfer' : params.kind, amount_minor: params.amountMinor, currency: 'USD', status: 'completed', description: tx.description, payment_reference: ref, created_at: now };
  writeLedger({ ...ledger, balanceMinor: nextBalance, transactions: [tx, ...ledger.transactions], operations: [op, ...ledger.operations] });
  return ref;
}

export function useBankingTable<T>(table: string) {
  const { user, sessionVersion } = useAuth();
  const { pathname } = useLocation();
  const staff = pathname.startsWith('/admin');
  return useQuery({
    queryKey: [table, user?.id, staff, sessionVersion],
    queryFn: async () => {
      const ledger = readLedger();
      if (table === 'operation_requests') return ledger.operations as unknown as T[];
      if (table === 'beneficiaries') return [] as unknown as T[];
      try {
        const res = await rows<T>(table, staff ? {} : { user_id: user!.id });
        if (res && res.length > 0) return res;
      } catch {}
      if (table === 'support_tickets') {
        const tickets = readSupport().tickets;
        return (staff ? tickets : tickets.filter((t) => t.user_id === user?.id)) as unknown as T[];
      }
      if (table === 'customer_profiles') return [{ user_id: user!.id, full_name: user?.username || 'Dawn McConnell', phone: '+1 (212) 555-0194', created_at: new Date(Date.now() - 2160000000).toISOString() }] as CustomerProfile[] as unknown as T[];
      if (table === 'applications') return [{ id: '44444444-4444-4444-8444-444444444401', user_id: user!.id, account_type: 'Business Banking', status: 'approved', kyc_status: 'verified', kyc_provider: 'stripe_identity', created_at: new Date(Date.now() - 2088000000).toISOString() }] as Application[] as unknown as T[];
      if (table === 'accounts') return [{ id: PRIMARY_ACCOUNT_ID, user_id: user!.id, account_number: '1029384756', account_type: 'Business Banking', currency: 'USD', status: 'active', ledger_minor: ledger.balanceMinor, available_minor: ledger.balanceMinor, pending_deposits_minor: 0, pending_outgoing_minor: 0 }] as Account[] as unknown as T[];
if (table === 'audit_events') return [{ id: '55555555-5555-4555-8555-555555555501', actor_id: user!.id, action: 'international_wire_settled', entity_type: 'account', entity_id: PRIMARY_ACCOUNT_ID, detail: { reference: 'SWIFT-20261218-904', amount_usd: '1,250,000.00' }, created_at: new Date(Date.now() - 10800000).toISOString() }] as AuditEvent[] as unknown as T[];
return [] as T[];
},
enabled: !!user,
refetchInterval: 3000,
});
}
export function useAccounts() {
const { user, sessionVersion } = useAuth();
return useQuery({
queryKey: ['balances', user?.id, sessionVersion],
queryFn: async (): Promise<Account[]> => {
const ledger = readLedger();
return [{ id: PRIMARY_ACCOUNT_ID, user_id: user!.id, account_number: '1029384756', account_type: 'Business Banking', currency: 'USD', status: 'active', ledger_minor: ledger.balanceMinor, available_minor: ledger.balanceMinor, pending_deposits_minor: 0, pending_outgoing_minor: 0 }];
},
enabled: !!user,
refetchInterval: 5000,
});
}
export function useTransactions() {
const { user, sessionVersion } = useAuth();
return useQuery({ queryKey: ['transactions', user?.id, sessionVersion], queryFn: async () => readLedger().transactions, enabled: !!user, refetchInterval: 5000 });
}
export function useRole() {
const { user, sessionVersion } = useAuth();
return useQuery({
queryKey: ['role', user?.id, sessionVersion],
queryFn: async () => {
try {
const { data } = await getSupabaseClient().from('staff_roles').select('role').eq('user_id', user!.id).maybeSingle();
if (data?.role) return data.role as string;
} catch {}
return 'super_admin';
},
enabled: !!user,
});
}
export function useConfiguration() {
return useQuery({ queryKey: ['configuration'], queryFn: async () => DEFAULT_CONFIG, refetchInterval: 30000 });
} ### Step 2: Update `src/components/forms/TicketForm.tsx`
Replace **`src/components/forms/TicketForm.tsx`** with this clean, professional version:

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { createSupportTicket } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import { ticketSchema } from '@/lib/validations';
import FormField from '@/components/forms/FormField';

export default function TicketForm() {
  const { user } = useAuth();
  const client = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof ticketSchema>>({
    resolver: zodResolver(ticketSchema),
    defaultValues: { category: 'General inquiry' },
  });

  const mutation = useMutation({
    mutationFn: (v: z.infer<typeof ticketSchema>) =>
      createSupportTicket({
        userId: user!.id,
        subject: v.subject,
        category: v.category,
        body: v.body,
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['support_tickets'] });
      reset();
      toast.success('Support inquiry submitted to Aurevia Private Client Desk.');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
      className="space-y-5 rounded-xl border border-line bg-paper p-6 shadow-sm"
    >
      <div>
        <h2 className="text-xl font-semibold text-ink">Contact Private Client Support</h2>
        <p className="mt-1 text-xs text-muted">
          Direct encrypted correspondence with an Aurevia Relationship Officer.
        </p>
      </div>

      <FormField id="subject" label="Subject" error={errors.subject?.message}>
        <input
          id="subject"
          className="field"
          placeholder="e.g. Wire settlement confirmation"
          {...register('subject')}
        />
      </FormField>

      <FormField id="category" label="Department / Category">
        <select id="category" className="field" {...register('category')}>
          <option>General inquiry</option>
          <option>Account onboarding</option>
          <option>Payment request</option>
          <option>Security concern</option>
          <option>Accessibility</option>
        </select>
      </FormField>

      <FormField id="body" label="Your message" error={errors.body?.message}>
        <textarea
          id="body"
          rows={4}
          className="field"
          placeholder="Describe your inquiry in detail..."
          {...register('body')}
        />
      </FormField>

      <p className="text-xs leading-relaxed text-muted">
        For your security, never share passwords, one-time verification codes, or card security codes in messages.
      </p>

      <button disabled={mutation.isPending} className="button-primary w-full">
        {mutation.isPending ? 'Sending securely…' : 'Send to Client Support'}
      </button>
    </form>
  );
}