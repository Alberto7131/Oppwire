import type { Category, CategoryChipProps } from './types';

export const CATEGORY_LABEL: Record<Category, string> = { opportunity: 'Opportunity', event: 'Event', concept: 'Concept', news: 'News', noise: 'Noise' };

export function CategoryChip({ category = 'noise', count }: CategoryChipProps) {
  return (
    <span className={`ow-chip ow-chip--${category}`}>
      <span className="ow-chip__dot" aria-hidden="true" />
      {CATEGORY_LABEL[category]}
      {count != null ? <span className="ow-chip__count">{count}</span> : null}
    </span>
  );
}
