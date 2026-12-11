# AgendaRow

AgendaRow is one deadline or event in the Calendar's agenda view: when, a category bar, the title, where it came from and a countdown.

**Props:** `date` (`"Fri 18"`) · `time` · `title` · `category` · `source` · `location` · `daysLeft` / `hoursLeft` / `verb` → `DeadlineChip` · `selected` · `onSelect`.

- Group rows under day headers in `overline` ("Fri 18 Dec · today"), soonest first.
- The 3px category bar sits between the time and the title as a column marker, never as a card edge.
- Times are local (IST) and 24h, in mono.
