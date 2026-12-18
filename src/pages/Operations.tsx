import { useLocation, Link } from 'react-router-dom';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { useAccounts, useBankingTable, useConfiguration } from '@/hooks/useBanking';
import type { Beneficiary, Operation } from '@/types/banking';
import PageHeading from '@/components/features/PageHeading';
import QueryState from '@/components/features/QueryState';
import OperationForm from '@/components/forms/OperationForm';
import OperationHistory from '@/components/features/OperationHistory';

export default function Operations() {
  const location = useLocation();
  const payments = location.pathname.endsWith('/payments');
  const accounts = useAccounts();
  const beneficiaries = useBankingTable<Beneficiary>('beneficiaries');
  const operations = useBankingTable<Operation>('operation_requests');
  const config = useConfiguration();

  const needed = payments ? 'bill_payments' : 'bank_transfers';
  const configured = config.data?.find((c) => c.key === needed)?.enabled;

  return (
    <>
      <PageHeading
        title={payments ? 'Payments & Invoices' : 'Deposits, Withdrawals & External Transfers'}
        description={
          payments
            ? 'Schedule vendor settlements, utility invoices, and recurring institutional payments.'
            : 'Initiate ACH deposits, wire withdrawals, and external transfers to verified beneficiaries.'
        }
      />

      <QueryState
        loading={accounts.isPending || beneficiaries.isPending || operations.isPending || config.isPending}
        error={accounts.error || beneficiaries.error || operations.error || config.error}
      >
        {configured ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} className="shrink-0 text-emerald-700" />
              <span>
                <strong>Settlement rail active.</strong> Verified transfers post upon clearing confirmation.
              </span>
            </div>
            <Link to="/bank/support" className="font-semibold underline">
              Limits &amp; support
            </Link>
          </div>
        ) : (
          <section className="mb-6 rounded-lg border border-amber-200 bg-amber-50/60 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-700" />
              <div>
                <h2 className="font-semibold text-amber-950">Settlement provider setup required</h2>
                <p className="mt-1.5 text-sm leading-6 text-amber-900/90">
                  Outgoing wires and bill settlements require an active settlement provider and verified beneficiary. You may still record deposit requests below.
                </p>
                <Link to="/bank/support" className="mt-2 inline-flex items-center text-sm font-semibold text-amber-950 underline">
                  Contact support about payment availability
                </Link>
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-6 xl:grid-cols-2">
          {accounts.data?.length ? (
            <OperationForm
              key={payments ? 'payments' : 'operations'}
              payments={payments}
              accounts={accounts.data}
              beneficiaries={beneficiaries.data || []}
            />
          ) : (
            <section className="rounded-lg border border-line bg-paper p-7">
              <h2 className="text-xl font-semibold">An active financial account is required</h2>
              <p className="mt-3 leading-7 text-muted">
                Complete identity verification and compliance approval before initiating financial requests.
              </p>
              <Link to="/bank/accounts" className="button-primary mt-5">
                Review account eligibility
              </Link>
            </section>
          )}
          <OperationHistory
            operations={
              operations.data?.filter((o) => (payments ? o.kind === 'bill_payment' : o.kind !== 'bill_payment')) || []
            }
          />
        </div>
      </QueryState>
    </>
  );
}
