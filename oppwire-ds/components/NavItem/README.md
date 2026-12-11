# NavItem

NavItem is one row in the left sidebar: icon, label and a mono count, or the icon alone when the sidebar is collapsed.

**Props:** `icon` · `label` · `count` — number or short string (`1.2k`), mono, `text-faint` · `active` — sets `aria-current="page"` · `dot` — lime attention dot (Sources & Sync when an extractor needs you) · `collapsed` — 32px square, label moves to `title` and `aria-label` · `onClick`.

- Order: Today, Feed, Calendar, Saved, then a gap, then Sources & Sync, AI Settings, Preferences.
- The sidebar sits on `bg`, `sidebar-width` wide. It collapses to `sidebar-collapsed` below a 1360px window, or with ⌘\.
- Active: `accent-subtle` fill and an `accent-text` icon. No coloured edge bar.
- The dot is for a problem the user must act on, never for unread counts.
