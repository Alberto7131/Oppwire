import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as backend from './backend';
import { DEFAULT_PREFS, MOCK_BROWSERS, MOCK_POSTS, MOCK_RULES, MOCK_SOURCES } from './fixtures';
import { relAgo } from '../lib/time';
import { applyRules, interestsFrom } from '../lib/rank';
import type { BoostRule, PairedBrowser, Post, PostFlags, Preferences, SourceInfo } from './types';
import { getSetting, setSetting } from '../lib/settings';

/** Dev toggles so every state is reachable without breaking the real thing. */
export type DevState = 'normal' | 'empty' | 'loading' | 'offline' | 'extractor' | 'ai-error' | 'syncing' | 'caught-up' | 'not-paired';

export interface ToastItem { id: number; title: string; body?: string; tone?: 'neutral' | 'ok' | 'warn' | 'error'; undo?: () => void }

interface Store {
  mode: 'live' | 'mock';
  setMode: (m: 'live' | 'mock') => void;
  connection: 'connecting' | 'online' | 'offline';
  retryIn: number;
  backendError: string | null;
  posts: Post[];
  postsLoading: boolean;
  flags: Record<string, PostFlags>;
  setFlag: (id: string, patch: PostFlags) => void;
  devices: PairedBrowser[];
  refreshDevices: () => Promise<PairedBrowser[]>;
  removeDevice: (id: number | string) => Promise<void>;
  sources: SourceInfo[];
  /** Hides a source's posts in this app. The extension has its own per-site switch. */
  setSourceEnabled: (s: SourceInfo['source'], on: boolean) => void;
  prefs: Preferences;
  setPrefs: (p: Preferences) => void;
  rules: BoostRule[];
  setRules: (r: BoostRule[]) => void;
  aiError: string | null;
  setAiError: (e: string | null) => void;
  dev: DevState;
  setDev: (d: DevState) => void;
  toasts: ToastItem[];
  toast: (t: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<Store | null>(null);
export const useStore = (): Store => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
};

const EMPTY_PREFS: Preferences = { keywords: [], topics: [], locations: [], roleTypes: [], blockedAuthors: [], blockedKeywords: [] };
const POLL_MS = 15_000;
const RETRY_S = 12;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<'live' | 'mock'>(backend.inTauri() ? 'live' : 'mock');
  const [connection, setConnection] = useState<Store['connection']>(backend.inTauri() ? 'connecting' : 'online');
  const [retryIn, setRetryIn] = useState(RETRY_S);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [livePosts, setLivePosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(mode === 'live');
  const [flags, setFlags] = useState<Record<string, PostFlags>>(() => getSetting('postFlags', {}));
  const [liveDevices, setLiveDevices] = useState<PairedBrowser[]>([]);
  const [mockDevices, setMockDevices] = useState<PairedBrowser[]>(MOCK_BROWSERS);
  const [mockSources, setMockSources] = useState<SourceInfo[]>(MOCK_SOURCES);
  const [hiddenSources, setHiddenSources] = useState<string[]>(() => getSetting('hiddenSources', []));
  // Sample prefs and rules only in mock mode: live mode must start empty, or invented keywords would be pushed to the classifier.
  const [prefs, setPrefsState] = useState<Preferences>(() => getSetting('prefs', mode === 'live' ? EMPTY_PREFS : DEFAULT_PREFS));
  const [rules, setRulesState] = useState<BoostRule[]>(() => getSetting('rules', mode === 'live' ? [] : MOCK_RULES));
  const prefsSaved = useRef(getSetting<Preferences | null>('prefs', null) !== null);
  // A device with no saved preferences takes the backend's before it writes anything back.
  const adopt = useRef(!prefsSaved.current);
  const blocked = useRef(prefs.blockedAuthors);
  blocked.current = prefs.blockedAuthors;
  const [aiError, setAiError] = useState<string | null>(null);
  const [dev, setDev] = useState<DevState>('normal');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const live = mode === 'live';

  // ---- connection + polling (live mode only) ----
  const refreshDevices = useCallback(async () => {
    if (!live) return mockDevices;
    const d = await backend.fetchDevices();
    setLiveDevices(d);
    return d;
  }, [live, mockDevices]);

  useEffect(() => {
    if (!live) { setConnection('online'); setPostsLoading(false); return; }
    let stop = false;
    const stopRef = { current: () => {} };
    (async () => {
      try { await backend.connect(); } catch (e) { if (!stop) { setBackendError(String((e as Error).message ?? e)); setConnection('offline'); } return; }
      const tick = async () => {
        if (stop) return;
        if (!(await backend.health())) { setConnection('offline'); return; }
        try {
          const [p, d, llm, media] = await Promise.all([backend.fetchPosts(), backend.fetchDevices(), backend.getLlm(), backend.getMedia()]);
          if (stop) return;
          setLivePosts(p); setLiveDevices(d); setAiError(llm.worker.last_error);
          if (adopt.current) {
            // Show what the backend already knows instead of blanks, keeping anything typed before it answered.
            const edited = prefsSaved.current;
            adopt.current = false; prefsSaved.current = true;
            setPrefsState((cur) => {
              const next = { ...cur, ...(edited ? {} : { keywords: llm.settings.prefs.interests, blockedKeywords: llm.settings.prefs.avoid }), blockedAuthors: [...new Set([...cur.blockedAuthors, ...media.settings.blocked_authors])] };
              setSetting('prefs', next);
              return next;
            });
          } else {
            // Every poll, so an edit made while offline still arrives. Unchanged lists are not written.
            backend.syncBlockedAuthors(blocked.current).catch(() => {});
          }
          setConnection('online'); setBackendError(null);
        } catch (e) { if (!stop) { setConnection('offline'); setBackendError(String((e as Error).message)); } }
        setPostsLoading(false);
      };
      await tick();
      const id = setInterval(tick, POLL_MS);
      const cd = setInterval(() => setRetryIn((n) => (n <= 1 ? RETRY_S : n - 1)), 1000);
      stopRef.current = () => { clearInterval(id); clearInterval(cd); };
    })();
    return () => { stop = true; stopRef.current(); };
  }, [live]);

  // ---- local user state ----
  const setFlag = useCallback((id: string, patch: PostFlags) => {
    setFlags((f) => { const next = { ...f, [id]: { ...f[id], ...patch } }; setSetting('postFlags', next); return next; });
  }, []);
  const setPrefs = useCallback((p: Preferences) => {
    setPrefsState(p); setSetting('prefs', p); prefsSaved.current = true;
    // Keywords, topics, locations and roles are all interests to the classifier; blocked keywords are what to avoid.
    if (live && connection === 'online') {
      backend.getLlm().then((v) => backend.putLlm({ ...v.settings, prefs: { interests: interestsFrom(p), avoid: p.blockedKeywords.slice(0, 20) } })).catch(() => {});
      if (!adopt.current) backend.syncBlockedAuthors(p.blockedAuthors).catch(() => {});
    }
  }, [live, connection]);
  const setRules = useCallback((r: BoostRule[]) => { setRulesState(r); setSetting('rules', r); }, []);
  const setSourceEnabled = useCallback((s: SourceInfo['source'], on: boolean) => {
    if (!live) { setMockSources((xs) => xs.map((x) => (x.source === s ? { ...x, enabled: on } : x))); return; }
    setHiddenSources((h) => { const next = on ? h.filter((x) => x !== s) : [...h, s]; setSetting('hiddenSources', next); return next; });
  }, [live]);

  const removeDevice = useCallback(async (id: number | string) => {
    if (live) { await backend.revokeDevice(id); await refreshDevices(); } else setMockDevices((d) => d.filter((x) => x.id !== id));
  }, [live, refreshDevices]);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = ++seq.current;
    setToasts((xs) => [...xs, { ...t, id }]);
    setTimeout(() => dismissToast(id), t.undo ? 8000 : 5000);
  }, [dismissToast]);

  // ---- dev-state overrides applied on top of the real data ----
  const posts = useMemo(() => {
    if (dev === 'empty' || dev === 'not-paired') return [];
    if (dev === 'caught-up') return (live ? livePosts : MOCK_POSTS).map((p) => ({ ...p, priority: Math.min(p.priority, 3) as Post['priority'], deadline: null }));
    // Sample posts already include their boosts.
    return live ? livePosts.map((p) => applyRules(p, rules)) : MOCK_POSTS;
  }, [dev, live, livePosts, rules]);

  const devices = dev === 'not-paired' ? [] : live ? liveDevices : mockDevices;
  const sources = useMemo<SourceInfo[]>(() => {
    if (!live) return mockSources;
    // Derived from stored posts. The backend does not track extractor health, so every source reads ok.
    return MOCK_SOURCES.map(({ source }) => {
      const mine = livePosts.filter((p) => p.source === source);
      const latest = mine.reduce((m, p) => Math.max(m, Date.parse(p.seenAt)), 0);
      return { source, enabled: !hiddenSources.includes(source), lastSynced: latest ? `${relAgo(new Date(latest).toISOString())} ago` : 'never', postsToday: mine.filter((p) => Date.now() - Date.parse(p.seenAt) < 86_400_000).length, health: 'ok' as const };
    });
  }, [live, mockSources, livePosts, hiddenSources]);
  const srcs = useMemo(() => (dev === 'extractor' ? sources.map((s) => (s.source === 'linkedin' ? { ...s, health: 'degraded' as const } : s.source === 'x' ? { ...s, health: 'broken' as const } : s)) : sources), [dev, sources]);

  const value: Store = {
    mode, setMode, connection: dev === 'offline' ? 'offline' : connection, retryIn, backendError, posts, postsLoading: dev === 'loading' || postsLoading, flags, setFlag,
    devices, refreshDevices, removeDevice, sources: srcs, setSourceEnabled, prefs, setPrefs, rules, setRules,
    aiError: dev === 'ai-error' ? 'Claude Code CLI is not logged in. Run `claude login` on this machine.' : aiError, setAiError,
    dev: dev === 'syncing' ? 'syncing' : dev, setDev, toasts, toast, dismissToast,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
