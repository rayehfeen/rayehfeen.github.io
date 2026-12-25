// Deadlines as a calendar file that phones open on their own.
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
const safe = (s) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

/** Calendar lines may hold at most 75 bytes; an Arabic letter takes two. */
function fold(line) {
  const size = (s) => new TextEncoder().encode(s).length;
  const out = [];
  let part = '';
  for (const ch of line) {
    if (size(part + ch) > 74) { out.push(part); part = ' '; }
    part += ch;
  }
  return [...out, part].join('\r\n');
}

const dayOnly = (iso, add) => new Date(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) + add * 86400e3).toISOString().slice(0, 10).replace(/-/g, '');

/** @param items [{ id, title, at, allDay, url, note }] */
export function calendarFile(items, now = new Date()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//station//deadlines//AR', 'CALSCALE:GREGORIAN'];
  for (const it of items) {
    const end = new Date(it.at);
    const alarm = (before) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${safe(it.title)}`, `TRIGGER:-${before}`, 'END:VALARM'];
    // Their page gives a day but no hour: the whole day, never an hour of our own.
    const when = it.allDay ? [`DTSTART;VALUE=DATE:${dayOnly(it.at, 0)}`, `DTEND;VALUE=DATE:${dayOnly(it.at, 1)}`] : [`DTSTART:${stamp(new Date(end - 3600e3))}`, `DTEND:${stamp(end)}`];
    lines.push('BEGIN:VEVENT', `UID:${it.id}@station`, `DTSTAMP:${stamp(now)}`, ...when,
      `SUMMARY:${safe(it.title)}`, `DESCRIPTION:${safe([it.note, it.url].filter(Boolean).join('\n'))}`, `URL:${it.url}`, ...alarm('P7D'), ...alarm('P1D'), 'END:VEVENT');
  }
  return [...lines, 'END:VCALENDAR'].map(fold).join('\r\n');
}
