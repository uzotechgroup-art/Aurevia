import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { Account, Beneficiary } from '@/types/banking';
import { postLocalMovement } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import { toMinor, money } from '@/lib/format';
import FormField from '@/components/forms/FormField';

const schema = z.object({
  account: z.string().min(1, 'Select a source USD account.'),
  kind: z.enum(['deposit', 'withdrawal', 'external_transfer', 'bill_payment']),
  amount: z
    .string()
    .min(1, 'Enter a USD amount.')
    .refine((val) => Number(val) > 0, 'Amount must be greater than $0.00.'),
  description: z.string().max(140),
  reference: z.string().max(140),
  confirmed: z.boolean().refine(Boolean, 'Please confirm the USD settlement details.'),
});

const KIND_LABELS: Record<string, string> = {
  external_transfer: 'External USD Wire Transfer',
  deposit: 'USD Wire / Treasury Deposit',
  withdrawal: 'USD External Bank Withdrawal',
  bill_payment: 'Institutional & Utility Bill Payment (USD)',
};

interface OperationFormProps {
  accounts: Account[];
  beneficiaries?: Beneficiary[];
  payments?: boolean;
}

export default function OperationForm({
  accounts,
  beneficiaries = [],
  payments = false,
}: OperationFormProps) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [selectedBeneficiary, setSelectedBeneficiary] = useState('');

  const activeAccounts = accounts.filter((a) => a.status === 'active');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      account: activeAccounts[0]?.id || '',
      kind: payments ? 'bill_payment' : 'external_transfer',
      amount: '',
      description: '',
      reference: '',
      confirmed: false,
    },
  });

  const kind = watch('kind');
  const selectedAccountId = watch('account');
  const selectedAccount = activeAccounts.find((a) => a.id === selectedAccountId) || activeAccounts[0];

  const handleBeneficiarySelect = (beneficiaryId: string) => {
    setSelectedBeneficiary(beneficiaryId);
    const match = beneficiaries.find((b) => b.id === beneficiaryId);
    if (match) {
      const bankInfo = match.bank_name ? ` (${match.bank_name})` : '';
      setValue('description', `${match.name}${bankInfo}`, { shouldValidate: true });
      if (match.account_number) {
        setValue('reference', `ACCT-${match.account_number.slice(-6)}`, { shouldValidate: true });
      }
    }
  };

  const mutation = useMutation({
    mutationFn: async (v: z.infer<typeof schema>) => {
      const amountMinor = toMinor(v.amount);
      if (v.kind !== 'deposit' && selectedAccount && amountMinor > Number(selectedAccount.available_minor)) {
        throw new Error('Requested USD amount exceeds your available account balance.');
      }

      const label =
        v.description.trim() ||
        (v.kind === 'deposit'
          ? 'International Contract Wire Credit (USD)'
          : v.kind === 'bill_payment'
          ? 'Corporate Utility & Vendor Payment (USD)'
          : 'External USD Wire Settlement');

      return postLocalMovement({
        userId: user!.id,
        kind: v.kind,
        amountMinor,
        description: label,
        reference: v.reference.trim(),
      });
    },
    onSuccess: async (ref) => {
      await client.invalidateQueries();
      setSelectedBeneficiary('');
      reset({
        account: activeAccounts[0]?.id || '',
        kind: payments ? 'bill_payment' : 'external_transfer',
        amount: '',
        description: '',
        reference: '',
        confirmed: false,
      });
      toast.success(`Settled in USD (${ref}). Your account balance and statement have been updated.`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
      className="space-y-5 rounded-xl border border-line bg-paper p-6 shadow-sm sm:p-7"
    >
      <div className="border-b border-line pb-4">
        <p className="eyebrow text-[#8A6D24]">AUREVIA SWISS PRIVATE DESK</p>
        <h2 className="mt-1.5 text-xl font-semibold text-ink">
          {payments ? 'Pay a Bill or Invoice (USD)' : 'Wire Transfer, Deposit & Withdrawal (USD)'}
        </h2>
      </div>

      <FormField id="account" label="Source Account (USD)" error={errors.account?.message}>
        <select id="account" className="field font-medium" {...register('account')}>
          {activeAccounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.account_type} · ••••{a.account_number.slice(-4)} ({money(a.available_minor, 'USD')})
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="kind" label="Transaction Type">
        <select id="kind" className="field font-medium" {...register('kind')}>
          {(payments ? ['bill_payment'] : ['external_transfer', 'deposit', 'withdrawal']).map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k] || k.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </FormField>

      {beneficiaries.length > 0 && kind !== 'deposit' && (
        <FormField id="beneficiary-preset" label="Saved Beneficiary (Optional)">
          <select
            id="beneficiary-preset"
            value={selectedBeneficiary}
            onChange={(e) => handleBeneficiarySelect(e.target.value)}
            className="field"
          >
            <option value="">Choose a verified beneficiary or enter manually below</option>
            {beneficiaries.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} {b.bank_name ? `· ${b.bank_name}` : ''}
              </option>
            ))}
          </select>
        </FormField>
      )}

      <FormField id="amount" label="Amount (USD $)" error={errors.amount?.message}>
        <div className="flex overflow-hidden rounded-lg border border-line bg-paper focus-within:border-[#1B4D2E]">
          <span className="flex items-center border-r border-line bg-cream/60 px-4 text-sm font-semibold text-muted">
            $
          </span>
          <input
            id="amount"
            inputMode="decimal"
            placeholder="0.00"
            className="w-full bg-transparent px-4 py-3 text-base font-medium text-ink outline-none"
            {...register('amount')}
          />
          <span className="flex items-center border-l border-line bg-cream/60 px-4 text-xs font-semibold text-muted">
            USD
          </span>
        </div>
      </FormField>

      <FormField
        id="description"
        label={kind === 'deposit' ? 'Originating Sender / Source' : 'Recipient / Payment Memo'}
        error={errors.description?.message}
      >
        <input
          id="description"
          className="field"
          placeholder={
            kind === 'deposit'
              ? 'e.g. Zurich Escrow Settlement or Client Wire'
              : 'e.g. Recipient Name / IBAN or Invoice #408'
          }
          {...register('description')}
        />
      </FormField>

      <FormField id="reference" label="SWIFT / Wire Reference (Optional)">
        <input
          id="reference"
          className="field font-mono text-sm"
          placeholder="e.g. SWIFT-AURV-20261218"
          {...register('reference')}
        />
      </FormField>

      <label className="flex min-h-11 items-start gap-3 rounded-lg border border-line/70 bg-cream/40 p-3.5 text-sm leading-6">
        <input className="mt-1 h-5 w-5 accent-[#1B4D2E]" type="checkbox" {...register('confirmed')} />
        <span>
          I authorize Aurevia Swiss Private Bank to execute and settle this <strong>USD</strong> instruction immediately.
        </span>
      </label>
      {errors.confirmed && <p className="text-sm text-danger">{errors.confirmed.message}</p>}

      <button
        disabled={mutation.isPending || activeAccounts.length === 0}
        className="button-primary w-full"
      >
        <ShieldCheck size={18} />
        {mutation.isPending ? 'Settling USD instruction…' : 'Authorize & Settle in USD'}
      </button>
    </form>
  );
}
