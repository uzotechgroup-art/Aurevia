import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ShieldCheck, SearchCheck, Building2 } from 'lucide-react';
import { transferSchema } from '@/lib/validations';
import { postLocalMovement } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import { toMinor, money } from '@/lib/format';
import type { Account } from '@/types/banking';
import FormField from '@/components/forms/FormField';
import TransferReceiptView, { type TransferOutcome } from '@/components/features/TransferReceiptView';

const KNOWN_RECIPIENTS: Record<string, { name: string; bank: string }> = {
  '1037583748': { name: 'Meridian Engineering & Marine Corp', bank: 'JPMorgan Chase Bank, N.A. (USD)' },
  '2048912345': { name: 'Schlumberger Overseas S.A.', bank: 'UBS Switzerland AG · Zurich' },
  '3094817265': { name: 'Chevron Global Energy Services Ltd', bank: 'Citibank N.A. · New York' },
};

function lookupRecipient(acct: string, customName: string, customBank: string) {
  const clean = acct.trim();
  const preset = KNOWN_RECIPIENTS[clean];
  if (preset && !customName.trim()) return preset;
  const suffix = clean.slice(-4) || '0000';
  return {
    name: customName.trim() || `Verified Counterparty Account · ••••${suffix}`,
    bank: customBank.trim() || 'Aurevia Clearing Network / Partner USD Bank',
  };
}

