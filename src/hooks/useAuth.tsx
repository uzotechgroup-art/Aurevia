import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/api';
import { authService, mapUser } from '@/lib/auth';
import type { AuthUser } from '@/types/banking';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
interface AuthContextValue { user: AuthUser | null; loading: boolean; service: typeof authService; recovery: boolean; sessionVersion: number }
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
 const [user, setUser] = useState<AuthUser | null>(null);
 const [loading, setLoading] = useState(true);
 const [recovery, setRecovery] = useState(false);
 const [sessionVersion, setSessionVersion] = useState(0);
 const queryClient = useQueryClient();
 useEffect(() => {
  let mounted = true; let authEventObserved = false; let lastUserId: string | null = null;
  supabase.auth.getSession().then(({ data, error }) => {
   if (!mounted || authEventObserved) return;
   if (error) toast.error(error.message);
   lastUserId = data.session?.user.id || null;
   setUser(data.session?.user ? mapUser(data.session.user) : null); setLoading(false);
  }).catch(() => { if (mounted && !authEventObserved) { setLoading(false); toast.error('Unable to check your session. Please reconnect.'); } });
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
   if (!mounted) return;
   authEventObserved = true;
   const nextUserId = session?.user.id || null;
   if (lastUserId !== nextUserId) { queryClient.clear(); setRecovery(false); }
   lastUserId = nextUserId;
   setSessionVersion(value => value + 1);
   if (event === 'SIGNED_OUT') { setUser(null); setRecovery(false); queryClient.clear(); setLoading(false); }
   else if (session?.user) { setUser(mapUser(session.user)); if (event === 'PASSWORD_RECOVERY') setRecovery(true); setLoading(false); }
   else { setUser(null); setLoading(false); }
  });
  return () => { mounted = false; subscription.unsubscribe(); };
 }, [queryClient]);
 useEffect(() => {
  if (!user) return;
  let timer: ReturnType<typeof setTimeout>;
  const reset = () => { clearTimeout(timer); timer = setTimeout(() => { void authService.logout().then(() => toast.info('Signed out after 15 minutes of inactivity.')).catch((error: Error) => toast.error(error.message)); }, 15 * 60 * 1000); };
  reset(); ['pointerdown', 'keydown'].forEach(event => window.addEventListener(event, reset));
  return () => { clearTimeout(timer); ['pointerdown', 'keydown'].forEach(event => window.removeEventListener(event, reset)); };
 }, [user?.id]);
 return <AuthContext.Provider value={{ user, loading, service: authService, recovery, sessionVersion }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('AuthProvider is required'); return value; }
