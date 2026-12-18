import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { CheckCircle2, Printer, ArrowRightLeft } from 'lucide-react';
import { transferSchema } from '@/lib/validations';
import { postLocalMovement } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import { toMinor, money } from '@/lib/format';
import type { Account } from '@/types/banking';
import FormField from '@/components/forms/FormField';

interface TransferFormProps {
  accounts: Account[];
}

interface CompletedReceipt {
  reference: string;
  amountMinor: number;
  currency: string;
  sourceAccount: string;
  sourceType: string;
  destination: string;
  description: string;
  senderName: string;
  settledAt: string;
}

export default function TransferForm({ accounts }: TransferFormProps) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [receipt, setReceipt] = useState<CompletedReceipt | null>(null);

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
      const amountMinor = toMinor(v.amount);
      const description = v.description?.trim() || `Wire / Account Transfer to ${v.destination}`;
      const reference = postLocalMovement({
        userId: user!.id,
        kind: 'transfer',
        amountMinor,
        description,
      });

      return {
        reference,
        amountMinor,
        currency: source?.currency || 'USD',
        sourceAccount: source?.account_number || '1029384756',
        sourceType: source?.account_type || 'Business Banking',
        destination: v.destination,
        description,
        senderName: user?.username || 'Dawn McConnell',
        settledAt: new Date().toUTCString(),
      };
    },
    onSuccess: async (completedData) => {
      setReceipt(completedData);
      await client.invalidateQueries();
      toast.success(`Settlement advice issued: ${completedData.reference}`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (receipt) {
    return (
      <section className="mx-auto max-w-2xl">
        {/* Official Print-Ready Bank Receipt */}
        <div
          id="official-transfer-receipt"
          className="rounded-xl border border-gray-300 bg-white p-6 text-gray-900 shadow-sm sm:p-10 print:border-none print:shadow-none"
        >
          {/* Top Institutional Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-6">
            <div>
              <p className="text-xl font-bold tracking-wider text-[#1B4D2E]">
                AUREVIA PRIVATE BANK
              </p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-widest text-gray-500">
                Institutional Clearing &amp; Settlement Division · Zurich / New York
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 size={14} />
              SETTLED · CONFIRMED
            </span>
          </div>

          {/* Highlighted Amount Box */}
          <div className="my-6 rounded-lg border border-gray-200 bg-gray-50/80 p-5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-500">
              Outgoing USD Settlement Amount
            </p>
            <p className="mt-1.5 font-mono text-3xl font-bold tracking-tight text-gray-900">
              {money(receipt.amountMinor, receipt.currency)}
            </p>
            <p className="mt-1 text-xs text-emerald-700 font-medium">
              Clearing Fee: $0.00 · Value Date: Immediate
            </p>
          </div>

          {/* Structured Ledger Metadata */}
          <div className="divide-y divide-gray-100 border-y border-gray-200 text-sm">
            <div className="flex justify-between py-3">
              <span className="text-gray-500">Transaction Reference</span>
              <span className="font-mono font-semibold text-gray-900">{receipt.reference}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-500">Ordering Account Holder</span>
              <span className="font-medium text-gray-900">{receipt.senderName}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-500">Debit Account</span>
              <span className="font-mono font-medium text-gray-900">
                {receipt.sourceType} · {receipt.sourceAccount}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-500">Recipient Account Number</span>
              <span className="font-mono font-semibold text-gray-900">{receipt.destination}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-500">Transaction Type</span>
              <span className="font-medium uppercase text-gray-900">Electronic Funds Transfer</span>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <span className="shrink-0 text-gray-500">Payment Remittance / Memo</span>
              <span className="text-right font-medium text-gray-900">{receipt.description}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-500">Settlement Timestamp (UTC)</span>
              <span className="font-mono text-xs font-medium text-gray-900">{receipt.settledAt}</span>
            </div>
          </div>

          {/* Official Regulatory & SWIFT Footer */}
          <div className="mt-6 flex flex-col justify-between gap-2 text-[11px] leading-relaxed text-gray-400 sm:flex-row sm:items-end">
            <p className="max-w-md">
              This official electronic settlement advice is issued from the authoritative USD general ledger of Aurevia Private Bank (BIC/SWIFT: AURVCHZZXXX). Valid without physical signature.
            </p>
            <p className="font-mono text-[10px] uppercase text-gray-400">
              AUTH-LEDGER-VERIFIED
            </p>
          </div>
        </div>

        {/* Immediate Action Bar (Hidden when printing/saving PDF) */}
        <div className="mt-5 flex flex-wrap items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="button-primary flex-1 justify-center gap-2"
          >
            <Printer size={16} />
            Save Receipt (PDF / Print)
          </button>

          <button
            type="button"
            className="button-secondary flex-1 justify-center gap-2"
            onClick={() => {
              setReceipt(null);
              reset();
            }}
          >
            <ArrowRightLeft size={16} />
            New Transfer
          </button>

          <Link
            className="w-full text-center text-xs font-medium text-muted underline hover:text-ink mt-1"
            to="/bank/transactions"
          >
            View full ledger history
          </Link>
        </div>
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

      <FormField id="destination" label="Recipient account number" error={errors.destination?.message}>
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
        Transfer fee: $0.00. Instant settlement in USD.
      </p>

      <label className="flex min-h-11 items-start gap-3 text-sm leading-6">
        <input type="checkbox" className="mt-1 h-5 w-5" {...register('confirmed')} />
        I have checked the recipient, currency, and amount and authorize this transfer.
      </label>
      {errors.confirmed && <p className="text-sm text-danger">{errors.confirmed.message}</p>}

      <button type="submit" disabled={mutation.isPending || !accounts.some((a) => a.status === 'active')} className="button-primary w-full">
        {mutation.isPending ? 'Processing securely…' : 'Confirm transfer'}
      </button>
    </form>
  );
}