import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UsersRound,
  CheckCircle2,
  Landmark,
  ArrowLeftRight,
  MessageSquare,
  ShieldAlert,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useBanking';
import Brand from '@/components/layout/Brand';

const NAV = [
  { label: 'Overview', to: '/admin', Icon: LayoutDashboard },
  { label: 'Private clients', to: '/admin/customers', Icon: UsersRound },
  { label: 'Approval center', to: '/admin/approvals', Icon: CheckCircle2 },
  { label: 'USD accounts', to: '/admin/accounts', Icon: Landmark },
  { label: 'USD operations', to: '/admin/operations', Icon: ArrowLeftRight },
  { label: 'Support desk', to: '/admin/support', Icon: MessageSquare },
  { label: 'Audit & security', to: '/admin/audit', Icon: ShieldAlert },
  { label: 'Provider setup', to: '/admin/configuration', Icon: Settings },
];

export default function AdminLayout() {
  const { user, service } = useAuth();
  const role = useRole();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="border-r border-[#143B23] bg-[#1B4D2E] p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <Brand light />
          <button
            type="button"
            aria-label="Toggle staff navigation"
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white lg:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-lg border border-white/15 bg-[#133821] px-3.5 py-2.5">
          <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C16C]">
            <ShieldCheck size={16} />
            PRIVATE STAFF PORTAL
          </span>
          <span className="rounded bg-[#B08D3C] px-2 py-0.5 text-[10px] font-bold text-white">USD</span>
        </div>

        <nav className={`${open ? 'block' : 'hidden'} mt-6 flex-1 space-y-1 lg:block`}>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
            INSTITUTIONAL CONTROLS
          </p>
          {NAV.map(({ label, to, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              onClick={() => setOpen(false)}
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
          ))}

          <div className="mt-6 space-y-1 border-t border-white/15 pt-5">
            <Link
              to="/bank"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center justify-between rounded-lg px-3.5 text-sm font-semibold text-[#E5C16C] hover:bg-white/5"
            >
              <span>Customer workspace</span>
              <ArrowUpRight size={16} />
            </Link>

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
        <header className="sticky top-0 z-30 flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/95 px-5 backdrop-blur-sm sm:px-8 lg:px-10">
          <div>
            <p className="text-sm font-semibold text-ink">Aurevia Operations &amp; Compliance Console</p>
            <p className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
              <Lock size={12} className="text-[#1B4D2E]" />
              Role: {(role.data || 'staff').replace(/_/g, ' ')} · MFA-protected USD ledger session
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[#B08D3C]/35 bg-[#F5ECCD]/70 px-3 py-1 text-xs font-semibold text-[#8A6D24]">
              {(role.data || 'staff').replace(/_/g, ' ').toUpperCase()}
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#B08D3C] bg-[#1B4D2E] text-sm font-semibold text-[#E5C16C]">
              {(user?.username || 'AD').slice(0, 2).toUpperCase()}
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
