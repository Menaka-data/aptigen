/* AptiGen – Data Interpretation generators (tables, bar, pie, line, caselet, missing data, mixed) */
(function () {
  'use strict';
  const { R, M, mcq, tmcq, reg, fmt, money, V } = window.APQ;
  const Hd = (f) => { f.min = 1; return f; };
  const Xd = (f) => { f.min = 2; return f; };
  const YEARS = [2019, 2020, 2021, 2022, 2023];
  const pct = (v) => fmt(v) + '%';
  const COMP = ['A', 'B', 'C', 'D', 'E', 'F'];
  const ratioStr = (a, b) => { const g = M.gcd(a, b); return `${a / g} : ${b / g}`; };

  /* ----- Table interpretation ----- */
  function tableData(nr = 5, nc = 4, lo = 20, hi = 90) {
    const years = YEARS.slice(0, nc), rows = COMP.slice(0, nr).map((c) => [`Company ${c}`, ...years.map(() => R.int(lo, hi) * 10)]);
    return { years, rows, html: V.table(['Production (units)', ...years], rows.map((r) => r.map((x, i) => (i ? x.toLocaleString('en-IN') : x))), 'Annual production of five companies (in units)'), text: V.tableText(['Company', ...years], rows) };
  }
  const tblQ = (tb, o) => Object.assign(o, { visual: tb.html, vtext: tb.text });
  function pctPair(tb) { // find a neat % change between two cells of same row
    const cand = []; tb.rows.forEach((r, ri) => { for (let i = 1; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const p = ((r[j] - r[i]) / r[i]) * 100; if (M.isNeat(p, 4) && Math.abs(p) > 0) cand.push([ri, i, j, M.round(p)]); } });
    return cand.length ? R.pick(cand) : null;
  }
  reg('di', 'Table Interpretation', [
    (d) => { const tb = tableData(), ri = R.int(0, 4), yi = R.int(1, 4), t = R.int(0, 2);
      if (t === 0) { const s = tb.rows[ri].slice(1).reduce((a, b) => a + b); return mcq(tblQ(tb, { q: `What is the total production of ${tb.rows[ri][0]} over the years ${tb.years[0]}–${tb.years[3]}?`, ans: s, explain: `Add the row: ${tb.rows[ri].slice(1).join(' + ')} = ${fmt(s)}.`, formula: 'Total = sum of the values' })); }
      if (t === 1) { const [a, b] = R.sample([0, 1, 2, 3, 4], 2); return mcq(tblQ(tb, { q: `By how many units did ${tb.rows[a][0]}'s production exceed ${tb.rows[b][0]}'s in ${tb.years[yi - 1]}?`, ans: Math.abs(tb.rows[a][yi] - tb.rows[b][yi]), explain: `|${tb.rows[a][yi]} − ${tb.rows[b][yi]}| = ${Math.abs(tb.rows[a][yi] - tb.rows[b][yi])}.`, formula: 'Difference = larger − smaller' })); }
      const vals = tb.rows.map((r) => r[yi]), mx = Math.max(...vals), w = tb.rows[vals.indexOf(mx)][0]; if (vals.filter((v) => v === mx).length > 1) throw new Error('tie');
      return tmcq(`Which company had the highest production in ${tb.years[yi - 1]}?`, w, tb.rows.map((r) => r[0]).filter((x) => x !== w), `In ${tb.years[yi - 1]} the highest value is ${fmt(mx)}, produced by ${w}.`, 'Compare the column', { visual: tb.html, vtext: tb.text }); },
    (d) => { const tb = tableData(), t = R.int(0, 2);
      if (t === 0) { const ri = R.int(0, 4), s = tb.rows[ri].slice(1).reduce((a, b) => a + b); if (s % 4) throw new Error('n'); return mcq(tblQ(tb, { q: `What is the average annual production of ${tb.rows[ri][0]}?`, ans: s / 4, explain: `Average = ${fmt(s)}/4 = ${fmt(s / 4)}.`, formula: 'Average = Total ÷ Number of years' })); }
      if (t === 1) { const pp = pctPair(tb); if (!pp) throw new Error('p'); const [ri, i, j, p] = pp; return mcq(tblQ(tb, { q: `What is the percentage ${p >= 0 ? 'increase' : 'decrease'} in the production of ${tb.rows[ri][0]} from ${tb.years[i - 1]} to ${tb.years[j - 1]}?`, ans: Math.abs(p), f: pct, explain: `Change = ${tb.rows[ri][j]} − ${tb.rows[ri][i]} = ${tb.rows[ri][j] - tb.rows[ri][i]}. % = (${Math.abs(tb.rows[ri][j] - tb.rows[ri][i])}/${tb.rows[ri][i]}) × 100 = ${fmt(Math.abs(p))}%.`, formula: '% change = (Change/Original) × 100' })); }
      const [a, b] = R.sample([0, 1, 2, 3, 4], 2), yi = R.int(1, 4), x = tb.rows[a][yi], y = tb.rows[b][yi]; const ans = M.round((x / y) * 100); return mcq(tblQ(tb, { q: `${tb.rows[a][0]}'s production in ${tb.years[yi - 1]} is what percent of ${tb.rows[b][0]}'s production that year?`, ans, f: pct, explain: `(${x}/${y}) × 100 = ${fmt(ans)}%.`, formula: '(Part/Whole) × 100' })); },
    Hd((d) => { const tb = tableData(), [a, b, c, e] = R.sample([0, 1, 2, 3, 4], 4), y1 = R.int(1, 4), y2 = R.int(1, 4), s1 = tb.rows[a][y1] + tb.rows[b][y1], s2 = tb.rows[c][y2] + tb.rows[e][y2], ans = M.round((s1 / s2) * 100);
      return mcq(tblQ(tb, { q: `The combined production of ${tb.rows[a][0]} and ${tb.rows[b][0]} in ${tb.years[y1 - 1]} is what percent of the combined production of ${tb.rows[c][0]} and ${tb.rows[e][0]} in ${tb.years[y2 - 1]}?`, ans, f: pct, explain: `Numerator = ${tb.rows[a][y1]} + ${tb.rows[b][y1]} = ${s1}; denominator = ${tb.rows[c][y2]} + ${tb.rows[e][y2]} = ${s2}. (${s1}/${s2}) × 100 = ${fmt(ans)}%.`, formula: 'Combine, then take the percentage' })); }),
    Xd((d) => { const tb = tableData(), [a, b] = R.sample([0, 1, 2, 3, 4], 2), ra = tb.rows[a].slice(1), rb = tb.rows[b].slice(1), diffs = ra.map((v, i) => v - rb[i]); const mx = Math.max(...diffs.map(Math.abs)); const yrs = diffs.map((x, i) => (Math.abs(x) === mx ? tb.years[i] : null)).filter(Boolean); if (yrs.length > 1) throw new Error('tie');
      return tmcq(`In which year was the absolute difference between the production of ${tb.rows[a][0]} and ${tb.rows[b][0]} the greatest?`, String(yrs[0]), tb.years.filter((y) => y !== yrs[0]).map(String), `Differences by year: ${diffs.map((x, i) => `${tb.years[i]}: ${Math.abs(x)}`).join(', ')}. Greatest in ${yrs[0]}.`, 'Compute each difference, then compare', { visual: tb.html, vtext: tb.text }); }),
  ]);

  /* ----- Bar graph ----- */
  function barData(n = 5) { const labels = YEARS.slice(0, n), vals = labels.map(() => R.int(4, 20) * 10); return { labels, vals, svg: V.bar(labels.map(String), vals, 'Sales (₹ lakh) by year'), text: 'Sales (₹ lakh): ' + labels.map((l, i) => `${l}=${vals[i]}`).join(', ') }; }
  const bQ = (b, o) => Object.assign(o, { visual: b.svg, vtext: b.text });
  reg('di', 'Bar Graph', [
    (d) => { const b = barData(), t = R.int(0, 2);
      if (t === 0) { const [i, j] = R.sample([0, 1, 2, 3, 4], 2); return mcq(bQ(b, { q: `What is the difference between the sales in ${b.labels[i]} and ${b.labels[j]}? (₹ lakh)`, ans: Math.abs(b.vals[i] - b.vals[j]), explain: `|${b.vals[i]} − ${b.vals[j]}| = ${Math.abs(b.vals[i] - b.vals[j])}.`, formula: 'Read both bars and subtract' })); }
      if (t === 1) { const mx = Math.max(...b.vals), w = b.labels[b.vals.indexOf(mx)]; if (b.vals.filter((v) => v === mx).length > 1) throw new Error('tie'); return tmcq('In which year were the sales the highest?', String(w), b.labels.filter((y) => y !== w).map(String), `The tallest bar is ${w} (${mx}).`, 'Compare the heights', { visual: b.svg, vtext: b.text }); }
      const s = b.vals.reduce((x, y) => x + y); return mcq(bQ(b, { q: `What are the total sales over the five years? (₹ lakh)`, ans: s, explain: `${b.vals.join(' + ')} = ${s}.`, formula: 'Total = sum of all bars' })); },
    (d) => { const b = barData(), t = R.int(0, 2);
      if (t === 0) { const s = b.vals.reduce((x, y) => x + y); if (s % 5) throw new Error('n'); return mcq(bQ(b, { q: `What is the average sales per year? (₹ lakh)`, ans: s / 5, explain: `${s}/5 = ${s / 5}.`, formula: 'Average = Total ÷ 5' })); }
      if (t === 1) { const cand = []; for (let i = 0; i < 4; i++) { const p = ((b.vals[i + 1] - b.vals[i]) / b.vals[i]) * 100; if (M.isNeat(p, 4)) cand.push([i, M.round(p)]); } if (!cand.length) throw new Error('p'); const [i, p] = R.pick(cand); return mcq(bQ(b, { q: `What is the percentage ${p >= 0 ? 'increase' : 'decrease'} in sales from ${b.labels[i]} to ${b.labels[i + 1]}?`, ans: Math.abs(p), f: pct, explain: `Change = ${b.vals[i + 1] - b.vals[i]}; % = (${Math.abs(b.vals[i + 1] - b.vals[i])}/${b.vals[i]}) × 100 = ${fmt(Math.abs(p))}%.`, formula: '% change = Change/Original × 100' })); }
      const [i, j] = R.sample([0, 1, 2, 3, 4], 2); return tmcq(`What is the ratio of sales in ${b.labels[i]} to sales in ${b.labels[j]}?`, ratioStr(b.vals[i], b.vals[j]), [ratioStr(b.vals[j], b.vals[i]), `${b.vals[i] + 1} : ${b.vals[j]}`, `${b.vals[i]} : ${b.vals[j] + 10}`, `${b.vals[i] + 10} : ${b.vals[j] + 10}`], `${b.vals[i]} : ${b.vals[j]} = ${ratioStr(b.vals[i], b.vals[j])}.`, 'Reduce by the HCF', { visual: b.svg, vtext: b.text }); },
    Hd((d) => { const b = barData(), diffs = [0, 1, 2, 3].map((i) => b.vals[i + 1] - b.vals[i]), mx = Math.max(...diffs); if (diffs.filter((v) => v === mx).length > 1) throw new Error('tie'); const i = diffs.indexOf(mx), lab = `${b.labels[i]}–${b.labels[i + 1]}`;
      const others = [0, 1, 2, 3].filter((x) => x !== i).map((x) => `${b.labels[x]}–${b.labels[x + 1]}`);
      return tmcq(`Between which two consecutive years was the increase in sales the largest?`, lab, others, `Year-to-year changes: ${diffs.map((x, k) => `${b.labels[k]}–${b.labels[k + 1]}: ${x >= 0 ? '+' : ''}${x}`).join(', ')}. Largest rise: ${lab}.`, 'Compute each year-to-year change', { visual: b.svg, vtext: b.text }); }),
    Xd((d) => { const b = barData(), [i, j, k] = R.sample([0, 1, 2, 3, 4], 3), avg = (b.vals[i] + b.vals[j]) / 2; const ans = M.round((b.vals[k] / avg) * 100);
      return mcq(bQ(b, { q: `Sales in ${b.labels[k]} are what percent of the average of the sales in ${b.labels[i]} and ${b.labels[j]}?`, ans, f: pct, explain: `Average = (${b.vals[i]} + ${b.vals[j]})/2 = ${avg}. (${b.vals[k]}/${avg}) × 100 = ${fmt(ans)}%.`, formula: '(Value ÷ Average) × 100' })); }),
  ]);

  /* ----- Pie chart ----- */
  const CATS = ['Rent', 'Food', 'Travel', 'Education', 'Savings', 'Others'];
  function pieData() { const n = 5, cats = R.sample(CATS, n); let rem = 100, ps = []; for (let i = 0; i < n - 1; i++) { const mx = rem - 5 * (n - 1 - i), p = R.int(2, Math.max(2, Math.floor(mx / 5))) * 5; ps.push(Math.min(p, mx)); rem -= ps[i]; } ps.push(rem); ps = R.shuffle(ps); const total = R.int(2, 12) * 20000;
    return { cats, ps, total, svg: V.pie(cats, ps, 'Monthly expenditure of a family'), text: `Total monthly income ₹${total}. Share of expenditure: ` + cats.map((c, i) => `${c}=${ps[i]}%`).join(', ') }; }
  const pQ = (p, o) => Object.assign(o, { visual: `<p class="vnote">Total monthly income = ${money(p.total)}</p>` + p.svg, vtext: p.text });
  reg('di', 'Pie Chart', [
    (d) => { const p = pieData(), i = R.int(0, 4), t = R.int(0, 1);
      if (t === 0) return mcq(pQ(p, { q: `How much money (in ₹) is spent on ${p.cats[i]}?`, ans: (p.total * p.ps[i]) / 100, f: money, explain: `${p.ps[i]}% of ${p.total} = ${money((p.total * p.ps[i]) / 100)}.`, formula: 'Amount = (% ÷ 100) × Total' }));
      return mcq(pQ(p, { q: `What is the central angle of the sector representing ${p.cats[i]}?`, ans: p.ps[i] * 3.6, f: (v) => fmt(v) + '°', explain: `Angle = ${p.ps[i]}% × 360° = ${fmt(p.ps[i] * 3.6)}°.`, formula: 'Angle = % × 3.6°' })); },
    (d) => { const p = pieData(), [i, j] = R.sample([0, 1, 2, 3, 4], 2), t = R.int(0, 1);
      if (t === 0) { const ans = (p.total * Math.abs(p.ps[i] - p.ps[j])) / 100; if (!ans) throw new Error('0'); return mcq(pQ(p, { q: `How much more (in ₹) is spent on ${p.ps[i] > p.ps[j] ? p.cats[i] : p.cats[j]} than on ${p.ps[i] > p.ps[j] ? p.cats[j] : p.cats[i]}?`, ans, f: money, explain: `Difference in % = ${Math.abs(p.ps[i] - p.ps[j])}%. Amount = ${Math.abs(p.ps[i] - p.ps[j])}% of ${p.total} = ${money(ans)}.`, formula: 'Difference of % × Total' })); }
      return tmcq(`What is the ratio of expenditure on ${p.cats[i]} to that on ${p.cats[j]}?`, ratioStr(p.ps[i], p.ps[j]), [ratioStr(p.ps[j], p.ps[i]), `${p.ps[i] + 5} : ${p.ps[j]}`, `${p.ps[i]} : ${p.ps[j] + 5}`, `${p.ps[i] + 5} : ${p.ps[j] + 5}`], `${p.ps[i]}% : ${p.ps[j]}% = ${ratioStr(p.ps[i], p.ps[j])}.`, 'Ratio of the percentages', { visual: `<p class="vnote">Total monthly income = ${money(p.total)}</p>` + p.svg, vtext: p.text }); },
    Hd((d) => { const p = pieData(), [i, j] = R.sample([0, 1, 2, 3, 4], 2), x = R.pick([10, 20, 25, 50]), ans = ((p.total * p.ps[i]) / 100) * (1 + x / 100) - (p.total * p.ps[j]) / 100; if (!M.isNeat(ans, 1)) throw new Error('n');
      return mcq(pQ(p, { q: `If the expenditure on ${p.cats[i]} increases by ${x}% (other expenses unchanged), the new ${p.cats[i]} expense exceeds the current ${p.cats[j]} expense by how many ₹? (Answer may be negative if it is smaller.)`, ans, f: money, explain: `New ${p.cats[i]} = ${money((p.total * p.ps[i]) / 100)} × ${1 + x / 100} = ${money(((p.total * p.ps[i]) / 100) * (1 + x / 100))}. ${p.cats[j]} = ${money((p.total * p.ps[j]) / 100)}. Difference = ${money(ans)}.`, formula: 'New amount = Old × (1 + x/100)' })); }),
    Xd((d) => { const p = pieData(), idx = [0, 1, 2, 3, 4], [a, b, c] = R.sample(idx, 3), sh = p.ps[a] + p.ps[b], ans = (p.total * (sh - p.ps[c])) / 100; if (ans === 0) throw new Error('0');
      return mcq(pQ(p, { q: `What is the difference (in ₹) between the combined expenditure on ${p.cats[a]} and ${p.cats[b]} and the expenditure on ${p.cats[c]}?`, ans: Math.abs(ans), f: money, explain: `${p.cats[a]} + ${p.cats[b]} = ${sh}%. |${sh}% − ${p.ps[c]}%| = ${Math.abs(sh - p.ps[c])}% of ${p.total} = ${money(Math.abs(ans))}.`, formula: 'Combine percentages first' })); }),
  ]);

  /* ----- Line graph ----- */
  function lineData() { const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], a = labels.map(() => R.int(5, 20) * 10), b = labels.map(() => R.int(5, 20) * 10); return { labels, a, b, svg: V.line(labels, [{ name: 'Product X', vals: a }, { name: 'Product Y', vals: b }], 'Units sold (hundreds)'), text: 'Units sold (hundreds): ' + labels.map((l, i) => `${l}: X=${a[i]}, Y=${b[i]}`).join('; ') }; }
  const lQ = (l, o) => Object.assign(o, { visual: l.svg, vtext: l.text });
  reg('di', 'Line Graph', [
    (d) => { const l = lineData(), i = R.int(0, 5), t = R.int(0, 2);
      if (t === 0) return mcq(lQ(l, { q: `What is the difference between the sales of Product X and Product Y in ${l.labels[i]}? (hundreds of units)`, ans: Math.abs(l.a[i] - l.b[i]), explain: `|${l.a[i]} − ${l.b[i]}| = ${Math.abs(l.a[i] - l.b[i])}.`, formula: 'Read both points and subtract' }));
      if (t === 1) { const s = l.a.reduce((x, y) => x + y); return mcq(lQ(l, { q: `What is the total sale of Product X over the six months? (hundreds of units)`, ans: s, explain: `${l.a.join(' + ')} = ${s}.`, formula: 'Sum of all points' })); }
      const mx = Math.max(...l.b), m = l.labels[l.b.indexOf(mx)]; if (l.b.filter((v) => v === mx).length > 1) throw new Error('tie'); return tmcq(`In which month was the sale of Product Y the highest?`, m, l.labels.filter((x) => x !== m), `The highest point on Y's line is ${m} (${mx}).`, 'Find the peak', { visual: l.svg, vtext: l.text }); },
    (d) => { const l = lineData(), t = R.int(0, 1);
      if (t === 0) { const s = l.b.reduce((x, y) => x + y); if (s % 6) throw new Error('n'); return mcq(lQ(l, { q: `What is the average monthly sale of Product Y? (hundreds of units)`, ans: s / 6, explain: `${s}/6 = ${s / 6}.`, formula: 'Average = Total ÷ 6' })); }
      const c = []; for (let i = 0; i < 5; i++) { const p = ((l.a[i + 1] - l.a[i]) / l.a[i]) * 100; if (M.isNeat(p, 4)) c.push([i, M.round(p)]); } if (!c.length) throw new Error('p'); const [i, p] = R.pick(c);
      return mcq(lQ(l, { q: `What is the percentage ${p >= 0 ? 'rise' : 'fall'} in the sale of Product X from ${l.labels[i]} to ${l.labels[i + 1]}?`, ans: Math.abs(p), f: pct, explain: `(${Math.abs(l.a[i + 1] - l.a[i])}/${l.a[i]}) × 100 = ${fmt(Math.abs(p))}%.`, formula: '% change = Change/Original × 100' })); },
    Hd((d) => { const l = lineData(), diffs = l.a.map((x, i) => Math.abs(x - l.b[i])), mx = Math.max(...diffs); if (diffs.filter((v) => v === mx).length > 1) throw new Error('tie'); const m = l.labels[diffs.indexOf(mx)];
      return tmcq(`In which month was the gap between the sales of X and Y the largest?`, m, l.labels.filter((x) => x !== m), `Gaps: ${diffs.map((x, i) => `${l.labels[i]}: ${x}`).join(', ')}. The largest is in ${m}.`, 'Compute the gap for every month', { visual: l.svg, vtext: l.text }); }),
    Xd((d) => { const l = lineData(), i = R.int(0, 4), j = R.int(i + 1, 5), ans = M.round(((l.a[i] + l.b[i]) / (l.a[j] + l.b[j])) * 100);
      return mcq(lQ(l, { q: `The combined sale of X and Y in ${l.labels[i]} is what percent of their combined sale in ${l.labels[j]}?`, ans, f: pct, explain: `(${l.a[i]} + ${l.b[i]}) / (${l.a[j]} + ${l.b[j]}) × 100 = ${l.a[i] + l.b[i]}/${l.a[j] + l.b[j]} × 100 = ${fmt(ans)}%.`, formula: 'Combine first, then percentage' })); }),
  ]);

  /* ----- Caselet DI (text) ----- */
  reg('di', 'Caselet DI', [
    (d) => { const [N, a, b] = R.until(() => [R.int(5, 40) * 20, R.pick([20, 25, 30, 40, 45]), R.pick([15, 20, 25, 30, 35])], ([N, a, b]) => a + b < 90 && Number.isInteger((N * a) / 100) && Number.isInteger((N * b) / 100)); const g = R.pick([20, 25, 40, 50, 60]); const arts = (N * a) / 100;
      if (!Number.isInteger((arts * g) / 100)) throw new Error('g');
      return mcq({ q: `In a college of ${N} students, ${a}% study Arts, ${b}% study Science and the rest study Commerce. If ${g}% of the Arts students are girls, how many boys are there in Arts?`, ans: arts - (arts * g) / 100, f: String, explain: `Arts students = ${a}% of ${N} = ${arts}. Girls = ${g}% of ${arts} = ${(arts * g) / 100}. Boys = ${arts} − ${(arts * g) / 100} = ${arts - (arts * g) / 100}.`, formula: 'Take percentages step by step' }); },
    (d) => { const [N, a, b, c] = R.until(() => [R.int(5, 25) * 20, R.pick([40, 50, 60, 65, 70]), R.pick([30, 40, 45, 50, 55]), R.pick([10, 15, 20, 25])], ([N, a, b, c]) => c < Math.min(a, b) && a + b - c < 100 && Number.isInteger((N * c) / 100)); const only = (N * (a - c)) / 100; if (!Number.isInteger(only)) throw new Error('i');
      return mcq({ q: `In a survey of ${N} people, ${a}% like tea, ${b}% like coffee and ${c}% like both. How many people like only tea?`, ans: only, f: String, explain: `Only tea = (${a}% − ${c}%) of ${N} = ${a - c}% of ${N} = ${only}.`, formula: 'Only A = A − (A ∩ B)' }); },
    Hd((d) => { const [inc, r, f, t] = R.until(() => [R.int(2, 20) * 5000, R.pick([20, 25, 30]), R.pick([15, 20, 25]), R.pick([10, 15])], ([inc, r, f, t]) => Number.isInteger((inc * r) / 100) && Number.isInteger((inc * f) / 100) && Number.isInteger((inc * t) / 100)); const sav = inc - (inc * (r + f + t)) / 100;
      return mcq({ q: `Ravi spends ${r}% of his monthly income on rent, ${f}% on food and ${t}% on transport. He saves the remaining ${money(sav)}. What is his monthly income?`, ans: inc, f: money, explain: `Spent = ${r + f + t}%, so savings = ${100 - r - f - t}% of income = ${money(sav)}. Income = ${sav} × 100/${100 - r - f - t} = ${money(inc)}.`, formula: 'Savings % = 100 − Σ(expenditure %)' }); }),
    Xd((d) => { const [a, b, c, T] = R.until(() => [R.int(2, 6), R.int(2, 6), R.int(2, 6), R.int(1, 9) * 60], ([a, b, c, T]) => a !== b && Number.isInteger((T * a) / (a + b + c)) && Number.isInteger((T * b) / (a + b + c))); const s = a + b + c, ex = [R.pick([40, 50, 60]), R.pick([30, 45, 60])]; const ans = (T * a) / s;
      return mcq({ q: `A company has ${T} employees in three departments – Sales, Production and HR – in the ratio ${a} : ${b} : ${c}. How many employees are there in Sales?`, ans, f: String, explain: `Sales = ${T} × ${a}/${s} = ${ans}.`, formula: 'Share = Total × part/sum of parts' }); }),
  ]);

  /* ----- Missing data ----- */
  reg('di', 'Missing Data Interpretation', [
    (d) => { const rows = ['North', 'South', 'East', 'West'].map((r) => [r, R.int(10, 50), R.int(10, 50), R.int(10, 50)]); rows.forEach((r) => r.push(r[1] + r[2] + r[3])); const ri = R.int(0, 3), ci = R.int(1, 3), miss = rows[ri][ci];
      const show = rows.map((r, i) => r.map((v, j) => (i === ri && j === ci ? '?' : String(v)))); const html = V.table(['Region', 'Q1', 'Q2', 'Q3', 'Total'], show, 'Sales (₹ lakh) – one value is missing'), text = V.tableText(['Region', 'Q1', 'Q2', 'Q3', 'Total'], show);
      return mcq({ q: `The table shows quarterly sales (₹ lakh). Find the missing value marked "?".`, ans: miss, f: String, visual: html, vtext: text, explain: `Row total = ${rows[ri][4]}. Missing = ${rows[ri][4]} − (${rows[ri].slice(1, 4).filter((_, k) => k + 1 !== ci).join(' + ')}) = ${miss}.`, formula: 'Missing = Total − sum of known values' }); },
    (d) => { const rows = ['A', 'B', 'C', 'D'].map((r) => [`Class ${r}`, R.int(20, 45), R.int(20, 45)]); rows.forEach((r) => r.push(r[1] + r[2])); const ri = R.int(0, 3), colTotal = rows.reduce((a, r) => a + r[3], 0), miss = rows[ri][3]; const show = rows.map((r, i) => (i === ri ? [r[0], r[1], r[2], '?'] : r.map(String)));
      const html = V.table(['Class', 'Boys', 'Girls', 'Total'], show, 'Students in each class'), text = V.tableText(['Class', 'Boys', 'Girls', 'Total'], show);
      return mcq({ q: `The total number of students in all four classes is ${colTotal}. Find the missing total for ${rows[ri][0]}.`, ans: miss, f: String, visual: html, vtext: text, explain: `Missing = ${colTotal} − (${rows.filter((_, i) => i !== ri).map((r) => r[3]).join(' + ')}) = ${miss}. (Check: ${rows[ri][1]} + ${rows[ri][2]} = ${miss}.)`, formula: 'Grand total − known totals' }); },
    Hd((d) => { const [p, q, o, T, D] = R.until(() => { const p = R.int(15, 60), q = R.int(15, 60), o = R.int(10, 50); return [p, q, o, p + q + o, p - q]; }, ([p, q, o, T, D]) => D > 0 && D % 2 === 0 || D > 0); const show = [['Week 1', 'P', '?'], ['Week 2', 'Q', '?'], ['Week 3', 'Other', String(o)]]; const html = V.table(['Week', 'Item', 'Units'], show, 'Units produced – two values missing'), text = V.tableText(['Week', 'Item', 'Units'], show);
      return mcq({ q: `The total production of the three weeks is ${T} units and Week 1 production exceeds Week 2 by ${D} units. Find Week 1 production.`, ans: p, f: String, visual: html, vtext: text, explain: `Week 1 + Week 2 = ${T} − ${o} = ${T - o}. Week 1 − Week 2 = ${D}. Week 1 = (${T - o} + ${D})/2 = ${p}.`, formula: 'a = (sum + difference)/2' }); }),
    Xd((d) => { const av = R.int(30, 80), n = 5, vals = Array.from({ length: n - 1 }, () => R.int(av - 20, av + 20)), miss = av * n - vals.reduce((a, b) => a + b); if (miss < 5) throw new Error('m'); const show = [...vals.map(String), '?']; const html = V.table(['M1', 'M2', 'M3', 'M4', 'M5'], [show], 'Monthly figures'), text = 'Values: ' + show.join(', ');
      return mcq({ q: `The average of the five monthly figures is ${av}. Find the missing figure.`, ans: miss, f: String, visual: html, vtext: text, explain: `Total = ${av} × ${n} = ${av * n}. Missing = ${av * n} − ${vals.reduce((a, b) => a + b)} = ${miss}.`, formula: 'Missing = Average × n − sum of known' }); }),
  ]);

  /* ----- Mixed graph ----- */
  reg('di', 'Mixed Graph Interpretation', [
    (d) => { const cs = ['A', 'B', 'C', 'D', 'E'].map((c) => `Company ${c}`), rev = cs.map(() => R.int(5, 40) * 100), pr = cs.map(() => R.pick([10, 15, 20, 25, 30, 40])); const tb = V.table(['Company', 'Revenue (₹ lakh)'], cs.map((c, i) => [c, rev[i]]), 'Revenue of five companies'), bar = V.bar(cs.map((c) => c.split(' ')[1]), pr, 'Profit % on revenue'), i = R.int(0, 4); const ans = (rev[i] * pr[i]) / 100; if (!M.isNeat(ans, 1)) throw new Error('n');
      return mcq({ q: `Using the table (revenue) and the graph (profit % on revenue), find the profit of ${cs[i]} (₹ lakh).`, ans, f: String, visual: tb + bar, vtext: V.tableText(['Company', 'Revenue'], cs.map((c, k) => [c, rev[k]])) + '\nProfit %: ' + cs.map((c, k) => `${c}=${pr[k]}%`).join(', '), explain: `Profit = ${pr[i]}% of ${rev[i]} = ${fmt(ans)} lakh.`, formula: 'Profit = (Profit % ÷ 100) × Revenue' }); },
    (d) => { const cs = ['A', 'B', 'C', 'D', 'E'].map((c) => `Company ${c}`), rev = cs.map(() => R.int(5, 40) * 100), pr = cs.map(() => R.pick([10, 20, 25, 30, 40])); const profits = rev.map((r, i) => (r * pr[i]) / 100); if (profits.some((p) => !M.isNeat(p, 1))) throw new Error('n'); const mx = Math.max(...profits); if (profits.filter((p) => p === mx).length > 1) throw new Error('tie'); const w = cs[profits.indexOf(mx)];
      return tmcq(`Which company earned the highest absolute profit?`, w, cs.filter((c) => c !== w), `Profits (₹ lakh): ${cs.map((c, i) => `${c.split(' ')[1]}=${fmt(profits[i])}`).join(', ')}. Highest: ${w}.`, 'Convert each % to an amount', { visual: V.table(['Company', 'Revenue (₹ lakh)'], cs.map((c, i) => [c, rev[i]]), 'Revenue') + V.bar(cs.map((c) => c.split(' ')[1]), pr, 'Profit % on revenue'), vtext: 'Revenue: ' + cs.map((c, i) => `${c}=${rev[i]}`).join(', ') + '. Profit %: ' + pr.join(', ') }); },
    Hd((d) => { const cs = ['A', 'B', 'C', 'D', 'E'].map((c) => `Company ${c}`), rev = cs.map(() => R.int(5, 40) * 100), pr = cs.map(() => R.pick([10, 20, 25, 30, 40])), [i, j] = R.sample([0, 1, 2, 3, 4], 2); const a = (rev[i] * pr[i]) / 100, b = (rev[j] * pr[j]) / 100; if (!M.isNeat(a + b, 1)) throw new Error('n');
      return mcq({ q: `What is the total profit of ${cs[i]} and ${cs[j]} together (₹ lakh)?`, ans: a + b, f: String, visual: V.table(['Company', 'Revenue (₹ lakh)'], cs.map((c, k) => [c, rev[k]]), 'Revenue') + V.bar(cs.map((c) => c.split(' ')[1]), pr, 'Profit % on revenue'), vtext: 'Revenue: ' + cs.map((c, k) => `${c}=${rev[k]}`).join(', ') + '. Profit %: ' + pr.join(', '), explain: `${cs[i]}: ${pr[i]}% of ${rev[i]} = ${fmt(a)}; ${cs[j]}: ${pr[j]}% of ${rev[j]} = ${fmt(b)}. Total = ${fmt(a + b)}.`, formula: 'Profit = % × Revenue' }); }),
  ]);

  // Quantitative "Data Interpretation" topic draws from every DI template
  window.APQ.GEN['quant:data-interpretation'] = Object.keys(window.APQ.GEN).filter((k) => k.startsWith('di:')).flatMap((k) => window.APQ.GEN[k]);
})();
