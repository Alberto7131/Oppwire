/* @ds-bundle: {"format":4,"namespace":"Oppwire","components":[{"name":"Button"},{"name":"Kbd"},{"name":"Icon"},{"name":"SourceGlyph"},{"name":"CategoryChip"},{"name":"Tag"},{"name":"PriorityBars"},{"name":"DeadlineChip"},{"name":"PostCard"},{"name":"StatusPill"},{"name":"ProviderCard"},{"name":"TextField"},{"name":"Switch"},{"name":"Banner"},{"name":"Toast"},{"name":"EmptyState"},{"name":"NavItem"},{"name":"SegmentedControl"},{"name":"Tabs"},{"name":"Select"},{"name":"FilterChip"},{"name":"FeedTable"},{"name":"Tooltip"},{"name":"Slider"},{"name":"CalendarCell"},{"name":"AgendaRow"},{"name":"PairingCode"},{"name":"Stepper"},{"name":"CommandPalette"},{"name":"SourceRow"},{"name":"BrowserRow"},{"name":"SyncIndicator"},{"name":"ChipInput"},{"name":"BoostRule"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"Textarea"},{"name":"MediaStrip"},{"name":"WhyRanked"},{"name":"DetailPanel"},{"name":"Dialog"},{"name":"Skeleton"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var ICONS = {"briefcase": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />", "at-sign": "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8\" />", "camera": "<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />", "play": "<polygon points=\"6 3 20 12 6 21 6 3\" />", "external-link": "<path d=\"M15 3h6v6\" /> <path d=\"M10 14 21 3\" /> <path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\" />", "bookmark": "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "check": "<path d=\"M20 6 9 17l-5-5\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" />", "calendar": "<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" />", "triangle-alert": "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />", "wifi-off": "<path d=\"M12 20h.01\" /> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\" /> <path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\" /> <path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\" /> <path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\" /> <path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\" /> <path d=\"m2 2 20 20\" />", "inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\" />", "refresh-cw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" />", "key-round": "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "cpu": "<rect width=\"16\" height=\"16\" x=\"4\" y=\"4\" rx=\"2\" /> <rect width=\"6\" height=\"6\" x=\"9\" y=\"9\" rx=\"1\" /> <path d=\"M15 2v2\" /> <path d=\"M15 20v2\" /> <path d=\"M2 15h2\" /> <path d=\"M2 9h2\" /> <path d=\"M20 15h2\" /> <path d=\"M20 9h2\" /> <path d=\"M9 2v2\" /> <path d=\"M9 20v2\" />", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />", "chevron-down": "<path d=\"m6 9 6 6 6-6\" />", "eye-off": "<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\" /> <path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\" /> <path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\" /> <path d=\"m2 2 20 20\" />", "link": "<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\" /> <path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m9 12 2 2 4-4\" />", "circle-x": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m15 9-6 6\" /> <path d=\"m9 9 6 6\" />", "info": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 16v-4\" /> <path d=\"M12 8h.01\" />", "radio": "<path d=\"M4.9 19.1C1 15.2 1 8.8 4.9 4.9\" /> <path d=\"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5\" /> <path d=\"M19.1 4.9C23 8.8 23 15.1 19.1 19\" />", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />", "list": "<path d=\"M3 12h.01\" /> <path d=\"M3 18h.01\" /> <path d=\"M3 6h.01\" /> <path d=\"M8 12h13\" /> <path d=\"M8 18h13\" /> <path d=\"M8 6h13\" />", "table-2": "<path d=\"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18\" />", "plug": "<path d=\"M12 22v-5\" /> <path d=\"M9 8V2\" /> <path d=\"M15 8V2\" /> <path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\" />", "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" />", "command": "<path d=\"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3\" />", "arrow-right": "<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />", "chevron-left": "<path d=\"m15 18-6-6 6-6\" />", "chevron-right": "<path d=\"m9 18 6-6-6-6\" />", "filter": "<polygon points=\"22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3\" />", "corner-down-left": "<polyline points=\"9 10 4 15 9 20\" /> <path d=\"M20 4v7a4 4 0 0 1-4 4H4\" />", "settings": "<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "bookmark-check": "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z\" /> <path d=\"m9 10 2 2 4-4\" />", "sliders-horizontal": "<line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\" /> <line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\" /> <line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\" /> <line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\" /> <line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\" /> <line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\" /> <line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\" /> <line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\" /> <line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\" />", "image": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />", "plus": "<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />", "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /> <path d=\"M2 12h20\" />", "monitor": "<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\" /> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\" />", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path d=\"M3 3v5h5\" />", "tag": "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />", "ban": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m4.9 4.9 14.2 14.2\" />", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />", "trending-up": "<polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\" /> <polyline points=\"16 7 22 7 22 13\" />", "file-text": "<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />", "trash-2": "<path d=\"M3 6h18\" /> <path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\" /> <path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\" /> <line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\" /> <line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\" />"};

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) { if (arguments[i]) out.push(arguments[i]); }
    return out.join(' ');
  }
  function omit(obj, keys) {
    var o = {};
    for (var k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k) && keys.indexOf(k) < 0) o[k] = obj[k]; }
    return o;
  }

  function Icon(p) {
    var size = p.size || 16;
    return h('svg', {
      className: cx('ow-icon', p.spin && 'ow-spin', p.className),
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: p.strokeWidth || 1.75, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': p.title ? undefined : 'true', role: p.title ? 'img' : undefined, 'aria-label': p.title,
      dangerouslySetInnerHTML: { __html: ICONS[p.name] || '' }
    });
  }

  function Button(p) {
    var variant = p.variant || 'secondary', size = p.size || 'md';
    var rest = omit(p, ['variant', 'size', 'icon', 'iconOnly', 'children', 'className', 'kbd']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('ow-btn', 'ow-btn--' + variant, 'ow-btn--' + size, p.iconOnly && 'ow-btn--icon', p.className)
    }),
      p.icon ? h(Icon, { name: p.icon, size: size === 'sm' ? 14 : 16 }) : null,
      p.iconOnly ? null : p.children,
      p.kbd ? h(Kbd, null, p.kbd) : null
    );
  }

  function Kbd(p) { return h('kbd', { className: 'ow-kbd' }, p.children); }

  var SOURCES = {
    linkedin: { name: 'LinkedIn', icon: 'briefcase' },
    x: { name: 'X', icon: 'at-sign' },
    instagram: { name: 'Instagram', icon: 'camera' },
    youtube: { name: 'YouTube', icon: 'play' }
  };
  function SourceGlyph(p) {
    var key = SOURCES[p.source] ? p.source : 'linkedin';
    var s = SOURCES[key];
    return h('span', { className: 'ow-source ow-source--' + key },
      h('span', { className: 'ow-source__glyph', title: s.name }, h(Icon, { name: s.icon, size: 13 })),
      p.withName ? h('span', { className: 'ow-source__name' }, s.name) : h('span', { className: 'ow-sr' }, s.name)
    );
  }

  var CATEGORY_LABEL = { opportunity: 'Opportunity', event: 'Event', concept: 'Concept', news: 'News', noise: 'Noise' };
  function CategoryChip(p) {
    var c = p.category || 'noise';
    return h('span', { className: 'ow-chip ow-chip--' + c },
      h('span', { className: 'ow-chip__dot', 'aria-hidden': 'true' }),
      CATEGORY_LABEL[c],
      p.count != null ? h('span', { className: 'ow-chip__count' }, p.count) : null
    );
  }

  function Tag(p) { return h('span', { className: 'ow-tag' }, p.children); }

  function PriorityBars(p) {
    var v = Math.max(0, Math.min(5, p.value || 0));
    var bars = [];
    for (var i = 1; i <= 5; i++) bars.push(h('span', { key: i, className: cx('ow-prio__bar', i <= v && 'is-on') }));
    return h('span', { className: 'ow-prio', role: 'img', 'aria-label': 'Priority ' + v + ' of 5', title: 'Priority ' + v + ' of 5' },
      bars, p.showValue ? h('span', { className: 'ow-prio__num' }, 'P' + v) : null);
  }

  function DeadlineChip(p) {
    var verb = p.verb || 'Closes';
    var d = p.daysLeft, hrs = p.hoursLeft;
    var tone, text, num;
    if (d == null && hrs == null) return null;
    if ((d != null && d < 0) || (d === 0 && (hrs == null || hrs <= 0))) {
      tone = 'past'; text = verb === 'Starts' ? 'Started' : 'Closed'; num = null;
    } else if (d === 0 || d == null) {
      tone = 'error'; text = verb + ' in'; num = hrs + 'h';
    } else {
      tone = d <= 3 ? 'error' : d <= 7 ? 'warn' : 'neutral';
      text = verb + ' in'; num = d + (d === 1 ? ' day' : ' days');
    }
    return h('span', { className: 'ow-deadline ow-deadline--' + tone, title: p.date },
      h(Icon, { name: 'clock', size: 13 }), text, num ? h('span', { className: 'ow-deadline__num' }, num) : null);
  }

  function PostCard(p) {
    var state = p.state || 'default';
    if (state === 'dismissed') {
      return h('div', { className: 'ow-card ow-card--dismissed' },
        h(SourceGlyph, { source: p.source }),
        h('span', { className: 'ow-card__dismissed-text' }, p.author, ' · Dismissed'),
        h(Button, { variant: 'ghost', size: 'sm', onClick: p.onUndo }, 'Undo'));
    }
    var actions = h('div', { className: 'ow-card__actions' },
      h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'external-link', 'aria-label': 'Open original (o)', title: 'Open original  o', onClick: p.onOpen }),
      h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'bookmark', 'aria-label': p.saved ? 'Saved (s)' : 'Save (s)', title: 'Save  s', className: p.saved ? 'is-active' : null, onClick: p.onSave }),
      h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'x', 'aria-label': 'Dismiss (d)', title: 'Dismiss  d', onClick: p.onDismiss }),
      h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'check', 'aria-label': 'Mark done (e)', title: 'Mark done  e', onClick: p.onDone })
    );
    return h('article', {
      className: cx('ow-card', 'ow-card--' + state, p.compact && 'ow-card--compact'),
      tabIndex: 0, 'aria-selected': state === 'selected' ? 'true' : undefined, onClick: p.onSelect
    },
      h('div', { className: 'ow-card__head' },
        p.isNew ? h('span', { className: 'ow-card__new', 'aria-label': 'New' }) : null,
        h(SourceGlyph, { source: p.source }),
        h('span', { className: 'ow-card__author' }, p.author),
        h('span', { className: 'ow-card__seen' }, 'seen ' + p.seenAgo + ' ago'),
        h('span', { className: 'ow-card__spacer' }),
        actions,
        h(PriorityBars, { value: p.priority })
      ),
      p.title ? h('div', { className: 'ow-card__title' }, p.title) : null,
      h('p', { className: 'ow-card__summary' }, p.summary),
      h('div', { className: 'ow-card__meta' },
        h(CategoryChip, { category: p.category }),
        p.daysLeft != null || p.hoursLeft != null ? h(DeadlineChip, { daysLeft: p.daysLeft, hoursLeft: p.hoursLeft, verb: p.deadlineVerb }) : null,
        (p.tags || []).map(function (t) { return h(Tag, { key: t }, t); })
      )
    );
  }

  var STATUS = {
    ok: { label: 'OK', tone: 'ok', icon: 'circle-check' },
    degraded: { label: 'Degraded', tone: 'warn', icon: 'triangle-alert' },
    broken: { label: 'Broken', tone: 'error', icon: 'circle-x' },
    offline: { label: 'Offline', tone: 'error', icon: 'wifi-off' },
    syncing: { label: 'Syncing', tone: 'neutral', icon: 'refresh-cw', spin: true },
    idle: { label: 'Idle', tone: 'neutral', icon: 'radio' }
  };
  function StatusPill(p) {
    var s = STATUS[p.status] || STATUS.idle;
    return h('span', { className: 'ow-pill ow-pill--' + s.tone, role: 'status' },
      h(Icon, { name: s.icon, size: 13, spin: s.spin }), p.children || s.label);
  }

  function ProviderCard(p) {
    return h('button', {
      type: 'button', role: 'radio', 'aria-checked': p.selected ? 'true' : 'false',
      className: cx('ow-provider', p.selected && 'is-selected'), onClick: p.onSelect
    },
      h('span', { className: 'ow-provider__head' },
        h('span', { className: 'ow-provider__icon' }, h(Icon, { name: p.icon || 'cpu', size: 16 })),
        h('span', { className: 'ow-provider__name' }, p.name),
        h('span', { className: 'ow-provider__radio', 'aria-hidden': 'true' })
      ),
      h('span', { className: 'ow-provider__desc' }, p.description),
      p.meta || p.status ? h('span', { className: 'ow-provider__foot' },
        p.meta ? h('span', { className: 'ow-provider__meta' }, p.meta) : null,
        p.status ? h(StatusPill, { status: p.status }, p.statusLabel) : null
      ) : null
    );
  }

  var fieldSeq = 0;
  function TextField(p) {
    var idRef = React.useRef(null);
    if (!idRef.current) idRef.current = p.id || 'ow-field-' + (++fieldSeq);
    var shown = React.useState(false);
    var id = idRef.current;
    var rest = omit(p, ['label', 'hint', 'error', 'masked', 'mono', 'id', 'className', 'trailing']);
    var type = p.masked && !shown[0] ? 'password' : (p.type || 'text');
    return h('div', { className: cx('ow-field', p.error && 'is-error', p.className) },
      p.label ? h('label', { className: 'ow-field__label', htmlFor: id }, p.label) : null,
      h('div', { className: 'ow-field__box' },
        h('input', Object.assign({}, rest, { id: id, type: type, className: cx('ow-field__input', (p.mono || p.masked) && 'is-mono'), 'aria-invalid': p.error ? 'true' : undefined, 'aria-describedby': (p.hint || p.error) ? id + '-hint' : undefined })),
        p.masked ? h('button', { type: 'button', className: 'ow-field__eye', 'aria-label': shown[0] ? 'Hide key' : 'Show key', onClick: function () { shown[1](!shown[0]); } }, h(Icon, { name: 'eye-off', size: 14 })) : null,
        p.trailing || null
      ),
      p.error ? h('div', { className: 'ow-field__hint is-error', id: id + '-hint' }, h(Icon, { name: 'circle-x', size: 13 }), p.error)
        : p.hint ? h('div', { className: 'ow-field__hint', id: id + '-hint' }, p.masked ? h(Icon, { name: 'key-round', size: 13 }) : null, p.hint) : null
    );
  }

  function Switch(p) {
    var internal = React.useState(!!p.defaultChecked);
    var on = p.checked != null ? p.checked : internal[0];
    function toggle() {
      if (p.disabled) return;
      if (p.checked == null) internal[1](!on);
      if (p.onChange) p.onChange(!on);
    }
    return h('label', { className: cx('ow-switch', p.disabled && 'is-disabled') },
      h('button', { type: 'button', role: 'switch', 'aria-checked': on ? 'true' : 'false', disabled: p.disabled, className: 'ow-switch__track', onClick: toggle },
        h('span', { className: 'ow-switch__thumb' })),
      p.label ? h('span', { className: 'ow-switch__label' }, p.label) : null
    );
  }

  var TONE_ICON = { info: 'info', warn: 'triangle-alert', error: 'circle-x', ok: 'circle-check', neutral: 'info' };
  function Banner(p) {
    var tone = p.tone || 'info';
    return h('div', { className: 'ow-banner ow-banner--' + tone, role: tone === 'error' ? 'alert' : 'status' },
      h(Icon, { name: p.icon || TONE_ICON[tone], size: 16 }),
      h('div', { className: 'ow-banner__text' }, p.title ? h('strong', null, p.title) : null, p.children ? h('span', null, p.children) : null),
      p.action || null
    );
  }

  function Toast(p) {
    var tone = p.tone || 'neutral';
    return h('div', { className: 'ow-toast ow-toast--' + tone, role: 'status' },
      h(Icon, { name: p.icon || TONE_ICON[tone], size: 16 }),
      h('div', { className: 'ow-toast__text' }, h('div', { className: 'ow-toast__title' }, p.title), p.children ? h('div', { className: 'ow-toast__body' }, p.children) : null),
      p.action || null,
      p.onClose !== undefined ? h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'x', 'aria-label': 'Close', onClick: p.onClose }) : null
    );
  }

  function EmptyState(p) {
    return h('div', { className: cx('ow-empty', p.size === 'lg' && 'ow-empty--lg') },
      h('div', { className: 'ow-empty__icon' }, h(Icon, { name: p.icon || 'inbox', size: 20 })),
      h('div', { className: 'ow-empty__title' }, p.title),
      p.children ? h('div', { className: 'ow-empty__body' }, p.children) : null,
      p.action ? h('div', { className: 'ow-empty__action' }, p.action) : null
    );
  }


  /* ---- Navigation ---- */
  function NavItem(p) {
    return h('button', {
      type: 'button', className: cx('ow-nav', p.active && 'is-active', p.collapsed && 'is-collapsed'),
      'aria-current': p.active ? 'page' : undefined, title: p.collapsed ? p.label : undefined, 'aria-label': p.collapsed ? p.label : undefined, onClick: p.onClick
    },
      h(Icon, { name: p.icon || 'list', size: 16 }),
      p.collapsed ? null : h('span', { className: 'ow-nav__label' }, p.label),
      !p.collapsed && p.count != null ? h('span', { className: 'ow-nav__count' }, p.count) : null,
      p.dot ? h('span', { className: 'ow-nav__dot', 'aria-hidden': 'true' }) : null
    );
  }

  function useMaybeControlled(value, initial) {
    var st = React.useState(initial);
    return [value !== undefined ? value : st[0], st[1]];
  }

  function SegmentedControl(p) {
    var opts = p.options || [];
    var s = useMaybeControlled(p.value, p.defaultValue !== undefined ? p.defaultValue : (opts[0] && opts[0].value));
    return h('div', { className: cx('ow-seg', p.size === 'sm' && 'ow-seg--sm'), role: 'radiogroup', 'aria-label': p.label },
      opts.map(function (o) {
        var on = o.value === s[0];
        return h('button', {
          key: o.value, type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', title: o.title,
          'aria-label': o.label ? undefined : o.title, className: cx('ow-seg__opt', on && 'is-on'),
          onClick: function () { s[1](o.value); if (p.onChange) p.onChange(o.value); }
        }, o.icon ? h(Icon, { name: o.icon, size: 14 }) : null, o.label || null);
      }));
  }

  function Tabs(p) {
    var items = p.items || [];
    var s = useMaybeControlled(p.value, p.defaultValue !== undefined ? p.defaultValue : (items[0] && items[0].value));
    return h('div', { className: 'ow-tabs', role: 'tablist', 'aria-label': p.label },
      items.map(function (t) {
        var on = t.value === s[0];
        return h('button', {
          key: t.value, type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', tabIndex: on ? 0 : -1,
          className: cx('ow-tab', on && 'is-on'), onClick: function () { s[1](t.value); if (p.onChange) p.onChange(t.value); }
        }, t.label, t.count != null ? h('span', { className: 'ow-tab__count' }, t.count) : null);
      }));
  }

  /* ---- Filters ---- */
  function Select(p) {
    var openS = React.useState(!!p.defaultOpen);
    var selS = useMaybeControlled(p.selected, p.defaultSelected || []);
    var sel = selS[0];
    var opts = p.options || [];
    function pick(v) {
      var next = p.multiple ? (sel.indexOf(v) >= 0 ? sel.filter(function (x) { return x !== v; }) : sel.concat([v])) : [v];
      selS[1](next); if (p.onChange) p.onChange(next);
      if (!p.multiple) openS[1](false);
    }
    var names = opts.filter(function (o) { return sel.indexOf(o.value) >= 0; }).map(function (o) { return o.label; });
    var summary = p.valueLabel || (names.length === 0 ? null : names.length <= 2 ? names.join(', ') : names.length + ' selected');
    return h('div', { className: 'ow-select' },
      h('button', {
        type: 'button', className: cx('ow-select__btn', summary && 'is-active'), 'aria-haspopup': 'listbox',
        'aria-expanded': openS[0] ? 'true' : 'false', onClick: function () { openS[1](!openS[0]); }
      },
        p.icon ? h(Icon, { name: p.icon, size: 14 }) : null,
        h('span', { className: 'ow-select__label' }, p.label),
        summary ? h('span', { className: 'ow-select__value' }, summary) : null,
        h(Icon, { name: 'chevron-down', size: 14 })),
      openS[0] ? h('div', { className: 'ow-menu', role: 'listbox', 'aria-multiselectable': p.multiple ? 'true' : undefined, 'aria-label': p.label },
        opts.map(function (o) {
          var on = sel.indexOf(o.value) >= 0;
          return h('div', {
            key: o.value, role: 'option', 'aria-selected': on ? 'true' : 'false', tabIndex: 0,
            className: cx('ow-menu__item', on && 'is-selected'), onClick: function () { pick(o.value); },
            onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(o.value); } }
          },
            h('span', { className: 'ow-menu__check' }, on ? h(Icon, { name: 'check', size: 14 }) : null),
            o.leading || null,
            h('span', { className: 'ow-menu__label' }, o.label),
            o.meta != null ? h('span', { className: 'ow-menu__meta' }, o.meta) : null);
        })) : null
    );
  }

  function FilterChip(p) {
    var s = useMaybeControlled(p.pressed, !!p.defaultPressed);
    return h('button', {
      type: 'button', 'aria-pressed': s[0] ? 'true' : 'false', className: cx('ow-fchip', s[0] && 'is-on'),
      onClick: function () { s[1](!s[0]); if (p.onChange) p.onChange(!s[0]); }
    }, p.icon ? h(Icon, { name: p.icon, size: 14 }) : null, p.children);
  }

  /* ---- Feed table ---- */
  function FeedTable(p) {
    var rows = p.rows || [];
    return h('table', { className: cx('ow-table', p.density === 'comfortable' && 'ow-table--comfy') },
      h('thead', null, h('tr', null,
        h('th', { className: 'ow-table__src' }, h('span', { className: 'ow-sr' }, 'Source')),
        h('th', null, 'Post'), h('th', null, 'Category'), h('th', null, 'Priority'), h('th', null, 'Deadline'),
        h('th', { className: 'ow-table__num' }, 'Seen'))),
      h('tbody', null, rows.map(function (r, i) {
        return h('tr', {
          key: r.id || i, tabIndex: 0, 'aria-selected': i === p.selectedIndex ? 'true' : undefined,
          className: cx(i === p.selectedIndex && 'is-selected', r.dismissed && 'is-dismissed', r.isNew && 'is-new'),
          onClick: function () { if (p.onSelect) p.onSelect(i); }
        },
          h('td', { className: 'ow-table__src' }, h(SourceGlyph, { source: r.source })),
          h('td', { className: 'ow-table__post' },
            h('span', { className: 'ow-table__author' }, r.author), h('span', { className: 'ow-table__summary' }, r.summary)),
          h('td', null, h(CategoryChip, { category: r.category })),
          h('td', null, h(PriorityBars, { value: r.priority })),
          h('td', null, r.daysLeft != null || r.hoursLeft != null ? h(DeadlineChip, { daysLeft: r.daysLeft, hoursLeft: r.hoursLeft, verb: r.deadlineVerb }) : h('span', { className: 'ow-table__none' }, '—')),
          h('td', { className: 'ow-table__num' }, r.seenAgo));
      }))
    );
  }

  /* ---- Tooltip ---- */
  function Tooltip(p) {
    return h('span', { className: cx('ow-tip', p.open && 'is-open', p.side === 'bottom' && 'ow-tip--bottom') },
      p.children,
      h('span', { className: 'ow-tip__bubble', role: 'tooltip' }, p.content, p.kbd ? h(Kbd, null, p.kbd) : null));
  }

  /* ---- Slider ---- */
  var sliderSeq = 0;
  function Slider(p) {
    var idRef = React.useRef(null);
    if (!idRef.current) idRef.current = 'ow-slider-' + (++sliderSeq);
    var min = p.min != null ? p.min : 0, max = p.max != null ? p.max : 100;
    var s = useMaybeControlled(p.value, p.defaultValue != null ? p.defaultValue : min);
    var pct = ((s[0] - min) / (max - min)) * 100;
    var shown = p.format ? p.format(s[0]) : String(s[0]);
    return h('div', { className: 'ow-slider' },
      h('div', { className: 'ow-slider__head' },
        h('label', { className: 'ow-slider__label', htmlFor: idRef.current }, p.label),
        h('span', { className: 'ow-slider__value' }, shown)),
      h('input', {
        id: idRef.current, type: 'range', min: min, max: max, step: p.step || 1, value: s[0], disabled: p.disabled,
        className: 'ow-slider__input', style: { '--pct': pct + '%' }, 'aria-valuetext': shown,
        onChange: function (e) { var v = Number(e.target.value); s[1](v); if (p.onChange) p.onChange(v); }
      }),
      p.hint ? h('div', { className: 'ow-slider__hint' }, p.hint) : null);
  }

  /* ---- Calendar ---- */
  function CalendarCell(p) {
    var ev = p.events || [];
    var max = p.maxEvents || 3;
    return h('div', { className: cx('ow-cal', p.outside && 'is-outside', p.today && 'is-today', p.selected && 'is-selected') },
      h('span', { className: 'ow-cal__day', 'aria-label': p.today ? 'Today, ' + p.day : undefined }, p.day),
      ev.slice(0, max).map(function (e, i) {
        return h('span', { key: i, className: 'ow-cal__ev ow-cal__ev--' + (e.category || 'noise'), title: (e.time ? e.time + ' ' : '') + e.title },
          h('span', { className: 'ow-cal__dot', 'aria-hidden': 'true' }),
          e.time ? h('span', { className: 'ow-cal__time' }, e.time) : null,
          h('span', { className: 'ow-cal__title' }, e.title));
      }),
      ev.length > max ? h('span', { className: 'ow-cal__more' }, '+' + (ev.length - max) + ' more') : null
    );
  }

  function AgendaRow(p) {
    return h('div', { className: cx('ow-agenda', p.selected && 'is-selected'), tabIndex: 0, onClick: p.onSelect },
      h('div', { className: 'ow-agenda__when' },
        h('span', { className: 'ow-agenda__date' }, p.date), p.time ? h('span', { className: 'ow-agenda__time' }, p.time) : null),
      h('span', { className: 'ow-agenda__bar ow-agenda__bar--' + (p.category || 'noise'), 'aria-hidden': 'true' }),
      h('div', { className: 'ow-agenda__body' },
        h('span', { className: 'ow-agenda__title' }, p.title),
        h('span', { className: 'ow-agenda__meta' },
          h(CategoryChip, { category: p.category }),
          p.source ? h(SourceGlyph, { source: p.source, withName: true }) : null,
          p.location ? h('span', { className: 'ow-agenda__loc' }, p.location) : null)),
      p.daysLeft != null ? h(DeadlineChip, { daysLeft: p.daysLeft, hoursLeft: p.hoursLeft, verb: p.verb }) : null
    );
  }

  /* ---- Pairing ---- */
  function PairingCode(p) {
    var total = p.totalSeconds || 300;
    var left = Math.max(0, p.secondsLeft != null ? p.secondsLeft : total);
    var expired = left === 0;
    var mm = Math.floor(left / 60), ss = left % 60;
    var code = String(p.code || '');
    var tone = expired ? 'expired' : left <= 60 ? 'warn' : 'ok';
    return h('div', { className: cx('ow-pair', 'ow-pair--' + tone) },
      h('div', { className: 'ow-pair__label' }, 'Pairing code'),
      h('div', { className: 'ow-pair__code', 'aria-label': 'Pairing code ' + code.split('').join(' ') },
        h('span', null, code.slice(0, 3)), h('span', null, code.slice(3))),
      h('div', { className: 'ow-pair__timer' },
        h('div', { className: 'ow-pair__track' }, h('div', { className: 'ow-pair__fill', style: { width: (left / total * 100) + '%' } })),
        h('span', { className: 'ow-pair__left' }, expired ? 'Expired' : 'Expires in ' + mm + ':' + (ss < 10 ? '0' : '') + ss)),
      h('div', { className: 'ow-pair__actions' },
        expired ? h(Button, { variant: 'primary', size: 'sm', icon: 'refresh-cw', onClick: p.onRegenerate }, 'New code')
          : h(Button, { variant: 'secondary', size: 'sm', icon: 'copy', onClick: p.onCopy }, 'Copy code'),
        expired ? null : h(Button, { variant: 'ghost', size: 'sm', onClick: p.onRegenerate }, 'New code')),
      p.steps && p.steps.length ? h('ol', { className: 'ow-pair__steps' },
        p.steps.map(function (s, i) { return h('li', { key: i }, h('span', { className: 'ow-pair__n' }, i + 1), h('span', null, s)); })) : null
    );
  }

  /* ---- Onboarding ---- */
  function Stepper(p) {
    var steps = p.steps || [], cur = p.current || 0;
    return h('ol', { className: 'ow-stepper' }, steps.map(function (s, i) {
      var state = i < cur ? 'done' : i === cur ? 'current' : 'todo';
      return h('li', { key: i, className: 'ow-step ow-step--' + state, 'aria-current': state === 'current' ? 'step' : undefined },
        h('span', { className: 'ow-step__mark' }, state === 'done' ? h(Icon, { name: 'check', size: 12, strokeWidth: 2.5 }) : i + 1),
        h('span', { className: 'ow-step__label' }, s),
        i < steps.length - 1 ? h('span', { className: 'ow-step__line', 'aria-hidden': 'true' }) : null);
    }));
  }

  /* ---- Command palette ---- */
  function CommandPalette(p) {
    var q = React.useState(p.defaultQuery || '');
    var needle = q[0].trim().toLowerCase();
    var n = -1;
    var groups = (p.groups || []).map(function (g) {
      return { label: g.label, items: g.items.filter(function (it) { return !needle || it.label.toLowerCase().indexOf(needle) >= 0; }) };
    }).filter(function (g) { return g.items.length; });
    var active = p.activeIndex != null ? p.activeIndex : 0;
    return h('div', { className: 'ow-cmd', role: 'dialog', 'aria-label': 'Command palette' },
      h('div', { className: 'ow-cmd__search' },
        h(Icon, { name: 'search', size: 16 }),
        h('input', { className: 'ow-cmd__input', placeholder: p.placeholder || 'Search posts or type a command…', value: q[0], 'aria-label': 'Command', onChange: function (e) { q[1](e.target.value); } }),
        h(Kbd, null, 'esc')),
      h('div', { className: 'ow-cmd__list', role: 'listbox' },
        groups.length ? groups.map(function (g) {
          return h('div', { key: g.label, className: 'ow-cmd__group', role: 'group', 'aria-label': g.label },
            h('div', { className: 'ow-cmd__glabel' }, g.label),
            g.items.map(function (it) {
              n++;
              var on = n === active;
              return h('div', { key: it.label, role: 'option', 'aria-selected': on ? 'true' : 'false', className: cx('ow-cmd__item', on && 'is-active') },
                it.source ? h(SourceGlyph, { source: it.source }) : h(Icon, { name: it.icon || 'arrow-right', size: 16 }),
                h('span', { className: 'ow-cmd__label' }, it.label),
                it.hint ? h('span', { className: 'ow-cmd__hint' }, it.hint) : null,
                it.kbd ? h(Kbd, null, it.kbd) : null);
            }));
        }) : h('div', { className: 'ow-cmd__empty' }, 'No matches for “' + q[0] + '”')),
      h('div', { className: 'ow-cmd__foot' },
        h(Kbd, null, '↑'), h(Kbd, null, '↓'), h('span', null, 'navigate'),
        h(Kbd, null, '⏎'), h('span', null, 'open'),
        h(Kbd, null, 'esc'), h('span', null, 'close'))
    );
  }

  /* ---- Sources & Sync ---- */
  function SourceRow(p) {
    var on = useMaybeControlled(p.enabled, p.defaultEnabled !== undefined ? p.defaultEnabled : true);
    return h('div', { className: cx('ow-srcrow', !on[0] && 'is-off') },
      h('div', { className: 'ow-srcrow__name' }, h(SourceGlyph, { source: p.source, withName: true })),
      h('div', { className: 'ow-srcrow__stat' }, h('span', { className: 'ow-srcrow__k' }, 'Last synced'), h('span', { className: 'ow-srcrow__v' }, on[0] ? (p.lastSynced || '—') : 'Paused')),
      h('div', { className: 'ow-srcrow__stat' }, h('span', { className: 'ow-srcrow__k' }, 'Posts today'), h('span', { className: 'ow-srcrow__v ow-srcrow__num' }, p.postsToday != null ? p.postsToday : '—')),
      h('div', { className: 'ow-srcrow__health' }, on[0] ? h(StatusPill, { status: p.health || 'ok' }, p.healthLabel) : h(StatusPill, { status: 'idle' }, 'Off')),
      h('div', { className: 'ow-srcrow__toggle' }, h(Switch, {
        checked: on[0], onChange: function (v) { on[1](v); if (p.onToggle) p.onToggle(v); }
      }), h('span', { className: 'ow-sr' }, 'Collect from ' + (SOURCES[p.source] || SOURCES.linkedin).name))
    );
  }

  function BrowserRow(p) {
    var confirm = React.useState(!!p.defaultConfirming);
    return h('div', { className: cx('ow-brow', p.current && 'is-current') },
      h('span', { className: 'ow-brow__icon' }, h(Icon, { name: p.icon || 'globe', size: 16 })),
      h('div', { className: 'ow-brow__body' },
        h('span', { className: 'ow-brow__name' }, p.name, p.current ? h('span', { className: 'ow-brow__badge' }, 'this device') : null),
        h('span', { className: 'ow-brow__meta' }, p.meta)),
      h('span', { className: 'ow-brow__seen' }, p.online ? h(StatusPill, { status: 'ok' }, 'Online') : 'seen ' + p.lastSeen),
      confirm[0]
        ? h('span', { className: 'ow-brow__confirm' }, 'Revoke ' + p.name + '?',
            h(Button, { variant: 'danger', size: 'sm', onClick: p.onRevoke }, 'Revoke'),
            h(Button, { variant: 'ghost', size: 'sm', onClick: function () { confirm[1](false); } }, 'Cancel'))
        : h(Button, { variant: 'ghost', size: 'sm', onClick: function () { confirm[1](true); } }, 'Revoke')
    );
  }

  var SYNC = {
    idle: { icon: 'circle-check', tone: 'ok' }, syncing: { icon: 'refresh-cw', tone: 'neutral', spin: true },
    queued: { icon: 'clock', tone: 'warn' }, offline: { icon: 'wifi-off', tone: 'error' }
  };
  function SyncIndicator(p) {
    var st = SYNC[p.state] || SYNC.idle;
    var text = p.state === 'syncing' ? 'Syncing' : p.state === 'queued' ? 'Queued' : p.state === 'offline' ? 'Backend offline' : 'Synced';
    return h('button', { type: 'button', className: 'ow-sync ow-sync--' + st.tone, title: p.title, onClick: p.onClick },
      h(Icon, { name: st.icon, size: 14, spin: st.spin }),
      h('span', null, text),
      p.count != null ? h('span', { className: 'ow-sync__num' }, p.count) : null,
      p.detail ? h('span', { className: 'ow-sync__detail' }, p.detail) : null);
  }

  /* ---- Preferences ---- */
  function ChipInput(p) {
    var items = useMaybeControlled(p.value, p.defaultValue || []);
    var draft = React.useState('');
    function add(v) {
      v = v.trim(); if (!v || items[0].indexOf(v) >= 0) return;
      var next = items[0].concat([v]); items[1](next); if (p.onChange) p.onChange(next); draft[1]('');
    }
    function remove(v) {
      var next = items[0].filter(function (x) { return x !== v; }); items[1](next); if (p.onChange) p.onChange(next);
    }
    return h('div', { className: cx('ow-chipin', p.tone === 'block' && 'ow-chipin--block') },
      p.label ? h('div', { className: 'ow-field__label' }, p.label) : null,
      h('div', { className: 'ow-chipin__box' },
        items[0].map(function (v) {
          return h('span', { key: v, className: 'ow-chipin__chip' },
            p.tone === 'block' ? h(Icon, { name: 'ban', size: 12 }) : null, v,
            h('button', { type: 'button', className: 'ow-chipin__x', 'aria-label': 'Remove ' + v, onClick: function () { remove(v); } }, h(Icon, { name: 'x', size: 12 })));
        }),
        h('input', {
          className: 'ow-chipin__input', value: draft[0], placeholder: p.placeholder || 'Add…', 'aria-label': p.label || 'Add item',
          onChange: function (e) { draft[1](e.target.value); },
          onKeyDown: function (e) {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft[0]); }
            else if (e.key === 'Backspace' && !draft[0] && items[0].length) remove(items[0][items[0].length - 1]);
          }
        })),
      p.hint ? h('div', { className: 'ow-field__hint' }, p.hint) : null);
  }

  function BoostRule(p) {
    var n = p.boost || 0;
    return h('div', { className: cx('ow-rule', p.disabled && 'is-off') },
      h('span', { className: 'ow-rule__if' }, 'If'),
      h('span', { className: 'ow-rule__cond' }, p.condition),
      h(Icon, { name: 'arrow-right', size: 14 }),
      h('span', { className: cx('ow-rule__boost', n < 0 && 'is-neg') }, (n > 0 ? '+' : '') + n),
      h('span', { className: 'ow-rule__unit' }, 'priority'),
      h('span', { className: 'ow-card__spacer' }),
      p.matches != null ? h('span', { className: 'ow-rule__hits' }, p.matches + ' this week') : null,
      h(Switch, { checked: !p.disabled, onChange: p.onToggle }),
      h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'trash-2', 'aria-label': 'Delete rule', title: 'Delete rule', onClick: p.onDelete }));
  }

  /* ---- Forms ---- */
  var boxSeq = 0;
  function useId(prefix, given) {
    var r = React.useRef(null);
    if (!r.current) r.current = given || prefix + (++boxSeq);
    return r.current;
  }
  function Checkbox(p) {
    var s = useMaybeControlled(p.checked, !!p.defaultChecked);
    var id = useId('ow-cb-', p.id);
    return h('label', { className: cx('ow-check', p.disabled && 'is-disabled'), htmlFor: id },
      h('input', { id: id, type: 'checkbox', className: 'ow-check__input', checked: s[0], disabled: p.disabled,
        onChange: function (e) { s[1](e.target.checked); if (p.onChange) p.onChange(e.target.checked); } }),
      h('span', { className: 'ow-check__box', 'aria-hidden': 'true' }, h(Icon, { name: 'check', size: 12, strokeWidth: 3 })),
      h('span', { className: 'ow-check__text' }, h('span', { className: 'ow-check__label' }, p.label), p.hint ? h('span', { className: 'ow-check__hint' }, p.hint) : null));
  }

  function RadioGroup(p) {
    var s = useMaybeControlled(p.value, p.defaultValue);
    var name = useId('ow-rg-', p.name);
    return h('div', { className: 'ow-radios', role: 'radiogroup', 'aria-label': p.label },
      (p.options || []).map(function (o) {
        var id = name + '-' + o.value;
        return h('label', { key: o.value, className: cx('ow-check', 'ow-radio', o.disabled && 'is-disabled'), htmlFor: id },
          h('input', { id: id, type: 'radio', name: name, className: 'ow-check__input', checked: s[0] === o.value, disabled: o.disabled,
            onChange: function () { s[1](o.value); if (p.onChange) p.onChange(o.value); } }),
          h('span', { className: 'ow-check__box', 'aria-hidden': 'true' }),
          h('span', { className: 'ow-check__text' }, h('span', { className: 'ow-check__label' }, o.label), o.hint ? h('span', { className: 'ow-check__hint' }, o.hint) : null));
      }));
  }

  function Textarea(p) {
    var id = useId('ow-ta-', p.id);
    var rest = omit(p, ['label', 'hint', 'id', 'className']);
    return h('div', { className: cx('ow-field', p.className) },
      p.label ? h('label', { className: 'ow-field__label', htmlFor: id }, p.label) : null,
      h('textarea', Object.assign({ rows: 3 }, rest, { id: id, className: 'ow-textarea' })),
      p.hint ? h('div', { className: 'ow-field__hint' }, p.hint) : null);
  }

  /* ---- Detail panel parts ---- */
  function MediaStrip(p) {
    return h('div', { className: 'ow-media' }, (p.items || []).map(function (m, i) {
      return h('div', { key: i, className: 'ow-media__tile', title: m.alt },
        m.src ? h('img', { src: m.src, alt: m.alt || '' }) : h(Icon, { name: m.kind === 'video' ? 'play' : 'image', size: 20 }),
        m.duration ? h('span', { className: 'ow-media__dur' }, m.duration) : null,
        m.alt && !m.src ? h('span', { className: 'ow-sr' }, m.alt) : null);
    }), p.more ? h('div', { className: 'ow-media__tile ow-media__more' }, '+' + p.more) : null);
  }

  function WhyRanked(p) {
    return h('div', { className: 'ow-why' },
      h('div', { className: 'ow-why__row' },
        h('span', { className: 'ow-why__k' }, 'Priority'),
        h('span', { className: 'ow-why__v' }, h(PriorityBars, { value: p.priority, showValue: true }))),
      h('div', { className: 'ow-why__row' },
        h('span', { className: 'ow-why__k' }, 'Matched'),
        h('span', { className: 'ow-why__v ow-why__tags' }, (p.matched || []).map(function (m) { return h(Tag, { key: m }, m); }))),
      p.boosts && p.boosts.length ? h('div', { className: 'ow-why__row' },
        h('span', { className: 'ow-why__k' }, 'Boosts'),
        h('span', { className: 'ow-why__v ow-why__list' }, p.boosts.map(function (b) { return h('span', { key: b, className: 'ow-why__mono' }, b); }))) : null,
      h('div', { className: 'ow-why__row' },
        h('span', { className: 'ow-why__k' }, 'Classified by'),
        h('span', { className: 'ow-why__v' },
          h('span', { className: 'ow-why__mono' }, p.classifier || 'in-house'),
          p.model ? h('span', { className: 'ow-why__mono ow-why__faint' }, p.model) : null,
          p.confidence != null ? h('span', { className: 'ow-why__mono ow-why__faint' }, p.confidence + '% confident') : null)),
      p.onReclassify ? h('div', { className: 'ow-why__actions' }, h(Button, { variant: 'secondary', size: 'sm', icon: 'rotate-ccw', onClick: p.onReclassify }, 'Reclassify')) : null
    );
  }

  function DetailPanel(p) {
    var post = p.post || {};
    var tab = React.useState(p.defaultTab || 'summary');
    var body;
    if (tab[0] === 'original') body = h('div', { className: 'ow-detail__original' }, (post.original || '').split('\n').map(function (l, i) { return h('p', { key: i }, l); }), post.media ? h(MediaStrip, { items: post.media, more: post.moreMedia }) : null);
    else if (tab[0] === 'why') body = h(WhyRanked, Object.assign({ onReclassify: p.onReclassify || function () {} }, post.why || {}, { priority: post.priority }));
    else if (tab[0] === 'notes') body = h(Textarea, { label: 'Notes', placeholder: 'Only you see these. Saved as you type.', defaultValue: post.notes, rows: 5 });
    else body = h('div', { className: 'ow-detail__summary' },
      h('p', null, post.summary),
      post.media ? h(MediaStrip, { items: post.media, more: post.moreMedia }) : null,
      post.why ? h('div', { className: 'ow-detail__whyline' }, h(Icon, { name: 'info', size: 14 }),
        h('span', null, 'Matched: ' + (post.why.matched || []).join(', ') + ' · ' + (post.why.classifier || 'in-house') + (post.why.confidence != null ? ' · ' + post.why.confidence + '%' : ''))) : null);
    return h('aside', { className: cx('ow-detail', p.overlay && 'ow-detail--overlay'), 'aria-label': 'Post detail' },
      h('header', { className: 'ow-detail__head' },
        h(SourceGlyph, { source: post.source }),
        h('span', { className: 'ow-detail__author' }, post.author),
        h('span', { className: 'ow-card__seen' }, post.seenAgo ? 'seen ' + post.seenAgo + ' ago' : ''),
        h('span', { className: 'ow-card__spacer' }),
        h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'x', 'aria-label': 'Close panel (esc)', title: 'Close  esc', onClick: p.onClose })),
      h('div', { className: 'ow-detail__titlebox' },
        post.title ? h('h2', { className: 'ow-detail__title' }, post.title) : null,
        h('div', { className: 'ow-card__meta' },
          h(CategoryChip, { category: post.category }),
          post.daysLeft != null || post.hoursLeft != null ? h(DeadlineChip, { daysLeft: post.daysLeft, hoursLeft: post.hoursLeft, verb: post.deadlineVerb, date: post.date }) : null,
          post.date ? h('span', { className: 'ow-detail__date' }, post.date) : null)),
      h('div', { className: 'ow-detail__actions' },
        h(Button, { variant: 'primary', size: 'sm', icon: 'external-link', kbd: 'o', onClick: p.onOpen }, 'Open original'),
        h(Button, { variant: 'secondary', size: 'sm', icon: post.saved ? 'bookmark-check' : 'bookmark', onClick: p.onSave }, post.saved ? 'Saved' : 'Save'),
        h(Button, { variant: 'secondary', size: 'sm', icon: 'check', onClick: p.onDone }, 'Done'),
        h(Button, { variant: 'ghost', size: 'sm', icon: 'x', onClick: p.onDismiss }, 'Dismiss')),
      h('div', { className: 'ow-detail__tabs' }, h(Tabs, { label: 'Post detail', value: tab[0], onChange: tab[1], items: [
        { value: 'summary', label: 'Summary' }, { value: 'original', label: 'Original' }, { value: 'why', label: 'Why this ranked' },
        { value: 'notes', label: 'Notes', count: post.notes ? 1 : undefined }] })),
      h('div', { className: 'ow-detail__body' }, body)
    );
  }

  /* ---- Dialog ---- */
  function Dialog(p) {
    return h('div', { className: cx('ow-backdrop', p.contained && 'ow-backdrop--contained') },
      h('div', { className: cx('ow-dialog', p.size === 'sm' && 'ow-dialog--sm'), role: 'dialog', 'aria-modal': 'true', 'aria-label': p.title },
        h('div', { className: 'ow-dialog__head' },
          h('div', null, h('div', { className: 'ow-dialog__title' }, p.title), p.description ? h('div', { className: 'ow-dialog__desc' }, p.description) : null),
          h(Button, { variant: 'ghost', size: 'sm', iconOnly: true, icon: 'x', 'aria-label': 'Close (esc)', onClick: p.onClose })),
        h('div', { className: 'ow-dialog__body' }, p.children),
        p.footer ? h('div', { className: 'ow-dialog__foot' }, p.footer) : null));
  }

  /* ---- Skeleton ---- */
  function Skeleton(p) {
    var kind = p.kind || 'card';
    var rows = [];
    for (var i = 0; i < (p.count || 1); i++) {
      rows.push(kind === 'row'
        ? h('div', { key: i, className: 'ow-skel-row' }, h('span', { className: 'ow-skel ow-skel--sq' }), h('span', { className: 'ow-skel', style: { width: '18%' } }), h('span', { className: 'ow-skel', style: { flex: 1 } }), h('span', { className: 'ow-skel', style: { width: '80px' } }), h('span', { className: 'ow-skel', style: { width: '40px' } }))
        : h('div', { key: i, className: 'ow-skel-card' },
            h('div', { className: 'ow-skel-row' }, h('span', { className: 'ow-skel ow-skel--sq' }), h('span', { className: 'ow-skel', style: { width: '30%' } })),
            h('span', { className: 'ow-skel', style: { width: '92%' } }), h('span', { className: 'ow-skel', style: { width: '64%' } }),
            h('div', { className: 'ow-skel-row' }, h('span', { className: 'ow-skel ow-skel--chip' }), h('span', { className: 'ow-skel ow-skel--chip' }))));
    }
    return h('div', { className: 'ow-skel-wrap', role: 'status', 'aria-label': p.label || 'Loading posts', 'aria-busy': 'true' }, rows);
  }

  window.Oppwire = {
    Button: Button, Kbd: Kbd, Icon: Icon, SourceGlyph: SourceGlyph, CategoryChip: CategoryChip, Tag: Tag,
    PriorityBars: PriorityBars, DeadlineChip: DeadlineChip, PostCard: PostCard, StatusPill: StatusPill,
    ProviderCard: ProviderCard, TextField: TextField, Switch: Switch, Banner: Banner, Toast: Toast, EmptyState: EmptyState,
    NavItem: NavItem, SegmentedControl: SegmentedControl, Tabs: Tabs, Select: Select, FilterChip: FilterChip, FeedTable: FeedTable,
    Tooltip: Tooltip, Slider: Slider, CalendarCell: CalendarCell, AgendaRow: AgendaRow, PairingCode: PairingCode, Stepper: Stepper, CommandPalette: CommandPalette,
    SourceRow: SourceRow, BrowserRow: BrowserRow, SyncIndicator: SyncIndicator, ChipInput: ChipInput, BoostRule: BoostRule, Checkbox: Checkbox,
    RadioGroup: RadioGroup, Textarea: Textarea, MediaStrip: MediaStrip, WhyRanked: WhyRanked, DetailPanel: DetailPanel, Dialog: Dialog, Skeleton: Skeleton
  };
})();
