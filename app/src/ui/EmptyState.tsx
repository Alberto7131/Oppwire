import { cx } from './cx';
import { Icon } from './Icon';
import type { EmptyStateProps } from './types';

export function EmptyState({ icon, title, action, size, children }: EmptyStateProps) {
  return (
    <div className={cx('ow-empty', size === 'lg' && 'ow-empty--lg')}>
      <div className="ow-empty__icon"><Icon name={icon ?? 'inbox'} size={20} /></div>
      <div className="ow-empty__title">{title}</div>
      {children ? <div className="ow-empty__body">{children}</div> : null}
      {action ? <div className="ow-empty__action">{action}</div> : null}
    </div>
  );
}
