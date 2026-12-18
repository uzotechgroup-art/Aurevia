import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Lock, Headphones, Landmark, Wifi } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#0E351E] text-white">
      <div className="page-width grid gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
        <div>
          <div className="eyebrow inline-flex items-center gap-3 text-[#E5C16C]">
            <span className="h-px w-8 bg-[#E5C16C]" />
            AUREVIA SWISS PRIVATE BANK · USD
          </div>

          <h1 className="mt-6 font-display text-[44px] leading-[1.08] tracking-[-.02em] text-white sm:text-[62px]">
            Banking beyond
            <br />
            <span className="italic text-[#E5C16C]">boundaries.</span>
          </h1>

          <p className="mt-6 max-w-[460px] text-[15px] leading-7 text-white/80">
            Swiss private and institutional USD banking engineered for seamless global transfers, multi-currency precision, and dedicated round-the-clock support.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/register" className="button-primary rounded-full px-7">
              Open Private Account
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15"
            >
              Account Login
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#144729] to-[#0A2615] p-6 shadow-xl sm:p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Landmark size={20} className="text-white" />
                <span className="text-base font-bold tracking-[0.14em] text-white">AUREVIA</span>
              </div>
              <Wifi size={20} className="rotate-90 text-white/75" />
            </div>

            <div className="mt-6 h-9 w-12 rounded-md border border-[#B08D3C]/60 bg-gradient-to-br from-[#E5C16C] via-[#C89F45] to-[#9E7929] shadow-inner" />

            <p className="mt-6 font-mono text-lg tracking-[0.18em] text-white sm:text-xl">
              4000 12** **** 8842
            </p>

            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">
                  CARD HOLDER
                </p>
                <p className="mt-1 text-sm font-semibold text-white">Aurevia Swiss Private Bank</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">
                  VALID THRU
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-white">09/29</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-ink shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-ink">
              <Lock size={20} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">256-bit Encryption</p>
              <p className="mt-0.5 text-xs text-muted">Bank-grade security</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-ink shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-ink">
              <Headphones size={20} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">24/7 Support</p>
              <p className="mt-0.5 text-xs text-muted">Always here for you</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#0B2917]">
        <div className="page-width grid grid-cols-3 gap-4 py-8 text-left sm:gap-8">
          <div>
            <p className="text-2xl font-bold text-white sm:text-3xl">$2.4B+</p>
            <p className="mt-1 text-xs leading-5 text-white/75">Assets Under Management</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white sm:text-3xl">500K+</p>
            <p className="mt-1 text-xs leading-5 text-white/75">Customers Worldwide</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white sm:text-3xl">150+</p>
            <p className="mt-1 text-xs leading-5 text-white/75">Countries Served</p>
          </div>
        </div>
      </div>
    </section>
  );
}
