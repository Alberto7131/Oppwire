import { Icon } from './Icon';
import type { IconName, Source, SourceGlyphProps } from './types';

export const SOURCES: Record<Source, { name: string; icon: IconName }> = {
  linkedin: { name: 'LinkedIn', icon: 'briefcase' },
  x: { name: 'X', icon: 'at-sign' },
  instagram: { name: 'Instagram', icon: 'camera' },
  youtube: { name: 'YouTube', icon: 'play' },
};

export function SourceGlyph({ source, withName }: SourceGlyphProps) {
  const key: Source = SOURCES[source] ? source : 'linkedin';
  const s = SOURCES[key];
  return (
    <span className={`ow-source ow-source--${key}`}>
      <span className="ow-source__glyph" title={s.name}><Icon name={s.icon} size={13} /></span>
      {withName ? <span className="ow-source__name">{s.name}</span> : <span className="ow-sr">{s.name}</span>}
    </span>
  );
}
