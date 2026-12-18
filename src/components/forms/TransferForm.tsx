import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { transferSchema } from '@/lib/validations';
import { postLocalMovement } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import { toMinor, money } from '@/lib/format';
import type { Account } from '@/types/banking';
import FormField from '@/components/forms/FormField';

interface TransferFormProps {
  accounts: Account[];
}

export default function TransferForm({ accounts }: TransferFormProps) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [receipt, setReceipt] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof transferSchema>>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      source: accounts.find((a) => a.status === 'active')?.id,
      description: '',
      confirmed: false,
    },
  });

  const source = accounts.find((a) => a.id === watch('source'));

  const mutation = useMutation({
    mutationFn: async (v: z.infer<typeof transferSchema>) => {
      return postLocalMovement({
        userId: user!.id,
        kind: 'transfer',
        amountMinor: toMinor(v.amount),
        description: v.description || `Internal Transfer to Account ${v.destination}`,
      });
    },
    onSuccess: async (reference) => {
      setReceipt(reference);
      await client.invalidateQueries();
      toast.success(`Transfer posted: ${reference}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (receipt) {
    return (
      <section className="rounded-lg border border-line bg-paper p-8">
        <h2 className="text-2xl font-semibold">Transfer posted</h2>
        <p className="mt-4 break-all font-mono text-sm">{receipt}</p>
        <p className="mt-3 leading-7 text-muted">
          The balanced USD ledger transaction was committed atomically. Find the receipt in your transaction history.
        </p>
        <Link className="button-primary mt-6" to="/bank/transactions">
          View transaction and receipt
        </Link>
        <button
          className="button-secondary ml-3 mt-6"
          onClick={() => {
            setReceipt(null);
            reset();
          }}
        >
          New transfer
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5 rounded-lg border border-line bg-paper p-6 sm:p-8">
      <FormField id="source" label="From your account" error={errors.source?.message}>
        <select id="source" className="field" {...register('source')}>
          {accounts
            .filter((a) => a.status === 'active')
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.account_type} · {a.account_number}
              </option>
            ))}
        </select>
      </FormField>

      {source && (
        <p className="text-sm text-muted">
          Available: <strong className="text-navy">{money(source.available_minor, source.currency)}</strong>
        </p>
      )}

      <FormField id="destination" label="Recipient Aurevia account number" error={errors.destination?.message}>
        <input id="destination" className="field" autoComplete="off" placeholder="e.g. 2048912345" {...register('destination')} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="amount" label={`Amount (${source?.currency || 'USD'})`} error={errors.amount?.message}>
          <input id="amount" className="field" inputMode="decimal" placeholder="0.00" {...register('amount')} />
        </FormField>
        <FormField id="description" label="Description" error={errors.description?.message}>
          <input id="description" className="field" placeholder="Contract vendor settlement" {...register('description')} />
        </FormField>
      </div>

      <p className="text-sm leading-7 text-muted">
        Internal transfer fee: $0.00. Instant settlement in USD.
      </p>

      <label className="flex min-h-11 items-start gap-3 text-sm leading-6">
        <input type="checkbox" className="mt-1 h-5 w-5" {...register('confirmed')} />
        I have checked the recipient, currency, and amount and authorize this transfer.
      </label>
      {errors.confirmed && <p className="text-sm text-danger">{errors.confirmed.message}</p>}

      <button disabled={mutation.isPending || !accounts.some((a) => a.status === 'active')} className="button-primary w-full">
        {mutation.isPending ? 'Processing securely…' : 'Confirm internal transfer'}
      </button>
    </form>
  );
}
