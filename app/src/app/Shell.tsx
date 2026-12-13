import { useEffect, useMemo, useState } from 'react';
import * as backend from '../data/backend';
import { useStore, type DevState } from '../data/store';
import { detailPost } from '../data/view';
import { relAgo } from '../lib/time';
import { getSetting, setSetting } from '../lib/settings';
import { useMedia } from '../lib/useMedia';
import { useTheme } from '../lib/theme';
import logoDark from '../assets/oppwire-horizontal-on-dark.svg';
import logoLight from '../assets/oppwire-horizontal.svg';
import symbol from '../assets/oppwire-symbol.svg';
import { Banner, Button, CommandPalette, DetailPanel, NavItem, SyncIndicator, Toast, type CommandItem, type IconName } from '../ui';
import { AiSettings } from '../screens/AiSettings';
import { Calendar } from '../screens/Calendar';
import { Feed } from '../screens/Feed';
import { Onboarding } from '../screens/Onboarding';
import { Preferences } from '../screens/Preferences';
import { Sources } from '../screens/Sources';
import { Today } from '../screens/Today';
import { openOriginal, usePostActions } from './actions';
import { useVisiblePosts } from './hooks';
import type { Route } from './routes';
import { useSelection } from './selection';
import { useKeymap } from './useKeymap';

const NAV: { route: Route; label: string; icon: IconName }[] = [
  { route: 'today', label: 'Today', icon: 'inbox' }, { route: 'feed', label: 'Feed', icon: 'list' },
  { route: 'calendar', label: 'Calendar', icon: 'calendar' }, { route: 'saved', label: 'Saved', icon: 'bookmark' },
];
const NAV_LOWER: typeof NAV = [
  { route: 'sources', label: 'Sources & Sync', icon: 'refresh-cw' }, { route: 'ai', label: 'AI Settings', icon: 'cpu' }, { route: 'prefs', label: 'Preferences', icon: 'sliders-horizontal' },
];
const WIDE = '(min-width: 1360px)';

