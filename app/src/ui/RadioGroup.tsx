import { useId } from 'react';
import { cx, useControlled } from './cx';
import type { RadioGroupProps } from './types';

export function RadioGroup({ options, value, defaultValue, onChange, label, name: givenName }: RadioGroupProps) {
  const auto = useId();
  const name = givenName ?? auto;
  const [cur, set] = useControlled<string | undefined>(value, defaultValue);
  return (
    <div className="ow-radios" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        return (
          <label key={o.value} className={cx('ow-check', 'ow-radio', o.disabled && 'is-disabled')} htmlFor={id}>
            <input id={id} type="radio" name={name} className="ow-check__input" checked={cur === o.value} disabled={o.disabled} onChange={() => { set(o.value); onChange?.(o.value); }} />
            <span className="ow-check__box" aria-hidden="true" />
            <span className="ow-check__text"><span className="ow-check__label">{o.label}</span>{o.hint ? <span className="ow-check__hint">{o.hint}</span> : null}</span>
          </label>
        );
      })}
    </div>
  );
}
