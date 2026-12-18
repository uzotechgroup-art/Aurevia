import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Landmark,
  Receipt,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  UserPlus,
  Wallet,
  Box,
} from 'lucide-react';
import Hero from '@/components/features/Hero';

const SERVICES = [
  {
    title: 'Fund Transfer',
    desc: 'Move USD effortlessly between accounts or across institutions. Our fund transfer system supports online banking, mobile apps, wire transfers, and in-person transactions.',
    Icon: ArrowLeftRight,
    badge: 'bg-indigo-100 text-indigo-700',
  },
  {
    title: 'Loan',
    desc: 'Empowering your ambitions starts here. From personal loans to business financing, our flexible USD loan options are designed to meet your needs.',
    Icon: Landmark,
    badge: 'bg-purple-100 text-purple-700',
  },
  {
    title: 'Pay Bill',
    desc: 'Simplify your life with automated bill payments. Pay utilities, subscriptions, and services directly from your USD account securely and on time.',
    Icon: Receipt,
    badge: 'bg-sky-100 text-sky-700',
  },
];

const REASONS = [
  { title: 'We are Fast', desc: 'Quick registration and instant access to your USD accounts.' },
  { title: 'Easy to Use', desc: 'Intuitive interfaces designed for all users.' },
  { title: 'Extra-Secure Transactions', desc: 'Advanced encryption and fraud-detection systems.' },
  { title: 'Live customer support when you need it', desc: 'Real people, real solutions — available when you need them.' },
];

const TESTIMONIALS = [
  {
    name: 'Arturo Robinson',
    role: 'Construction Worker',
    quote: "I'm on site most days, so I need banking that just works. Transfers are quick, the app is simple, and when I called with a question a real person sorted it out the same day. Aurevia makes it easy.",
    initials: 'AR',
  },
  {
    name: 'Elena Vance-Laurent',
    role: 'Businesswoman',
    quote: 'Managing USD settlements across Zurich, New York, and London used to take days. With Aurevia Swiss Private Bank, wire execution and treasury reporting happen in real time.',
    initials: 'EV',
  },
];

const FAQS = [
  {
    q: 'How do I open an account with Aurevia Swiss Private Bank?',
    a: 'You can register online in just a few steps. Complete the secure application form, verify your identity digitally, and your USD account will be ready to use immediately.',
  },
  {
    q: 'How can I deposit funds?',
    a: 'Navigate to Deposits & Withdrawals inside your private banking workspace to initiate ACH, SWIFT, or domestic USD wire transfers directly into your account.',
  },
  {
    q: 'How do withdrawals work?',
    a: 'Select your USD account, choose a verified beneficiary or external bank account, confirm with two-factor authentication, and track settlement in real time.',
  },
  {
    q: 'What support options are available?',
    a: 'Our private client desk is available via secure in-app messaging, encrypted email, and direct telephone support for urgent wire or card inquiries.',
  },
  {
    q: 'What is the referral program?',
    a: 'Existing private and corporate clients can invite qualified peers to Aurevia Swiss Private Bank and earn preferential wire perks and USD account credits upon activation.',
  },
];

