import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShieldCheck, Landmark } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative grid overflow-hidden bg-[#1B4D2E] lg:min-h-[560px] lg:grid-cols-[53%_47%]">
      <div className="relative z-10 flex flex-col justify-center px-6 py-16 lg:py-20 lg:pl-[max(48px,calc((100vw-1224px)/2))] lg:pr-12">
        <div className="eyebrow flex items-center gap-3 text-[#E5C16C]">
          <span className="h-px w-8 bg-[#E5C16C]" />
          AUREVIA SWISS PRIVATE BANK · USD
        </div>

        <h1 className="mt-7 font-display text-[46px] leading-[1.08] tracking-[-.025em] text-white sm:text-[64px]">
          Banking beyond
          <br />
          <span className="italic text-[#E5C16C]">boundaries.</span>
        </h1>

        <p className="mt-6 max-w-[440px] text-[15px] leading-7 text-white/80">
          Swiss-inspired private and corporate USD banking. Built for precision wealth management, instant global wire transfers, and effortless control.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link to="/register" className="button-primary">
            Open Private Account
            <ArrowRight size={17} />
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15"
          >
            Account Login
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mt-11 flex items-center gap-3 text-xs text-white/75">
          <ShieldCheck size={19} className="shrink-0 text-[#E5C16C]" />
          <span>Multi-layer encryption, TOTP security &amp; 24/7 private client support.</span>
        </div>
      </div>

      <div className="relative min-h-[360px] lg:min-h-full">
        <img
          src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1200&q=90"
          alt="Aurevia Swiss Private Bank headquarters architecture"
          className="absolute h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1F14]/55 via-transparent to-[#0D1F14]/20" />

        <div className="absolute bottom-8 left-6 right-6 flex items-center justify-between gap-4 rounded-xl border border-white/40 bg-paper/95 px-5 py-4 shadow-lg lg:bottom-10 lg:left-9 lg:right-9">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E6F4EE] text-[#1B4D2E]">
              <Landmark size={23} />
            </span>
            <div>
              <span className="eyebrow text-[#8A6D24]">SWISS PRIVATE STANDARD</span>
              <p className="mt-1 font-display text-xl text-ink">USD Treasury &amp; Wealth</p>
            </div>
          </div>
          <Link to="/services/personal-banking" aria-label="Explore banking services" className="text-muted hover:text-ink">
            <ArrowUpRight size={20} />
          </Link>
        </div>

        <span className="absolute right-5 top-5 rounded-full border border-white/30 bg-[#1B4D2E]/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur-sm">
          Aurevia Swiss Private Bank
        </span>
      </div>

      <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#B08D3C] lg:w-[53%]" />
    </section>
  );
}