export function Shell() {
  const [route, setRoute] = useState<Route>(() => (getSetting('onboarded', false) ? 'today' : 'onboarding'));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const wide = useMedia(WIDE);
  const [override, setOverride] = useState<boolean | null>(null);
  useEffect(() => setOverride(null), [wide]); // crossing the breakpoint hands control back to the window width
  const collapsed = override ?? !wide;

  const { theme } = useTheme();
  const store = useStore();
  const { all, open } = useVisiblePosts();
  const sel = useSelection();
  const act = usePostActions();
  const selected = all.find((p) => p.id === sel.selectedId) ?? null;

  const go = (r: Route) => { sel.select(null); sel.closeDetail(); setRoute(r); };
  useEffect(() => { if (selected && !store.flags[selected.id]?.seen && sel.detailOpen) store.setFlag(selected.id, { seen: true }); }, [selected?.id, sel.detailOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useKeymap({
    move: sel.move, open: sel.openSelected, save: () => selected && act.save(selected), dismiss: () => selected && act.dismiss(selected),
    done: () => selected && act.done(selected), openOriginal: () => selected && act.open(selected),
    palette: () => setPaletteOpen((o) => !o), goto: go, toggleSidebar: () => setOverride(!collapsed),
    escape: () => {
      if (paletteOpen) { setPaletteOpen(false); return true; }
      if (sel.detailOpen) { sel.closeDetail(); return true; }
      return false;
    },
  }, route !== 'onboarding');

  // One banner at a time, most severe first.
  const banner = useMemo(() => {
    if (store.connection === 'offline') return { tone: 'error' as const, title: `Backend offline. Retrying in ${store.retryIn}s`, body: store.backendError ?? undefined };
    const bad = store.sources.find((s) => s.enabled && s.health !== 'ok');
    if (bad) {
      const name = { linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram', youtube: 'YouTube' }[bad.source];
      return { tone: 'warn' as const, title: `${name} extractor ${bad.health === 'broken' ? 'broken' : 'degraded'}.`, body: 'Some posts may be missing text.', to: 'sources' as Route, cta: 'Open Sources & Sync' };
    }
    if (store.aiError) return { tone: 'error' as const, title: 'AI provider error.', body: store.aiError, to: 'ai' as Route, cta: 'Open AI Settings' };
    if (store.dev === 'syncing') return { tone: 'info' as const, title: 'Sync in progress.', body: 'Checking 4 sources.' };
    return null;
  }, [store.connection, store.retryIn, store.backendError, store.sources, store.aiError, store.dev]);

  const lastSeen = all.length ? relAgo(all.map((p) => p.seenAt).sort().at(-1)) : null;
  const syncState = store.connection === 'offline' ? 'offline' : store.dev === 'syncing' ? 'syncing' : 'idle';

  const paletteGroups = useMemo(() => {
    const nav: CommandItem[] = [...NAV, ...NAV_LOWER].map((n) => ({ label: n.label, icon: n.icon, kbd: ({ today: 'g t', feed: 'g f', calendar: 'g c' } as Record<string, string>)[n.route], onRun: () => go(n.route) }));
    const actions: CommandItem[] = [
      { label: 'Pair new browser', icon: 'plug', onRun: () => go('sources') },
      { label: 'Show onboarding', icon: 'info', onRun: () => setRoute('onboarding') },
    ];
    const posts: CommandItem[] = all.slice(0, 20).map((p) => ({ label: p.title ?? `${p.author}: ${p.summary.slice(0, 60)}`, source: p.source, hint: p.author, onRun: () => { go('feed'); sel.select(p.id, true); } }));
    return [{ label: 'Go to', items: nav }, { label: 'Actions', items: actions }, { label: 'Posts', items: posts }];
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps

  if (route === 'onboarding') return <><div className="app"><div className="titlebar" data-tauri-drag-region /><div className="main"><div className="column"><div className="content"><Onboarding onDone={() => { setSetting('onboarded', true); setRoute('today'); }} /></div></div></div></div><Toasts /></>;

  const needs = open.filter((p) => p.deadline && p.priority >= 3).length;
  const screen = { today: <Today go={go} />, feed: <Feed />, calendar: <Calendar />, saved: <Feed savedOnly />, sources: <Sources />, ai: <AiSettings />, prefs: <Preferences />, onboarding: null }[route];
  const panel = selected && sel.detailOpen;

  return (
    <div className="app">
      <div className="titlebar" data-tauri-drag-region>
        <SyncIndicator state={syncState} detail={syncState === 'idle' && lastSeen ? `${lastSeen} ago` : undefined} title="Open Sources & Sync" onClick={() => go('sources')} />
      </div>
      <div className="shell">
        <nav className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`} aria-label="Main">
          <div className="sidebar__logo"><img src={collapsed ? symbol : theme === 'dark' ? logoDark : logoLight} alt="Oppwire" /></div>
          {NAV.map((n) => <NavItem key={n.route} icon={n.icon} label={n.label} collapsed={collapsed} active={route === n.route}
            count={n.route === 'today' && needs ? needs : n.route === 'saved' ? Object.values(store.flags).filter((f) => f.saved).length || undefined : undefined} onClick={() => go(n.route)} />)}
          <div className="sidebar__gap" />
          {NAV_LOWER.map((n) => <NavItem key={n.route} icon={n.icon} label={n.label} collapsed={collapsed} active={route === n.route} onClick={() => go(n.route)} />)}
        </nav>
        <main className="main">
          <div className="column">
            {banner ? (
              <div className="column__banner">
                <Banner tone={banner.tone} title={banner.title} action={'to' in banner && banner.to ? <Button size="sm" onClick={() => go(banner.to)}>{banner.cta}</Button> : undefined}>{banner.body}</Banner>
              </div>
            ) : null}
            <div className="content">{screen}</div>
          </div>
          {panel ? (
            <div className={`detail-slot${wide ? '' : ' detail-slot--overlay'}`}>
              <DetailPanel key={selected.id} post={detailPost(selected, store.flags[selected.id])} overlay={!wide} onClose={sel.closeDetail}
                onOpen={() => void openOriginal(selected.url)} onSave={() => act.save(selected)} onDone={() => act.done(selected)} onDismiss={() => act.dismiss(selected)}
                onReclassify={() => { (store.mode === 'live' ? backend.reclassifyPost(selected.id) : Promise.resolve()).then(() => store.toast({ title: 'Reclassify queued', body: 'This post will be ranked again on the next batch.' })).catch((e: Error) => store.toast({ title: 'Could not reclassify', body: e.message, tone: 'error' })); }} />
            </div>
          ) : null}
        </main>
      </div>
      {paletteOpen ? <div className="ow-backdrop ow-backdrop--palette" onMouseDown={(e) => { if (e.target === e.currentTarget) setPaletteOpen(false); }}><CommandPalette groups={paletteGroups} onClose={() => setPaletteOpen(false)} /></div> : null}
      <Toasts />
      {import.meta.env.DEV ? <DevPanel showOnboarding={() => setRoute('onboarding')} /> : null}
    </div>
  );
}

function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <Toast key={t.id} tone={t.tone} title={t.title} onClose={() => dismissToast(t.id)}
          action={t.undo ? <Button variant="ghost" size="sm" onClick={() => { t.undo?.(); dismissToast(t.id); }}>Undo</Button> : undefined}>{t.body}</Toast>
      ))}
    </div>
  );
}

const DEV_STATES: [DevState, string][] = [['normal', 'Normal'], ['empty', 'Empty'], ['not-paired', 'Not paired'], ['loading', 'Loading'], ['offline', 'Offline'], ['extractor', 'Extractor'], ['ai-error', 'AI error'], ['syncing', 'Syncing'], ['caught-up', 'Caught up']];

function DevPanel({ showOnboarding }: { showOnboarding: () => void }) {
  const { dev, setDev, mode, setMode } = useStore();
  const [open, setOpen] = useState(false);
  if (!open) return <div className="dev-panel"><Button size="sm" variant="ghost" onClick={() => setOpen(true)}>Dev states</Button></div>;
  return (
    <div className="dev-panel" role="group" aria-label="Dev state toggles">
      <Button size="sm" variant="ghost" icon="x" iconOnly aria-label="Hide dev states" onClick={() => setOpen(false)} />
      {DEV_STATES.map(([v, label]) => <Button key={v} size="sm" variant={dev === v ? 'primary' : 'ghost'} onClick={() => setDev(v)}>{label}</Button>)}
      <Button size="sm" variant="ghost" onClick={showOnboarding}>Onboarding</Button>
      <Button size="sm" variant={mode === 'mock' ? 'secondary' : 'ghost'} onClick={() => setMode(mode === 'mock' ? 'live' : 'mock')}>{mode === 'mock' ? 'Mock data' : 'Live data'}</Button>
    </div>
  );
}
