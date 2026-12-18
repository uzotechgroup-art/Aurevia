import type { ReactNode } from 'react';
import { ShieldCheck, LockKeyhole, Landmark } from 'lucide-react';
import Brand from '@/components/layout/Brand';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="min-h-[calc(100vh-80px)] bg-cream">
      <div className="page-width grid gap-10 py-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-16">
        <section className="hidden overflow-hidden rounded-2xl bg-[#1B4D2E] p-10 text-white shadow-lg lg:block lg:p-12">
          <p className="eyebrow text-[#E5C16C]">AUREVIA SWISS PRIVATE BANK · USD</p>
          <h1 className="mt-7 font-display text-4xl leading-tight lg:text-5xl">
            Your world.
            <br />
            <span className="italic text-[#E5C16C]">Securely connected.</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/80">
            A considered Swiss private banking experience. Your identity, USD account access, and treasury records belong in a protected workspace.
          </p>
          <div className="mt-10 space-y-4 border-t border-white/15 pt-8">
            {[
              { Icon: LockKeyhole, text: 'Verified email & 256-bit encrypted authentication' },
              { Icon: ShieldCheck, text: 'Authenticator-based two-factor security (TOTP)' },
              { Icon: Landmark, text: 'Dedicated USD private & corporate client accounts' },
            ].map(({ Icon, text }) => (
              <div key={text} className="flex items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#E5C16C]">
                  <Icon size={18} />
                </span>
                <p className="text-sm text-white/90">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-md rounded-2xl border border-line bg-paper p-7 shadow-sm sm:p-10">
          <div className="mb-7 lg:hidden">
            <Brand />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
          <p className="mb-7 mt-2 text-sm leading-6 text-muted">{subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}
