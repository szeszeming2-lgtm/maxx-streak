/* Maxx Streak screens. Everything is saved on this device under "mxs.state" and nowhere else. */
(() => {
  const { AREA, BANK } = Tasks, KEY = 'mxs.state', CORNERS = ['looks', 'body', 'skin', 'study'];
  const $ = id => document.getElementById(id), view = $('view'), sheet = $('sheet'), player = $('player');
  const now = () => new Date(Date.now() + (window.__mxsShift || 0)); // tests can shift the clock
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let today = Core.dayKey(now()), S, tab = 'today', month = today.slice(0, 7), canSave = true;

  /* ---------- small helpers ---------- */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && typeof v !== 'string') e[k] = v; else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v); }
    e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
  }
  const svg = (box, html, cls, label) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="${box}"${cls ? ` class="${cls}"` : ''} ${label ? 'role="img"' : 'aria-hidden="true"'}>${html}</svg>`; const s = t.content.firstChild; if (label) s.setAttribute('aria-label', label); return s; };
  const I = {
    today: '<path d="M11 3v8H3a8 8 0 0 1 8-8zM13 3a8 8 0 0 1 8 8h-8zM3 13h8v8a8 8 0 0 1-8-8zM21 13a8 8 0 0 1-8 8v-8z"/>', bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', chart: '<path d="M4 20v-7M10 20V9M16 20V4M21 20H3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    tooth: '<path d="M7.5 3.5C5 3.5 4 5.5 4 8c0 2.500 1 3.500 1.500 6 .4 2.200.6 6.500 2.500 6.500S9.800 15 12 15s2.100 5.500 4 5.500 2.100-4.300 2.500-6.500C19 11.500 20 10.500 20 8c0-2.500-1-4.500-3.500-4.500-2 0-2.500 1-4.500 1s-2.500-1-4.500-1z"/>',
    person: '<circle cx="12" cy="4.500" r="2.300"/><path d="M12 9v7M12 10l-4 4M12 10l4 4M12 16l-2.500 5.500M12 16l2.500 5.500"/>', comb: '<path d="M3 8h18v3H3zM5 11v7M8.500 11v7M12 11v7M15.500 11v7M19 11v7"/>', drop: '<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3zM9 15a3 3 0 0 0 2.500 3"/>',
    scissors: '<circle cx="6" cy="6.500" r="2.700"/><circle cx="6" cy="17.500" r="2.700"/><path d="M8.300 8L20 17M8.300 16L20 7"/>', shirt: '<path d="M8.500 3.500L3 7l2 4 2.500-1v10.500h9V10l2.500 1 2-4-5.500-3.500a3.500 3.500 0 0 1-7 0z"/>', shoe: '<path d="M3 7v10.500h18V15c0-2-2-2.700-4.500-3.500S12 8.500 11 7c-2 1.700-5.500 1.700-8 0zM3 14.500h18M12.500 10.500l-1.500 1.500"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.700 2.400 2.500 4 2.500s3-.8 4-2.500M9 9.500v.1M15 9.500v.1"/>', bed: '<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-8v5M6.500 11.500v.1"/>', dumbbell: '<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>',
    glass: '<path d="M6 3.500h12l-1.500 17h-9zM6.700 10h10.600"/>', egg: '<path d="M12 3c3.500 0 6.500 5.500 6.500 10a6.500 6.500 0 0 1-13 0C5.500 8.500 8.500 3 12 3z"/><circle cx="12" cy="13.500" r="2.500"/>', stretch: '<circle cx="17" cy="6" r="2.200"/><path d="M14.500 9.500L8 13l-4 7M8 13l5 2.500V21M14.500 9.500L20 13"/>', stairs: '<path d="M3 20h4.500v-4.500H12V11h4.500V6.500H21"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>', moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>', phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
    timer: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5M12 2.500V6"/>', bulb: '<path d="M9 17c0-2-3-3.500-3-7.500a6 6 0 0 1 12 0c0 4-3 5.500-3 7.500zM9.500 20.500h5"/>', pencil: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500"/>', book: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
  };
  const icon = k => svg('0 0 24 24', I[k] || I.bulb, 'ic');
  const pt = n => n.toFixed(2), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const say = (k, o) => Core.toDate(k).toLocaleDateString('en', o), long = k => say(k, { weekday: 'long', month: 'long', day: 'numeric' });
  const clock = t => { const [H, M] = t.split(':').map(Number); return (H % 12 || 12) + ':' + String(M).padStart(2, '0') + (H < 12 ? ' AM' : ' PM'); };
  const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, howLong = s => s < 60 ? s + ' seconds' : plural(Math.round(s / 60), 'minute');
  let toastT; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); };
  const T = (id, k = today) => Tasks.get(id, Core.weekday(k)), D = () => Core.plan(S, today, BANK), nextUp = () => Core.next(S, today, BANK, now());

  /* ---------- saving ---------- */
  function load() {
    let raw = null, s = null; try { raw = localStorage.getItem(KEY); } catch (e) { canSave = false; }
    if (raw) { try { s = Core.clean(JSON.parse(raw), today); } catch (e) { } if (!s) { try { localStorage.setItem('mxs.broken', raw); } catch (e) { } setTimeout(() => toast('Your saved data couldn’t be read, so this is a fresh start. You can load a backup in Progress.'), 400); } }
    S = s || Core.fresh(today); D();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { if (canSave) toast('This phone isn’t letting the app save. Turn off Private Browsing or free up some space.'); canSave = false; } }
  addEventListener('storage', e => { if (e.key === KEY) { load(); closeAll(); draw(); } });

  /* ---------- Quad: four quarters, one band for each task ---------- */
  const Q = { looks: [-1, -1, 180], body: [1, -1, 270], skin: [-1, 1, 90], study: [1, 1, 0] }; // which quarter each area owns
  function band(a, r0, r1, c, gap) {
    const [sx, sy, deg] = Q[a], cx = c + sx * gap, cy = c + sy * gap, p = (r, t) => { const q = (deg + t) * Math.PI / 180; return (cx + r * Math.cos(q)).toFixed(2) + ' ' + (cy + r * Math.sin(q)).toFixed(2); };
    return r0 < .5 ? `M${cx} ${cy}L${p(r1, 0)}A${r1} ${r1} 0 0 1 ${p(r1, 90)}Z` : `M${p(r0, 0)}L${p(r1, 0)}A${r1} ${r1} 0 0 1 ${p(r1, 90)}L${p(r0, 90)}A${r0} ${r0} 0 0 0 ${p(r0, 0)}Z`;
  }
  const EYES = { sleepy: '<path class="ink" d="M136 153q8 7 16 0M168 153q8 7 16 0"/>', awake: '<circle class="dot" cx="145" cy="152" r="6.500"/><circle class="dot" cx="175" cy="152" r="6.500"/>', happy: '<path class="ink" d="M136 155q8-11 16 0M168 155q8-11 16 0"/>' };
  const MOUTH = { sleepy: '<path class="ink" d="M154 175h12"/>', awake: '<path class="ink" d="M149 171q11 10 22 0"/>', happy: '<path class="dot" d="M143 169h34a17 17 0 0 1-34 0z"/>' };
  function quad(pop) {
    const n = D().d.length, all = n >= D().p.length, mood = all || pop ? 'happy' : n ? 'awake' : 'sleepy'; let out = '';
    for (const a of CORNERS) { const of = Core.givenIn(S, today, a), got = Core.doneIn(S, today, a), step = 88 / of; for (let i = 0; i < of; i++) out += `<path data-a="${a}" class="band${i < got ? ' on' : ''}${pop === a && i === got - 1 ? ' pop' : ''}" d="${band(a, 58 + i * step + 3, 58 + (i + 1) * step - 3, 160, 7)}"/>`; }
    return h('div', { class: 'dial' + (all && pop ? ' full' : '') }, svg('0 0 320 320', `<g class="bands">${out}</g><g class="face"><circle class="skin" cx="160" cy="160" r="50"/><g class="eyes">${EYES[mood]}</g>${MOUTH[mood]}</g>`, '', `${n} of ${D().p.length} tasks done today`), CORNERS.map(a => h('span', { class: 'corner', 'data-a': a }, AREA[a])));
  }
  function mini(k) {
    let out = ''; for (const a of CORNERS) { const f = Math.min(1, Core.doneIn(S, k, a) / Core.givenIn(S, k, a)); out += `<path class="slot" d="${band(a, 0, 17, 20, 1)}"/>`; if (f) out += `<path class="fill" data-a="${a}" d="${band(a, 0, 4 + 13 * f, 20, 1)}"/>`; }
    return svg('0 0 40 40', out, 'mini', `${long(k)}: ${pt(Core.points(S, k))} points`);
  }
  const week = () => h('div', { class: 'week' }, Core.lastDays(today, 7).map(k => h('div', { class: k === today ? 'now' : '' }, mini(k), k === today ? 'Today' : say(k, { weekday: 'short' }))));

  /* ---------- today: Quad says what's next, then the path ---------- */
  function lines() {
    const d = D(), n = d.d.length, run = Core.streak(S, today), nx = nextUp(), due = Core.studyDue(S, now()), need = Core.KEEP / Core.POINT - n, left = pt((d.p.length - n) * Core.POINT) + ' points left today.';
    const study = due && [...nx.ready, ...nx.later].find(id => Core.area(id) === 'study');
    if (n >= d.p.length) return Core.canExtra(S, today) ? { t: 'All ' + n + ' done!', s: 'You earned ' + pt(n * Core.POINT) + ' points today.', more: true } : { t: 'That’s plenty for today.', s: 'Rest up. New tasks come tomorrow.' };
    if (study && Core.total(S)) return { t: 'It’s study time.', s: 'You planned to study at ' + clock(due.time) + '.', id: study };
    if (!nx.id && nx.later.length) return { t: 'That’s all for now.', s: plural(nx.later.length, 'more task') + ' for tonight.', id: nx.later[0], quiet: 'Do one early' };
    if (!nx.id) return { t: need > 0 ? 'Still time today.' : 'Nice going.', s: (nx.missed.length === 1 ? 'A morning task' : nx.missed.length + ' morning tasks') + ' slipped by. You can still do ' + (nx.missed.length === 1 ? 'it.' : 'them.'), id: nx.missed[0], quiet: 'Do it anyway' };
    if (!n) return { t: 'I picked ' + d.p.length + ' for you today.', s: run ? 'Do any 4 to make it ' + plural(run + 1, 'day') + '.' : 'Do any 4 to start your streak.', id: nx.id };
    return need > 0 ? { t: need + ' more to ' + (run ? 'keep' : 'start') + ' your streak.', s: left, id: nx.id } : { t: 'Streak safe.', s: left, id: nx.id };
  }
  function drawToday() {
    const l = lines(), t = l.id && T(l.id), run = Core.streak(S, today), ios = /iPhone|iPad|iPod/.test(navigator.userAgent), home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    return [
      ios && !home && !S.hideInstall && h('div', { class: 'bar' }, h('p', { class: 'small' }, 'Before you start: tap Share, then View More, then Add to Home Screen. Can’t see Share? Tap the small button beside the web address first. Then open the app from its new icon. Points you earn here in Safari don’t move over.'), h('button', { class: 'link small', onclick: () => { S.hideInstall = true; save(); draw(); } }, 'Hide')),
      h('header', { class: 'stats' }, h('p', { class: 'quiet small' }, h('span', { class: 'num', id: 'run', style: 'color:var(--chalk)' }, run), 'day streak'), h('p', { class: 'quiet small' }, h('span', { class: 'num', id: 'pts', style: 'color:var(--chalk)' }, pt(Core.points(S, today))), 'points today')),
      quad(), h('div', { class: 'say' }, h('h1', null, l.t), h('p', { class: 'quiet' }, l.s)),
      l.more ? h('button', { class: 'btn wide', id: 'more', onclick: more }, 'Give me 4 more') : t && h('button', { class: 'start', id: 'start', 'data-a': t.a, onclick: () => play(t.id) }, icon(t.i), h('span', null, h('b', null, l.quiet || (D().d.length ? 'Keep going' : 'Start')), t.n)),
      path(l.id),
    ];
  }
  const more = () => { if (rollover()) return; Core.extra(S, today, BANK); save(); draw(); closeAll(); const n = nextUp().id; if (n) play(n); };
  function path(cur) {
    const d = D(), W = Math.min(480, document.documentElement.clientWidth) - (innerWidth <= 350 ? 28 : 40), nx = nextUp(), NAMES = ['', 'Morning', 'Daytime', 'Evening', 'Extra']; let y = 0, part = 0, out = '', defs = '', prev = null; const kids = [];
    d.p.forEach((id, i) => {
      const t = T(id), p = i >= d.b ? 4 : t.p, right = i % 2 === 1, done = Core.isDone(S, today, id);
      if (p !== part) { part = p; if (i) y += 32; kids.push(h('li', { class: 'part' + (i && !right ? ' r' : ''), style: `top:${y}px` }, NAMES[p])); y += 48; }
      const x = right ? W - 40 : 40, cy = y + 40;
      if (prev) { const g = `g${i}`; if (prev.done) defs += `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${prev.x}" y1="${prev.y}" x2="${x}" y2="${cy}"><stop offset=".2" stop-color="var(--${prev.a})"/><stop offset=".9" stop-color="var(--${done ? t.a : prev.a})"/></linearGradient>`; const m = (cy - prev.y); out += `<path class="pipe"${prev.done ? ` style="stroke:url(#${g})"` : ''} d="M${prev.x} ${prev.y}C${prev.x} ${prev.y + m * .82} ${x} ${cy - m * .82} ${x} ${cy}"/>`; }
      prev = { x, y: cy, a: t.a, done };
      kids.push(h('li', null, h('button', { class: 'stop' + (right ? ' r' : '') + (done ? ' done' : id === cur ? ' now' : nx.missed.includes(id) ? ' missed' : ''), style: `top:${y}px`, 'data-a': t.a, 'data-id': id, onclick: () => done ? doneSheet(id) : play(id) }, h('span', { class: 'disc' }, icon(done ? 'check' : t.i)), h('span', null, t.n, h('small', null, done ? '+0.25 earned' : 'about ' + Tasks.minutes(t) + ' min')))));
      y += 128;
    });
    const s = svg(`0 0 ${W} ${y}`, `<defs>${defs}</defs>${out}`); s.setAttribute('width', W); s.setAttribute('height', y);
    return h('ol', { class: 'path', style: `height:${y - 40}px`, 'aria-label': 'Today’s tasks' }, s, kids);
  }

  /* ---------- doing a task, one step at a time ---------- */
  let audio, lock, playing = null; // playing: {id} or {won: id}
  const left = () => { const r = S.run; return !r ? 0 : r.end ? Math.max(0, r.end - now()) : r.left; };
  const wake = async () => { try { if (S.run && S.run.end && navigator.wakeLock && !document.hidden) lock = await navigator.wakeLock.request('screen'); } catch (e) { } }, unwake = () => { try { lock && lock.release(); } catch (e) { } lock = null; };
  const sound = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { } };
  function chime(notes) { if (!audio) return; try { notes.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .13; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55); }); } catch (e) { } }
  function show(dlg) { if (!dlg.open) dlg.showModal(); document.documentElement.classList.add('locked'); }
  const closeAll = () => { for (const d of [sheet, player]) if (d.open) d.close(); };
  for (const d of [sheet, player]) d.addEventListener('close', () => { if (d.open) return; if (d === player) playing = null; if (!sheet.open && !player.open) document.documentElement.classList.remove('locked'); });

  function play(id) {
    if (rollover()) return; sound(); if (Core.isDone(S, today, id)) return doneSheet(id);
    if (!S.run || S.run.id !== id || S.run.k !== today) { if (S.run && S.run.end) toast('Stopped the timer for “' + T(S.run.id).n + '”.'); unwake(); S.run = { id, k: today, step: 0, end: null, left: 0 }; save(); }
    playing = { id }; player.replaceChildren(); show(player); step(); beat();
  }
  function step(still) {
    const { id } = playing, t = T(id), r = S.run, n = t.steps.length, i = Math.min(r.step, n - 1), s = t.steps[i], last = i === n - 1, running = !!r.end, paused = !running && r.left > 0, over = r.left === -1, focus = document.activeElement && player.contains(document.activeElement);
    player.className = 'player'; player.dataset.a = t.a; player.setAttribute('aria-label', t.n);
    const go = () => goStep(i + 1), fin = () => finish(id), timed = s.sec && !over;
    const main = timed ? running ? ['Pause', () => { r.left = left(); r.end = null; unwake(); save(); step(true); }] : [paused ? 'Keep going' : 'Start ' + howLong(s.sec), () => { sound(); startClock(paused ? r.left : s.sec * 1000); step(true); }] : last ? ['Done, +0.25', fin] : ['Next', go];
    const planned = id === 'study-focus' && i === 0 && S.note[today], tomorrow = Core.addDays(today, 1);
    player.replaceChildren(h('div', { class: 'stage' },
      h('div', { class: 'hd' }, h('button', { class: 'x', 'aria-label': 'Close', onclick: () => { player.close(); draw(); beat(); } }, icon('x')), h('div', { class: 'marks', role: 'img', 'aria-label': `Step ${i + 1} of ${n}` }, t.steps.map((_, j) => h('i', { class: j < i || (j === i && !timed) ? 'on' : '' }))), i > 0 ? h('button', { class: 'x', 'aria-label': 'Back a step', onclick: () => goStep(i - 1) }, icon('prev')) : h('span', { class: 'x' })),
      h('p', { class: 'what' }, t.n),
      h('div', { class: 'mid' + (still ? '' : ' enter') + (s.fig ? ' withfig' : '') }, s.fig ? Figures.make(s.fig, { still: calm.matches, crop: true }).el : !s.sec && !(t.note && i === 0) && h('span', { class: 'pic' }, icon(t.i)), s.tag && h('p', { class: 'tag' }, s.tag), h('h2', { class: s.t.length > 62 ? 'long' : '', tabindex: '-1' }, s.t),
        planned && h('p', { class: 'plan' }, 'You planned: ' + planned),
        t.note && i === 0 && h('div', { class: 'field', style: 'margin-top:20px' }, h('textarea', { 'aria-label': 'What you’ll study tomorrow', maxLength: 300, value: S.note[tomorrow] || '', oninput: e => { const v = e.target.value; if (v.trim()) S.note[tomorrow] = v; else delete S.note[tomorrow]; save(); } })),
        s.sec ? h('div', { class: 'ring', role: 'timer' }, svg('0 0 200 200', '<circle cx="100" cy="100" r="90"/><circle cx="100" cy="100" r="90" pathLength="100" stroke-dasharray="100"/>'), h('span', { class: 'num' })) : null,
        !last && h('p', { class: 'then' }, 'Then: ' + t.steps[i + 1].t.replace(/[.:](\s.*)?$/, ''))),
      h('button', { class: 'big', id: 'main', onclick: main[1] }, main[0]),
      h('div', { class: 'under' }, timed && (i > 0 || running || paused) ? h('button', { class: 'link', id: 'skip', onclick: last ? fin : go }, last ? 'I’m done already' : 'Skip the timer') : null, i === 0 && !running && !paused ? [h('button', { class: 'link', id: 'already', onclick: fin }, 'I already did this'), h('button', { class: 'link', id: 'swap', onclick: () => swap(id) }, 'Swap this task')] : null)));
    ring(); if (!still || focus) player.querySelector(still ? '#main' : 'h2').focus({ preventScroll: true }); if (!still) player.scrollTop = 0;
  }
  function ring() { const e = player.querySelector('.ring'); if (!e || !playing || !S.run) return; const t = T(playing.id), sec = t.steps[S.run.step].sec, ms = S.run.left === -1 ? 0 : S.run.end || S.run.left ? left() : sec * 1000; e.querySelector('.num').textContent = mmss(ms); e.querySelectorAll('circle')[1].style.strokeDashoffset = 100 - ms / sec / 10; }
  function startClock(ms) { S.run.end = +now() + ms; S.run.left = ms; save(); wake(); }
  function goStep(i, auto) { const t = T(S.run.id); S.run.step = Math.max(0, Math.min(i, t.steps.length - 1)); S.run.end = null; S.run.left = 0; unwake(); if (auto && t.steps[S.run.step].sec) startClock(t.steps[S.run.step].sec * 1000); save(); if (playing && playing.id) step(); }
  function swap(id) {
    const n = Core.swap(S, today, id, BANK); if (!n) return toast('That’s every ' + AREA[Core.area(id)].toLowerCase() + ' task for today. Close this one and come back to it later.');
    save(); draw(); play(n); toast('Swapped. Here’s another one.');
  }
  function finish(id) {
    if (rollover()) return; const was = Core.kept(S, today); if (!Core.done(S, today, id)) return; unwake(); save(); chime([523, 659, 784]);
    const d = D(), t = T(id), n = d.d.length, all = n >= d.p.length, run = Core.streak(S, today), first = !was && Core.kept(S, today), nx = nextUp(), nt = nx.id && T(nx.id); playing = { won: id }; if (all) setTimeout(() => chime([523, 659, 784, 1047, 1319]), 500);
    player.className = 'player won'; player.dataset.a = t.a; const stop = () => { player.close(); draw(); scrollTo(0, 0); };
    player.replaceChildren(h('div', { class: 'stage' }, h('div', { class: 'mid', role: 'status' }, quad(t.a), h('p', { class: 'num plus' }, all ? pt(n * Core.POINT) : '+0.25'), h('h2', { tabindex: '-1' }, all ? 'All ' + n + ' done!' : first ? (run === 1 ? 'Your streak has started.' : plural(run, 'day') + ' in a row!') : 'That’s ' + pt(n * Core.POINT) + ' today.'),
      all ? h('p', { class: 'quiet', style: 'margin-top:8px' }, 'Every point earned. ' + (run > 1 ? plural(run, 'day') + ' in a row.' : '')) : !first && !was ? h('p', { class: 'quiet', style: 'margin-top:8px' }, 4 - n + ' more to ' + (run ? 'keep' : 'start') + ' your streak.') : null, (first || all) && week()),
      nt ? h('button', { class: 'big', id: 'main', 'data-a': nt.a, onclick: () => play(nt.id) }, 'Next: ' + nt.n) : all && Core.canExtra(S, today) ? h('button', { class: 'big', id: 'main', onclick: more }, 'Give me 4 more') : h('button', { class: 'big', id: 'main', onclick: stop }, 'Finish'),
      h('div', { class: 'under' }, nt || (all && Core.canExtra(S, today)) ? h('button', { class: 'link', id: 'stop', onclick: stop }, all ? 'Finish for today' : 'Stop for now') : null)));
    player.scrollTop = 0; player.querySelector('h2').focus({ preventScroll: true }); draw();
  }
  function beat() { // twice a second: timer, end of day, study nudge
    if (S.run && S.run.end) {
      const over = now() - S.run.end; if (over >= 0) { const t = T(S.run.id), i = S.run.step; chime([784, 1047]); if (i < t.steps.length - 1) goStep(i + 1, over < 3000); else { S.run.end = null; S.run.left = -1; unwake(); save(); if (playing && playing.id) step(true); } if (!player.open) toast(t.n + ': time’s up.'); }
      ring();
    }
    const m = $('mini'), t = S.run && S.run.end && T(S.run.id); if (!t) { if (m.firstChild) m.replaceChildren(); } else { if (m.dataset.id !== t.id || !m.firstChild) { m.dataset.id = t.id; m.replaceChildren(h('button', { 'data-a': t.a, onclick: () => play(t.id) }, h('span', null, t.n), h('span', { class: 'num' }))); } m.querySelector('.num').textContent = mmss(left()); }
    if (!rollover() && tab === 'today' && !player.open && !sheet.open) { const l = lines().t; if (l !== (view.querySelector('.say h1') || {}).textContent) draw(); }
  }
  /* iPhone keeps old pages alive for days, so check the date whenever the app comes back */
  function rollover() { const k = Core.dayKey(now()); if (k === today) return false; today = k; month = k.slice(0, 7); S.run = null; unwake(); D(); save(); closeAll(); draw(); scrollTo(0, 0); return true; }

  /* ---------- sheets ---------- */
  function openSheet(a, title, ...kids) { if (a) sheet.dataset.a = a; else delete sheet.dataset.a; sheet.setAttribute('aria-label', title); sheet.replaceChildren(h('div', { class: 'hd' }, h('h2', { tabindex: '-1', autofocus: true }, title), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => sheet.close() }, icon('x'))), ...kids); show(sheet); }
  sheet.addEventListener('click', e => { if (e.target === sheet) { const r = sheet.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) sheet.close(); } });
  function doneSheet(id) { const t = T(id); openSheet(t.a, t.n, h('p', null, 'Done today. You earned 0.25.'), h('div', { class: 'acts' }, h('button', { class: 'btn', id: 'undo', onclick: () => { Core.undo(S, today, id); save(); sheet.close(); draw(); toast('Undone. That took back 0.25.'); } }, 'Undo it'), h('button', { class: 'btn go', onclick: () => sheet.close() }, 'Keep it'))); }

  /* ---------- reminders ---------- */
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const PICKS = [{ name: 'Morning tasks', time: '07:30', a: 'skin' }, { name: 'Workout time', time: '17:00', a: 'body' }, { name: 'Second study session', time: '20:30', a: 'study' }, { name: 'Evening tasks', time: '21:30', a: 'looks' }];
  const redraw = () => { save(); const y = scrollY; draw(); scrollTo(0, y); };
  function remCard(r) {
    const st = Core.remState(r);
    return h('section', { class: 'card', 'data-a': r.study ? 'study' : (PICKS.find(p => p.name === r.name) || { a: 'looks' }).a, 'data-rem': r.id }, h('header', null, h('h2', null, r.name), r.id !== 'study' && h('button', { class: 'link small', onclick: () => { S.rem = S.rem.filter(x => x !== r); redraw(); toast(r.sent ? 'Removed here. Delete it in Calendar too.' : 'Reminder removed.'); } }, 'Remove')),
      h('div', { class: 'field' }, h('label', null, 'Rings at', h('input', { type: 'time', value: r.time, required: true, onchange: e => { if (/^\d\d:\d\d/.test(e.target.value)) r.time = e.target.value.slice(0, 5); redraw(); } }))),
      h('fieldset', null, h('legend', null, 'On these days'), h('div', { class: 'days' }, DAYS.map((d, i) => h('button', { type: 'button', 'aria-label': d, 'aria-pressed': String(r.days.includes(i + 1)), onclick: () => { const n = i + 1; r.days = (r.days.includes(n) ? r.days.filter(x => x !== n) : [...r.days, n]).sort(); redraw(); } }, d.slice(0, 'TS'.includes(d[0]) ? 2 : 1))))),
      st === 'changed' && h('p', { class: 'small', style: 'margin-bottom:14px' }, 'Calendar still has the old one. Open it there, tap Delete Event, then Delete All Future Events. After that, add this one.'),
      r.days.length ? h('a', { class: 'btn wide' + (st === 'sent' ? '' : ' go'), href: ICS.url(r), onclick: e => handOver(e, r) }, st === 'sent' ? 'Open it in Calendar again' : 'Add to Calendar') : h('p', { class: 'small' }, 'Pick at least one day.'),
      st === 'sent' && h('p', { class: 'quiet small note' }, 'Sent to Calendar. It rings once you’ve tapped Add To Calendar there.'),
      st === 'sent' && h('p', { class: 'quiet small note' }, 'Open the Calendar app once and tap Allow if it asks to send notifications. Without that, it stays silent.'));
  }
  function handOver(e, r) {
    if (!(navigator.serviceWorker && navigator.serviceWorker.controller)) { e.preventDefault(); const u = URL.createObjectURL(new Blob([ICS.build(r, now())], { type: 'text/calendar' })); h('a', { href: u, download: 'reminder.ics' }).click(); setTimeout(() => URL.revokeObjectURL(u), 60000); } // no offline worker: save the file instead
    Core.remSent(r); save(); setTimeout(() => { if (tab === 'reminders') redraw(); }, 900);
  }
  function drawReminders() {
    const rest = PICKS.filter(p => !S.rem.some(r => r.name === p.name));
    return [h('h1', null, 'Reminders'), h('p', { class: 'quiet' }, 'Your phone’s Calendar does the ringing, so it works offline and with this app closed.'), S.rem.map(remCard),
      rest.length > 0 && [h('h2', null, 'Add another'), h('div', { class: 'picks' }, rest.map(p => h('button', { onclick: () => { S.rem.push({ id: Core.newId(), name: p.name, time: p.time, days: [1, 2, 3, 4, 5, 6, 7], study: p.a === 'study', sent: null }); save(); draw(); view.querySelectorAll('.card')[S.rem.length - 1].scrollIntoView({ block: 'center' }); } }, p.name, h('small', null, clock(p.time)))))],
      h('p', { class: 'quiet small' }, 'No sound? In the Settings app, open Notifications, then Calendar, and turn on Allow Notifications and Sounds.')];
  }

  /* ---------- progress and backup ---------- */
  function drawProgress() {
    const [y, m] = month.split('-').map(Number), first = month + '-01', pad = new Date(y, m - 1, 1).getDay(), len = new Date(y, m, 0).getDate(), move = n => { month = Core.ymd(new Date(y, m - 1 + n, 1, 12)).slice(0, 7); redraw(); }, start = Object.keys(S.days).concat(S.since).sort()[0].slice(0, 7), total = Core.total(S), l30 = Core.lastDays(today, 30);
    return [h('h1', null, 'Progress'), h('div', { class: 'tally' }, [[pt(total), 'points so far'], [Core.streak(S, today), 'day streak'], [Core.best(S), 'best streak']].map(([n, w]) => h('div', null, h('span', { class: 'num' }, n), h('span', { class: 'quiet small' }, w)))),
      h('div', { class: 'month' }, h('button', { 'aria-label': 'Month before', disabled: month <= start, onclick: () => move(-1) }, icon('prev')), h('h2', null, say(first, { month: 'long', year: 'numeric' })), h('button', { 'aria-label': 'Month after', disabled: month >= today.slice(0, 7), onclick: () => move(1) }, icon('next'))),
      h('div', { class: 'cal' }, ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => h('span', { 'aria-hidden': 'true' }, d)), Array.from({ length: pad }, () => h('span')), Array.from({ length: len }, (_, i) => { const k = month + '-' + String(i + 1).padStart(2, '0'); return h('div', { class: k === today ? 'now' : k > today ? 'off' : '' }, mini(k), h('span', { 'aria-hidden': 'true' }, i + 1)); })),
      total === 0 && h('p', { class: 'quiet', style: 'margin-top:18px' }, 'Do a task today and its slice shows up here.'),
      h('h2', null, 'Each area'), h('ul', { class: 'lines' }, CORNERS.map(a => h('li', { 'data-a': a }, h('b', null, AREA[a]), h('span', null, plural(Core.areaStreak(S, a, today), 'day') + ' in a row'), h('span', { class: 'quiet small' }, plural(l30.filter(k => Core.doneIn(S, k, a)).length, 'day') + ' of the last 30')))),
      h('p', { class: 'quiet small', style: 'margin-top:16px' }, 'Your main streak needs 1 point a day, which is any 4 tasks. A day ends at 4 AM, so late nights still count.'),
      h('h2', null, 'Left out on purpose'), h('p', { class: 'quiet' }, 'Bone smashing, starving yourself, steroids and harsh acids. They do real damage and don’t give the look people promise. Sleep, food, training and sunscreen do the work.'),
      h('h2', null, 'Your data'), h('div', { class: 'stack' }, h('p', { class: 'quiet' }, 'It’s only on this phone. Deleting the app icon deletes it, so save a backup now and then.'), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: backup }, 'Save backup'), h('button', { class: 'btn', onclick: () => $('file').click() }, 'Load backup')), h('input', { type: 'file', id: 'file', hidden: true, 'aria-label': 'Backup file', onchange: pickBackup }), h('button', { class: 'link', onclick: eraseSheet }, 'Erase everything'), h('p', { class: 'quiet small' }, 'Version ' + (self.MXS_VERSION || 'dev')))];
  }
  async function backup() {
    const f = new File([JSON.stringify(S)], 'maxx-streak-backup-' + today + '.txt', { type: 'text/plain' });
    if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [f] }); toast('Backup saved.'); } catch (e) { if (e.name !== 'AbortError') toast('The backup didn’t save. Try again.'); } return; }
    const u = URL.createObjectURL(f); h('a', { href: u, download: f.name }).click(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast('Backup downloaded.');
  }
  function pickBackup(e) {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    f.text().then(t => { let s = null; try { s = Core.clean(JSON.parse(t), today); } catch (x) { } if (!s) return toast('That file isn’t a Maxx Streak backup. Pick the one named maxx-streak-backup.');
      openSheet(null, 'Load this backup?', h('p', null, 'It has ' + pt(Core.total(s)) + ' points. It replaces the ' + pt(Core.total(S)) + ' points on this phone.'), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => sheet.close() }, 'Keep mine'), h('button', { class: 'btn go', id: 'doLoad', onclick: () => { S = s; D(); save(); sheet.close(); draw(); toast('Backup loaded.'); } }, 'Load backup'))); });
  }
  const eraseSheet = () => openSheet(null, 'Erase everything?', h('p', null, 'This deletes your ' + pt(Core.total(S)) + ' points, streaks and reminders from this app. It can’t be undone.'), h('div', { class: 'acts' }, h('button', { class: 'btn', id: 'doErase', onclick: () => { try { localStorage.removeItem(KEY); localStorage.removeItem('mxs.broken'); } catch (e) { } S = Core.fresh(today); D(); unwake(); sheet.close(); go('today'); toast('Erased. Fresh start.'); } }, 'Erase everything'), h('button', { class: 'btn go', onclick: () => sheet.close() }, 'Keep it')));

  /* ---------- frame ---------- */
  const TABS = { today: ['Today', drawToday, 'today'], reminders: ['Reminders', drawReminders, 'bell'], progress: ['Progress', drawProgress, 'chart'] };
  let fresher = null; // a newer version, downloaded and waiting
  const updateBar = () => fresher && h('div', { class: 'bar', id: 'update' }, h('p', null, 'A new version is ready.'), h('button', { class: 'btn go', onclick: () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); fresher.postMessage('skip'); } }, 'Update now'));
  function draw() { view.replaceChildren(...[updateBar(), TABS[tab][1]()].flat(9).filter(Boolean)); for (const b of $('tabs').children) b.dataset.t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }
  function go(t) { tab = t; if (t === 'progress') month = today.slice(0, 7); draw(); scrollTo(0, 0); view.focus({ preventScroll: true }); beat(); }
  $('tabs').append(...Object.entries(TABS).map(([k, [n, , i]]) => h('button', { 'data-t': k, onclick: () => go(k) }, icon(i), n)));
  load(); save(); draw(); beat(); setInterval(beat, 500);
  const back = () => { if (!document.hidden) { beat(); wake(); } }; document.addEventListener('visibilitychange', back); addEventListener('pageshow', back); addEventListener('focus', back);
  let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; if (tab === 'today') redraw(); } });
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => { if (!w || !navigator.serviceWorker.controller) return; fresher = w; const y = scrollY; draw(); scrollTo(0, y); };
    if (reg.waiting) offer(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
  }).catch(() => { });
  window.MXS = { get S() { return S; }, get today() { return today; }, go, play, beat, draw, ready: true };
})();
