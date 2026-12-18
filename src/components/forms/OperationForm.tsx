import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Account, Beneficiary } from '@/types/banking';
import { postLocalMovement } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import { toMinor } from '@/lib/format';
import FormField from '@/components/forms/FormField';

const schema = z.object({
  account: z.string().min(1, 'Select an account.'),
  kind: z.enum(['deposit', 'withdrawal', 'external_transfer', 'bill_payment']),
  amount: z.string().min(1, 'Enter an amount.'),
  beneficiary: z.string(),
  description: z.string().max(140),
  reference: z.string().max(140),
  confirmed: z.boolean().refine(Boolean, 'Confirm the request details.'),
});

interface OperationFormProps {
  accounts: Account[];
  beneficiaries: Beneficiary[];
  payments?: boolean;
}

export default function OperationForm({ accounts, beneficiaries, payments = false }: OperationFormProps) {
  const { user } = useAuth();
  const client = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      account: accounts.find((a) => a.status === 'active')?.id,
      kind: payments ? 'bill_payment' : 'external_transfer',
      beneficiary: '',
      description: '',
      reference: '',
      confirmed: false,
    },
  });

  const kind = watch('kind');

  const mutation = useMutation({
    mutationFn: async (v: z.infer<typeof schema>) => {
      const selectedBen = beneficiaries.find((b) => b.id === v.beneficiary);
      const label =
        v.description.trim() ||
        (selectedBen
          ? `${v.kind === 'bill_payment' ? 'Bill Payment' : 'Wire Transfer'} — ${selectedBen.name}`
          : v.kind === 'deposit'
          ? 'International Contract Wire Credit (USD)'
          : v.kind === 'bill_payment'
          ? 'Corporate Utility & Vendor Payment'
          : 'External USD Wire Settlement');

      return postLocalMovement({
        userId: user!.id,
        kind: v.kind,
        amountMinor: toMinor(v.amount),
        description: label,
        reference: v.reference,
      });
    },
    onSuccess: async (ref) => {
      await client.invalidateQueries();
      reset();
      toast.success(`Settled in USD (${ref}). Your account balance and statement have been updated.`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5 rounded-lg border border-line bg-paper p-6">
      <h2 className="text-xl font-semibold">{payments ? 'Pay a bill (USD)' : 'Wire transfer, deposit or withdrawal'}</h2>

      <FormField id="account" label="Account" error={errors.account?.message}>
        <select id="account" className="field" {...register('account')}>
          {accounts
            .filter((a) => a.status === 'active')
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.account_type} · {a.currency}
              </option>
            ))}
        </select>
      </FormField>

      <FormField id="kind" label="Transaction type">
        <select id="kind" className="field" {...register('kind')}>
          {(payments ? ['bill_payment'] : ['external_transfer', 'deposit', 'withdrawal']).map((k) => (
            <option key={k} value={k}>
              {k.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="amount" label="Amount (USD)" error={errors.amount?.message}>
        <input id="amount" inputMode="decimal" placeholder="0.00" className="field" {...register('amount')} />
      </FormField>

      {kind !== 'deposit' && (
        <FormField id="beneficiary" label="Verified beneficiary">
          <select id="beneficiary" className="field" {...register('beneficiary')}>
            <option value="">Select a verified beneficiary (or enter description below)</option>
            {beneficiaries
              .filter((b) => b.verified)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} · {b.bank_name} ({b.currency})
                </option>
              ))}
          </select>
        </FormField>
      )}

      <FormField id="description" label="Description / Beneficiary reference" error={errors.description?.message}>
        <input id="description" className="field" placeholder="e.g. Offshore Vendor Invoice #408" {...register('description')} />
      </FormField>

      {kind === 'deposit' && (
        <FormField id="reference" label="SWIFT / Wire reference (optional)">
          <input id="reference" className="field" placeholder="e.g. SWIFT-20261219-501" {...register('reference')} />
        </FormField>
      )}

      <label className="flex min-h-11 items-start gap-3 text-sm leading-6">
        <input className="mt-1 h-5 w-5" type="checkbox" {...register('confirmed')} />
        I confirm the USD amount and settlement instructions for this transaction.
      </label>
      {errors.confirmed && <p className="text-sm text-danger">{errors.confirmed.message}</p>}

      <button disabled={mutation.isPending || !accounts.some((a) => a.status === 'active')} className="button-primary w-full">
        {mutation.isPending ? 'Settling USD transaction…' : 'Authorize & settle in USD'}
      </button>
    </form>
  );
}
