import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../data/store';
import type { Post } from '../data/types';

/** True only after `loading` has lasted `ms`, so fast loads never flash a skeleton. */
export function useDelayed(loading: boolean, ms = 300): boolean {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!loading) { setShow(false); return; }
    const t = setTimeout(() => setShow(true), ms);
    return () => clearTimeout(t);
  }, [loading, ms]);
  return show;
}

/** Posts the user has not dismissed or blocked. `open` also drops the ones marked done. */
export function useVisiblePosts(): { all: Post[]; open: Post[] } {
  const { posts, flags, prefs, sources, mode } = useStore();
  return useMemo(() => {
    const authors = new Set(prefs.blockedAuthors.map((a) => a.toLowerCase()));
    const words = prefs.blockedKeywords.map((w) => w.toLowerCase());
    const off = new Set(mode === 'live' ? sources.filter((s) => !s.enabled).map((s) => s.source) : []);
    const all = posts.filter((p) => !off.has(p.source) && !flags[p.id]?.dismissed && !authors.has(p.author.toLowerCase()) && !words.some((w) => p.text.toLowerCase().includes(w)));
    return { all, open: all.filter((p) => !flags[p.id]?.done) };
  }, [posts, flags, prefs, sources, mode]);
}
