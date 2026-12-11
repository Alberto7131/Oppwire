# CalendarCell

CalendarCell is one day in the Calendar's month grid: a mono day number and up to three category-coloured items, then "+N more".

**Props:** `day` · `events` — `[{title, category, time?}]` (`time` in 24h, mono) · `today` — the day number on a lime disc · `selected` · `outside` — days of the neighbouring month, on `bg` · `maxEvents` (default 3).

- Items are `cat-*` text on `cat-*-subtle`, with a dot and the time: deadlines show their closing time, events their start.
- The grid is seven equal columns with hairline `border`s, Monday first, and weekday headers in `overline`.
- Clicking an item opens its post in the detail panel. Clicking "+N more" switches to Agenda for that day.
