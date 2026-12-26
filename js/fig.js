/* Moving exercise figures, from Super One. Side view, facing right, 100x100 box, floor at y=90. */
self.Figures = (() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), h = (t, p) => { const e = document.createElement(t); e.className = p.class; e.innerHTML = p.html; return e; };
/* Stick figure: side view, facing right, 100×100 box, floor at y=90.
   A pose gives the hip, a point the shoulders lean toward, the hands and the feet (ankles).
   Elbows and knees are found by 2-bone IK, so hands and feet stay planted while the body moves. */
const Fig = (() => {
  const G = 90, T = 24, UA = 12, FA = 12, TH = 15, SH = 15, HR = 5.5;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = v => Math.hypot(v[0], v[1]) || 0.001;
  function ik(A, P, l1, l2, s) {
    const v = sub(P, A), d = len(v), dd = clamp(d, Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.05), base = Math.atan2(v[1], v[0]);
    const a = Math.acos(clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1)), j = base + s * a;
    return [[A[0] + l1 * Math.cos(j), A[1] + l1 * Math.sin(j)], [A[0] + dd * Math.cos(base), A[1] + dd * Math.sin(base)]];
  }
  const two = x => x.length > 1 ? x : [x[0], x[0]], bend = (b, i, d) => b == null ? d : Array.isArray(b) ? b[i] : b;
  const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function mix(A, B, t) {
    const a2 = two(A.a), b2 = two(B.a), f2 = two(A.f), g2 = two(B.f), S = t < 0.5 ? A : B;
    return { h: lerpP(A.h, B.h, t), s: lerpP(A.s, B.s, t), a: [lerpP(a2[0], b2[0], t), lerpP(a2[1], b2[1], t)], f: [lerpP(f2[0], g2[0], t), lerpP(f2[1], g2[1], t)], eb: S.eb, kb: S.kb, toe: S.toe };
  }
  // where every joint is for a pose
  function solve(p) {
    const hip = p.h, dv = sub(p.s, hip), dl = len(dv), u = [dv[0] / dl, dv[1] / dl], sh = [hip[0] + u[0] * T, hip[1] + u[1] * T];
    let head = [sh[0] + u[0] * (HR + 2), sh[1] + u[1] * (HR + 2)]; head[1] = Math.min(head[1], G - HR - 0.5);
    const arms = two(p.a).map((t, i) => { const [el, ha] = ik(sh, t, UA, FA, bend(p.eb, i, 1)); return [sh, el, ha]; });
    const legs = two(p.f).map((t, i) => {
      const [kn, an] = ik(hip, t, TH, SH, bend(p.kb, i, -1)); let toe;
      if (p.toe) toe = [an[0] + p.toe[0], an[1] + p.toe[1]];
      else { const dy = G - an[1]; toe = dy < 0.6 ? [an[0] + 5, G] : dy < 5 ? [an[0] + Math.sqrt(25 - dy * dy), G] : [an[0] + 4, an[1] + 2]; }
      return [hip, kn, an, toe];
    });
    return { hip, sh, head, arms, legs };
  }
  const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  function propSvg(list) {
    return (list || []).map(([k, ...v]) => k === 'c' ? '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="' + v[2] + '" fill="none" stroke="var(--fig-prop-dark)" stroke-width="2"/>' : k === 'r' ? '<rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '" rx="1.5" fill="var(--fig-prop)"/>'
      : '<line x1="' + v[0] + '" y1="' + v[1] + '" x2="' + v[2] + '" y2="' + v[3] + '" stroke="var(--fig-prop' + (v[4] > 2.5 ? '-dark' : '') + ')" stroke-width="' + (v[4] || 2) + '" stroke-linecap="round"/>').join('');
  }
  const ease = t => t * t * (3 - 2 * t);
  // make a figure. anim = key in ANIMS. Returns {el, stop}
  // the part of the 100×100 box the figure and its props really use, so low moves aren't tiny
  function box(A) {
    let y0 = G; for (const p of A.k) { const j = solve(p); y0 = Math.min(y0, j.head[1] - HR, ...j.arms.flat().map(q => q[1]), ...j.legs.flat().map(q => q[1])); }
    for (const [k, ...v] of A.p || []) y0 = Math.min(y0, k === 'r' ? v[1] : Math.min(v[1], v[3]));
    y0 = clamp(Math.floor(y0 - 6), 0, 58); return '0 ' + y0 + ' 100 ' + (96 - y0);
  }
  function make(anim, { still = false, cls = 'fig', tempo, crop = false } = {}) {
    const A = ANIMS[anim] || ANIMS.stand, K = A.k, D = tempo || A.d || K.map(() => 1);
    const svg = h('div', { class: cls, html: '<svg viewBox="0 0 100 100" aria-hidden="true"><line x1="2" y1="' + (G + 0.8) + '" x2="98" y2="' + (G + 0.8) + '" stroke="var(--fig-floor)" stroke-width="1.6" stroke-linecap="round"/>' + propSvg(A.p) +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline class="lf" stroke="var(--fig-far)" stroke-width="3.4"/><polyline class="af" stroke="var(--fig-far)" stroke-width="3.2"/><polyline class="tr" stroke="var(--fig-ink)" stroke-width="4.2"/><polyline class="ln" stroke="var(--fig-ink)" stroke-width="3.6"/><polyline class="an" stroke="var(--fig-ink)" stroke-width="3.4"/></g><circle class="hd" r="' + HR + '" fill="var(--fig-ink)"/></svg>' });
    if (crop) svg.firstChild.setAttribute('viewBox', A.box || (A.box = box(A)));
    const q = s => svg.querySelector(s), lf = q('.lf'), af = q('.af'), tr = q('.tr'), ln = q('.ln'), an = q('.an'), hd = q('.hd');
    const draw = p => { const j = solve(p); lf.setAttribute('points', pts(j.legs[1])); af.setAttribute('points', pts(j.arms[1])); tr.setAttribute('points', pts([j.hip, j.sh])); ln.setAttribute('points', pts(j.legs[0])); an.setAttribute('points', pts(j.arms[0])); hd.setAttribute('cx', j.head[0].toFixed(1)); hd.setAttribute('cy', j.head[1].toFixed(1)); };
    const total = D.reduce((a, b) => a + b, 0) * 1000; let raf = 0, t0 = performance.now(), on = !still && K.length > 1;
    const frame = now => {
      if (!svg.isConnected && now - t0 > 2000) { on = false; return; }
      let t = (now - t0) % total, i = 0; while (t > D[i] * 1000 && i < K.length - 1) { t -= D[i] * 1000; i++; }
      draw(mix(K[i], K[(i + 1) % K.length], ease(clamp(t / (D[i] * 1000), 0, 1)))); if (on) raf = requestAnimationFrame(frame);
    };
    draw(K[still && A.show != null ? A.show : 0]); if (on) raf = requestAnimationFrame(frame);
    return { el: svg, stop() { on = false; cancelAnimationFrame(raf); } };
  }
  return { make, solve, G };
})();
// props: ['l', x1,y1,x2,y2,width] line, ['r', x,y,w,h] box
const BAR = [['l', 28, 10, 28, 90, 1.6], ['l', 72, 10, 72, 90, 1.6], ['l', 22, 10, 78, 10, 3.2]];
const STAND = { h: [50, 60], s: [50, 36], a: [[52, 59], [49, 59]], f: [[52, 90], [49, 90]] };
const PUSH_UP = { h: [49.7, 75.6], s: [71.9, 66.5], a: [[73, 90]], f: [[22, 87]] }, PUSH_DOWN = { h: [51.9, 84.1], s: [75.8, 81.8], a: [[73, 90]], f: [[22, 87]] };
const SQUAT_LOW = { h: [38, 74], s: [50, 53], a: [[73, 50], [72, 52]], f: [[52, 90], [50, 90]] };
const HANG = { h: [50, 58], s: [51, 34], a: [[53, 10], [50, 10]], f: [[40, 80], [42, 81]], eb: 1 };
const ANIMS = {
  stand: { k: [STAND] },
  squat: { k: [{ h: [50, 60], s: [51, 36], a: [[75, 38], [74, 40]], f: [[52, 90], [50, 90]] }, SQUAT_LOW], d: [1.1, 1.1] },
  jumpsquat: { k: [SQUAT_LOW, { h: [50, 50], s: [51, 26], a: [[54, 2], [51, 2]], f: [[52, 80], [50, 80]] }], d: [0.45, 0.65] },
  lunge: { k: [{ h: [50, 60], s: [50, 36], a: [[52, 59]], f: [[52, 90], [49, 90]] }, { h: [48, 73], s: [48, 49], a: [[51, 72]], f: [[66, 90], [30, 90]] }], d: [1.1, 1.1] },
  calf: { k: [STAND, { h: [50, 56], s: [50, 32], a: [[52, 55], [49, 55]], f: [[52, 86], [49, 86]] }], d: [0.9, 1.1] },
  bridge: { k: [{ h: [46, 85], s: [22, 85], a: [[46.2, 88]], f: [[64, 90]] }, { h: [44, 71], s: [22, 85], a: [[46.2, 88]], f: [[64, 90]] }], d: [1.1, 1.1] },
  wallsit: { p: [['r', 18, 20, 13, 70], ['l', 31, 20, 31, 90, 1.4]], k: [{ h: [37, 72], s: [36, 48], a: [[50, 71]], f: [[54, 90], [52, 90]] }, { h: [37, 72.6], s: [36.3, 48.5], a: [[50, 71.5]], f: [[54, 90], [52, 90]] }], d: [1.6, 1.6] },
  pushup: { k: [PUSH_UP, PUSH_DOWN], d: [1.1, 1] },
  kneepush: { k: [{ h: [52, 79], s: [72, 65.8], a: [[72, 90]], f: [[30, 79]], toe: [3, -2] }, { h: [55, 86], s: [78.3, 80.2], a: [[72, 90]], f: [[30, 79]], toe: [3, -2] }], d: [1.1, 1] },
  wallpush: { p: [['r', 81, 8, 17, 82], ['l', 81, 8, 81, 90, 1.4]], k: [{ h: [50, 61.7], s: [58, 39], a: [[81, 37], [81, 39]], f: [[40, 90]] }, { h: [54.9, 64], s: [66.8, 43.2], a: [[81, 37], [81, 39]], f: [[40, 90]] }], d: [1.1, 1] },
  inclinepush: { p: [['r', 62, 73, 24, 3], ['l', 64, 76, 64, 90, 1.6], ['l', 84, 76, 84, 90, 1.6]], k: [{ h: [51.2, 66.1], s: [68, 49], a: [[68, 73]], f: [[30.2, 87.5]] }, { h: [56.7, 73.4], s: [77.9, 62.1], a: [[68, 73]], f: [[30.2, 87.5]] }], d: [1.1, 1] },
  pike: { k: [{ h: [34, 58.5], s: [52, 74], a: [[70, 90]], f: [[30, 88]] }, { h: [42, 62], s: [62, 78], a: [[70, 90]], f: [[30, 88]] }], d: [1.2, 1.1] },
  benchdip: { p: [['r', 26, 70, 20, 3], ['l', 28, 73, 28, 90, 1.6], ['l', 44, 73, 44, 90, 1.6]], k: [{ h: [48, 70], s: [46, 46], a: [[44, 70]], f: [[68, 90]] }, { h: [49, 82], s: [47, 58], a: [[44, 70]], f: [[68, 90]] }], d: [1.1, 1.1] },
  dip: { p: [['l', 38, 64, 38, 90, 1.6], ['l', 64, 64, 64, 90, 1.6], ['l', 34, 63.5, 68, 63.5, 3.2]], k: [{ h: [50, 62], s: [51, 38], a: [[52, 62], [50, 62]], f: [[40, 84], [42, 85]] }, { h: [47, 74], s: [53, 51], a: [[52, 62], [50, 62]], f: [[38, 88], [40, 88]] }], d: [1.1, 1.2] },
  hang: { p: BAR, k: [HANG, Object.assign({}, HANG, { h: [50.4, 58.4], f: [[40.6, 80.4], [42.5, 81.4]] })], d: [1.6, 1.6] },
  scap: { p: BAR, k: [HANG, { h: [50, 55], s: [51, 31], a: [[53, 10], [50, 10]], f: [[40, 77], [42, 78]], eb: 1 }], d: [0.9, 1] },
  pullup: { p: BAR, k: [HANG, { h: [48, 39], s: [48, 15], a: [[56, 10], [53, 10]], f: [[38, 61], [40, 62]], eb: 1 }], d: [1.1, 1.3] },
  hangknee: { p: BAR, k: [Object.assign({}, HANG, { f: [[51, 87], [49, 87]] }), Object.assign({}, HANG, { f: [[60, 62], [58, 63]] })], d: [1, 1.1] },
  row: { p: [['l', 82, 55, 82, 90, 1.6], ['l', 58, 55, 86, 55, 3.2]], k: [{ h: [53.4, 81.9], s: [77, 77], a: [[70, 55], [68, 55]], f: [[24, 88]], eb: -1 }, { h: [50.3, 73.5], s: [71, 62], a: [[70, 55], [68, 55]], f: [[24, 88]], eb: -1 }], d: [1, 1.2] },
  plank: { k: [{ h: [42.5, 81.4], s: [66, 77], a: [[78, 89]], f: [[13, 87]] }, { h: [42.5, 82], s: [66, 77.2], a: [[78, 89]], f: [[13, 87]] }], d: [1.6, 1.6] },
  hollow: { k: [{ h: [50, 88], s: [28, 82], a: [[4, 75]], f: [[79, 80]], toe: [4, -1] }, { h: [50, 88], s: [28, 81], a: [[4, 73.5]], f: [[79, 78.6]], toe: [4, -1] }], d: [1.6, 1.6] },
  legraise: { k: [{ h: [50, 87], s: [26, 87], a: [[50, 88.6]], f: [[80, 88]], toe: [4, -2] }, { h: [50, 87], s: [26, 87], a: [[50, 88.6]], f: [[52, 57]], toe: [4, -1] }], d: [1.2, 1.6] },
  superman: { k: [{ h: [48, 87], s: [72, 85], a: [[94, 79]], f: [[20, 82]], toe: [-4, 1] }, { h: [48, 87], s: [72, 84], a: [[94, 76]], f: [[20, 79]], toe: [-4, 1] }], d: [1.3, 1.3] },
  lsit: { p: [['l', 44, 81, 44, 90, 1.6], ['l', 56, 81, 56, 90, 1.6], ['l', 41, 80.5, 59, 80.5, 3.2]], k: [{ h: [49, 80], s: [50, 56], a: [[51, 80], [49, 80]], f: [[60, 82]], toe: [4, 0] }, { h: [49, 79.5], s: [50, 55.6], a: [[51, 80], [49, 80]], f: [[60, 81]], toe: [4, 0] }], d: [1.5, 1.5] },
  handstand: { p: [['r', 61, 2, 37, 88], ['l', 61, 2, 61, 90, 1.4]], k: [{ h: [55, 42], s: [54, 66], a: [[54, 90], [52, 90]], f: [[57, 12]], toe: [3, -3] }, { h: [55.4, 42], s: [54.2, 66], a: [[54, 90], [52, 90]], f: [[57.5, 12]], toe: [3, -3] }], d: [1.4, 1.4] },
  climber: { k: [{ h: [49.7, 75.6], s: [71.9, 66.5], a: [[73, 90]], f: [[52, 84], [22, 87]] }, { h: [49.7, 75.6], s: [71.9, 66.5], a: [[73, 90]], f: [[22, 87], [52, 84]] }], d: [0.38, 0.38] },
  highknee: { k: [{ h: [50, 59], s: [51, 35], a: [[43, 55], [63, 44]], f: [[56, 73], [51, 89]] }, { h: [50, 59], s: [51, 35], a: [[63, 44], [43, 55]], f: [[51, 89], [56, 73]] }], d: [0.34, 0.34] },
  armcircle: { k: [0, 45, 90, 135, 180, 225, 270, 315].map(g => { const r = g * Math.PI / 180, x = 50 + 24 * Math.cos(r), y = 36 + 24 * Math.sin(r); return { h: [50, 60], s: [50, 36], a: [[x, y], [x - 1, y]], f: [[52, 90], [49, 90]] }; }), d: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3] },
  burpee: { k: [STAND, { h: [38, 76], s: [57, 64], a: [[62, 88], [60, 88]], f: [[52, 90], [50, 90]] }, PUSH_UP, { h: [38, 76], s: [57, 64], a: [[62, 88], [60, 88]], f: [[52, 90], [50, 90]] }, STAND, { h: [50, 50], s: [51, 26], a: [[54, 2], [51, 2]], f: [[52, 80], [50, 80]] }], d: [0.5, 0.45, 0.5, 0.45, 0.35, 0.45] },
};
Object.assign(ANIMS, {
  squathold: { k: [SQUAT_LOW, { h: [38, 74.6], s: [50, 53.6], a: [[73, 50.6], [72, 52.6]], f: [[52, 90], [50, 90]] }], d: [1.6, 1.6] },
  sidehold: { k: [{ h: [46, 74], s: [68, 66], a: [[72, 89], [66, 44]], f: [[18, 88]] }, { h: [46, 74.8], s: [68, 66.8], a: [[72, 89], [66, 44.6]], f: [[18, 88]] }], d: [1.6, 1.6] },
  kneellunge: { k: [{ h: [46, 72], s: [46, 48], a: [[58, 68]], f: [[64, 90], [22, 88]] }, { h: [50, 74], s: [50, 50], a: [[62, 70]], f: [[64, 90], [22, 88]] }], d: [1.8, 1.8] },
  fold: { k: [{ h: [46, 61], s: [66, 70], a: [[64, 82]], f: [[52, 90], [50, 90]] }, { h: [45, 61], s: [62, 76], a: [[60, 88]], f: [[52, 90], [50, 90]] }], d: [1.8, 1.8] },
  child: { k: [{ h: [34, 77], s: [57, 83], a: [[82, 89]], f: [[28, 88]], toe: [-4, 1] }, { h: [33.4, 77.6], s: [56, 84], a: [[81, 89]], f: [[28, 88]], toe: [-4, 1] }], d: [1.8, 1.8] },
  curl: { p: [], k: [STAND, { h: [50, 60], s: [50, 36], a: [[60, 42], [58, 42]], f: [[52, 90], [49, 90]] }], d: [1, 1.1] },
  bentrow: { k: [{ h: [40, 62], s: [60, 50], a: [[60, 74], [58, 74]], f: [[50, 90], [47, 90]] }, { h: [40, 62], s: [60, 50], a: [[50, 60], [48, 60]], f: [[50, 90], [47, 90]] }], d: [0.9, 1.1] },
});
  return { make: Fig.make, ANIMS };
})();
