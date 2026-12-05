/* AptiGen – core utilities: RNG, math helpers, MCQ builders, validation, SVG charts */
(function () {
  'use strict';
  const APQ = (window.APQ = window.APQ || {});
  APQ.GEN = {};

  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  APQ.slug = slug;
  APQ.reg = (cat, name, fns) => { APQ.GEN[cat + ':' + slug(name)] = fns; };

  /* ---------- Random helpers ---------- */
  const R = {
    int: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
    pick: (a) => a[Math.floor(Math.random() * a.length)],
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    sample: (a, n) => R.shuffle(a).slice(0, n),
    chance: (p) => Math.random() < p,
    until(gen, ok, max = 300) { for (let i = 0; i < max; i++) { const v = gen(); if (ok(v)) return v; } throw new Error('no-value'); },
  };
  const NM = ['Arun', 'Bala', 'Chetan', 'Deepak', 'Farhan', 'Gopal', 'Harish', 'Imran', 'Jatin', 'Karan', 'Manoj', 'Naveen', 'Omkar', 'Prakash', 'Rahul', 'Suresh', 'Tarun', 'Vikram', 'Yash', 'Zubin'];
  const NF = ['Anita', 'Bhavna', 'Chitra', 'Divya', 'Esha', 'Fatima', 'Gauri', 'Hema', 'Isha', 'Jaya', 'Kavya', 'Lata', 'Meera', 'Nisha', 'Pooja', 'Rekha', 'Sneha', 'Tanvi', 'Uma', 'Vidya'];
  R.male = (n) => R.sample(NM, n);
  R.female = (n) => R.sample(NF, n);
  R.people = (n) => R.sample(NM.concat(NF), n);

  /* ---------- Maths helpers ---------- */
  const M = {
    gcd: (a, b) => (b ? M.gcd(b, a % b) : Math.abs(a)),
    lcm: (a, b) => (a / M.gcd(a, b)) * b,
    gcdAll: (arr) => arr.reduce((a, b) => M.gcd(a, b)),
    lcmAll: (arr) => arr.reduce((a, b) => M.lcm(a, b)),
    fact: (n) => (n <= 1 ? 1 : n * M.fact(n - 1)),
    nPr: (n, r) => { let p = 1; for (let i = 0; i < r; i++) p *= n - i; return p; },
    nCr: (n, r) => { r = Math.min(r, n - r); let p = 1; for (let i = 1; i <= r; i++) p = (p * (n - r + i)) / i; return Math.round(p); },
    round: (x, d = 2) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d,
    isPrime: (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; },
    powmod: (b, e, m) => { let r = 1; b %= m; while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e >>= 1; } return r; },
    isNeat: (x, k = 1) => Math.abs(x * k - Math.round(x * k)) < 1e-9,
  };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = (n) => String(n).split('').map((c) => SUP[+c] ?? c).join('');
  const fmt = (n) => {
    if (typeof n === 'string') return n;
    const r = M.round(n, 2);
    return r.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  };
  const money = (n) => '₹' + fmt(n);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Object.assign(APQ, { R, M, sup, fmt, money, esc });

  /* ---------- Seeded randomness (daily challenge) ---------- */
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  APQ.withSeed = (seed, fn) => { const o = Math.random; Math.random = mulberry32(hashStr(seed)); try { return fn(); } finally { Math.random = o; } };

  /* ---------- MCQ builders ---------- */
  function numDistractors(ans, f, extra = []) {
    const isInt = Number.isInteger(ans);
    const mag = Math.max(Math.abs(ans), 1);
    const step = isInt ? Math.max(1, Math.round(mag * 0.1)) : Math.max(0.05, Math.round(mag * 10) / 100);
    const set = new Map();
    const add = (v) => {
      if (!isFinite(v)) return;
      v = isInt ? Math.round(v) : M.round(v, 2);
      if (ans >= 0 && v < 0) return;
      if (Math.abs(v - ans) < 1e-9) return;
      const k = f(v);
      if (k === f(ans) || set.has(k)) return;
      set.set(k, v);
    };
    extra.forEach(add);
    const cands = [ans + step, ans - step, ans * 2, ans / 2, ans + 2 * step, ans - 2 * step, ans * 1.1, ans * 0.9, ans + 3 * step, ans - 3 * step, ans * 1.5, ans + 5 * step];
    cands.sort((a, b) => Math.abs(a - ans) - Math.abs(b - ans));
    R.shuffle(cands.slice(0, 8)).forEach(add);
    let g = 0;
    while (set.size < 3 && g++ < 200) add(ans + R.int(-9, 9) * step + (isInt ? R.int(1, 3) : 0.5 * R.int(1, 3)));
    if (set.size < 3) throw new Error('dist');
    return [...set.values()].slice(0, 3);
  }
  /** Numeric MCQ: ans is a number computed by the generator */
  function mcq(o) {
    const f = o.f || fmt;
    const d = o.dist || numDistractors(o.ans, f, o.extra || []);
    const vals = R.shuffle([o.ans, ...d.slice(0, 3)]);
    const answer = vals.findIndex((v) => v === o.ans);
    return { q: o.q, options: vals.map(f), answer, explanation: o.explain, formula: o.formula || '', visual: o.visual || '', vtext: o.vtext || '', _num: o.ans };
  }
  /** Text MCQ: correct string + wrong strings */
  function tmcq(q, correct, wrongs, explain, formula, extra) {
    const w = [...new Set(wrongs.filter((x) => x !== correct))];
    if (w.length < 3) throw new Error('wrongs');
    const opts = R.shuffle([correct, ...w.slice(0, 3)]);
    return Object.assign({ q, options: opts, answer: opts.indexOf(correct), explanation: explain, formula: formula || '', visual: '', vtext: '' }, extra || {});
  }
  Object.assign(APQ, { mcq, tmcq, numDistractors });

  /** Pick an item of a bank [..., d] matching difficulty d (last element), else any */
  APQ.bankPick = (bank, d) => { const m = bank.filter((x) => x[x.length - 1] === d); return R.pick(m.length ? m : bank); };

  /* ---------- Validation ---------- */
  APQ.validate = function (q) {
    try {
      if (!q || (!q.q && !q.visual)) return false;
      if (!Array.isArray(q.options) || q.options.length !== 4) return false;
      const strs = q.options.map((o) => String(o).trim().toLowerCase());
      if (strs.some((s) => !s || s === 'nan' || s === 'undefined' || s === 'infinity') || q.options.some((o) => /NaN|undefined|Infinity/.test(String(o)))) return false;
      if (new Set(strs).size !== 4) return false;
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return false;
      if (!q.explanation || String(q.explanation).length < 8) return false;
      if (/NaN|undefined|Infinity/.test(q.q + q.explanation)) return false;
      if (q._num !== undefined && !isFinite(q._num)) return false;
      return true;
    } catch (e) { return false; }
  };

  /* ---------- SVG / HTML visual helpers ---------- */
  const V = {};
  V.table = (headers, rows, caption) =>
    `<div class="tbl-wrap"><table class="di-table">${caption ? `<caption>${esc(caption)}</caption>` : ''}<thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  V.tableText = (headers, rows) => headers.join(' | ') + '\n' + rows.map((r) => r.join(' | ')).join('\n');
  const niceMax = (m) => { const p = 10 ** Math.floor(Math.log10(m || 1)); const n = m / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
  V.bar = (labels, vals, title) => {
    const W = 420, H = 230, L = 40, B = 30, T = 28, mx = niceMax(Math.max(...vals)), bw = (W - L - 10) / vals.length;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(title || 'Bar graph')}"><text x="${W / 2}" y="16" class="ct" text-anchor="middle">${esc(title || '')}</text>`;
    for (let i = 0; i <= 4; i++) { const y = T + ((H - T - B) * i) / 4; s += `<line x1="${L}" x2="${W - 5}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 4}" y="${y + 3}" class="tick" text-anchor="end">${fmt(mx * (1 - i / 4))}</text>`; }
    vals.forEach((v, i) => { const h = ((H - T - B) * v) / mx, x = L + i * bw + bw * 0.18, y = H - B - h; s += `<rect x="${x}" y="${y}" width="${bw * 0.64}" height="${h}" rx="3" class="bar"/><text x="${x + bw * 0.32}" y="${y - 4}" class="val" text-anchor="middle">${fmt(v)}</text><text x="${x + bw * 0.32}" y="${H - 12}" class="tick" text-anchor="middle">${esc(labels[i])}</text>`; });
    return s + '</svg>';
  };
  V.line = (labels, series, title) => {
    const W = 420, H = 250, L = 40, B = 48, T = 28, all = series.flatMap((s) => s.vals), mx = niceMax(Math.max(...all)), n = labels.length, dx = (W - L - 20) / (n - 1);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(title || 'Line graph')}"><text x="${W / 2}" y="16" class="ct" text-anchor="middle">${esc(title || '')}</text>`;
    for (let i = 0; i <= 4; i++) { const y = T + ((H - T - B) * i) / 4; s += `<line x1="${L}" x2="${W - 10}" y1="${y}" y2="${y}" class="grid"/><text x="${L - 4}" y="${y + 3}" class="tick" text-anchor="end">${fmt(mx * (1 - i / 4))}</text>`; }
    labels.forEach((l, i) => { s += `<text x="${L + i * dx}" y="${H - B + 14}" class="tick" text-anchor="middle">${esc(l)}</text>`; });
    series.forEach((se, k) => {
      const pts = se.vals.map((v, i) => [L + i * dx, H - B - ((H - T - B) * v) / mx]);
      s += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" class="ln l${k}" stroke-width="2.5"/>`;
      pts.forEach((p, i) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="pt l${k}"/><text x="${p[0]}" y="${p[1] - 7 - (k ? -14 : 0)}" class="val" text-anchor="middle">${fmt(se.vals[i])}</text>`; });
      s += `<rect x="${L + k * 110}" y="${H - 16}" width="10" height="10" rx="2" class="sw l${k}"/><text x="${L + k * 110 + 14}" y="${H - 7}" class="tick">${esc(se.name)}</text>`;
    });
    return s + '</svg>';
  };
  V.pie = (labels, pcts, title) => {
    const cx = 110, cy = 120, r = 82; let a0 = -Math.PI / 2;
    let s = `<svg viewBox="0 0 400 240" class="chart" role="img" aria-label="${esc(title || 'Pie chart')}"><text x="200" y="16" class="ct" text-anchor="middle">${esc(title || '')}</text>`;
    pcts.forEach((p, i) => {
      const a1 = a0 + (p / 100) * 2 * Math.PI, x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      s += `<path d="M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${p > 50 ? 1 : 0} 1 ${x1},${y1} Z" class="sl s${i}" stroke-width="1.5"/>`;
      s += `<rect x="236" y="${48 + i * 28}" width="12" height="12" rx="2" class="sw s${i}"/><text x="254" y="${59 + i * 28}" class="tick" style="font-size:12px">${esc(labels[i])} – ${p}%</text>`;
      a0 = a1;
    });
    return s + '</svg>';
  };
  APQ.V = V;
})();
