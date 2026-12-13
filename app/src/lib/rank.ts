// Applies the user's preferences to posts. Boost rules run here; the other lists go to the classifier.
import type { BoostRule, Post, Preferences } from '../data/types';
import { until } from './time.ts';

const lower = (s: string) => s.trim().toLowerCase();

function matchesClause(p: Post, clause: string, now: number): boolean {
  if (!clause) return false;
  const field = /^(location|category|author|source) is (.+)$/.exec(clause);
  if (field) {
    const [, name, value] = field;
    if (name === 'category') return p.category === value;
    if (name === 'author') return lower(p.author) === value;
    if (name === 'source') return p.source === value;
  }
  const days = /^deadline\s*<\s*(\d+)\s*days?$/.exec(clause);
  if (days) {
    const left = until(p.deadline, now);
    return !!left && left.daysLeft >= 0 && left.daysLeft < Number(days[1]);
  }
  // Posts carry no location field, so "location is X" looks for X in the post, like a plain phrase.
  const needle = field ? field[2] : clause;
  return [p.text, p.mediaText ?? '', p.videoText ?? '', p.location ?? '', ...p.tags].some((s) => s.toLowerCase().includes(needle));
}

// shortcut: "and" always joins clauses, so a phrase containing it needs both halves. Add quoting if that bites.
export function matchesRule(p: Post, condition: string, now = Date.now()): boolean {
  return lower(condition).split(/\s+and(?:\s+|$)/).every((c) => matchesClause(p, c.trim(), now));
}

export function applyRules(p: Post, rules: BoostRule[], now = Date.now()): Post {
  const hits = rules.filter((r) => !r.disabled && matchesRule(p, r.condition, now));
  if (!hits.length) return p;
  const priority = Math.max(1, Math.min(5, p.priority + hits.reduce((n, r) => n + r.boost, 0))) as Post['priority'];
  const boosts = hits.map((r) => `${r.boost > 0 ? '+' : ''}${r.boost} ${r.condition}`);
  return { ...p, priority, classifier: p.classifier && { ...p.classifier, boosts } };
}

// shortcut: the backend accepts 20 interests, so later entries are dropped. Raise UserPrefs max_length if users hit it.
export function interestsFrom(prefs: Preferences): string[] {
  const seen = new Map<string, string>();
  for (const s of [...prefs.keywords, ...prefs.topics, ...prefs.locations, ...prefs.roleTypes]) {
    if (s.trim() && !seen.has(lower(s))) seen.set(lower(s), s.trim());
  }
  return [...seen.values()].slice(0, 20);
}
