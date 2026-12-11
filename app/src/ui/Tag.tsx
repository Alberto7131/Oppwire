import type { TagProps } from './types';

export function Tag({ children }: TagProps) {
  return <span className="ow-tag">{children}</span>;
}