export default function TransferForm({ accounts }: { accounts: Account[] }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [outcome, setOutcome] = useState<TransferOutcome | null>(null);
  const [recipientName, setRecipientName] = useState('');
  const [recipientBank, setRecipientBank] = useState('');
  const [verifiedInfo, setVerifiedInfo] = useState<{ account: string; name: string; bank: string } | null>(null);
  const [verifying, setVerifying] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof transferSchema>>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      source: accounts[0]?.id,
      description: '',
      confirmed: false,
    },
  });

  const source = accounts.find((a) => a.id === watch('source')) || accounts[0];
  const destinationVal = watch('destination') || '';

  const handleVerifyRecipient = () => {
    const clean = destinationVal.trim();
    if (clean.length < 6) {
      toast.error('Enter a valid recipient account number (at least 6 digits) to verify.');
      return;
    }
    setVerifying(true);
    setTimeout(() => {
      const resolved = lookupRecipient(clean, recipientName, recipientBank);
      setRecipientName(resolved.name);
      setRecipientBank(resolved.bank);
      setVerifiedInfo({ account: clean, name: resolved.name, bank: resolved.bank });
      setVerifying(false);
      toast.success('Recipient account verified');
    }, 350);
  };

  const mutation = useMutation({
    mutationFn: async (v: z.infer<typeof transferSchema>): Promise<TransferOutcome> => {
      const amountMinor = toMinor(v.amount);
      const resolved = verifiedInfo?.account === v.destination.trim()
        ? verifiedInfo
        : lookupRecipient(v.destination, recipientName, recipientBank);
      const memo = v.description?.trim() || 'Institutional USD Settlement';
      const settledAt = new Date().toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
      }) + ' UTC';

      try {
        const reference = postLocalMovement({
          userId: user!.id,
          kind: 'transfer',
          amountMinor,
          description: `${memo} — ${resolved.name}`,
        });
        return {
          status: 'success',
          reference,
          amountMinor,
          currency: source?.currency || 'USD',
          sourceAccount: source?.account_number || '1029384756',
          sourceType: source?.account_type || 'Business Banking',
          recipientAccount: v.destination.trim(),
          recipientName: resolved.name,
          recipientBank: resolved.bank,
          description: memo,
          senderName: user?.username || 'Dawn McConnell',
          settledAt,
        };
      } catch (err) {
        return {
          status: 'failed',
          failureReason: err instanceof Error ? err.message : 'Transfer declined by clearing compliance.',
          reference: `FAIL-${Date.now().toString().slice(-8)}`,
          amountMinor,
          currency: source?.currency || 'USD',
          sourceAccount: source?.account_number || '1029384756',
          sourceType: source?.account_type || 'Business Banking',
          recipientAccount: v.destination.trim(),
          recipientName: resolved.name,
          recipientBank: resolved.bank,
          description: memo,
          senderName: user?.username || 'Dawn McConnell',
          settledAt,
        };
      }
    },
    onSuccess: async (res) => {
      setOutcome(res);
      await client.invalidateQueries();
      if (res.status === 'success') {
        toast.success(`Transfer Successful · ${res.reference}`);
      } else {
        toast.error(`Transfer Failed: ${res.failureReason}`);
      }
    },
  });

  if (outcome) {
    return (
      <TransferReceiptView
        outcome={outcome}
        onReset={() => {
          setOutcome(null);
          setVerifiedInfo(null);
          setRecipientName('');
          setRecipientBank('');
          reset();
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5 rounded-xl border border-line bg-paper p-6 shadow-sm sm:p-8">
      <FormField id="source" label="From your account" error={errors.source?.message}>
        <select id="source" className="field" {...register('source')}>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.account_type} · {a.account_number} ({a.status.toUpperCase()})
            </option>
          ))}
        </select>
      </FormField>

      {source && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-[#FAF8F2] px-4 py-2.5 text-sm">
          <span className="text-muted">
            Available: <strong className="text-navy">{money(source.available_minor, source.currency)}</strong>
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${source.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
            {source.status}
          </span>
        </div>
      )}

      <FormField id="destination" label="Recipient account number" error={errors.destination?.message}>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id="destination"
            className="field flex-1"
            autoComplete="off"
            placeholder="e.g. 1037583748"
            {...register('destination', {
              onChange: () => setVerifiedInfo(null),
            })}
          />
          <button
            type="button"
            onClick={handleVerifyRecipient}
            disabled={verifying}
            className="button-secondary shrink-0 justify-center gap-2"
          >
            <SearchCheck size={16} />
            {verifying ? 'Verifying…' : 'Verify Recipient'}
          </button>
        </div>
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="recipientName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
            Recipient / Beneficiary Name
          </label>
          <input
            id="recipientName"
            className="field"
            placeholder="Auto-filled on verify or type name"
            value={recipientName}
            onChange={(e) => {
              setRecipientName(e.target.value);
              setVerifiedInfo(null);
            }}
          />
        </div>
        <div>
          <label htmlFor="recipientBank" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
            Recipient Bank / Institution
          </label>
          <input
            id="recipientBank"
            className="field"
            placeholder="e.g. UBS Switzerland AG / Chase"
            value={recipientBank}
            onChange={(e) => {
              setRecipientBank(e.target.value);
              setVerifiedInfo(null);
            }}
          />
        </div>
      </div>

      {verifiedInfo && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 p-4 text-xs text-emerald-950">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-700" />
          <div className="space-y-0.5">
            <p className="font-bold text-emerald-900">Recipient Details Verified</p>
            <p className="font-medium">{verifiedInfo.name} · Acct <span className="font-mono">{verifiedInfo.account}</span></p>
            <p className="flex items-center gap-1 text-emerald-700"><Building2 size={12} /> {verifiedInfo.bank}</p>
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="amount" label={`Amount (${source?.currency || 'USD'})`} error={errors.amount?.message}>
          <input id="amount" className="field" inputMode="decimal" placeholder="0.00" {...register('amount')} />
        </FormField>
        <FormField id="description" label="Payment Reference / Memo" error={errors.description?.message}>
          <input id="description" className="field" placeholder="Consulting services" {...register('description')} />
        </FormField>
      </div>

      <label className="flex min-h-11 items-start gap-3 text-sm leading-6">
<input type="checkbox" className="mt-1 h-5 w-5" {...register('confirmed')} />
I have verified the recipient details, currency, and amount and authorize this transfer.

{errors.confirmed && {errors.confirmed.message}}
{mutation.isPending ? 'Processing securely…' : 'Confirm & Send Transfer'}


);
}