import { Icon } from './Icon';
import { TONE_ICON } from './toneIcon';
import type { BannerProps } from './types';

export function Banner({ tone = 'info', title, icon, action, children }: BannerProps) {
  return (
    <div className={`ow-banner ow-banner--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={icon ?? TONE_ICON[tone]} size={16} />
      <div className="ow-banner__text">{title ? <strong>{title}</strong> : null}{children ? <span>{children}</span> : null}</div>
      {action ?? null}
    </div>
  );
}
