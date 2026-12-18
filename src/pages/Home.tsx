import { useState, useEffect, useRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Landmark,
  Receipt,
  Check,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Wallet,
  Box,
} from 'lucide-react';
import Hero from '@/components/features/Hero';
import LoanCalculator from '@/components/features/LoanCalculator';
import TestimonialsCarousel from '@/components/features/TestimonialsCarousel';
import LiveExchangeBoard from '@/components/features/LiveExchangeBoard';
import { GoogleTranslateBar, FloatingLiveChat } from '@/components/features/TranslateAndChat';

function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className={`transition-all duration-700 ${show ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
      {children}
    </div>
  );
}

const SERVICES = [
  { title: 'Fund Transfer', desc: 'Move USD effortlessly between accounts or across institutions via online banking, mobile apps, and wire transfers.', Icon: ArrowLeftRight, badge: 'bg-indigo-100 text-indigo-700' },
  { title: 'Loan', desc: 'Empowering your ambitions starts here. From personal loans to business financing, our flexible USD loan options meet your needs.', Icon: Landmark, badge: 'bg-purple-100 text-purple-700' },
  { title: 'Pay Bill', desc: 'Simplify your life with automated bill payments. Pay utilities, subscriptions, and services directly from your USD account securely.', Icon: Receipt, badge: 'bg-sky-100 text-sky-700' },
];

const REASONS = [
  { title: 'We are Fast', desc: 'Quick registration and instant access to your USD accounts.' },
  { title: 'Easy to Use', desc: 'Intuitive interfaces designed for all users.' },
  { title: 'Extra-Secure Transactions', desc: 'Advanced encryption and fraud-detection systems.' },
  { title: 'Live customer support when you need it', desc: 'Real people, real solutions — available when you need them.' },
];

const FAQS = [
  { q: 'How do I open an account with Aurevia Swiss Private Bank?', a: 'Complete the secure online application form, verify your identity digitally, and your USD account will be ready immediately.' },
  { q: 'How can I deposit funds?', a: 'Navigate to Deposits & Withdrawals inside your workspace to initiate ACH, SWIFT, or domestic USD wire transfers.' },
  { q: 'How do withdrawals work?', a: 'Select your USD account, choose a verified beneficiary, confirm with 2FA, and track settlement in real time.' },
  { q: 'What support options are available?', a: 'Our private client desk is available via live chat, secure in-app messaging, and encrypted email.' },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="bg-cream text-ink">
      <GoogleTranslateBar />
      <Hero />
      <Reveal><LiveExchangeBoard /></Reveal>
      <Reveal><LoanCalculator /></Reveal>

      <section className="bg-[#1B4D2E] py-16">
        <Reveal>
          <div className="page-width grid gap-6 md:grid-cols-3">
            {SERVICES.map(({ title, desc, Icon, badge }) => (
              <div key={title} className="rounded-2xl bg-paper p-7 shadow-md transition duration-300 hover:-translate-y-1.5">
                <div className="flex items-center gap-3.5">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${badge}`}>
                    <Icon size={20} />
                  </span>
                  <h3 className="text-lg font-bold text-ink">{title}</h3>
                </div>
                <p className="mt-4 text-sm leading-7 text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal>
        <section className="page-width grid gap-6 py-16 md:grid-cols-2">
          <div className="rounded-2xl bg-[#E6F4EE] p-7 transition duration-300 hover:-translate-y-1">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1DB98A] text-white"><Wallet size={22} /></span>
            <h3 className="mt-5 text-xl font-bold text-ink">Withdraw</h3>
            <p className="mt-3 text-sm leading-7 text-muted">Access your USD anytime, anywhere through ATMs, mobile apps, or global wire rails.</p>
          </div>
          <div className="rounded-2xl bg-[#ECF5E6] p-7 transition duration-300 hover:-translate-y-1">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#68D34A] text-white"><Box size={22} /></span>
            <h3 className="mt-5 text-xl font-bold text-ink">Transaction</h3>
            <p className="mt-3 text-sm leading-7 text-muted">Experience seamless USD transactions across borders with real-time settlement.</p>
          </div>
        </section>
      </Reveal>

      <section className="bg-[#1B4D2E] py-16 text-white">
        <Reveal>
          <div className="page-width grid gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold">Banking Powered</span>
              <h2 className="mt-4 text-3xl font-bold">Our Powerful Solutions</h2>
              <p className="mt-4 text-sm leading-7 text-white/85">Move USD effortlessly between accounts or across institutions with real-time confirmation and zero compromise on safety.</p>
            </div>
            <div>
              <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold">Why Choose Us</span>
              <h2 className="mt-4 text-3xl font-bold">Explore Why You Will Choose Us.</h2>
              <div className="mt-8 space-y-6 border-l-2 border-dashed border-white/30 pl-6">
                {REASONS.map((item) => (
                  <div key={item.title} className="relative">
                    <span className="absolute -left-[35px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1B4D2E]"><Check size={14} strokeWidth={3} /></span>
                    <h3 className="text-base font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-white/80">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <Reveal><TestimonialsCarousel /></Reveal>

      <Reveal>
        <section id="faq" className="page-width py-12">
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#F5ECCD] px-4 py-1 text-xs font-semibold text-[#8A6D24]">Faq Questions</span>
            <h2 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">Explore Your Questions.</h2>
          </div>
          <div className="mx-auto mt-8 max-w-2xl space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="overflow-hidden rounded-xl border border-line bg-paper">
                  <button type="button" onClick={() => setOpenFaq(isOpen ? -1 : idx)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-ink">
                    <span>{item.q}</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-muted">{isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
                  </button>
                  {isOpen && <div className="border-t border-line px-6 py-4 text-sm leading-7 text-muted">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      <section className="page-width pb-20 pt-6">
        <div className="mx-auto max-w-2xl rounded-2xl bg-[#1F5C36] p-8 text-white shadow-lg sm:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">Secure, seamless, and designed for you</h2>
          <p className="mt-4 text-sm leading-7 text-white/85">Join Aurevia Swiss Private Bank today and experience the future of intelligent USD banking.</p>
          <div className="mt-7">
            <Link to="/register" className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#B08D3C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#9C7B32]">
              <UserPlus size={17} /> Join Us
            </Link>
          </div>
        </div>
      </section>

      <FloatingLiveChat />
    </div>
  );
}
