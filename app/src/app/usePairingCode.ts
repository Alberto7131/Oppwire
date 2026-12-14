import { useCallback, useEffect, useState } from 'react';
import * as backend from '../data/backend';
import { useStore } from '../data/store';

export const PAIR_TOTAL = 300;
export const PAIR_STEPS = ['Install the Oppwire extension, if you have not yet.', 'Click the extension icon and choose Pair.', 'Enter this code before it expires.'];

/** The single pairing-code flow, used by onboarding and by the Sources dialog: fetch a code, count it down, regenerate. */
export function usePairingCode(active = true) {
  const { mode } = useStore();
  const [code, setCode] = useState('');
  const [expires, setExpires] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setError(null);
    try {
      if (mode === 'live') { const r = await backend.createPairingCode(); setCode(r.code); setExpires(Date.parse(r.expires_at)); }
      else { setCode(String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0')); setExpires(Date.now() + PAIR_TOTAL * 1000); }
    } catch (e) { setCode(''); setError((e as Error).message); }
  }, [mode]);

  useEffect(() => { if (active && !code) void generate(); }, [active, code, generate]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  return { code, secondsLeft: Math.max(0, Math.round((expires - now) / 1000)), error, regenerate: generate };
}
