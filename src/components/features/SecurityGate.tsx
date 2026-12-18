import { useState, useEffect, ReactNode, FormEvent } from 'react';
import { ShieldCheck, Lock, RefreshCw, Cookie, SlidersHorizontal, CheckCircle2 } from 'lucide-react';

interface SecurityGateProps { children: ReactNode }

function generateChallenge() {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  return { question: `${a} + ${b}`, answer: String(a + b) };
}

export default function SecurityGate({ children }: SecurityGateProps) {
  const [verified, setVerified] = useState(() => sessionStorage.getItem('aurevia_human_verified') === 'true');
  const [challenge, setChallenge] = useState(generateChallenge);
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [cookieStatus, setCookieStatus] = useState<string | null>(() => localStorage.getItem('aurevia_cookie_prefs'));
  const [showCustomize, setShowCustomize] = useState(false);
  const [fxCookies, setFxCookies] = useState(true);
  const [langCookies, setLangCookies] = useState(true);
  const [rayId] = useState(() => `${Date.now().toString(36).toUpperCase().slice(-6)}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`);

  useEffect(() => {
    document.body.style.overflow = verified ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [verified]);

  const handleRefreshChallenge = () => { setChallenge(generateChallenge()); setUserInput(''); setError(''); };
  const handleSubmitCaptcha = (e: FormEvent) => {
    e.preventDefault();
    if (userInput.trim() !== challenge.answer) {
      setError('Incorrect security code. Please solve the equation to continue.');
      setChallenge(generateChallenge()); setUserInput(''); return;
    }
    setError(''); setVerifying(true);
    setTimeout(() => {
      sessionStorage.setItem('aurevia_human_verified', 'true');
      setVerifying(false); setVerified(true);
    }, 900);
  };
  const saveCookiePrefs = (mode: 'all' | 'essential' | 'custom') => {
    const payload = mode === 'all' ? { essential: true, fx: true, lang: true }
      : mode === 'essential' ? { essential: true, fx: false, lang: false }
      : { essential: true, fx: fxCookies, lang: langCookies };
    localStorage.setItem('aurevia_cookie_prefs', JSON.stringify(payload));
    setCookieStatus('saved'); setShowCustomize(false);
  };

  if (!verified) return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0D2818] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#133822] p-7 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B08D3C]/20 text-[#E2C275]"><ShieldCheck className="h-5 w-5" /></div><div><p className="text-sm font-bold tracking-wide text-white">AUREVIA</p><p className="text-[10px] uppercase tracking-widest text-[#E2C275]">Swiss Private Bank</p></div></div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">DDoS &amp; Bot Shield</span>
        </div>
        <h1 className="text-xl font-bold text-white">Security Verification</h1>
        <p className="mt-2 text-xs leading-relaxed text-white/75">Complete the quick human verification challenge below to access Aurevia Swiss Private Bank&apos;s encrypted client portal and live FX desk.</p>
        <form onSubmit={handleSubmitCaptcha} className="mt-6 space-y-4">
          <div className="rounded-xl border border-white/15 bg-[#0D2818]/90 p-4">
            <div className="flex items-center justify-between"><span className="text-[11px] font-medium uppercase tracking-wider text-white/60">Solve Security Challenge</span><button type="button" onClick={handleRefreshChallenge} className="inline-flex items-center gap-1 text-xs text-[#E2C275] hover:underline"><RefreshCw className="h-3 w-3" /> New Code</button></div>
            <label htmlFor="security-answer" className="mt-3 block text-xs text-white/75">Security answer</label>
            <div className="mt-2 flex items-center gap-3"><div className="flex h-12 shrink-0 select-none items-center justify-center rounded-lg border border-[#B08D3C]/40 bg-[#1B4D2E] px-5 font-mono text-lg font-bold tracking-widest text-[#E2C275] line-through decoration-white/20">{challenge.question} = ?</div><input id="security-answer" type="text" inputMode="numeric" required value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="Answer" aria-invalid={Boolean(error)} aria-describedby={error ? 'security-error' : undefined} className="h-12 w-full rounded-lg border border-white/20 bg-white/10 px-3.5 text-center font-mono text-base font-bold text-white placeholder:text-white/40 focus:border-[#B08D3C] focus:outline-none" /></div>
            {error && <p id="security-error" role="alert" className="mt-2.5 text-xs font-medium text-rose-300">{error}</p>}
          </div>
          <button type="submit" disabled={verifying} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#B08D3C] text-sm font-semibold text-white shadow-lg transition hover:bg-[#9C7B32] disabled:opacity-60">{verifying ? <><RefreshCw className="h-4 w-4 animate-spin" /><span>Verifying Browser Session...</span></> : <><CheckCircle2 className="h-4 w-4" /><span>Verify &amp; Enter Bank</span></>}</button>
        </form>
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-white/50"><span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-400" />FINMA-Aligned TLS 1.3</span><span>Ray ID: {rayId}</span></div>
      </div>
    </div>
  );

  return (
    <>
      {children}
      {!cookieStatus && (
        <div className="fixed bottom-4 left-4 right-4 z-[9985] mx-auto max-w-4xl rounded-2xl border border-[#1B4D2E]/30 bg-white p-5 text-[#14241B] shadow-2xl sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#1B4D2E]"><Cookie className="h-5 w-5" /></div>
              <div><div className="flex items-center gap-2"><h3 className="text-sm font-bold text-[#14241B]">Cookie &amp; Data Privacy Preferences</h3><span className="rounded bg-[#F5ECCD] px-2 py-0.5 text-[10px] font-semibold text-[#8A6D24]">Swiss FADP / GDPR</span></div><p className="mt-1 text-xs leading-relaxed text-slate-600">Aurevia Swiss Private Bank uses strictly necessary security cookies to protect your session and optional functional cookies for real-time FX feeds and language localization.</p></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setShowCustomize(!showCustomize)} aria-expanded={showCustomize} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><SlidersHorizontal className="h-3.5 w-3.5" />Manage</button>
              <button type="button" onClick={() => saveCookiePrefs('essential')} className="min-h-11 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Essential Only</button>
              <button type="button" onClick={() => saveCookiePrefs('all')} className="min-h-11 rounded-lg bg-[#1B4D2E] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#143B23]">Accept All</button>
            </div>
          </div>
          {showCustomize && (
            <div className="mt-4 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3 text-xs"><div className="flex items-center justify-between font-bold text-slate-800"><span>Strictly Necessary</span><span className="text-emerald-700">Always Active</span></div><p className="mt-1 text-[11px] text-slate-500">Bot protection, CSRF security, and 2FA session tokens.</p></div>
              <label className="flex cursor-pointer flex-col justify-between rounded-xl bg-slate-50 p-3 text-xs"><span className="flex min-h-11 items-center justify-between font-bold text-slate-800"><span>Live FX Telemetry</span><input type="checkbox" checked={fxCookies} onChange={(e) => setFxCookies(e.target.checked)} className="accent-[#1B4D2E]" /></span><span className="mt-1 text-[11px] text-slate-500">Caches real-time USD, CHF, EUR, and GBP market rates.</span></label>
              <label className="flex cursor-pointer flex-col justify-between rounded-xl bg-slate-50 p-3 text-xs"><span className="flex min-h-11 items-center justify-between font-bold text-slate-800"><span>Language Localization</span><input type="checkbox" checked={langCookies} onChange={(e) => setLangCookies(e.target.checked)} className="accent-[#1B4D2E]" /></span><span className="mt-1 text-[11px] text-slate-500">Remembers your preferred Google Translate language.</span></label>
              <button type="button" onClick={() => saveCookiePrefs('custom')} className="min-h-11 rounded-lg bg-[#B08D3C] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#9C7B32] sm:col-span-3">Save Preferences</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
