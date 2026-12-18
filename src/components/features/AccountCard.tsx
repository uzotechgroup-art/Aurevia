import { useState, useEffect } from 'react';
import { Landmark, ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Account } from '@/types/banking';
import { money, label } from '@/lib/format';

interface AccountCardProps {
  account: Account;
  featured?: boolean;
  actions?: boolean;
  hideBalance?: boolean;
  onToggleHide?: () => void;
}

export const BALANCE_HIDDEN_KEY = 'aurevia_hide_balances';

export default function AccountCard({
  account,
  featured = false,
  actions = true,
  hideBalance,
  onToggleHide,
}: AccountCardProps) {
  const [internalHidden, setInternalHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem(BALANCE_HIDDEN_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof hideBalance === 'boolean') {
      setInternalHidden(hideBalance);
    }
  }, [hideBalance]);

  const isHidden = typeof hideBalance === 'boolean' ? hideBalance : internalHidden;

  const handleToggle = () => {
    if (onToggleHide) {
      onToggleHide();
      return;
    }
    const next = !isHidden;
    setInternalHidden(next);
    try {
      localStorage.setItem(BALANCE_HIDDEN_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      className={`rounded-lg p-6 sm:p-8 ${
        featured ? 'bg-navy text-paper shadow-lg' : 'border border-line bg-paper'
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{account.account_type}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isHidden ? 'Show balance' : 'Hide balance'}
            title={isHidden ? 'Show balance' : 'Hide balance'}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              featured
                ? 'border-paper/20 text-paper/80 hover:bg-paper/10 hover:text-gold'
                : 'border-line text-muted hover:bg-cream hover:text-navy'
            }`}
          >
            {isHidden ? <Eye size={17} /> : <EyeOff size={17} />}
          </button>
          <Landmark className={featured ? 'text-gold' : 'text-navy'} size={24} />
        </div>
      </div>

      <p className={`mt-6 text-sm ${featured ? 'text-paper/75' : 'text-muted'}`}>
        Available balance · {account.currency}
      </p>
      <p
        className={`mt-2 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl ${
          featured ? 'text-gold' : 'text-navy'
        }`}
      >
        {isHidden ? '••••••••' : money(account.available_minor, account.currency)}
      </p>

      <div
        className={`mt-6 grid grid-cols-2 gap-4 border-t pt-5 text-sm ${
          featured ? 'border-paper/20' : 'border-line'
        }`}
      >
        <div>
          <p className={featured ? 'text-paper/75' : 'text-muted'}>Ledger balance</p>
          <p className="mt-1 font-semibold tabular-nums">
            {isHidden ? '••••••••' : money(account.ledger_minor, account.currency)}
          </p>
        </div>
        <div>
          <p className={featured ? 'text-paper/75' : 'text-muted'}>Status</p>
          <p className="mt-1 font-semibold">{label(account.status)}</p>
        </div>
      </div>

      <p className="mt-5 break-all font-mono text-sm tracking-wider">{account.account_number}</p>
      {actions && (
        <Link to="/bank/transfers" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
          Make a transfer
          <ArrowUpRight size={17} />
        </Link>
      )}
    </section>
  );
}
