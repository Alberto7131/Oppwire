import { Icon } from './Icon';
import type { DeadlineChipProps } from './types';

export function DeadlineChip({ verb = 'Closes', daysLeft: d, hoursLeft: hrs, date }: DeadlineChipProps) {
  if (d == null && hrs == null) return null;
  let tone: string;
  let text: string;
  let num: string | null;
  if ((d != null && d < 0) || (d === 0 && (hrs == null || hrs <= 0))) {
    tone = 'past'; text = verb === 'Starts' ? 'Started' : 'Closed'; num = null;
  } else if (d === 0 || d == null) {
    tone = 'error'; text = `${verb} in`; num = `${hrs}h`;
  } else {
    tone = d <= 3 ? 'error' : d <= 7 ? 'warn' : 'neutral';
    text = `${verb} in`; num = `${d} ${d === 1 ? 'day' : 'days'}`;
  }
  return (
    <span className={`ow-deadline ow-deadline--${tone}`} title={date}>
      <Icon name="clock" size={13} />{text}{num ? <span className="ow-deadline__num">{num}</span> : null}
    </span>
  );
}
