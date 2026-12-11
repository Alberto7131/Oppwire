import { useState } from 'react';
import { cx, useControlled } from './cx';
import { Icon } from './Icon';
import type { ChipInputProps } from './types';

export function ChipInput({ label, value, defaultValue, onChange, placeholder, hint, tone }: ChipInputProps) {
  const [items, setItems] = useControlled<string[]>(value, defaultValue ?? []);
  const [draft, setDraft] = useState('');
  const commit = (next: string[]) => { setItems(next); onChange?.(next); };
  const add = (raw: string) => {
    const v = raw.trim();
    if (!v || items.includes(v)) return;
    commit([...items, v]);
    setDraft('');
  };
  const remove = (v: string) => commit(items.filter((x) => x !== v));
  return (
    <div className={cx('ow-chipin', tone === 'block' && 'ow-chipin--block')}>
      {label ? <div className="ow-field__label">{label}</div> : null}
      <div className="ow-chipin__box">
        {items.map((v) => (
          <span key={v} className="ow-chipin__chip">
            {tone === 'block' ? <Icon name="ban" size={12} /> : null}{v}
            <button type="button" className="ow-chipin__x" aria-label={`Remove ${v}`} onClick={() => remove(v)}><Icon name="x" size={12} /></button>
          </span>
        ))}
        <input className="ow-chipin__input" value={draft} placeholder={placeholder ?? 'Add…'} aria-label={label ?? 'Add item'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft); }
            else if (e.key === 'Backspace' && !draft && items.length) remove(items[items.length - 1]);
          }} />
      </div>
      {hint ? <div className="ow-field__hint">{hint}</div> : null}
    </div>
  );
}
