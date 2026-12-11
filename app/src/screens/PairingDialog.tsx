import { useCallback, useEffect, useRef, useState } from 'react';
import * as backend from '../data/backend';
import { useStore } from '../data/store';
import { Button, Dialog, PairingCode } from '../ui';

const TOTAL = 300;
const STEPS = ['Install the Oppwire extension in your browser.', 'Open the extension options and choose Pair.', 'Enter this code before it expires.'];

/** Shows a pairing code with a 5-minute countdown the parent ticks every second, and closes when a new browser connects. */
export function PairingDialog({ onClose }: { onClose: () => void }) {
  const { mode, devices, refreshDevices, toast } = useStore();
  const [code, setCode] = useState('');
  const [expires, setExpires] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const known = useRef(new Set(devices.map((d) => String(d.id))));

  const generate = useCallback(async () => {
    setError(null);
    try {
      if (mode === 'live') { const r = await backend.createPairingCode(); setCode(r.code); setExpires(Date.parse(r.expires_at)); }
      else { setCode(String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0')); setExpires(Date.now() + TOTAL * 1000); }
    } catch (e) { setError((e as Error).message); }
  }, [mode]);

  useEffect(() => { void generate(); }, [generate]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  // Watch for the extension connecting. Mock mode has no extension, so it simulates one after a few seconds.
  useEffect(() => {
    let done = false;
    const t = setInterval(async () => {
      if (done) return;
      const list = await refreshDevices().catch(() => []);
      const fresh = list.find((d) => !known.current.has(String(d.id)));
      if (fresh) { done = true; toast({ title: 'Browser paired', body: fresh.name, tone: 'ok' }); closeRef.current(); }
    }, 2000);
    const sim = mode === 'mock' ? setTimeout(() => { done = true; toast({ title: 'Browser paired', body: 'Chrome on MacBook Pro', tone: 'ok' }); closeRef.current(); }, 9000) : undefined;
    return () => { done = true; clearInterval(t); if (sim) clearTimeout(sim); };
  }, [mode, refreshDevices, toast]);

  const left = Math.max(0, Math.round((expires - now) / 1000));
  return (
    <Dialog title="Pair new browser" description="Oppwire only accepts posts from browsers you pair." onClose={onClose}
      footer={<Button variant="ghost" onClick={onClose}>Cancel</Button>}>
      {error ? <p className="body-sm" role="alert">{error}</p> : (
        <PairingCode code={code} secondsLeft={left} totalSeconds={TOTAL} steps={STEPS}
          onCopy={() => { void navigator.clipboard?.writeText(code); toast({ title: 'Code copied' }); }} onRegenerate={() => void generate()} />
      )}
    </Dialog>
  );
}
