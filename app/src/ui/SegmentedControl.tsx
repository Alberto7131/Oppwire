import { cx, useControlled } from './cx';
import { Icon } from './Icon';
import type { SegmentedControlProps } from './types';

export function SegmentedControl({ options, value, defaultValue, onChange, label, size }: SegmentedControlProps) {
  const [cur, set] = useControlled<string | undefined>(value, defaultValue !== undefined ? defaultValue : options[0]?.value);
  return (
    <div className={cx('ow-seg', size === 'sm' && 'ow-seg--sm')} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = o.value === cur;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on ? 'true' : 'false'} title={o.title} aria-label={o.label ? undefined : o.title} className={cx('ow-seg__opt', on && 'is-on')} onClick={() => { set(o.value); onChange?.(o.value); }}>
            {o.icon ? <Icon name={o.icon} size={14} /> : null}{o.label ?? null}
          </button>
        );
      })}
    </div>
  );
}
