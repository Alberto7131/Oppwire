import { cx, useControlled } from './cx';
import type { TabsProps } from './types';

export function Tabs({ items, value, defaultValue, onChange, label }: TabsProps) {
  const [cur, set] = useControlled<string | undefined>(value, defaultValue !== undefined ? defaultValue : items[0]?.value);
  return (
    <div className="ow-tabs" role="tablist" aria-label={label}>
      {items.map((t) => {
        const on = t.value === cur;
        return (
          <button key={t.value} type="button" role="tab" aria-selected={on ? 'true' : 'false'} tabIndex={on ? 0 : -1} className={cx('ow-tab', on && 'is-on')} onClick={() => { set(t.value); onChange?.(t.value); }}>
            {t.label}{t.count != null ? <span className="ow-tab__count">{t.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
