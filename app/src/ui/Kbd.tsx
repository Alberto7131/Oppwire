import type { KbdProps } from './types';

export function Kbd({ children }: KbdProps) {
  return <kbd className="ow-kbd">{children}</kbd>;
}
