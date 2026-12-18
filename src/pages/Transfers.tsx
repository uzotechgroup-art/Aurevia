import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, UsersRound } from 'lucide-react';
import { useAccounts } from '@/hooks/useBanking';
import PageHeading from '@/components/features/PageHeading';
import QueryState from '@/components/features/QueryState';
import TransferForm from '@/components/forms/TransferForm';

export default function Transfers() {
  const accounts = useAccounts();

  return (
    <div className="space-y-6">
      <PageHeading
        title="USD Internal & Private Transfers"
        description="Execute instant USD settlements between your Aurevia Swiss Private Bank accounts or initiate global wire instructions."
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <QueryState loading={accounts.isPending} error={accounts.error}>
          {accounts.data?.length ? (
            <TransferForm accounts={accounts.data} />
          ) : (
            <div className="rounded-xl border border-line bg-paper p-8 shadow-sm">
              <h2 className="text-xl font-semibold text-ink">Active USD Account Required</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Complete client onboarding and compliance approval before initiating USD transfers.
              </p>
              <Link to="/bank/accounts" className="button-primary mt-5">
                Review Account Status
              </Link>
            </div>
          )}
        </QueryState>

        <aside className="flex flex-col justify-between rounded-xl bg-[#1B4D2E] p-8 text-white shadow-md">
          <div>
            <p className="eyebrow text-[#E5C16C]">GLOBAL WIRE DESK · USD</p>
            <h2 className="mt-4 font-display text-3xl leading-tight">
              International &amp; External USD Wires
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/85">
              Sending USD outside Aurevia Swiss Private Bank? Initiate SWIFT, Fedwire, or ACH disbursements to verified institutional and personal beneficiaries with real-time settlement tracking.
            </p>

            <div className="mt-6 flex items-center gap-2.5 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-xs text-white/90">
              <ShieldCheck size={17} className="shrink-0 text-[#E5C16C]" />
              <span>SWIFT / BIC: AURVCHZZXXX · Zero internal FX spread on USD</span>
            </div>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/15 pt-6">
            <Link
              to="/bank/operations"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B08D3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#9C7B32]"
            >
              Initiate External USD Wire
              <ArrowUpRight size={17} />
            </Link>
            <Link
              to="/bank/beneficiaries"
              className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[#E5C16C] hover:underline"
            >
              <UsersRound size={16} />
              Manage Verified Beneficiaries
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
