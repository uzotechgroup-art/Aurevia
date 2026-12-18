import { useState } from 'react';
import { toast } from 'sonner';
import { useAccounts, useBankingTable } from '@/hooks/useBanking';
import { useAuth } from '@/hooks/useAuth';
import type { Application } from '@/types/banking';
import PageHeading from '@/components/features/PageHeading';
import AccountCard from '@/components/features/AccountCard';
import OnboardingStatus from '@/components/features/OnboardingStatus';
import KycStatus from '@/components/features/KycStatus';
import QueryState from '@/components/features/QueryState';
import { money } from '@/lib/format';

export default function Accounts() {
  const { user } = useAuth();
  const accounts = useAccounts();
  const applications = useBankingTable<Application>('applications');
  const application = applications.data?.[0];

  const [showCardDetails, setShowCardDetails] = useState(false);
  const [cardFrozen, setCardFrozen] = useState(false);

  const copyText = (label: string, value: string) => {
    void navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <>
      <PageHeading
        title="Your accounts"
        description="Account details, authoritative USD balances, corporate debit cards, and wire routing."
      />

      <QueryState loading={accounts.isPending} error={accounts.error}>
        {accounts.data?.length ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {accounts.data.map((account) => (
              <div key={account.id}>
                <AccountCard account={account} />
                <div className="mt-4 flex flex-wrap justify-between gap-4 rounded border border-line bg-paper p-4 text-sm">
                  <p>
                    Pending deposits: <strong>{money(account.pending_deposits_minor, account.currency)}</strong>
                  </p>
                  <p>
                    Reserved outgoing: <strong>{money(account.pending_outgoing_minor, account.currency)}</strong>
                  </p>
                </div>

                {/* International Wire & ACH Routing Instructions */}
                <div className="mt-4 rounded-lg border border-line bg-paper p-5 text-sm">
                  <p className="eyebrow text-navy">USD WIRE &amp; SWIFT ROUTING</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted">Account Number</p>
                      <button
                        type="button"
                        onClick={() => copyText('Account number', account.account_number)}
                        className="mt-0.5 font-mono font-semibold text-navy underline"
                      >
                        {account.account_number}
                      </button>
                    </div>
                    <div>
                      <p className="text-xs text-muted">ABA Routing Number</p>
                      <button
                        type="button"
                        onClick={() => copyText('ABA Routing number', '021000021')}
                        className="mt-0.5 font-mono font-semibold text-navy underline"
                      >
                        021000021
                      </button>
                    </div>
                    <div>
                      <p className="text-xs text-muted">SWIFT / BIC Code</p>
                      <button
                        type="button"
                        onClick={() => copyText('SWIFT code', 'AURVUS33XXX')}
                        className="mt-0.5 font-mono font-semibold text-navy underline"
                      >
                        AURVUS33XXX
                      </button>
                    </div>
                    <div>
                      <p className="text-xs text-muted">Correspondent Institution</p>
                      <p className="mt-0.5 font-medium text-navy">Aurevia Commercial Treasury, NY</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Corporate Platinum USD Debit Card */}
            <div className="flex flex-col justify-between rounded-lg border border-line bg-paper p-6">
              <div>
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-navy">CORPORATE DEBIT CARD</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      cardFrozen ? 'bg-danger/10 text-danger' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {cardFrozen ? 'Frozen' : 'Active · USD'}
                  </span>
                </div>

                {/* Visual Card */}
                <div
                  className={`mt-4 rounded-xl p-6 text-paper shadow-md transition-opacity ${
                    cardFrozen ? 'bg-slate-700 opacity-75' : 'bg-navy'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg tracking-wide text-gold">AUREVIA TREASURY</span>
                    <span className="text-xs uppercase tracking-widest text-paper/70">VISA COMMERCIAL</span>
                  </div>

                  <p className="mt-8 font-mono text-xl tracking-widest sm:text-2xl">
                    {showCardDetails ? '4532  8910  4472  9018' : '••••  ••••  ••••  9018'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4 text-xs">
                    <div>
                      <p className="uppercase text-paper/60">Cardholder</p>
                      <p className="mt-1 font-semibold uppercase tracking-wider">
                        {user?.username || 'DAWN MCCONNELL'}
                      </p>
                    </div>
                    <div>
                      <p className="uppercase text-paper/60">Expires</p>
                      <p className="mt-1 font-mono font-semibold">{showCardDetails ? '09/29' : '••/••'}</p>
                    </div>
                    <div>
                      <p className="uppercase text-paper/60">CVV</p>
                      <p className="mt-1 font-mono font-semibold">{showCardDetails ? '842' : '•••'}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap justify-between gap-3 rounded border border-line bg-cream/50 p-3.5 text-sm">
                  <p className="text-muted">
                    Daily Card Limit: <strong className="text-navy">$250,000.00 USD</strong>
                  </p>
                  <p className="text-muted">
                    FX Fee: <strong className="text-navy">0.00%</strong>
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowCardDetails((prev) => !prev)}
                  className="button-secondary flex-1"
                >
                  {showCardDetails ? 'Hide card details' : 'Reveal card details'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFrozen((prev) => {
                      const next = !prev;
                      toast.success(next ? 'Corporate card frozen immediately.' : 'Corporate card unfrozen and active.');
                      return next;
                    });
                  }}
                  className="button-primary flex-1"
                >
                  {cardFrozen ? 'Unfreeze card' : 'Freeze card'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <OnboardingStatus />
        )}
      </QueryState>

      <QueryState error={applications.error}>
        {application && (
          <div className="mt-6">
            <KycStatus application={application} />
          </div>
        )}
      </QueryState>
    </>
  );
}

