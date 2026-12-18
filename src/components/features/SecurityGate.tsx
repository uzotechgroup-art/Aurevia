import { useState, useEffect, ReactNode, FormEvent } from 'react';
import { ShieldCheck, Lock, RefreshCw, Cookie, CheckCircle2 } from 'lucide-react';

function makeChallenge() {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  return { q: `${a} + ${b}`, ans: String(a + b) };
}

export default function SecurityGate({ children }: { children: ReactNode }) {
  const [verified, setVerified] = useState(() => sessionStorage.getItem('aurevia_human') === '1');
  const [challenge, setChallenge] = useState(makeChallenge);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [cookieDone, setCookieDone] = useState(() => Boolean(localStorage.getItem('aurevia_cookies')));
  const [showPrefs, setShowPrefs] = useState(false);
  const [fxOn, setFxOn] = useState(true);
  const [langOn, setLangOn] = useState(true);

  const [rayId] = useState(() => Math.random().toString(36).substring(2, 10).toUpperCase());

  useEffect(() => {
    document.body.style.overflow = verified ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [verified]);

  const onVerify = (e: FormEvent) => {
    e.preventDefault();
    if (answer.trim() !== challenge.ans) {
      setError('Incorrect answer. Please solve the security code.');
      setChallenge(makeChallenge());
      setAnswer('');
      return;
    }
    setError('');
    setBusy(true);
    setTimeout(() => {
      sessionStorage.setItem('aurevia_human', '1');
      setBusy(false);
      setVerified(true);
    }, 800);
  };

  const saveCookies = (mode: 'all' | 'essential' | 'custom') => {
    const data = mode === 'all' ? { essential: true, fx: true, lang: true } : mode === 'essential' ? { essential: true, fx: false, lang: false } : { essential: true, fx: fxOn, lang: langOn };
    localStorage.setItem('aurevia_cookies', JSON.stringify(data));
    setCookieDone(true);
    setShowPrefs(false);
  };

  if (!verified) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0D2818] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#133822] p-7 shadow-2xl">
          <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B08D3C]/20 text-[#E2C275]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide">AUREVIA</p>
                <p className="text-[10px] uppercase tracking-widest text-[#E2C275]">Swiss Private Bank</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">Bot Shield</span>
          </div>

          <h1 className="text-xl font-bold">Security Verification</h1>
          <p className="mt-2 text-xs leading-relaxed text-white/75">
            Solve the security challenge below to verify you are human and enter Aurevia Swiss Private Bank.
          </p>

          <form onSubmit={onVerify} className="mt-5 space-y-4">
            <div className="rounded-xl border border-white/15 bg-[#0D2818] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-white/60">Human Challenge</span>
                <button type="button" onClick={() => { setChallenge(makeChallenge()); setAnswer(''); setError(''); }} className="inline-flex items-center gap-1 text-xs text-[#E2C275] hover:underline">
                  <RefreshCw className="h-3 w-3" /> Refresh
                </button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-12 shrink-0 select-none items-center justify-center rounded-lg border border-[#B08D3C]/40 bg-[#1B4D2E] px-5 font-mono text-lg font-bold text-[#E2C275]">
                  {challenge.q} = ?
                </div>
                <input type="text" inputMode="numeric" required value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Answer" className="h-12 w-full rounded-lg border border-white/20 bg-white/10 px-3 text-center font-mono text-base font-bold text-white placeholder:text-white/40 focus:border-[#B08D3C] focus:outline-none" />
              </div>
              {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
            </div>

            <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#B08D3C] text-sm font-semibold text-white transition hover:bg-[#9C7B32]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{busy ? 'Verifying Session...' : 'Verify & Continue'}</span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-[11px] text-white/50">
            <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-400" /> TLS 1.3 Encrypted</span>
            <span>Ray ID: {rayId}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      {!cookieDone && (
        <div className="fixed bottom-4 left-4 right-4 z-[9985] mx-auto max-w-4xl rounded-2xl border border-[#1B4D2E]/30 bg-white p-5 text-[#14241B] shadow-2xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EE] text-[#1B4D2E]">
                <Cookie className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Cookie &amp; Privacy Consent (Swiss FADP / GDPR)</h3>
                <p className="mt-1 text-xs text-slate-600">We use essential cookies for security and optional cookies for live FX feeds and language settings.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setShowPrefs(!showPrefs)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Manage</button>
              <button type="button" onClick={() => saveCookies('essential')} className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Essential Only</button>
              <button type="button" onClick={() => saveCookies('all')} className="rounded-lg bg-[#1B4D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143B23]">Accept All</button>
            </div>
          </div>
          {showPrefs && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-3 text-xs">
              <label className="flex items-center gap-2 font-medium"><input type="checkbox" checked disabled /> Strictly Necessary</label>
              <label className="flex items-center gap-2 font-medium"><input type="checkbox" checked={fxOn} onChange={(e) => setFxOn(e.target.checked)} /> Live FX Telemetry</label>
              <label className="flex items-center gap-2 font-medium"><input type="checkbox" checked={langOn} onChange={(e) => setLangOn(e.target.checked)} /> Language Preferences</label>
              <button type="button" onClick={() => saveCookies('custom')} className="rounded-lg bg-[#B08D3C] px-4 py-1.5 font-semibold text-white">Save Preferences</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
