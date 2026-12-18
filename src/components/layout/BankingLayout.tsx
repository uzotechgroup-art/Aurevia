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
  LogOut,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import Brand from '@/components/layout/Brand';
import { toast } from 'sonner';

const NAV = [
  { label: 'Overview', path: '/bank', Icon: LayoutDashboard },
  { label: 'My accounts', path: '/bank/accounts', Icon: Landmark },
  { label: 'Transfers', path: '/bank/transfers', Icon: ArrowLeftRight },
  { label: 'Deposits & withdrawals', path: '/bank/operations', Icon: Wallet },
  { label: 'Payments', path: '/bank/payments', Icon: CreditCard },
  { label: 'Beneficiaries', path: '/bank/beneficiaries', Icon: UsersRound },
  { label: 'Transactions & statements', path: '/bank/transactions', Icon: ReceiptText },
  { label: 'Notifications', path: '/bank/notifications', Icon: Bell },
  { label: 'Support center', path: '/bank/support', Icon: MessageSquare },
  { label: 'Personal profile', path: '/bank/profile', Icon: UserRound },
  { label: 'Security', path: '/bank/security', Icon: ShieldCheck },
];

export default function BankingLayout() {
  const { user, service } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="border-r border-line bg-navy p-5 text-paper lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <Brand light />
          <button
            aria-label="Toggle banking navigation"
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center lg:hidden"
            onClick={() => setOpen(!open)}
          >
            <Menu />
          </button>
        </div>
        <p className="mb-5 mt-8 hidden text-xs tracking-[.2em] text-gold lg:block">PERSONAL BANKING</p>
        <nav className={`${open ? 'block' : 'hidden'} mt-5 space-y-1 lg:block`}>
          {NAV.map(({ label, path, Icon }) => (
            <NavLink
              end={path === '/bank'}
              onClick={() => setOpen(false)}
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded px-3 text-sm ${
                  isActive ? 'bg-paper/10 font-semibold text-gold' : 'text-paper/80'
                }`
              }
            >
              <Icon size={19} strokeWidth={1.6} />
              {label}
            </NavLink>
          ))}
          <button
            className="flex min-h-12 w-full items-center gap-3 px-3 text-sm"
            onClick={() => void service.logout().catch((e: Error) => toast.error(e.message))}
          >
            <LogOut size={19} />
            Sign out
          </button>
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-20 items-center justify-between gap-4 border-b border-line bg-paper px-6 lg:px-10">
          <p className="text-sm font-semibold">Your private banking workspace</p>
          <div className="flex items-center gap-4">
            <Link
              aria-label="View notifications"
              to="/bank/notifications"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line"
            >
              <Bell size={19} />
            </Link>
            <span className="hidden text-sm text-muted sm:block">{user?.username}</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-sm font-semibold text-gold">
              {user?.username.slice(0, 2).toUpperCase()}
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