function TestimonialsSection() {
  const [slide, setSlide] = useState(0);
  const review = TESTIMONIALS[slide];

  return (
    <section className="page-width py-16 text-center">
      <span className="inline-block rounded-full bg-[#F5ECCD] px-4 py-1 text-xs font-semibold text-[#8A6D24]">
        Testimonials
      </span>
      <h2 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">
        Trustworthy Feedback From Our Customers
      </h2>
      <div className="mx-auto mt-8 max-w-xl overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
        <div className="p-8 text-left">
          <p className="font-serif text-5xl leading-none text-[#F2D5B8]">“</p>
          <p className="mt-2 text-sm leading-7 text-muted">{review.quote}</p>
        </div>
        <div className="bg-[#EC9644] px-6 py-7 text-center text-ink">
          <div className="mx-auto -mt-12 mb-3 flex h-14 w-14 items-center justify-center rounded-full border-4 border-paper bg-[#1B4D2E] text-sm font-bold text-white shadow">
            {review.initials}
          </div>
          <p className="text-base font-bold">{review.name}</p>
          <p className="mt-0.5 text-xs font-medium text-ink/80">{review.role}</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label="Previous testimonial"
          onClick={() => setSlide((s) => (s === 0 ? TESTIMONIALS.length - 1 : s - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper text-ink shadow-sm"
        >
          <ArrowLeft size={17} />
        </button>
        <button
          type="button"
          aria-label="Next testimonial"
          onClick={() => setSlide((s) => (s === TESTIMONIALS.length - 1 ? 0 : s + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper text-ink shadow-sm"
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}

function FaqSection() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <section id="faq" className="page-width py-12">
      <div className="text-center">
        <span className="inline-block rounded-full bg-[#F5ECCD] px-4 py-1 text-xs font-semibold text-[#8A6D24]">
          Faq Questions
        </span>
        <h2 className="mt-3 text-2xl font-bold text-ink sm:text-3xl">Explore Your Questions.</h2>
      </div>
      <div className="mx-auto mt-8 max-w-2xl space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={item.q} className="overflow-hidden rounded-xl border border-line bg-paper">
              <button
                type="button"
                onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-ink"
              >
                <span>{item.q}</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-muted">
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-line px-6 py-4 text-sm leading-7 text-muted">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="bg-cream text-ink">
      <Hero />

      <section className="bg-[#1B4D2E] py-16">
        <div className="page-width grid gap-6 md:grid-cols-3">
          {SERVICES.map(({ title, desc, Icon, badge }) => (
            <div key={title} className="rounded-2xl bg-paper p-7 shadow-md">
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
      </section>

      <section className="page-width grid gap-6 py-16 md:grid-cols-2">
        <div className="rounded-2xl bg-[#E6F4EE] p-7">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1DB98A] text-white">
            <Wallet size={22} />
          </span>
          <h3 className="mt-5 text-xl font-bold text-ink">Withdraw</h3>
          <p className="mt-3 text-sm leading-7 text-muted">
            Access your USD anytime, anywhere. Our withdrawal services combine convenience with security, giving you full control over your finances through ATMs, mobile apps, or branch visits.
          </p>
        </div>
        <div className="rounded-2xl bg-[#ECF5E6] p-7">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#68D34A] text-white">
            <Box size={22} />
          </span>
          <h3 className="mt-5 text-xl font-bold text-ink">Transaction</h3>
          <p className="mt-3 text-sm leading-7 text-muted">
            Experience seamless USD transactions across borders. Our integrated systems allow instant fund movement, ensuring your business and personal payments are processed efficiently.
          </p>
        </div>
      </section>

      <section className="bg-[#1B4D2E] py-16 text-white">
        <div className="page-width grid gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold">
              Banking Powered
            </span>
            <h2 className="mt-4 text-3xl font-bold">Our Powerful Solutions</h2>
            <p className="mt-4 text-sm leading-7 text-white/85">
              Move USD effortlessly between accounts or across institutions. Our fund transfer system supports online banking, mobile apps, wire transfers, and in-person transactions all with real-time confirmation and zero compromise on safety.
            </p>
          </div>
          <div>
            <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold">
              Why Choose Us
            </span>
            <h2 className="mt-4 text-3xl font-bold">Explore Why You Will Choose Us.</h2>
            <div className="mt-6 space-y-5">
              {REASONS.map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper/15 text-paper">
                    <Check size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-7 text-paper/85">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <FaqSection />

      <section className="bg-navy py-16 text-paper">
        <div className="page-width flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Secure, seamless, and designed for you</h2>
            <p className="mt-4 leading-7 text-paper/85">
              Liberate your time and focus on what matters most. Join Aurevia Swiss Private Bank today and experience the future of intelligent USD banking.
            </p>
          </div>
          <Link to="/register" className="button-primary shrink-0">
            <UserPlus size={20} aria-hidden="true" />
            Join Us
          </Link>
        </div>
      </section>
    </div>
  );
}