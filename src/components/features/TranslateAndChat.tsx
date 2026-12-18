import { useState, useEffect, useRef, FormEvent } from 'react';
import { Globe, MessageCircle, X, Send, Sparkles } from 'lucide-react';

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (options: { pageLanguage: string; autoDisplay?: boolean }, id: string) => void;
      };
    };
  }
}

const TOPICS = ['How to deposit?', 'Make a payment', 'Open an account', 'Wire & FX rates'];

function replyFor(raw: string): string {
  const q = raw.toLowerCase();
  if (q.includes('deposit') || q.includes('fund') || q.includes('add')) {
    return 'To deposit: Log in (/login), open "Operations" or "Accounts", and choose USD Wire (SWIFT/ACH) to view your dedicated settlement instructions.';
  }
  if (q.includes('payment') || q.includes('pay') || q.includes('bill')) {
    return 'To make a payment: Sign in to your dashboard, open "Operations / Payments", select your USD account, enter payee details, and confirm with 2FA.';
  }
  if (q.includes('transfer') || q.includes('send') || q.includes('wire') || q.includes('swift')) {
    return 'For transfers: Add your recipient under "Beneficiaries", go to "Transfers", enter the USD amount, and approve via your 6-digit 2FA code.';
  }
  if (q.includes('withdraw')) {
    return 'To withdraw: Open "Transfers" in your workspace, select a verified bank beneficiary, enter your amount, and confirm with 2FA.';
  }
  if (q.includes('open') || q.includes('register') || q.includes('account')) {
    return 'Opening an account takes under 3 minutes: Click "Open Private Account" (/register) and submit your digital onboarding profile.';
  }
  if (q.includes('loan') || q.includes('credit')) {
    return 'Preview monthly repayments with our homepage Loan Calculator, or apply for a USD credit facility inside your dashboard under "Apply".';
  }
  if (q.includes('rate') || q.includes('fx') || q.includes('currency') || q.includes('exchange')) {
    return 'Our Live Exchange Rates table tracks real-time USD, CHF, EUR, GBP, JPY, CAD, and NGN rates 24/7 with institutional spreads.';
  }
  if (q.includes('security') || q.includes('2fa') || q.includes('safe')) {
    return 'All accounts use 256-bit TLS encryption and authenticator 2FA. Manage your security keys anytime in Security Settings.';
  }
  return 'I can help with deposits, bill payments, SWIFT transfers, withdrawals, USD loans, live FX rates, or account opening. What do you need help with?';
}

export function GoogleTranslateBar() {
  useEffect(() => {
    window.googleTranslateElementInit = () => {
      const el = document.getElementById('google_translate_element');
      if (el && el.innerHTML === '' && window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
      }
    };
    if (!document.getElementById('google-translate-script')) {
      const s = document.createElement('script');
      s.id = 'google-translate-script';
      s.src = 'https://google.com';
      s.async = true;
      document.body.appendChild(s);
    } else {
      window.googleTranslateElementInit();
    }
  }, []);

  return (
    <div className="border-b border-line bg-paper px-4 py-2">
      <div className="page-width flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-muted">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          <span>Aurevia Live Global Desk • 24/7 Multi-Currency Settlement</span>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#1B4D2E]" />
          <div id="google_translate_element" className="min-h-[24px] text-xs" />
        </div>
      </div>
    </div>
  );
}

export function FloatingLiveChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState([
    { from: 'bot', text: 'Welcome to Aurevia Swiss Private Bank. Ask me anything about deposits, payments, transfers, loans, or accounts.' },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, typing, open]);

  const ask = (q: string) => {
    const text = q.trim();
    if (!text || typing) return;
    setMsgs((p) => [...p, { from: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setMsgs((p) => [...p, { from: 'bot', text: replyFor(text) }]);
      setTyping(false);
    }, 600);
  };

  const onSend = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9970] flex flex-col items-end">
      {open && (
        <div className="mb-3 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl">
          <div className="flex items-center justify-between bg-[#1B4D2E] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
              <div>
                <p className="text-sm font-bold">Aurevia Live Desk</p>
                <p className="text-[11px] text-emerald-200">Private Concierge • Instant Answers</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="p-1 text-white/80 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-64 space-y-2.5 overflow-y-auto bg-cream/40 p-3.5 text-xs">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 leading-relaxed ${m.from === 'user' ? 'bg-[#1B4D2E] text-white' : 'border border-line bg-paper text-ink'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {typing && <p className="text-[11px] italic text-muted">Officer is typing...</p>}
            <div ref={endRef} />
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-line bg-cream/30 px-3 py-2">
            {TOPICS.map((t) => (
              <button key={t} type="button" onClick={() => ask(t)} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#1B4D2E]/25 bg-paper px-2.5 py-1 text-[11px] font-medium text-[#1B4D2E] hover:bg-[#E6F4EE]">
                <Sparkles className="h-2.5 w-2.5 text-[#B08D3C]" />
                {t}
              </button>
            ))}
          </div>

          <form onSubmit={onSend} className="flex items-center gap-2 border-t border-line bg-paper p-2.5">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question..." className="w-full rounded-full border border-line bg-cream/50 px-3.5 py-2 text-xs text-ink outline-none" />
            <button type="submit" aria-label="Send" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1B4D2E] text-white hover:bg-[#143B23]">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button type="button" onClick={() => setOpen(!open)} aria-label="Chat" className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#1B4D2E] text-white shadow-xl transition hover:scale-105">
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />}
      </button>
    </div>
  );
}
