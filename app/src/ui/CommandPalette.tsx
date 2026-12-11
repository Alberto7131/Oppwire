import { useEffect, useRef, useState } from 'react';
import { cx } from './cx';
import { Icon } from './Icon';
import { Kbd } from './Kbd';
import { SourceGlyph } from './SourceGlyph';
import type { CommandPaletteProps } from './types';

export function CommandPalette({ groups: all, activeIndex, defaultQuery, placeholder, onClose }: CommandPaletteProps) {
  const [q, setQ] = useState(defaultQuery ?? '');
  const [active, setActive] = useState(activeIndex ?? 0);
  const input = useRef<HTMLInputElement>(null);
  const needle = q.trim().toLowerCase();
  const groups = all
    .map((g) => ({ label: g.label, items: g.items.filter((it) => !needle || it.label.toLowerCase().includes(needle)) }))
    .filter((g) => g.items.length);
  const flat = groups.flatMap((g) => g.items);
  const clamped = Math.min(active, Math.max(0, flat.length - 1));

  useEffect(() => { if (onClose) input.current?.focus(); }, [onClose]);

  const run = (i: number) => { flat[i]?.onRun?.(); onClose?.(); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(flat.length - 1, clamped + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(0, clamped - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(clamped); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose?.(); }
  };

  let n = -1;
  return (
    <div className="ow-cmd" role="dialog" aria-label="Command palette" onKeyDown={onKeyDown}>
      <div className="ow-cmd__search">
        <Icon name="search" size={16} />
        <input ref={input} className="ow-cmd__input" placeholder={placeholder ?? 'Search posts or type a command…'} value={q} aria-label="Command" onChange={(e) => { setQ(e.target.value); setActive(0); }} />
        <Kbd>esc</Kbd>
      </div>
      <div className="ow-cmd__list" role="listbox">
        {groups.length ? groups.map((g) => (
          <div key={g.label} className="ow-cmd__group" role="group" aria-label={g.label}>
            <div className="ow-cmd__glabel">{g.label}</div>
            {g.items.map((it) => {
              n++;
              const idx = n;
              const on = idx === clamped;
              return (
                <div key={it.label} role="option" aria-selected={on ? 'true' : 'false'} className={cx('ow-cmd__item', on && 'is-active')} onClick={() => run(idx)} onMouseMove={() => setActive(idx)}>
                  {it.source ? <SourceGlyph source={it.source} /> : <Icon name={it.icon ?? 'arrow-right'} size={16} />}
                  <span className="ow-cmd__label">{it.label}</span>
                  {it.hint ? <span className="ow-cmd__hint">{it.hint}</span> : null}
                  {it.kbd ? <Kbd>{it.kbd}</Kbd> : null}
                </div>
              );
            })}
          </div>
        )) : <div className="ow-cmd__empty">{`No matches for “${q}”`}</div>}
      </div>
      <div className="ow-cmd__foot">
        <Kbd>↑</Kbd><Kbd>↓</Kbd><span>navigate</span><Kbd>⏎</Kbd><span>open</span><Kbd>esc</Kbd><span>close</span>
      </div>
    </div>
  );
}
