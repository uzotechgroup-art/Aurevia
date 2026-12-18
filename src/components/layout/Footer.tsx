import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import Brand from '@/components/layout/Brand';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#0D0F1C] py-14 text-white">
      <div className="page-width">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Brand light />
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/80">
              At Aurevia Swiss Private Bank, we stand for trust, innovation, global reach, intelligent USD banking solutions.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold text-white">Base Navigation</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/login">Account Login</Link></li>
              <li><Link to="/legal/privacy">Privacy</Link></li>
              <li><a href="/#faq">FAQ</a></li>
              <li><Link to="/legal/terms">Terms and Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold text-white">Important Links</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><Link to="/about">About</Link></li>
              <li><Link to="/services/personal-banking">Personal Banking</Link></li>
              <li><Link to="/services/business-banking">Business Banking</Link></li>
              <li><Link to="/services/savings">Savings</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold text-white">Need Help?</h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li><Link to="/contact">Contact &amp; Support</Link></li>
              <li><Link to="/security">Security Center</Link></li>
              <li><Link to="/legal/accessibility">Accessibility</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-white/65">
          <span>© {new Date().getFullYear()} Aurevia Swiss Private Bank. All rights reserved.</span>
          <span>All balances and facilities denominated in USD ($).</span>
        </div>
      </div>

      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[#276738] text-white shadow-lg hover:bg-[#1B4D2E]"
      >
        <ArrowUp size={19} />
      </button>
    </footer>
  );
}
