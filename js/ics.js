/* Turns a reminder into a calendar event with an alert. Used by the page, the offline worker and the tests. */
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.ICS = m; })(typeof self !== 'undefined' ? self : this, function () {
  const p2 = n => String(n).padStart(2, '0'), DAY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  const ymd = d => d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate());
  const esc = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
  function fold(line) { // calendar files allow 75 bytes a line
    let out = '', n = 0; for (const ch of line) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += ch; n += b; } return out;
  }
  /* first matching day whose time is still ahead */
  function first(time, days, now) {
    const [h, m] = time.split(':').map(Number);
    for (let i = 0; i < 8; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m); if (d > now && days.includes(d.getDay() || 7)) return d; }
    return null;
  }
  function build({ id, name, time, days }, now) {
    const a = first(time, days, now); if (!a) return null;
    const e = new Date(+a + 15 * 60000), at = d => ymd(d) + 'T' + p2(d.getHours()) + p2(d.getMinutes()) + '00'; // no time zone: rings at this clock time wherever you are
    const u = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Maxx Streak//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + String(id).replace(/[^\w-]/g, '') + '-' + time.replace(':', '') + days.join('') + '@maxx-streak', 'DTSTAMP:' + u,
      'SUMMARY:' + esc(name), 'DTSTART:' + at(a), 'DTEND:' + at(e), days.length === 7 ? 'RRULE:FREQ=DAILY' : 'RRULE:FREQ=WEEKLY;BYDAY=' + days.map(d => DAY[d - 1]).join(','), 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(name), 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }
  const url = r => 'reminder.ics?' + new URLSearchParams({ i: r.id, t: r.time, d: r.days.join(''), n: r.name });
  function fromUrl(u, now) {
    const q = new URL(u).searchParams, time = q.get('t') || '', days = [...new Set((q.get('d') || '').split('').map(Number))].filter(n => n >= 1 && n <= 7).sort();
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(time) && days.length ? build({ id: q.get('i') || 'r', name: (q.get('n') || 'Reminder').slice(0, 60), time, days }, now) : null;
  }
  return { build, url, fromUrl, first };
});
