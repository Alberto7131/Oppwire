import { useId } from 'react';
import { cx } from './cx';
import type { TextareaProps } from './types';

export function Textarea({ label, hint, id: givenId, className, ...rest }: TextareaProps) {
  const auto = useId();
  const id = givenId ?? auto;
  return (
    <div className={cx('ow-field', className)}>
      {label ? <label className="ow-field__label" htmlFor={id}>{label}</label> : null}
      <textarea rows={3} {...rest} id={id} className="ow-textarea" />
      {hint ? <div className="ow-field__hint">{hint}</div> : null}
    </div>
  );
}
