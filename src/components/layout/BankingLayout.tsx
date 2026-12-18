import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  ArrowLeftRight,
  Wallet,
  UsersRound,
  ReceiptText,
  Bell,
  MessageSquare,
  UserRound,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  CreditCard,
  Lock,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import Brand from '@/components/layout/Brand';
import { toast } from 'sonner';

const PRIMARY_NAV = [
  { label: 'Overview', path: '/bank', Icon: LayoutDashboard },
  { label: 'My accounts', path: '/bank/accounts', Icon: Landmark },
  { label: 'Transfers', path: '/bank/transfers', Icon: ArrowLeftRight },
  { label: 'Deposits & withdrawals', path: '/bank/operations', Icon: Wallet },
  { label: 'Payments', path: '/bank/payments', Icon: CreditCard },
  { label: 'Beneficiaries', path: '/bank/beneficiaries', Icon: UsersRound },
  { label: 'Transactions & statements', path: '/bank/transactions', Icon: ReceiptText },
];

const CLIENT_NAV = [
  { label: 'Notifications', path: '/bank/notifications', Icon: Bell },
  { label: 'Support center', path: '/bank/support', Icon: MessageSquare },
  { label: 'Personal profile', path: '/bank/profile', Icon: UserRound },
  { label: 'Security', path: '/bank/security', Icon: ShieldCheck },
];

export default function BankingLayout() {
  const { user, service } = useAuth();
  const [open, setOpen] = useState(false);

  const renderNavLink = ({ label, path, Icon }: { label: string; path: string; Icon: typeof LayoutDashboard }) => (
    <NavLink
      end={path === '/bank'}
      onClick={() => setOpen(false)}
      key={path}
      to={path}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm transition-colors ${
          isActive
            ? 'border-l-2 border-[#E5C16C] bg-white/10 font-semibold text-[#E5C16C]'
            : 'text-white/80 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      <Icon size={18} strokeWidth={1.7} className="shrink-0" />
      <span className="truncate">{label}</span>
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="border-r border-[#143B23] bg-[#1B4D2E] p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <Brand light />
          <button
            type="button"
            aria-label="Toggle banking navigation"
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white lg:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className="mt-6 hidden items-center justify-between rounded-lg border border-white/15 bg-[#133821] px-3.5 py-2.5 lg:flex">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C16C]">
            SWISS PRIVATE CLIENT
          </span>
          <span className="rounded bg-[#B08D3C] px-2 py-0.5 text-[10px] font-bold text-white">USD</span>
        </div>

        <nav className={`${open ? 'block' : 'hidden'} mt-6 flex-1 space-y-6 lg:block`}>
          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
              ACCOUNTS &amp; TREASURY
            </p>
            <div className="space-y-1">{PRIMARY_NAV.map(renderNavLink)}</div>
          </div>

          <div className="border-t border-white/10 pt-5">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
              CLIENT DESK &amp; SECURITY
            </p>
            <div className="space-y-1">{CLIENT_NAV.map(renderNavLink)}</div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <button
              type="button"
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium text-white/80 hover:bg-white/5 hover:text-white"
              onClick={() => void service.logout().catch((e: Error) => toast.error(e.message))}
            >
              <LogOut size={18} strokeWidth={1.7} />
              Sign out
            </button>
          </div>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-line bg-paper/95 px-5 backdrop-blur-sm sm:px-8 lg:px-10">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">Aurevia Swiss Private Workspace</p>
            <p className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
              <Lock size={12} className="text-[#1B4D2E]" />
              Encrypted USD Institutional &amp; Private Session
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <span className="hidden rounded-full border border-[#B08D3C]/30 bg-[#F5ECCD]/60 px-3 py-1 text-xs font-semibold text-[#8A6D24] md:inline-flex">
              Base Currency: USD ($)
            </span>
            <Link
              aria-label="View notifications"
              to="/bank/notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-cream/50 text-ink hover:border-[#1B4D2E]/40"
            >
              <Bell size={18} />
            </Link>
            <span className="hidden text-sm font-medium text-ink sm:block">{user?.username}</span>
            <Link
              to="/bank/profile"
              aria-label="Personal profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B08D3C] bg-[#1B4D2E] text-sm font-semibold text-[#E5C16C]"
            >
              {(user?.username || 'AU').slice(0, 2).toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
