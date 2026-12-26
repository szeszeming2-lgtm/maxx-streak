/* Maxx Streak rules: the daily pick, points, streaks, reminders. No screen code in here, so node can test it. */
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Core = m; })(typeof self !== 'undefined' ? self : this, function () {
  const POINT = 0.25;      // what one task earns
  const KEEP = 1;          // points in a day that keep the main streak
  const EACH = 3;          // tasks per area per day
  const EXTRA_ROUNDS = 2;  // then the app tells you to rest
  const DAY_ENDS = 4;      // a day runs until 4 AM, so a late night routine still counts
  const AREAS = ['skin', 'body', 'looks', 'study'];
  const p2 = n => String(n).padStart(2, '0'), area = id => String(id).split('-')[0];
  const isKey = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k);

  /* days are local calendar dates ("2026-12-25"), never 24-hour blocks, so clock changes can't break a streak */
  const ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return ymd(d); };
  const NUDGE = 180;       // minutes the study nudge stays up, so it never pushes studying over sleep
  const dayKey = d => d.getHours() < DAY_ENDS ? addDays(ymd(d), -1) : ymd(d);
  const weekday = k => toDate(k).getDay() || 7; // Monday 1 ... Sunday 7
  const lastDays = (k, n) => Array.from({ length: n }, (_, i) => addDays(k, i - n + 1));
  const partNow = d => { const h = d.getHours(); return h < DAY_ENDS || h >= 18 ? 3 : h < 12 ? 1 : 2; };

  const fresh = today => ({ v: 1, since: today, days: {}, note: {}, run: null, hideInstall: false, rem: [{ id: 'study', name: 'Study time', time: '19:00', days: [1, 2, 3, 4, 5, 6, 7], study: true, sent: null }] });
  /* make any saved or restored data safe to use; null when it isn't ours */
  function clean(raw, today) {
    if (!raw || typeof raw !== 'object' || raw.v !== 1 || !raw.days || typeof raw.days !== 'object') return null;
    const s = fresh(today), str = (x, n) => String(x == null ? '' : x).trim().slice(0, n), ids = x => [...new Set(Array.isArray(x) ? x : [])].filter(i => typeof i === 'string' && /^[\w-]{1,40}$/.test(i) && AREAS.includes(area(i)));
    for (const k of Object.keys(raw.days)) { const d = raw.days[k]; if (!isKey(k) || !d) continue; const done = ids(d.d), p = [...new Set([...ids(d.p), ...done])]; if (p.length) s.days[k] = { p, d: done, x: ids(d.x), b: Math.min(p.length, Math.max(0, Math.round(+d.b) || p.length)) }; }
    s.since = isKey(raw.since) ? raw.since : today; s.hideInstall = !!raw.hideInstall;
    if (raw.note && typeof raw.note === 'object') for (const k of Object.keys(raw.note)) if (isKey(k) && str(raw.note[k], 300)) s.note[k] = str(raw.note[k], 300);
    if (Array.isArray(raw.rem)) s.rem = raw.rem.filter(r => r && typeof r.id === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)).map(r => ({ id: r.id, name: str(r.name, 60) || 'Reminder', time: r.time,
      days: [...new Set((Array.isArray(r.days) ? r.days : []).filter(n => n >= 1 && n <= 7))].sort(), study: !!r.study, sent: r.sent && typeof r.sent === 'object' ? { time: str(r.sent.time, 5), days: str(r.sent.days, 7), name: str(r.sent.name, 60) } : null }));
    const r = raw.run; if (r && typeof r.id === 'string' && isKey(r.k) && r.step >= 0) s.run = { id: r.id, k: r.k, step: Math.round(r.step), end: +r.end || null, left: +r.left === -1 ? -1 : Math.max(0, +r.left || 0) };
    return s;
  }

  /* ---------- the daily pick ---------- */
  function rng(seed) { let x = 2166136261; for (const c of seed) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  /* morning to evening, with the four areas mixed so no area comes twice in a row when that can be helped */
  function order(tasks) {
    const out = []; for (const p of [1, 2, 3]) { const l = tasks.filter(t => t.p === p).sort((a, b) => (b.fix || 0) - (a.fix || 0));
      while (l.length) { const last = out.length ? area(out[out.length - 1].id) : '', left = a => l.filter(t => area(t.id) === a).length, ok = l.filter(t => area(t.id) !== last), t = (ok.length ? ok : l).reduce((a, b) => left(area(b.id)) > left(area(a.id)) ? b : a); out.push(t); l.splice(l.indexOf(t), 1); } }
    return out;
  }
  /* 12 tasks, 3 from each area: the daily basics plus ones you haven't had in the last few days */
  function plan(s, k, bank) {
    if (s.days[k]) return s.days[k];
    const r = rng('maxx' + k), recent = new Set([1, 2, 3].flatMap(n => (s.days[addDays(k, -n)] || { p: [] }).p)), pick = [];
    for (const a of AREAS) { const all = bank.filter(t => area(t.id) === a), fix = all.filter(t => t.fix), rest = shuffle(all.filter(t => !t.fix), r).sort((x, y) => recent.has(x.id) - recent.has(y.id)); pick.push(...fix, ...rest.slice(0, EACH - fix.length)); }
    const p = order(pick).map(t => t.id); return s.days[k] = { p, d: [], x: [], b: p.length };
  }
  /* 4 more, one from each area, once today's are done */
  const canExtra = (s, k) => { const d = s.days[k]; return !!d && d.d.length >= d.p.length && d.p.length < d.b + EXTRA_ROUNDS * AREAS.length; };
  function extra(s, k, bank) {
    if (!canExtra(s, k)) return []; const d = s.days[k], r = rng('more' + k + d.p.length), add = [];
    for (const a of AREAS) { const t = shuffle(bank.filter(t => area(t.id) === a && !t.fix && !t.am && !d.p.includes(t.id) && !d.x.includes(t.id)), r)[0]; if (t) add.push(t.id); }
    d.p.push(...add); return add;
  }
  /* swap a task you can't do for another from the same area, same part of the day if there is one */
  function swap(s, k, id, bank) {
    const d = s.days[k], i = d ? d.p.indexOf(id) : -1; if (i < 0 || d.d.includes(id)) return null;
    const was = bank.find(t => t.id === id) || { p: 2 }, l = shuffle(bank.filter(t => area(t.id) === area(id) && !d.p.includes(t.id) && !d.x.includes(t.id) && (!t.am || was.p === 1)), rng(k + id)).sort((a, b) => (a.p !== was.p) - (b.p !== was.p));
    if (!l.length) return null; d.x.push(id); d.p[i] = l[0].id; if (s.run && s.run.id === id) s.run = null; return l[0].id;
  }
  /* what to do next: evening tasks wait until 6 PM, morning-only ones drop out at 3 PM, and after 9 PM bedtime ones come first */
  function next(s, k, bank, date) {
    const d = s.days[k], now = partNow(date), late = now === 3 || date.getHours() >= 15, left = d.p.filter(id => !d.d.includes(id)), of = id => bank.find(t => t.id === id) || { p: 2 };
    const missed = left.filter(id => of(id).am && late), later = left.filter(id => !missed.includes(id) && now < 3 && of(id).p === 3 && d.p.indexOf(id) < d.b), ready = left.filter(id => !missed.includes(id) && !later.includes(id)), h = date.getHours();
    if (h >= 21 || h < DAY_ENDS) ready.sort((a, b) => (of(b).p === 3) - (of(a).p === 3)); // late: bedtime things first
    return { id: ready[0] || null, ready, later, missed };
  }

  /* ---------- points and streaks: always worked out from the ticks ---------- */
  function done(s, k, id) { const d = s.days[k]; if (!d || !d.p.includes(id) || d.d.includes(id)) return false; d.d.push(id); if (s.run && s.run.id === id) s.run = null; return true; }
  function undo(s, k, id) { const d = s.days[k]; if (!d || !d.d.includes(id)) return false; d.d = d.d.filter(x => x !== id); return true; }
  const isDone = (s, k, id) => !!s.days[k] && s.days[k].d.includes(id);
  const points = (s, k) => (s.days[k] ? s.days[k].d.length : 0) * POINT;
  const doneIn = (s, k, a) => s.days[k] ? s.days[k].d.filter(id => area(id) === a).length : 0;
  const givenIn = (s, k, a) => (s.days[k] ? s.days[k].p.filter(id => area(id) === a).length : 0) || EACH;
  const total = s => Object.keys(s.days).reduce((n, k) => n + points(s, k), 0);
  const kept = (s, k) => points(s, k) >= KEEP;
  /* today not being finished yet never breaks a streak: count back from yesterday until today is earned */
  function run(ok, today) { let k = ok(today) ? today : addDays(today, -1), n = 0; while (ok(k)) { n++; k = addDays(k, -1); } return n; }
  const streak = (s, today) => run(k => kept(s, k), today);
  const areaStreak = (s, a, today) => run(k => doneIn(s, k, a) > 0, today);
  function best(s) { let b = 0, n = 0, prev = null; for (const k of Object.keys(s.days).filter(x => kept(s, x)).sort()) { n = prev && addDays(prev, 1) === k ? n + 1 : 1; prev = k; b = Math.max(b, n); } return b; }

  /* ---------- reminders ---------- */
  const remSig = r => r.time + '|' + r.days.join('') + '|' + r.name;
  const remState = r => !r.sent ? 'new' : (r.sent.time + '|' + r.sent.days + '|' + r.sent.name) === remSig(r) ? 'sent' : 'changed';
  const remSent = r => { r.sent = { time: r.time, days: r.days.join(''), name: r.name }; };
  /* the study reminder that has passed today while no study task is done */
  function studyDue(s, date) {
    const k = dayKey(date), at = (date.getHours() + (date.getHours() < DAY_ENDS ? 24 : 0)) * 60 + date.getMinutes(), since = r => at - r.time.slice(0, 2) * 60 - r.time.slice(3); if (doneIn(s, k, 'study')) return null;
    return s.rem.filter(r => r.study && r.days.includes(weekday(k)) && r.time >= p2(DAY_ENDS) && since(r) >= 0 && since(r) < NUDGE).sort((a, b) => a.time < b.time ? 1 : -1)[0] || null;
  }
  let seq = 0; const newId = () => 'r' + Date.now().toString(36) + (seq++).toString(36);
  return { POINT, KEEP, EACH, AREAS, area, ymd, dayKey, toDate, addDays, weekday, lastDays, partNow, fresh, clean, plan, canExtra, extra, swap, next, done, undo, isDone, points, doneIn, givenIn, total, kept, streak, areaStreak, best, remState, remSent, studyDue, newId };
});
