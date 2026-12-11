import { useState } from 'react';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Controlled when `value` is given, otherwise keeps its own state (same contract as the reference bundle). */
export function useControlled<T>(value: T | undefined, initial: T): [T, (v: T) => void] {
  const [state, set] = useState<T>(initial);
  return [value !== undefined ? value : state, set];
}
