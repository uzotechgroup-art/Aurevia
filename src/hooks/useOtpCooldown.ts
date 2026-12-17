import { useCallback, useEffect, useState } from 'react';
export function useOtpCooldown(initial = 0) {
 const [remaining, setRemaining] = useState(initial);
 useEffect(() => {
  if (remaining <= 0) return;
  const timer = setTimeout(() => setRemaining(value => Math.max(0, value - 1)), 1000);
  return () => clearTimeout(timer);
 }, [remaining]);
 const restart = useCallback(() => setRemaining(60), []);
 return { remaining, restart };
}
