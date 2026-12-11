# FilterChip

FilterChip is an on/off filter in the Feed filter bar (Has deadline, Saved, Unread). The preview shows the whole filter bar it lives in.

**Props:** `children` · `icon` · `pressed` + `onChange`, or `defaultPressed`.

- Off: a dashed `border-strong` edge with `text-muted` text. On: a solid `accent-text` edge on `accent-subtle`.
- Filter bar order: search, Source, Category, Priority, Date, then the chips, then a ghost Clear button when any filter is set.
- Use FilterChip for yes/no filters only. Anything with values is a `Select`.
