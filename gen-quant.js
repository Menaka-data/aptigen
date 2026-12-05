/* AptiGen – Quantitative Aptitude generators. Every answer is computed programmatically. */
(function () {
  'use strict';
  const { R, M, mcq, tmcq, reg, fmt, money, sup } = window.APQ;
  const ri = (d, e, m, h) => R.int(...[e, m, h][d]);
  const Hd = (f) => { f.min = 1; return f; };
  const Xd = (f) => { f.min = 2; return f; };
  const Q = 'quant';
  const pct = (v) => fmt(v) + '%';
  const ratioStr = (a, b) => { const g = M.gcd(a, b); return `${a / g} : ${b / g}`; };
  const ratioWrongs = (a, b) => { const g = M.gcd(a, b), x = a / g, y = b / g; return [`${y} : ${x}`, `${x + 1} : ${y}`, `${x} : ${y + 1}`, `${x * 2} : ${y + 1}`, `${x + 2} : ${y + 1}`]; };

  reg(Q, 'Number System', [
    (d) => {
      const a = R.pick([2, 3, 4, 7, 8, 9]), b = ri(d, [11, 40], [41, 200], [201, 999]);
      const cyc = []; let x = a % 10; do { cyc.push(x); x = (x * a) % 10; } while (x !== a % 10);
      const ans = M.powmod(a, b, 10);
      return mcq({ q: `What is the unit digit of ${a}^${b}?`, ans, f: String, dist: R.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== ans), 3), explain: `Unit digits of powers of ${a} repeat in a cycle of ${cyc.length}: ${cyc.join(', ')}. ${b} mod ${cyc.length} = ${b % cyc.length}, so the power sits at position ${((b - 1) % cyc.length) + 1} of the cycle → unit digit ${ans}.`, formula: 'Unit digits of powers repeat in cycles of 1, 2 or 4.' });
    },
    (d) => {
      const k = ri(d, [5, 9], [11, 29], [31, 97]), n = ri(d, [50, 200], [500, 5000], [10000, 99999]), ans = n % k;
      return mcq({ q: `Find the remainder when ${n} is divided by ${k}.`, ans, f: String, dist: R.sample([...Array(k).keys()].filter((v) => v !== ans), 3), explain: `${n} = ${k} × ${Math.floor(n / k)} + ${ans}, so the remainder is ${ans}.`, formula: 'Dividend = Divisor × Quotient + Remainder' });
    },
    (d) => {
      const n = ri(d, [5, 15], [16, 60], [61, 150]), t = R.int(0, 2);
      const [txt, ans, ex] = [[`first ${n} natural numbers`, (n * (n + 1)) / 2, `n(n+1)/2 = ${n}×${n + 1}/2`], [`first ${n} odd numbers`, n * n, `n² = ${n}²`], [`first ${n} even numbers`, n * (n + 1), `n(n+1) = ${n}×${n + 1}`]][t];
      return mcq({ q: `Find the sum of the ${txt}.`, ans, explain: `Sum of the ${txt} = ${ex} = ${fmt(ans)}.`, formula: 'Σn = n(n+1)/2; Σodd = n²; Σeven = n(n+1)' });
    },
    (d) => {
      const k = R.pick([7, 9, 11, 12, 13, 15, 17, 19]), dg = [2, 3, 4][d], mx = 10 ** dg - 1, ans = Math.floor(mx / k) * k;
      return mcq({ q: `What is the greatest ${dg}-digit number exactly divisible by ${k}?`, ans, f: String, explain: `Greatest ${dg}-digit number = ${mx}. ${mx} ÷ ${k} leaves remainder ${mx % k}, so ${mx} − ${mx % k} = ${ans}.`, formula: 'Largest n-digit number − remainder on dividing by k' });
    },
    Hd((d) => {
      const n = ri(d, [30, 100], [100, 500], [500, 2000]); let z = 0, p = 5; const parts = [];
      while (p <= n) { z += Math.floor(n / p); parts.push(Math.floor(n / p)); p *= 5; }
      return mcq({ q: `How many trailing zeros are there in ${n}! ?`, ans: z, f: String, explain: `Count factors of 5: ⌊${n}/5⌋ + ⌊${n}/25⌋ + … = ${parts.join(' + ')} = ${z}.`, formula: 'Trailing zeros of n! = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …' });
    }),
    Hd((d) => {
      const ps = R.sample([2, 3, 5, 7, 11], d === 2 ? 3 : 2), es = ps.map(() => R.int(1, d === 2 ? 4 : 3));
      const N = ps.reduce((a, p, i) => a * p ** es[i], 1), ans = es.reduce((a, e) => a * (e + 1), 1);
      return mcq({ q: `How many positive factors does ${N} have?`, ans, f: String, explain: `${N} = ${ps.map((p, i) => p + (es[i] > 1 ? sup(es[i]) : '')).join(' × ')}. Factors = ${es.map((e) => `(${e}+1)`).join(' × ')} = ${ans}.`, formula: 'If N = aᵖ·bᵠ·cʳ, number of factors = (p+1)(q+1)(r+1)' });
    }),
  ]);

  reg(Q, 'Simplification', [
    (d) => { const a = ri(d, [10, 50], [50, 200], [100, 500]), b = ri(d, [2, 9], [5, 15], [11, 25]), c = ri(d, [2, 9], [5, 15], [11, 25]), e = ri(d, [2, 20], [10, 90], [50, 200]); const ans = a + b * c - e;
      return mcq({ q: `Simplify: ${a} + ${b} × ${c} − ${e}`, ans, explain: `BODMAS: multiplication first → ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} − ${e} = ${ans}.`, formula: 'BODMAS' }); },
    (d) => { const e = R.int(2, 9), k = ri(d, [2, 6], [5, 15], [10, 30]), c = ri(d, [2, 9], [5, 15], [8, 25]), s = e * k, a = R.int(1, s - 1), b = s - a; const ans = (s * c) / e;
      return mcq({ q: `Simplify: (${a} + ${b}) × ${c} ÷ ${e}`, ans, explain: `Brackets first: ${a} + ${b} = ${s}. Then ${s} × ${c} = ${s * c}; ÷ ${e} = ${ans}.`, formula: 'BODMAS' }); },
    (d) => { const P = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75]; const p = R.pick(P), q = R.pick(P), x = R.int(2, ri(d, [10, 20], [20, 50], [30, 80])) * 20, y = R.int(2, ri(d, [10, 20], [20, 50], [30, 80])) * 20;
      const ans = (p * x) / 100 + (q * y) / 100; return mcq({ q: `Simplify: ${p}% of ${x} + ${q}% of ${y}`, ans, explain: `${p}% of ${x} = ${(p * x) / 100}; ${q}% of ${y} = ${(q * y) / 100}. Sum = ${fmt(ans)}.`, formula: 'x% of y = xy/100' }); },
    Hd((d) => { const a = ri(d, [11, 40], [20, 80], [40, 120]), b = R.int(2, a - 1); const ans = a + b;
      return mcq({ q: `Simplify: (${a * a} − ${b * b}) ÷ (${a} − ${b})`, ans, explain: `a² − b² = (a+b)(a−b), so the expression = a + b = ${a} + ${b} = ${ans}.`, formula: 'a² − b² = (a+b)(a−b)' }); }),
    Hd((d) => { const a = R.int(2, 12), b = R.int(2, 9), c = R.int(2, 9), e = R.int(2, 6); const ans = a * b - (c * c) / 1 + e * e * 1; const sq = a * a;
      return mcq({ q: `Simplify: √${sq} × ${b} − ${c}² + ${e}²`, ans, explain: `√${sq} = ${a}; ${a} × ${b} = ${a * b}; ${c}² = ${c * c}; ${e}² = ${e * e}. So ${a * b} − ${c * c} + ${e * e} = ${ans}.`, formula: 'Orders (roots, powers) before ×, ÷, +, −' }); }),
    Xd((d) => { const x = R.int(11, 29) / 10, y = R.int(11, 29) / 10; if (x === y) throw new Error('same'); const ans = M.round(x * x - y * y, 2);
      return mcq({ q: `Simplify: (${x})² − (${y})²`, ans, explain: `(${x})² = ${M.round(x * x, 2)} and (${y})² = ${M.round(y * y, 2)}. Difference = ${fmt(ans)}.`, formula: '(a)² = a × a' }); }),
    Xd((d) => { const n = R.int(2, 12) * 40, m = R.int(2, 10) * 50; const a = (3 * n) / 4, b = (2 * m) / 5, c = n * 0.15; const ans = a - b + c;
      return mcq({ q: `Simplify: (3/4 of ${n}) − (2/5 of ${m}) + 15% of ${n}`, ans, explain: `3/4 of ${n} = ${a}; 2/5 of ${m} = ${b}; 15% of ${n} = ${fmt(c)}. ${a} − ${b} + ${fmt(c)} = ${fmt(ans)}.`, formula: 'Convert “of” into multiplication' }); }),
  ]);

  reg(Q, 'Percentage', [
    (d) => { const p = R.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75]), y = R.int(2, ri(d, [10, 30], [30, 60], [50, 100])) * 20, ans = (p * y) / 100;
      return mcq({ q: `What is ${p}% of ${y}?`, ans, explain: `${p}% of ${y} = ${p}/100 × ${y} = ${fmt(ans)}.`, formula: 'x% of y = xy/100' }); },
    (d) => { const [p, b] = R.until(() => [R.pick([5, 8, 10, 12, 15, 20, 24, 25, 30, 35, 40, 45, 60, 75]), R.int(2, 40) * 20], ([p, b]) => Number.isInteger((p * b) / 100)); const a = (p * b) / 100;
      return mcq({ q: `What percent of ${b} is ${a}?`, ans: p, f: pct, explain: `(${a}/${b}) × 100 = ${p}%.`, formula: 'Percentage = (Part/Whole) × 100' }); },
    (d) => { const P = R.int(1, 9) * 10000, r1 = R.pick([10, 20, 25, 5, 15]), r2 = R.pick([10, 20, 5, 25, 12]), up = R.chance(0.5);
      const f = (1 + r1 / 100) * (up ? 1 + r2 / 100 : 1 - r2 / 100), ans = Math.round(P * f);
      if (Math.abs(P * f - ans) > 1e-6) throw new Error('neat');
      return mcq({ q: `The population of a town is ${P.toLocaleString('en-IN')}. It increases by ${r1}% in the first year and ${up ? 'increases' : 'decreases'} by ${r2}% in the second year. What is the population after two years?`, ans, explain: `After year 1: ${P} × ${100 + r1}/100 = ${(P * (100 + r1)) / 100}. After year 2: × ${up ? 100 + r2 : 100 - r2}/100 = ${ans.toLocaleString('en-IN')}.`, formula: 'Final = P(1 ± r₁/100)(1 ± r₂/100)' }); },
    Hd((d) => { const [x, y] = R.until(() => [R.pick([10, 20, 25, 30, 40, 50]), R.pick([10, 20, 25, 30, 40, 50])], ([x, y]) => x !== y); const up = R.chance(0.5);
      const ans = up ? x - y - (x * y) / 100 : x + y + (x * y) / 100; const w = up ? `increased by ${x}% and then decreased by ${y}%` : `increased by ${x}% and then increased by ${y}%`;
      const a2 = up ? M.round(x - y - (x * y) / 100) : M.round(x + y + (x * y) / 100);
      return mcq({ q: `A number is ${w}. What is the net percentage change?`, ans: a2, f: (v) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v)) + '%', explain: `Net % = ${up ? `${x} − ${y} − (${x}×${y})/100` : `${x} + ${y} + (${x}×${y})/100`} = ${fmt(a2)}%.`, formula: 'Net change = a + b + ab/100 (use signs)' }); }),
    Hd((d) => { const r = R.pick([25, 100, 150, 300, 400, 900]), ans = (100 * r) / (100 + r);
      return mcq({ q: `The price of sugar rises by ${r}%. By what percent must a family reduce its consumption so that expenditure remains unchanged?`, ans, f: pct, explain: `Reduction = r/(100+r) × 100 = ${r}/${100 + r} × 100 = ${fmt(ans)}%.`, formula: 'Reduction % = [r/(100+r)] × 100' }); }),
    Hd((d) => { const T = R.int(2, 40) * 100, w = R.pick([55, 60, 65, 70, 75]), m = (T * (2 * w - 100)) / 100;
      return mcq({ q: `In an election between two candidates the winner gets ${w}% of the valid votes and wins by ${m} votes. How many valid votes were cast?`, ans: T, explain: `Winner − loser = (${w} − ${100 - w})% = ${2 * w - 100}% of total = ${m}. Total = ${m} × 100/${2 * w - 100} = ${T}.`, formula: 'Margin = (2w − 100)% of total votes' }); }),
    Xd((d) => { const mx = R.int(2, 20) * 100, p = R.pick([30, 35, 40, 45, 50]), x = R.int(5, Math.floor((mx * p) / 100 / 5)) * 5; const y = (mx * p) / 100 - x; if (y <= 0) throw new Error('y');
      return mcq({ q: `A student needs ${p}% marks to pass. He scored ${x} marks and failed by ${y} marks. What are the maximum marks?`, ans: mx, explain: `Passing marks = ${x} + ${y} = ${x + y}. That is ${p}% of the maximum, so max = ${x + y} × 100/${p} = ${mx}.`, formula: 'Passing marks = Obtained + Shortfall' }); }),
  ]);

  reg(Q, 'Profit and Loss', [
    (d) => { const [cp, p] = R.until(() => [R.int(2, ri(d, [30, 60], [60, 150], [100, 300])) * 50, R.pick([5, 8, 10, 12, 15, 20, 25, 30])], ([c, p]) => Number.isInteger((c * (100 + p)) / 100)); const ans = (cp * (100 + p)) / 100;
      return mcq({ q: `An article costing ${money(cp)} is sold at a profit of ${p}%. Find the selling price.`, ans, f: money, explain: `SP = CP × (100 + ${p})/100 = ${cp} × ${100 + p}/100 = ${money(ans)}.`, formula: 'SP = CP × (100 + P%)/100' }); },
    (d) => { const [cp, l] = R.until(() => [R.int(2, 100) * 100, R.pick([5, 8, 10, 12, 15, 20, 25])], ([c, l]) => Number.isInteger((c * (100 - l)) / 100)); const sp = (cp * (100 - l)) / 100;
      return mcq({ q: `By selling an article for ${money(sp)}, a shopkeeper incurs a loss of ${l}%. What is the cost price?`, ans: cp, f: money, explain: `CP = SP × 100/(100 − ${l}) = ${sp} × 100/${100 - l} = ${money(cp)}.`, formula: 'CP = SP × 100/(100 − L%)' }); },
    (d) => { const [mp, d1, d2] = R.until(() => [R.int(5, 80) * 100, R.pick([10, 20, 25, 30, 5]), R.pick([10, 20, 5, 15, 25])], ([m, a, b]) => Number.isInteger((m * (100 - a) * (100 - b)) / 10000)); const ans = (mp * (100 - d1) * (100 - d2)) / 10000;
      return mcq({ q: `A shirt has a marked price of ${money(mp)}. Successive discounts of ${d1}% and ${d2}% are given. What is the selling price?`, ans, f: money, explain: `After ${d1}%: ${mp} × ${100 - d1}/100 = ${(mp * (100 - d1)) / 100}. After ${d2}%: × ${100 - d2}/100 = ${money(ans)}.`, formula: 'SP = MP(1 − d₁/100)(1 − d₂/100)' }); },
    Hd((d) => { const [x, y] = R.until(() => [R.pick([20, 25, 30, 40, 50]), R.pick([5, 10, 15, 20, 25])], ([x, y]) => x > y); const ans = M.round(((100 + x) * (100 - y)) / 100 - 100);
      if (ans <= 0) throw new Error('p');
      return mcq({ q: `A shopkeeper marks his goods ${x}% above the cost price and allows a discount of ${y}%. Find his profit percent.`, ans, f: pct, explain: `Let CP = 100. MP = ${100 + x}. SP = ${100 + x} × ${100 - y}/100 = ${fmt(((100 + x) * (100 - y)) / 100)}. Profit % = ${fmt(ans)}%.`, formula: 'Profit % = [(100+x)(100−y)/100] − 100' }); }),
    Hd((d) => { const [a, b, m, n] = R.until(() => [R.int(2, 12) * 10, R.int(2, 12) * 10, R.int(3, 15), R.int(3, 15)], ([a, b, m, n]) => { const g = ((b / m) / (a / n) - 1) * 100; return g > 0 && M.isNeat(g, 4) && m !== n; }); const g = M.round(((b / m) / (a / n) - 1) * 100);
      return mcq({ q: `A trader buys ${n} articles for ${money(a)} and sells ${m} of them for ${money(b)}. Find his gain percent.`, ans: g, f: pct, explain: `CP per article = ${a}/${n} = ${fmt(a / n)}; SP per article = ${b}/${m} = ${fmt(b / m)}. Gain % = (SP − CP)/CP × 100 = ${fmt(g)}%.`, formula: 'Gain % = (SP − CP)/CP × 100' }); }),
    Xd((d) => { const c = R.int(2, 40) * 100, p1 = R.pick([10, 20, 25]), p2 = R.pick([20, 25, 40]); const pay = (c * (100 + p1) * (100 + p2)) / 10000; if (!Number.isInteger(pay)) throw new Error('n');
      return mcq({ q: `A sells an article to B at a profit of ${p1}%, and B sells it to C at a profit of ${p2}%. If C pays ${money(pay)}, what did A pay for it?`, ans: c, f: money, explain: `CP of A × ${100 + p1}/100 × ${100 + p2}/100 = ${pay}. CP = ${pay} × 100/${100 + p1} × 100/${100 + p2} = ${money(c)}.`, formula: 'Chain of profits: multiply the factors' }); }),
    Xd((d) => { const w = R.pick([800, 750, 900, 960, 500, 600, 625, 840]), ans = M.round(((1000 - w) / w) * 100);
      return mcq({ q: `A shopkeeper sells goods at cost price but uses a weight of ${w} g in place of 1 kg. Find his gain percent.`, ans, f: pct, explain: `Gain % = (error/true weight given) × 100 = (${1000 - w}/${w}) × 100 = ${fmt(ans)}%.`, formula: 'Gain % = [Error/(True value − Error)] × 100' }); }),
  ]);

  reg(Q, 'Simple Interest', [
    (d) => { const P = R.int(2, ri(d, [10, 30], [20, 60], [40, 120])) * 500, r = ri(d, [4, 10], [5, 15], [6, 18]), t = ri(d, [2, 5], [2, 8], [3, 10]), ans = (P * r * t) / 100;
      return mcq({ q: `Find the simple interest on ${money(P)} at ${r}% per annum for ${t} years.`, ans, f: money, explain: `SI = PRT/100 = ${P} × ${r} × ${t}/100 = ${money(ans)}.`, formula: 'SI = PRT/100' }); },
    (d) => { const P = R.int(2, 40) * 500, r = ri(d, [4, 10], [5, 14], [6, 16]), t = R.int(2, 8), si = (P * r * t) / 100;
      return mcq({ q: `A sum of ${money(P)} earns a simple interest of ${money(si)} in ${t} years. Find the rate of interest per annum.`, ans: r, f: pct, explain: `R = SI × 100/(P × T) = ${si} × 100/(${P} × ${t}) = ${r}%.`, formula: 'R = (SI × 100)/(P × T)' }); },
    (d) => { const n = R.pick([2, 3, 4, 5]), r = R.pick([5, 8, 10, 20, 25]), t = (100 * (n - 1)) / r;
      return mcq({ q: `In how many years will a sum of money become ${n} times itself at ${r}% simple interest per annum?`, ans: t, f: (v) => fmt(v) + ' years', explain: `Interest = (${n} − 1) × P = ${n - 1}P. T = ${n - 1}P × 100/(P × ${r}) = ${fmt(t)} years.`, formula: 'T = 100(n − 1)/R' }); },
    Hd((d) => { const P = R.int(4, 40) * 1000, p1 = R.int(1, P / 1000 - 1) * 1000, r1 = R.pick([4, 5, 6, 8]), r2 = R.pick([10, 12, 14, 15]), t = R.int(2, 5); const I = (t * (p1 * r1 + (P - p1) * r2)) / 100;
      return mcq({ q: `${money(P)} is lent in two parts, one at ${r1}% and the other at ${r2}% simple interest. The total interest after ${t} years is ${money(I)}. Find the part lent at ${r1}%.`, ans: p1, f: money, explain: `Let part 1 = x. t[ x·${r1} + (${P} − x)·${r2} ]/100 = ${I} ⇒ ${r2 * P} − ${r2 - r1}x = ${(I * 100) / t} ⇒ x = ${money(p1)}.`, formula: 'Total SI = Σ(P·R·T/100)' }); }),
    Hd((d) => { const P = R.int(2, 30) * 1000, r1 = R.pick([6, 8, 10, 12]), r2 = r1 + R.int(1, 4), ans = (P * (r2 - r1)) / 100;
      return mcq({ q: `A man borrows ${money(P)} at ${r1}% per annum and lends it at ${r2}% per annum, both simple interest. What is his gain per year?`, ans, f: money, explain: `Gain per year = P × (${r2} − ${r1})/100 = ${P} × ${r2 - r1}/100 = ${money(ans)}.`, formula: 'Annual gain = P × (R₂ − R₁)/100' }); }),
  ]);

  reg(Q, 'Compound Interest', [
    (d) => { const [P, r, n] = R.until(() => [R.pick([2000, 4000, 5000, 8000, 10000, 16000, 20000, 25000]), R.pick([4, 5, 10, 20, 8]), ri(d, [2, 2], [2, 3], [3, 3])], ([P, r, n]) => M.isNeat(P * (1 + r / 100) ** n, 1)); const A = M.round(P * (1 + r / 100) ** n);
      return mcq({ q: `Find the compound interest on ${money(P)} at ${r}% per annum for ${n} years (compounded annually).`, ans: M.round(A - P), f: money, explain: `A = P(1 + r/100)ⁿ = ${P} × (${100 + r}/100)${sup(n)} = ${money(A)}. CI = A − P = ${money(A - P)}.`, formula: 'A = P(1 + R/100)ⁿ; CI = A − P' }); },
    (d) => { const [P, r] = R.until(() => [R.int(1, 40) * 500, R.pick([4, 5, 8, 10, 20])], ([P, r]) => M.isNeat((P * r * r) / 10000, 2)); const ans = (P * r * r) / 10000;
      return mcq({ q: `What is the difference between compound interest and simple interest on ${money(P)} for 2 years at ${r}% per annum?`, ans, f: money, explain: `Difference = P(R/100)² = ${P} × (${r}/100)² = ${money(ans)}.`, formula: 'CI − SI (2 years) = P(R/100)²' }); },
    Hd((d) => { const [P, r] = R.until(() => [R.pick([4000, 5000, 8000, 10000, 16000, 20000]), R.pick([8, 10, 20, 12])], ([P, r]) => M.isNeat(P * (1 + r / 200) ** 4, 1)); const A = M.round(P * (1 + r / 200) ** 4);
      return mcq({ q: `Find the amount on ${money(P)} at ${r}% per annum for 2 years when interest is compounded half-yearly.`, ans: A, f: money, explain: `Rate per half-year = ${r / 2}%, periods = 4. A = ${P} × (${100 + r / 2}/100)⁴ = ${money(A)}.`, formula: 'A = P(1 + R/200)²ⁿ' }); }),
    Hd((d) => { const k = R.pick([2, 3, 4]), t = R.int(2, 6), m = R.pick([2, 3]);
      return mcq({ q: `A sum of money becomes ${k} times itself in ${t} years at compound interest. In how many years will it become ${k ** m} times itself?`, ans: t * m, f: (v) => v + ' years', explain: `${k ** m} = ${k}^${m}, so the sum must multiply by ${k} ${m} times. Time = ${t} × ${m} = ${t * m} years.`, formula: 'If it grows k× in t years, it grows kᵐ× in m·t years' }); }),
    Xd((d) => { const [P, r] = R.until(() => [R.int(1, 60) * 1000, R.pick([5, 10, 20, 4, 8])], ([P, r]) => M.isNeat((P * r) / 50, 1) && M.isNeat((P * r * r) / 10000, 1)); const SI = (P * r * 2) / 100, CI = SI + (P * r * r) / 10000;
      return mcq({ q: `The compound interest on a sum for 2 years is ${money(CI)} and the simple interest is ${money(SI)}. Find the rate percent per annum.`, ans: r, f: pct, explain: `CI − SI = ${money(CI - SI)}. R = 200 × (CI − SI)/SI = 200 × ${CI - SI}/${SI} = ${r}%.`, formula: 'R = 200 × (CI − SI)/SI (2 years)' }); }),
  ]);

  reg(Q, 'Ratio and Proportion', [
    (d) => { const [a, b, c] = R.until(() => [R.int(1, 7), R.int(1, 9), ri(d, [0, 0], [1, 6], [2, 9])], ([a, b, c]) => a !== b && (c === 0 || (c !== a && c !== b))); const k = R.int(2, 40) * 10, T = k * (a + b + c);
      const nm = R.people(3), parts = c ? [a, b, c] : [a, b]; const idx = R.int(0, parts.length - 1);
      return mcq({ q: `${money(T)} is divided among ${nm.slice(0, parts.length).join(', ')} in the ratio ${parts.join(' : ')}. How much does ${nm[idx]} receive?`, ans: parts[idx] * k, f: money, explain: `Sum of ratio parts = ${parts.reduce((x, y) => x + y)}. One part = ${T}/${parts.reduce((x, y) => x + y)} = ${k}. ${nm[idx]} gets ${parts[idx]} × ${k} = ${money(parts[idx] * k)}.`, formula: 'Share = Total × (own part ÷ sum of parts)' }); },
    (d) => { const a = R.int(2, 9), b = R.int(2, 12), kk = R.int(2, 6), c = a * kk, x = b * kk;
      return mcq({ q: `If ${a} : ${b} = ${c} : x, find x.`, ans: x, f: String, explain: `a × x = b × c ⇒ x = ${b} × ${c}/${a} = ${x}.`, formula: 'a : b = c : d ⇒ ad = bc' }); },
    (d) => { const [a, b] = R.until(() => [R.int(2, 9), R.int(2, 9)], ([a, b]) => a !== b && M.gcd(a, b) === 1), k = R.int(2, 15), S = (a + b) * k;
      return mcq({ q: `Two numbers are in the ratio ${a} : ${b} and their sum is ${S}. Find the difference between the numbers.`, ans: Math.abs(a - b) * k, f: String, explain: `Numbers are ${a}k and ${b}k; ${a + b}k = ${S} ⇒ k = ${k}. Difference = |${a} − ${b}| × ${k} = ${Math.abs(a - b) * k}.`, formula: 'Numbers = ak and bk' }); },
    Hd((d) => { const [a, b, c] = R.until(() => [R.int(2, 7), R.int(1, 6), R.int(2, 9)], ([a, b, c]) => c > b && M.gcd(a, b) === 1 && M.gcd(a, c) === 1), k = R.int(2, 12), tot = (a + b) * k;
      return mcq({ q: `A ${tot}-litre mixture contains milk and water in the ratio ${a} : ${b}. How many litres of water must be added to make the ratio ${a} : ${c}?`, ans: (c - b) * k, f: (v) => v + ' L', explain: `Milk = ${a}k = ${a * k} L, water = ${b}k = ${b * k} L (k = ${k}). New water = ${c}k = ${c * k} L. Add ${(c - b) * k} L.`, formula: 'Milk stays constant; scale water to the new ratio' }); }),
    Xd((d) => { const [a, b, c, e] = R.until(() => [R.int(3, 9), R.int(2, 8), R.int(2, 8), R.int(1, 6)], ([a, b, c, e]) => a > b && c > e && b * c > a * e), t = R.int(1, 5) * 100, S = t * (b * c - a * e), inc = a * (c - e) * t;
      return mcq({ q: `The incomes of A and B are in the ratio ${a} : ${b} and their expenditures are in the ratio ${c} : ${e}. If each saves ${money(S)}, find the income of A.`, ans: inc, f: money, explain: `Let incomes ${a}x, ${b}x and expenditures ${c}y, ${e}y. Equal savings: ${a}x − ${c}y = ${b}x − ${e}y ⇒ ${a - b}x = ${c - e}y. Solving with savings = ${S} gives x = ${(c - e) * t}, so A's income = ${a} × ${(c - e) * t} = ${money(inc)}.`, formula: 'Equate savings: Income − Expenditure' }); }),
  ]);

  reg(Q, 'Average', [
    (d) => { const n = ri(d, [4, 5], [5, 8], [8, 12]), arr = Array.from({ length: n }, () => R.int(ri(d, [10, 10], [20, 20], [40, 40]), ri(d, [50, 50], [90, 90], [150, 150]))); const s = arr.reduce((a, b) => a + b); arr[n - 1] += (n - (s % n)) % n; const ans = arr.reduce((a, b) => a + b) / n;
      return mcq({ q: `Find the average of: ${arr.join(', ')}.`, ans, f: String, explain: `Sum = ${arr.reduce((a, b) => a + b)}; Average = ${arr.reduce((a, b) => a + b)}/${n} = ${ans}.`, formula: 'Average = Sum ÷ Count' }); },
    (d) => { const n = R.int(4, 12), x = ri(d, [10, 30], [20, 60], [40, 90]), y = R.until(() => R.int(5, 120), (v) => (n * x + v) % (n + 1) === 0), ans = (n * x + y) / (n + 1);
      return mcq({ q: `The average of ${n} numbers is ${x}. When another number ${y} is included, what is the new average?`, ans, f: String, explain: `Old sum = ${n} × ${x} = ${n * x}. New sum = ${n * x + y}. New average = ${n * x + y}/${n + 1} = ${ans}.`, formula: 'New average = (Old sum + new number)/(n+1)' }); },
    (d) => { const n = R.int(10, 40), a = R.int(12, 20), k = R.int(1, 3), t = (n + 1) * (a + k) - n * a;
      return mcq({ q: `The average age of ${n} students in a class is ${a} years. When the teacher's age is included, the average rises by ${k} year${k > 1 ? 's' : ''}. Find the teacher's age.`, ans: t, f: (v) => v + ' years', explain: `Total with teacher = ${n + 1} × ${a + k} = ${(n + 1) * (a + k)}. Students' total = ${n} × ${a} = ${n * a}. Teacher = ${t} years.`, formula: 'Teacher = a + k(n+1)' }); },
    Hd((d) => { const [n1, n2, a1, a2] = R.until(() => [R.int(10, 50), R.int(10, 50), R.int(40, 90), R.int(40, 90)], ([n1, n2, a1, a2]) => n1 !== n2 && a1 !== a2 && M.isNeat((n1 * a1 + n2 * a2) / (n1 + n2), 2)); const ans = (n1 * a1 + n2 * a2) / (n1 + n2);
      return mcq({ q: `Section A has ${n1} students with an average of ${a1} marks and Section B has ${n2} students with an average of ${a2} marks. Find the combined average.`, ans, explain: `Total = ${n1}×${a1} + ${n2}×${a2} = ${n1 * a1 + n2 * a2}. Students = ${n1 + n2}. Average = ${fmt(ans)}.`, formula: 'Weighted average = (n₁a₁ + n₂a₂)/(n₁ + n₂)' }); }),
    Xd((d) => { const [a, b, s, X] = R.until(() => { const a = R.int(30, 60), b = R.int(30, 60), s = R.int(20, 80); return [a, b, s, (6 * a + 6 * b - s) / 11]; }, ([a, b, s, X]) => Number.isInteger(X) && X > 10);
      return mcq({ q: `The average of 11 numbers is ${X}. The average of the first 6 numbers is ${a} and that of the last 6 numbers is ${b}. Find the 6th number.`, ans: s, f: String, explain: `Sum of 11 = ${11 * X}. First 6 + last 6 counts the 6th number twice: ${6 * a} + ${6 * b} = ${6 * a + 6 * b}. 6th = ${6 * a + 6 * b} − ${11 * X} = ${s}.`, formula: '6th = (Sum₁₋₆ + Sum₆₋₁₁) − Total' }); }),
    (d) => { const n = R.int(8, 30), A = R.int(30, 60), k = R.int(1, 4), S = A + k * (n + 1);
      return mcq({ q: `A batsman has an average of ${A} runs after ${n} innings. How many runs must he score in the next innings to raise his average by ${k}?`, ans: S, f: String, explain: `Required total = ${n + 1} × ${A + k} = ${(n + 1) * (A + k)}. Current total = ${n * A}. Runs needed = ${S}.`, formula: 'Next score = A + k(n+1)' }); },
  ]);

  reg(Q, 'Problems on Ages', [
    (d) => { const [a, b] = R.until(() => [R.int(2, 8), R.int(1, 6)], ([a, b]) => a > b && M.gcd(a, b) === 1), k = R.int(3, 10), [nf, ns] = R.people(2);
      return mcq({ q: `The ages of ${nf} and ${ns} are in the ratio ${a} : ${b}. The sum of their ages is ${(a + b) * k} years. Find the age of ${nf}.`, ans: a * k, f: (v) => v + ' years', explain: `Ages = ${a}x and ${b}x; ${a + b}x = ${(a + b) * k} ⇒ x = ${k}. ${nf}'s age = ${a} × ${k} = ${a * k}.`, formula: 'Ages in ratio a:b → ax, bx' }); },
    (d) => { const s = R.int(8, 25), m = R.int(2, 5), t = R.int(2, 10), S = s + m * s + 2 * t; const [nf] = R.people(1);
      return mcq({ q: `${nf} is ${m} times as old as his son. After ${t} years the sum of their ages will be ${S} years. Find the present age of the son.`, ans: s, f: (v) => v + ' years', explain: `Let son = x, father = ${m}x. After ${t} years: x + ${t} + ${m}x + ${t} = ${S} ⇒ ${m + 1}x = ${S - 2 * t} ⇒ x = ${s}.`, formula: 'Form a linear equation from the condition' }); },
    Hd((d) => { const [m, n, t, B] = R.until(() => { const m = R.int(3, 5), n = R.int(2, 4), t = R.int(4, 10); return [m, n, t, (t * (m + n - 2)) / (m - n)]; }, ([m, n, t, B]) => m > n && Number.isInteger(B) && B > t), A = m * (B - t) + t;
      return mcq({ q: `${t} years ago, A was ${m} times as old as B. ${t} years from now, A will be ${n} times as old as B. Find B's present age.`, ans: B, f: (v) => v + ' years', explain: `A − ${t} = ${m}(B − ${t}) and A + ${t} = ${n}(B + ${t}). Subtracting gives ${2 * t} = ${n}(B+${t}) − ${m}(B−${t}) ⇒ B = ${B}, A = ${A}.`, formula: 'Two simultaneous equations from two conditions' }); }),
    (d) => { const D = R.int(2, 12), s = R.int(10, 30), S = 2 * s + D; const [a, b] = R.people(2);
      return mcq({ q: `The sum of the ages of ${a} and ${b} is ${S} years, and ${a} is ${D} years older than ${b}. Find ${a}'s age.`, ans: s + D, f: (v) => v + ' years', explain: `(Sum + Difference)/2 = (${S} + ${D})/2 = ${s + D}.`, formula: 'Larger = (Sum + Difference)/2' }); },
  ]);

  const WPAIRS = [6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60];
  reg(Q, 'Time and Work', [
    (d) => { const [a, b] = R.until(() => [R.pick(WPAIRS), R.pick(WPAIRS)], ([a, b]) => a !== b && M.isNeat((a * b) / (a + b), 2)); const ans = (a * b) / (a + b), [x, y] = R.people(2);
      return mcq({ q: `${x} can complete a piece of work in ${a} days and ${y} in ${b} days. In how many days can they complete it working together?`, ans, f: (v) => fmt(v) + ' days', explain: `Together per day = 1/${a} + 1/${b} = ${a + b}/${a * b}. Time = ${a * b}/${a + b} = ${fmt(ans)} days.`, formula: 't = ab/(a + b)' }); },
    (d) => { const t = R.int(2, 15) * 2, k = R.int(2, 4); const [x, y] = R.people(2);
      return mcq({ q: `${x} is ${k} times as efficient as ${y}. Together they finish a job in ${t} days. In how many days can ${y} alone finish it?`, ans: t * (k + 1), f: (v) => v + ' days', explain: `Efficiency ratio ${x}:${y} = ${k}:1, so total work = ${k + 1} units/day × ${t} days. ${y} alone: ${t * (k + 1)} days.`, formula: 'Time ∝ 1/Efficiency' }); },
    (d) => { const [m1, d1, h1, m2, h2] = R.until(() => [R.int(4, 20), R.int(5, 30), R.int(4, 10), R.int(3, 30), R.int(3, 12)], ([m1, d1, h1, m2, h2]) => Number.isInteger((m1 * d1 * h1) / (m2 * h2)) && m1 !== m2); const ans = (m1 * d1 * h1) / (m2 * h2);
      return mcq({ q: `${m1} men can finish a job in ${d1} days working ${h1} hours a day. How many days will ${m2} men need if they work ${h2} hours a day?`, ans, f: (v) => v + ' days', explain: `Total work = ${m1} × ${d1} × ${h1} = ${m1 * d1 * h1} man-hours. Days = ${m1 * d1 * h1}/(${m2} × ${h2}) = ${ans}.`, formula: 'M₁D₁H₁ = M₂D₂H₂' }); },
    Hd((d) => { const [a, b, x, ans] = R.until(() => { const a = R.pick(WPAIRS), b = R.pick(WPAIRS), x = R.int(2, 10); return [a, b, x, (1 - x * (1 / a + 1 / b)) * b]; }, ([a, b, x, ans]) => a < b && ans > 0 && M.isNeat(ans, 1)); const [p, q] = R.people(2);
      return mcq({ q: `${p} can do a work in ${a} days and ${q} in ${b} days. They work together for ${x} days and then ${p} leaves. In how many more days will ${q} finish the remaining work?`, ans, f: (v) => v + ' days', explain: `Work done in ${x} days = ${x}(1/${a} + 1/${b}) = ${fmt(x * (1 / a + 1 / b))}. Remaining = ${fmt(1 - x * (1 / a + 1 / b))}. ${q} needs ${fmt(1 - x * (1 / a + 1 / b))} × ${b} = ${ans} days.`, formula: 'Remaining work ÷ rate of remaining worker' }); }),
    Xd((d) => { const [p, q, r, W] = R.until(() => { const p = R.int(1, 8), q = R.int(1, 8), r = R.int(1, 8); return [p, q, r, M.lcmAll([p + q, q + r, r + p]) * R.int(1, 3)]; }, ([p, q, r, W]) => p + q > 1 && W / (p + q + r) > 0 && M.isNeat(W / (p + q + r), 2) && new Set([p, q, r]).size === 3 && W < 500); const ans = W / (p + q + r);
      return mcq({ q: `A and B can finish a work in ${W / (p + q)} days, B and C in ${W / (q + r)} days, and C and A in ${W / (r + p)} days. In how many days can all three together finish it?`, ans, f: (v) => fmt(v) + ' days', explain: `Let total work = ${W} units. Rates: A+B = ${p + q}, B+C = ${q + r}, C+A = ${r + p}. Adding: 2(A+B+C) = ${2 * (p + q + r)} ⇒ A+B+C = ${p + q + r} units/day. Time = ${W}/${p + q + r} = ${fmt(ans)} days.`, formula: 'A+B+C = [(A+B) + (B+C) + (C+A)]/2 (in rates)' }); }),
    (d) => { const [a, b, W] = R.until(() => [R.pick(WPAIRS), R.pick(WPAIRS), R.int(5, 60) * 20], ([a, b, W]) => a < b && Number.isInteger((W * b) / (a + b))); const [p, q] = R.people(2), ans = (W * b) / (a + b);
      return mcq({ q: `${p} can do a job in ${a} days and ${q} in ${b} days. They finish it together and are paid ${money(W)}. What is ${p}'s share?`, ans, f: money, explain: `Work ratio = 1/${a} : 1/${b} = ${b} : ${a}. ${p}'s share = ${W} × ${b}/${a + b} = ${money(ans)}.`, formula: 'Wages ∝ work done ∝ 1/time' }); },
  ]);

  reg(Q, 'Pipes and Cisterns', [
    (d) => { const [a, b] = R.until(() => [R.pick(WPAIRS), R.pick(WPAIRS)], ([a, b]) => a !== b && M.isNeat((a * b) / (a + b), 2)); const ans = (a * b) / (a + b);
      return mcq({ q: `Pipe A can fill a tank in ${a} hours and pipe B in ${b} hours. If both are opened together, how long will they take to fill the tank?`, ans, f: (v) => fmt(v) + ' hours', explain: `Rate = 1/${a} + 1/${b} = ${a + b}/${a * b} per hour. Time = ${fmt(ans)} hours.`, formula: 't = ab/(a+b)' }); },
    (d) => { const [x, y] = R.until(() => [R.pick(WPAIRS), R.pick(WPAIRS)], ([x, y]) => y > x && Number.isInteger((x * y) / (y - x))); const ans = (x * y) / (y - x);
      return mcq({ q: `A pipe fills a tank in ${x} hours. Because of a leak at the bottom it takes ${ans} hours. How long would the leak alone take to empty the full tank?`, ans: y, f: (v) => v + ' hours', explain: `Leak rate = 1/${x} − 1/${ans} = ${fmt(1 / x - 1 / ans)} ⇒ time = ${y} hours.`, formula: 'Leak rate = Fill rate − Net rate' }); },
    (d) => { const [a, b, c] = R.until(() => [R.pick(WPAIRS), R.pick(WPAIRS), R.pick(WPAIRS)], ([a, b, c]) => a !== b && c > a && c > b && M.isNeat(1 / (1 / a + 1 / b - 1 / c), 2) && 1 / a + 1 / b - 1 / c > 0); const ans = 1 / (1 / a + 1 / b - 1 / c);
      return mcq({ q: `Pipes A and B can fill a tank in ${a} and ${b} hours respectively, while pipe C can empty it in ${c} hours. If all three are opened together, how long will it take to fill the tank?`, ans, f: (v) => fmt(v) + ' hours', explain: `Net rate = 1/${a} + 1/${b} − 1/${c} = ${fmt(1 / a + 1 / b - 1 / c)}. Time = ${fmt(ans)} hours.`, formula: 'Net rate = Σ inlets − Σ outlets' }); },
    Hd((d) => { const [a, b, x] = R.until(() => [R.pick([20, 24, 30, 36, 40, 60]), R.pick([20, 24, 30, 36, 40, 60]), R.int(2, 15)], ([a, b, x]) => a < b && x * (1 / a + 1 / b) < 1 && M.isNeat((1 - x * (1 / a + 1 / b)) * a, 1)); const ans = x + (1 - x * (1 / a + 1 / b)) * a;
      return mcq({ q: `Pipes A and B can fill a tank in ${a} and ${b} minutes. Both are opened, but B is closed after ${x} minutes. In how many minutes is the tank full in all?`, ans, f: (v) => v + ' min', explain: `In ${x} min both fill ${fmt(x * (1 / a + 1 / b))}. Remaining ${fmt(1 - x * (1 / a + 1 / b))} is filled by A in ${fmt((1 - x * (1 / a + 1 / b)) * a)} min. Total = ${fmt(ans)} min.`, formula: 'Add the partial work of each stage' }); }),
    Xd((d) => { const [a, b, ans] = R.until(() => { const a = R.pick([6, 8, 10, 12, 15, 20]), b = R.pick([6, 8, 10, 12, 15, 20]); const W = M.lcm(a, b), p = W / a, q = W / b; let rem = W, h = 0; for (; ;) { if (rem <= p) { h += rem / p; break; } rem -= p; h++; if (rem <= q) { h += rem / q; break; } rem -= q; h++; } return [a, b, h]; }, ([a, b, h]) => a !== b && M.isNeat(h, 1) && h > 3);
      return mcq({ q: `Pipe A fills a tank in ${a} hours and pipe B in ${b} hours. They are opened alternately for 1 hour each, starting with A. How long does it take to fill the tank?`, ans, f: (v) => fmt(v) + ' hours', explain: `Simulate in tank-units (LCM = ${M.lcm(a, b)}): A adds ${M.lcm(a, b) / a}, B adds ${M.lcm(a, b) / b} per hour, alternately, until the tank is full. This takes ${fmt(ans)} hours.`, formula: 'Pair-cycle fill = 1/a + 1/b per 2 hours; handle the last partial hour separately' }); }),
  ]);

  reg(Q, 'Time, Speed and Distance', [
    (d) => { const [a, b] = R.until(() => [R.int(2, 12) * 5, R.int(2, 12) * 5], ([a, b]) => a !== b && Number.isInteger((2 * a * b) / (a + b))); const ans = (2 * a * b) / (a + b);
      return mcq({ q: `A man travels from A to B at ${a} km/h and returns at ${b} km/h. What is his average speed for the whole journey?`, ans, f: (v) => v + ' km/h', explain: `Average speed (equal distances) = 2ab/(a+b) = 2 × ${a} × ${b}/${a + b} = ${ans} km/h.`, formula: 'Average speed = 2ab/(a + b)' }); },
    (d) => { const s1 = R.int(4, 15) * 5, t1 = R.int(2, 6), s2 = R.int(4, 15) * 5, t2 = R.int(2, 6), ans = s1 * t1 + s2 * t2;
      return mcq({ q: `A car travels at ${s1} km/h for ${t1} hours and then at ${s2} km/h for ${t2} hours. What total distance does it cover?`, ans, f: (v) => v + ' km', explain: `Distance = ${s1}×${t1} + ${s2}×${t2} = ${s1 * t1} + ${s2 * t2} = ${ans} km.`, formula: 'Distance = Speed × Time' }); },
    (d) => { const [D, a, b] = R.until(() => [R.int(5, 60) * 10, R.int(2, 14) * 5, R.int(2, 14) * 5], ([D, a, b]) => Number.isInteger(D / (a + b)) && M.isNeat(D / (a + b), 2)); const ans = D / (a + b);
      return mcq({ q: `Two cities are ${D} km apart. Two cars start from them at the same time towards each other at ${a} km/h and ${b} km/h. After how many hours do they meet?`, ans, f: (v) => fmt(v) + ' hours', explain: `Relative speed = ${a} + ${b} = ${a + b} km/h. Time = ${D}/${a + b} = ${fmt(ans)} hours.`, formula: 'Time to meet = Distance ÷ (s₁ + s₂)' }); },
    Hd((d) => { const [s1, s2, t1, t2] = R.until(() => [R.int(3, 8) * 1, R.int(4, 12) * 1, R.pick([5, 10, 15, 20]), R.pick([5, 10, 15, 20])], ([s1, s2, t1, t2]) => s2 > s1 && Number.isInteger((s1 * s2 * (t1 + t2)) / (s2 - s1) / 60)); const D = (s1 * s2 * (t1 + t2)) / (s2 - s1) / 60;
      return mcq({ q: `A man walking at ${s1} km/h reaches his office ${t1} minutes late; walking at ${s2} km/h he reaches ${t2} minutes early. Find the distance to his office.`, ans: D, f: (v) => v + ' km', explain: `D/${s1} − D/${s2} = (${t1} + ${t2})/60 hour ⇒ D(${s2 - s1})/${s1 * s2} = ${t1 + t2}/60 ⇒ D = ${D} km.`, formula: 'D/s₁ − D/s₂ = total time difference' }); }),
    Hd((d) => { const k = R.pick([36, 54, 72, 90, 108, 18, 144, 180]);
      const toMs = R.chance(0.5); const ans = toMs ? (k * 5) / 18 : k;
      if (toMs) return mcq({ q: `Convert ${k} km/h into m/s.`, ans, f: (v) => fmt(v) + ' m/s', explain: `${k} × 5/18 = ${fmt(ans)} m/s.`, formula: '1 km/h = 5/18 m/s' });
      const ms = (k * 5) / 18; return mcq({ q: `Convert ${fmt(ms)} m/s into km/h.`, ans: k, f: (v) => v + ' km/h', explain: `${fmt(ms)} × 18/5 = ${k} km/h.`, formula: '1 m/s = 18/5 km/h' }); }),
    Xd((d) => { const [s1, s2, h] = R.until(() => [R.int(3, 8) * 5, R.int(5, 12) * 5, R.int(1, 4)], ([s1, s2, h]) => s2 > s1 && M.isNeat((s1 * h) / (s2 - s1), 1)); const t = (s1 * h) / (s2 - s1), dist = s2 * t;
      return mcq({ q: `A cyclist leaves a town at ${s1} km/h. ${h} hour${h > 1 ? 's' : ''} later a motorcyclist leaves the same town along the same road at ${s2} km/h. At what distance from the town does the motorcyclist overtake the cyclist?`, ans: dist, f: (v) => fmt(v) + ' km', explain: `Head start = ${s1 * h} km. Relative speed = ${s2 - s1} km/h, so overtaking time = ${fmt(t)} h after the motorcyclist starts. Distance = ${s2} × ${fmt(t)} = ${fmt(dist)} km.`, formula: 'Time to catch up = Head start ÷ relative speed' }); }),
  ]);

  reg(Q, 'Trains', [
    (d) => { const v = R.pick([36, 54, 72, 90, 108]), t = R.int(4, 20), l = (v * 5 * t) / 18;
      return mcq({ q: `A train running at ${v} km/h crosses a pole in ${t} seconds. What is the length of the train?`, ans: l, f: (x) => x + ' m', explain: `Speed = ${v} × 5/18 = ${(v * 5) / 18} m/s. Length = speed × time = ${(v * 5) / 18} × ${t} = ${l} m.`, formula: 'Length = Speed × Time' }); },
    (d) => { const v = R.pick([36, 54, 72, 90]), t = R.int(10, 40), ms = (v * 5) / 18, l = R.int(2, 10) * 50, P = ms * t - l; if (P <= 0) throw new Error('P');
      return mcq({ q: `A ${l} m long train running at ${v} km/h crosses a platform in ${t} seconds. Find the length of the platform.`, ans: P, f: (x) => x + ' m', explain: `Speed = ${ms} m/s. Distance covered = ${ms} × ${t} = ${ms * t} m = train + platform. Platform = ${ms * t} − ${l} = ${P} m.`, formula: 'Train + Platform = Speed × Time' }); },
    (d) => { const [v1, v2, t] = R.until(() => [R.pick([36, 54, 72, 90, 108]), R.pick([36, 54, 72, 90, 108]), R.int(4, 15)], ([a, b]) => a !== b); const s = ((v1 + v2) * 5) / 18, tot = s * t, l1 = R.int(2, Math.floor(tot / 10) - 1) * 10, l2 = tot - l1; if (l2 <= 0 || !Number.isInteger(tot)) throw new Error('t');
      return mcq({ q: `Two trains of lengths ${l1} m and ${l2} m run in opposite directions at ${v1} km/h and ${v2} km/h. How long do they take to cross each other?`, ans: t, f: (x) => x + ' sec', explain: `Relative speed = (${v1} + ${v2}) × 5/18 = ${s} m/s. Time = (${l1} + ${l2})/${s} = ${t} s.`, formula: 'Time = (l₁ + l₂)/(v₁ + v₂)' }); },
    Hd((d) => { const [v1, v2, t] = R.until(() => [R.pick([72, 90, 108, 126, 144]), R.pick([36, 54, 72, 90]), R.int(10, 60)], ([a, b]) => a > b && ((a - b) * 5) % 18 === 0); const s = ((v1 - v2) * 5) / 18, tot = s * t, l1 = Math.floor(tot / 2), l2 = tot - l1;
      return mcq({ q: `Two trains of lengths ${l1} m and ${l2} m run in the same direction at ${v1} km/h and ${v2} km/h. How long does the faster train take to completely overtake the slower one?`, ans: t, f: (x) => x + ' sec', explain: `Relative speed = (${v1} − ${v2}) × 5/18 = ${s} m/s. Time = (${l1} + ${l2})/${s} = ${t} s.`, formula: 'Time = (l₁ + l₂)/(v₁ − v₂)' }); }),
    Hd((d) => { const [vt, vm] = R.until(() => [R.pick([72, 90, 108, 126, 144]), R.pick([18, 36, 54])], ([a, b]) => a > b), t = R.int(5, 20), l = (((vt - vm) * 5) / 18) * t;
      return mcq({ q: `A ${l} m long train passes a man running in the same direction in ${t} seconds. If the man runs at ${vm} km/h, find the speed of the train.`, ans: vt, f: (x) => x + ' km/h', explain: `Relative speed = ${l}/${t} = ${l / t} m/s = ${(l / t) * 3.6} km/h. Train speed = ${(l / t) * 3.6} + ${vm} = ${vt} km/h.`, formula: 'Relative speed = Train − Man (same direction)' }); }),
    Xd((d) => { const [a, b] = R.pick([[9, 16], [4, 9], [16, 25], [25, 36], [36, 49], [49, 64]]), A = Math.sqrt(a), B = Math.sqrt(b);
      return tmcq(`Two trains start at the same time from stations P and Q towards each other. After meeting, the first takes ${a} hours to reach Q and the second takes ${b} hours to reach P. Find the ratio of their speeds (first : second).`, `${B} : ${A}`, [`${A} : ${B}`, `${b} : ${a}`, `${a} : ${b}`, `${A + 1} : ${B}`], `Ratio of speeds = √(time of second) : √(time of first) = √${b} : √${a} = ${B} : ${A}.`, 'S₁ : S₂ = √T₂ : √T₁'); }),
  ]);

  reg(Q, 'Boats and Streams', [
    (d) => { const u = R.int(8, 25), v = R.int(1, 6), t = R.pick(['downstream', 'upstream']), D = (t === 'downstream' ? u + v : u - v) * R.int(2, 6), sp = t === 'downstream' ? u + v : u - v;
      return mcq({ q: `A boat's speed in still water is ${u} km/h and the stream flows at ${v} km/h. How long will it take to go ${D} km ${t}?`, ans: D / sp, f: (x) => fmt(x) + ' hours', explain: `${t[0].toUpperCase() + t.slice(1)} speed = ${u} ${t === 'downstream' ? '+' : '−'} ${v} = ${sp} km/h. Time = ${D}/${sp} = ${fmt(D / sp)} hours.`, formula: 'Downstream = u + v; Upstream = u − v' }); },
    (d) => { const [u, v] = R.until(() => [R.int(6, 24), R.int(1, 6)], ([u, v]) => u > v);
      const w = R.chance(0.5); return w ? mcq({ q: `A boat goes ${u + v} km/h downstream and ${u - v} km/h upstream. Find the speed of the boat in still water.`, ans: u, f: (x) => x + ' km/h', explain: `u = (D + U)/2 = (${u + v} + ${u - v})/2 = ${u} km/h.`, formula: 'u = (D + U)/2' }) : mcq({ q: `A boat goes ${u + v} km/h downstream and ${u - v} km/h upstream. Find the speed of the stream.`, ans: v, f: (x) => x + ' km/h', explain: `v = (D − U)/2 = (${u + v} − ${u - v})/2 = ${v} km/h.`, formula: 'v = (D − U)/2' }); },
    Hd((d) => { const [u, v] = R.until(() => [R.int(7, 20), R.int(1, 5)], ([u, v]) => u > v + 2), k = R.int(1, 4), D = (u * u - v * v) * k, t1 = D / (u + v), t2 = D / (u - v);
      return mcq({ q: `A boat takes ${t1} hours to go ${D} km downstream and ${t2} hours to return upstream. Find the speed of the stream.`, ans: v, f: (x) => x + ' km/h', explain: `Downstream speed = ${D}/${t1} = ${u + v}; upstream = ${D}/${t2} = ${u - v}. Stream = (${u + v} − ${u - v})/2 = ${v} km/h.`, formula: 'Stream = (D − U)/2' }); }),
    Xd((d) => { const [u, v, D, T] = R.until(() => { const u = R.int(6, 20), v = R.int(1, 5), D = R.int(2, 15) * 10; return [u, v, D, (D * 2 * u) / (u * u - v * v)]; }, ([u, v, D, T]) => u > v + 1 && M.isNeat(T, 2) && T < 40);
      return mcq({ q: `A man can row ${D} km upstream and back in ${fmt(T)} hours. If the stream flows at ${v} km/h, find his speed in still water.`, ans: u, f: (x) => x + ' km/h', explain: `${D}/(u − ${v}) + ${D}/(u + ${v}) = ${fmt(T)} ⇒ ${D}·2u/(u² − ${v * v}) = ${fmt(T)}. Solving gives u = ${u} km/h.`, formula: 'D/(u−v) + D/(u+v) = T' }); }),
  ]);

  reg(Q, 'Mixture and Alligation', [
    (d) => { const [c1, c2, a, b] = R.until(() => [R.int(8, 30) * 10, R.int(12, 40) * 10, R.int(1, 6), R.int(1, 6)], ([c1, c2, a, b]) => c1 < c2 && M.isNeat((a * c1 + b * c2) / (a + b), 1)); const ans = (a * c1 + b * c2) / (a + b);
      return mcq({ q: `Rice at ${money(c1)}/kg is mixed with rice at ${money(c2)}/kg in the ratio ${a} : ${b}. What is the cost per kg of the mixture?`, ans, f: money, explain: `Mean price = (${a}×${c1} + ${b}×${c2})/(${a + b}) = ${(a * c1 + b * c2)}/${a + b} = ${money(ans)}.`, formula: 'Mean price = (c₁q₁ + c₂q₂)/(q₁ + q₂)' }); },
    (d) => { const [c1, c2, m] = R.until(() => { const c1 = R.int(10, 25) * 10, c2 = R.int(26, 45) * 10; return [c1, c2, R.int(c1 / 10 + 1, c2 / 10 - 1) * 10]; }, ([c1, c2, m]) => c1 < m && m < c2);
      const a = c2 - m, b = m - c1;
      return tmcq(`In what ratio must tea at ${money(c1)}/kg be mixed with tea at ${money(c2)}/kg so that the mixture is worth ${money(m)}/kg?`, ratioStr(a, b), ratioWrongs(a, b).concat([ratioStr(b, a)]), `By alligation: cheaper : dearer = (${c2} − ${m}) : (${m} − ${c1}) = ${a} : ${b} = ${ratioStr(a, b)}.`, 'Cheaper : Dearer = (d − m) : (m − c)'); },
    Hd((d) => { const [X, Y] = R.until(() => [R.pick([40, 50, 60, 80, 100, 120, 160, 200]), R.pick([5, 10, 20, 25, 30, 40])], ([X, Y]) => Y < X && Number.isInteger(((X - Y) * (X - Y)) / X)); const ans = ((X - Y) * (X - Y)) / X;
      return mcq({ q: `A vessel contains ${X} litres of pure milk. ${Y} litres are drawn out and replaced with water; then ${Y} litres of the mixture are drawn out and replaced with water again. How much milk is left?`, ans, f: (v) => fmt(v) + ' L', explain: `Milk left = X(1 − Y/X)² = ${X} × (${X - Y}/${X})² = ${fmt(ans)} L.`, formula: 'Final = X(1 − Y/X)ⁿ' }); }),
    (d) => { const [x, y, a, b] = R.until(() => [R.int(2, 12) * 10, R.int(2, 12) * 10, R.pick([10, 20, 25, 30]), R.pick([40, 50, 60, 75])], ([x, y, a, b]) => M.isNeat((x * a + y * b) / (x + y), 2)); const ans = (x * a + y * b) / (x + y);
      return mcq({ q: `${x} litres of a ${a}% acid solution is mixed with ${y} litres of a ${b}% acid solution. What is the concentration of the mixture?`, ans, f: pct, explain: `Acid = ${x}×${a}% + ${y}×${b}% = ${fmt((x * a + y * b) / 100)} L in ${x + y} L. Concentration = ${fmt(ans)}%.`, formula: 'Concentration = Total acid ÷ Total volume' }); },
    Xd((d) => { const [p1, p2, p] = R.until(() => { const p1 = R.int(2, 9), p2 = R.int(11, 24); return [p1, p2, R.int(p1 + 1, p2 - 1)]; }, ([p1, p2, p]) => Number.isInteger((1000 * (p - p1)) / (p2 - p1))); const ans = (1000 * (p - p1)) / (p2 - p1);
      return mcq({ q: `A merchant has 1000 kg of sugar, part of which he sells at ${p1}% profit and the rest at ${p2}% profit. He gains ${p}% on the whole. How much is sold at ${p2}% profit?`, ans, f: (v) => v + ' kg', explain: `Alligation: qty at ${p1}% : qty at ${p2}% = (${p2} − ${p}) : (${p} − ${p1}) = ${p2 - p} : ${p - p1}. At ${p2}%: 1000 × ${p - p1}/${p2 - p1} = ${ans} kg.`, formula: 'Q₁ : Q₂ = (p₂ − p) : (p − p₁)' }); }),
  ]);

  reg(Q, 'Partnership', [
    (d) => { const [x, y, P] = R.until(() => [R.int(2, 20) * 1000, R.int(2, 20) * 1000, R.int(5, 60) * 1000], ([x, y, P]) => x !== y && Number.isInteger((P * x) / (x + y))); const [a, b] = R.people(2), ans = (P * x) / (x + y);
      return mcq({ q: `${a} and ${b} start a business with investments of ${money(x)} and ${money(y)}. At the year-end the profit is ${money(P)}. What is ${a}'s share?`, ans, f: money, explain: `Ratio = ${x} : ${y} = ${ratioStr(x, y)}. ${a}'s share = ${P} × ${x}/${x + y} = ${money(ans)}.`, formula: 'Profit share ∝ Investment (equal time)' }); },
    (d) => { const [x, y, m, P] = R.until(() => [R.int(2, 10) * 1000, R.int(2, 10) * 1000, R.int(3, 11), R.int(5, 60) * 1000], ([x, y, m, P]) => Number.isInteger((P * 12 * x) / (12 * x + m * y))); const [a, b] = R.people(2), ans = (P * 12 * x) / (12 * x + m * y);
      return mcq({ q: `${a} invests ${money(x)} for 12 months and ${b} invests ${money(y)} for ${m} months. If the total profit is ${money(P)}, what is ${a}'s share?`, ans, f: money, explain: `Ratio = ${x}×12 : ${y}×${m} = ${x * 12} : ${y * m}. ${a}'s share = ${P} × ${x * 12}/${x * 12 + y * m} = ${money(ans)}.`, formula: 'Profit ∝ Investment × Time' }); },
    Hd((d) => { const [x, y, m, P] = R.until(() => [R.int(2, 12) * 1000, R.int(2, 12) * 1000, R.int(2, 8), R.int(5, 80) * 1000], ([x, y, m, P]) => Number.isInteger((P * m * 0 + P * y * (12 - m)) / (12 * x + y * (12 - m)))); const [a, b] = R.people(2), ans = (P * y * (12 - m)) / (12 * x + y * (12 - m));
      return mcq({ q: `${a} starts a business with ${money(x)}. After ${m} months ${b} joins with ${money(y)}. At the end of the year the profit is ${money(P)}. Find ${b}'s share.`, ans, f: money, explain: `${a}: ${x} × 12 = ${x * 12}. ${b}: ${y} × ${12 - m} = ${y * (12 - m)}. ${b}'s share = ${P} × ${y * (12 - m)}/${x * 12 + y * (12 - m)} = ${money(ans)}.`, formula: 'Ratio = Investment × months invested' }); }),
    Xd((d) => { const [a, b, c, p, P] = R.until(() => [R.int(1, 5), R.int(1, 5), R.int(1, 5), R.pick([10, 20, 25]), R.int(5, 40) * 1000], ([a, b, c, p, P]) => M.isNeat((p / 100) * P + ((100 - p) / 100) * P * (a / (a + b + c)), 1) && new Set([a, b, c]).size > 1); const ans = (p / 100) * P + ((100 - p) / 100) * P * (a / (a + b + c));
      return mcq({ q: `A, B and C invest in the ratio ${a} : ${b} : ${c}. A is the working partner and gets ${p}% of the total profit of ${money(P)} as salary; the rest is divided in the investment ratio. What is A's total share?`, ans, f: money, explain: `Salary = ${p}% of ${P} = ${(p / 100) * P}. Remaining ${money(((100 - p) / 100) * P)} shared ${a}:${b}:${c}; A gets ${a}/${a + b + c} of it = ${money(((100 - p) / 100) * P * (a / (a + b + c)))}. Total = ${money(ans)}.`, formula: 'Salary first, then share the balance by ratio' }); }),
  ]);

  reg(Q, 'HCF and LCM', [
    (d) => { const g = R.int(2, ri(d, [6, 12], [8, 15], [10, 20])), [x, y] = R.until(() => [R.int(2, 12), R.int(2, 12)], ([x, y]) => x !== y && M.gcd(x, y) === 1);
      return mcq({ q: `Find the HCF of ${g * x} and ${g * y}.`, ans: g, f: String, explain: `${g * x} = ${g} × ${x} and ${g * y} = ${g} × ${y}, with ${x} and ${y} co-prime. HCF = ${g}.`, formula: 'HCF = largest common factor' }); },
    (d) => { const a = R.pick([4, 6, 8, 9, 10, 12]), b = R.pick([14, 15, 16, 18, 20, 21, 24]), c = R.pick([25, 27, 28, 30, 32, 36]), n = d === 0 ? [a, b] : [a, b, c], ans = M.lcmAll(n);
      return mcq({ q: `Find the LCM of ${n.join(', ')}.`, ans, f: String, explain: `Prime-factorise and take the highest power of each prime. LCM = ${ans}.`, formula: 'LCM = product of highest powers of all primes' }); },
    (d) => { const g = R.int(2, 15), [x, y] = R.until(() => [R.int(2, 10), R.int(2, 10)], ([x, y]) => x !== y && M.gcd(x, y) === 1), l = g * x * y;
      return mcq({ q: `The HCF of two numbers is ${g} and their LCM is ${l}. If one number is ${g * x}, find the other.`, ans: g * y, f: String, explain: `HCF × LCM = product of numbers ⇒ other = ${g} × ${l}/${g * x} = ${g * y}.`, formula: 'HCF × LCM = a × b' }); },
    Hd((d) => { const [g, ks, rs] = R.until(() => { const g = R.int(7, 25); return [g, [R.int(5, 40), R.int(5, 40), R.int(5, 40)], [R.int(1, 5), R.int(1, 5), R.int(1, 5)]]; }, ([g, ks, rs]) => M.gcdAll(ks) === 1 && g > Math.max(...rs)); const ns = ks.map((k, i) => g * k + rs[i]);
      return mcq({ q: `Find the greatest number that divides ${ns.join(', ')} leaving remainders ${rs.join(', ')} respectively.`, ans: g, f: String, explain: `Subtract remainders: ${ns.map((n, i) => n - rs[i]).join(', ')}. Their HCF = ${g}.`, formula: 'Required number = HCF(a − r₁, b − r₂, c − r₃)' }); }),
    Hd((d) => { const ns = R.sample([6, 8, 9, 10, 12, 15, 18, 20], 3), r = R.int(1, 5), l = M.lcmAll(ns);
      return mcq({ q: `Find the smallest number which, when divided by ${ns.join(', ')}, leaves a remainder ${r} in each case.`, ans: l + r, f: String, explain: `LCM(${ns.join(', ')}) = ${l}. Required number = ${l} + ${r} = ${l + r}.`, formula: 'Least number = LCM + remainder' }); }),
    (d) => { const ts = R.sample([6, 8, 10, 12, 15, 18, 20, 24], d === 0 ? 2 : 3), l = M.lcmAll(ts);
      return mcq({ q: `Bells ring at intervals of ${ts.join(', ')} minutes. If they ring together now, after how many minutes will they next ring together?`, ans: l, f: (v) => v + ' min', explain: `They ring together at multiples of the LCM of ${ts.join(', ')} = ${l} minutes.`, formula: 'Next simultaneous event = LCM of intervals' }); },
  ]);

  reg(Q, 'Mensuration', [
    (d) => { const l = R.int(5, 40), b = R.int(3, l - 1), t = R.int(0, 1);
      return t ? mcq({ q: `The length of a rectangle is ${l} m and its perimeter is ${2 * (l + b)} m. Find its area.`, ans: l * b, f: (v) => v + ' m²', explain: `2(l + b) = ${2 * (l + b)} ⇒ b = ${b}. Area = ${l} × ${b} = ${l * b} m².`, formula: 'Area = l × b; Perimeter = 2(l + b)' }) : mcq({ q: `Find the perimeter of a rectangle of length ${l} cm and breadth ${b} cm.`, ans: 2 * (l + b), f: (v) => v + ' cm', explain: `Perimeter = 2(${l} + ${b}) = ${2 * (l + b)} cm.`, formula: 'P = 2(l + b)' }); },
    (d) => { const r = 7 * R.int(1, ri(d, [3, 3], [4, 6], [6, 10])), c = R.chance(0.5); return c ? mcq({ q: `Find the area of a circle of radius ${r} cm (π = 22/7).`, ans: (22 * r * r) / 7, f: (v) => v + ' cm²', explain: `Area = πr² = 22/7 × ${r}² = ${(22 * r * r) / 7} cm².`, formula: 'A = πr²' }) : mcq({ q: `Find the circumference of a circle of radius ${r} cm (π = 22/7).`, ans: 44 * (r / 7), f: (v) => v + ' cm', explain: `C = 2πr = 2 × 22/7 × ${r} = ${44 * (r / 7)} cm.`, formula: 'C = 2πr' }); },
    (d) => { const r = 7 * R.int(1, 3), h = R.int(2, ri(d, [10, 10], [15, 15], [20, 20])), V = (22 * r * r * h) / 7;
      return mcq({ q: `Find the volume of a cylinder with radius ${r} cm and height ${h} cm (π = 22/7).`, ans: V, f: (v) => fmt(v) + ' cm³', explain: `V = πr²h = 22/7 × ${r}² × ${h} = ${fmt(V)} cm³.`, formula: 'V = πr²h' }); },
    Hd((d) => { const [k, [a, b, c]] = [R.int(1, 4), R.pick([[1, 2, 2], [2, 3, 6], [4, 4, 7], [2, 10, 11], [6, 6, 7]])], D = Math.sqrt(a * a + b * b + c * c) * k;
      return mcq({ q: `Find the length of the diagonal of a cuboid measuring ${a * k} cm × ${b * k} cm × ${c * k} cm.`, ans: D, f: (v) => v + ' cm', explain: `Diagonal = √(l² + b² + h²) = √(${(a * k) ** 2} + ${(b * k) ** 2} + ${(c * k) ** 2}) = √${D * D} = ${D} cm.`, formula: 'd = √(l² + b² + h²)' }); }),
    Hd((d) => { const x = R.pick([10, 20, 30, 40, 50, 100]), ans = M.round(((1 + x / 100) ** 2 - 1) * 100);
      return mcq({ q: `If the edge of a cube is increased by ${x}%, by what percent does its surface area increase?`, ans, f: pct, explain: `Surface area ∝ edge². New/old = (1 + ${x}/100)² = ${fmt((1 + x / 100) ** 2)} ⇒ increase = ${fmt(ans)}%.`, formula: 'Area scales with the square of the linear scale factor' }); }),
    Xd((d) => { const [a, b, c] = R.pick([[13, 14, 15], [5, 12, 13], [9, 10, 17], [17, 25, 26], [10, 13, 13], [8, 15, 17], [15, 15, 24], [6, 25, 29]]), s = (a + b + c) / 2, A = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      return mcq({ q: `Find the area of a triangle whose sides are ${a} cm, ${b} cm and ${c} cm.`, ans: Math.round(A), f: (v) => v + ' cm²', explain: `s = (${a}+${b}+${c})/2 = ${s}. Area = √[${s}(${s - a})(${s - b})(${s - c})] = √${s * (s - a) * (s - b) * (s - c)} = ${Math.round(A)} cm².`, formula: "Heron's formula: A = √[s(s−a)(s−b)(s−c)]" }); }),
    Xd((d) => { const l = R.int(2, 8) * 10, b = R.int(2, 6) * 10, w = R.int(1, 4), rate = R.int(2, 10) * 10, A = (l + 2 * w) * (b + 2 * w) - l * b;
      return mcq({ q: `A rectangular lawn ${l} m × ${b} m has a path ${w} m wide all around it on the outside. Find the cost of paving the path at ${money(rate)} per m².`, ans: A * rate, f: money, explain: `Outer area = (${l + 2 * w})(${b + 2 * w}) = ${(l + 2 * w) * (b + 2 * w)}. Path area = ${(l + 2 * w) * (b + 2 * w)} − ${l * b} = ${A} m². Cost = ${A} × ${rate} = ${money(A * rate)}.`, formula: 'Path area = Outer area − Inner area' }); }),
    (d) => { const r = 7 * R.int(1, 5), A = 616 * (r / 7) ** 2;
      return mcq({ q: `Find the surface area of a sphere of radius ${r} cm (π = 22/7).`, ans: A, f: (v) => fmt(v) + ' cm²', explain: `SA = 4πr² = 4 × 22/7 × ${r}² = ${fmt(A)} cm².`, formula: 'SA = 4πr²' }); },
  ]);

  /* ---- Probability (fractions) ---- */
  const fr = (n, d) => { const g = M.gcd(n, d); return [n / g, d / g]; };
  const frS = (n, d) => { const [a, b] = fr(n, d); return b === 1 ? String(a) : `${a}/${b}`; };
  function probMCQ(q, n, d, explain, formula) {
    const [a, b] = fr(n, d), correct = frS(n, d);
    const c = [[b - a, b], [a + 1, b], [a, b + 1], [a * 2, b], [Math.max(a - 1, 1), b], [1, b], [a + 1, b + 1], [a, Math.max(b - 1, a + 1)]].filter(([x, y]) => x > 0 && y > 0 && x < y).map(([x, y]) => frS(x, y));
    return tmcq(q, correct, R.shuffle(c).filter((x) => x !== correct), explain, formula);
  }
  reg(Q, 'Probability', [
    (d) => { const P = [['a sum of ' + R.int(4, 10), null], ['the same number on both dice', (x, y) => x === y], ['a product that is even', (x, y) => (x * y) % 2 === 0], ['a sum greater than 9', (x, y) => x + y > 9], ['a sum that is a multiple of 3', (x, y) => (x + y) % 3 === 0], ['a sum less than 5', (x, y) => x + y < 5]];
      const it = R.pick(P); const s = it[0].startsWith('a sum of') ? +it[0].slice(9) : 0; const fn = it[1] || ((x, y) => x + y === s); let c = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (fn(x, y)) c++;
      return probMCQ(`Two fair dice are rolled together. What is the probability of getting ${it[0]}?`, c, 36, `Total outcomes = 36. Favourable outcomes = ${c}. Probability = ${c}/36 = ${frS(c, 36)}.`, 'P(E) = Favourable/Total'); },
    (d) => { const suits = ['♠', '♥', '♦', '♣'], deck = []; suits.forEach((s) => { for (let r = 1; r <= 13; r++) deck.push({ s, r }); });
      const P = [['a king', (c) => c.r === 13], ['a red card', (c) => c.s === '♥' || c.s === '♦'], ['a face card', (c) => c.r >= 11], ['a heart or a king', (c) => c.s === '♥' || c.r === 13], ['neither a heart nor a king', (c) => c.s !== '♥' && c.r !== 13], ['a black face card', (c) => (c.s === '♠' || c.s === '♣') && c.r >= 11], ['a red ace or a black king', (c) => ((c.s === '♥' || c.s === '♦') && c.r === 1) || ((c.s === '♠' || c.s === '♣') && c.r === 13)]];
      const it = R.pick(P), c = deck.filter(it[1]).length;
      return probMCQ(`A card is drawn at random from a well-shuffled pack of 52 cards. What is the probability that it is ${it[0]}?`, c, 52, `Favourable cards = ${c} out of 52. Probability = ${c}/52 = ${frS(c, 52)}.`, 'P(E) = Favourable/Total'); },
    (d) => { const r = R.int(2, 7), b = R.int(2, 7), g = R.int(1, 6), n = r + b + g, t = R.int(0, 1) || d === 0 ? 0 : 1; let c, tot, txt;
      if (t === 0) { c = M.nCr(r, 2); tot = M.nCr(n, 2); txt = `both are red`; if (!c) throw new Error('c'); } else { c = r * b; tot = M.nCr(n, 2); txt = `one is red and one is blue`; }
      return probMCQ(`A bag contains ${r} red, ${b} blue and ${g} green balls. Two balls are drawn at random without replacement. What is the probability that ${txt}?`, c, tot, `Total ways = ⁿC₂ = ${n}C2 = ${tot}. Favourable ways = ${t === 0 ? `${r}C2` : `${r} × ${b}`} = ${c}. Probability = ${frS(c, tot)}.`, 'P = Favourable combinations / Total combinations'); },
    (d) => { const n = ri(d, [2, 3], [3, 4], [4, 5]), k = R.int(0, n), t = R.int(0, 1);
      return t ? probMCQ(`${n} fair coins are tossed together. What is the probability of getting exactly ${k} head${k === 1 ? '' : 's'}?`, M.nCr(n, k), 2 ** n, `Total outcomes = 2^${n} = ${2 ** n}. Ways to get ${k} heads = ${n}C${k} = ${M.nCr(n, k)}. Probability = ${frS(M.nCr(n, k), 2 ** n)}.`, 'P = nCk / 2ⁿ') : probMCQ(`${n} fair coins are tossed together. What is the probability of getting at least one head?`, 2 ** n - 1, 2 ** n, `P(at least one head) = 1 − P(no head) = 1 − 1/${2 ** n} = ${2 ** n - 1}/${2 ** n}.`, 'P(at least one) = 1 − P(none)'); },
    Hd((d) => { const N = R.int(8, 20); let c = 0, tot = 0; for (let i = 1; i <= N; i++) for (let j = i + 1; j <= N; j++) { tot++; if ((i + j) % 2 === 0) c++; }
      return probMCQ(`Two different numbers are selected at random from the numbers 1 to ${N}. What is the probability that their sum is even?`, c, tot, `Total pairs = ${N}C2 = ${tot}. Sum is even when both are odd or both are even: ${M.nCr(Math.ceil(N / 2), 2)} + ${M.nCr(Math.floor(N / 2), 2)} = ${c}. Probability = ${frS(c, tot)}.`, 'Even sum ⇒ both odd or both even'); }),
    Hd((d) => { const m = R.int(3, 7), w = R.int(2, 6), n = m + w, c = M.nCr(n, 3) - M.nCr(m, 3), tot = M.nCr(n, 3);
      return probMCQ(`A committee of 3 is chosen at random from ${m} men and ${w} women. What is the probability that it has at least one woman?`, c, tot, `P(at least one woman) = 1 − P(all men) = 1 − ${m}C3/${n}C3 = (${tot} − ${M.nCr(m, 3)})/${tot} = ${frS(c, tot)}.`, 'P(at least one) = 1 − P(none)'); }),
  ]);

  reg(Q, 'Permutation and Combination', [
    (d) => { const n = ri(d, [5, 8], [8, 12], [10, 15]), r = R.int(2, Math.min(4, n - 1)), p = R.chance(0.5), ans = p ? M.nPr(n, r) : M.nCr(n, r);
      return mcq({ q: p ? `Find the value of ${n}P${r}.` : `In how many ways can ${r} students be selected from a group of ${n} students?`, ans, f: String, explain: p ? `ⁿPᵣ = n!/(n−r)! = ${Array.from({ length: r }, (_, i) => n - i).join(' × ')} = ${ans}.` : `ⁿCᵣ = ${n}C${r} = ${ans}.`, formula: 'ⁿPᵣ = n!/(n−r)!; ⁿCᵣ = n!/[r!(n−r)!]' }); },
    (d) => { const w = R.pick(['LEVEL', 'APPLE', 'BANANA', 'LETTER', 'SUCCESS', 'BALLOON', 'TOMATO', 'COMMITTEE', 'MISSISSIPPI', 'ALLAHABAD', 'MATHEMATICS']), cnt = {}; w.split('').forEach((c) => (cnt[c] = (cnt[c] || 0) + 1));
      const reps = Object.entries(cnt).filter(([, v]) => v > 1); const ans = M.fact(w.length) / reps.reduce((a, [, v]) => a * M.fact(v), 1);
      return mcq({ q: `In how many distinct ways can the letters of the word "${w}" be arranged?`, ans, f: String, explain: `${w.length} letters${reps.length ? `, with ${reps.map(([c, v]) => `${c} repeated ${v} times`).join(', ')}` : ''}. Arrangements = ${w.length}!${reps.length ? ' / (' + reps.map(([, v]) => v + '!').join(' × ') + ')' : ''} = ${fmt(ans)}.`, formula: 'n!/(p!·q!·…)' }); },
    (d) => { const m = R.int(4, 8), w = R.int(3, 7), k = R.int(3, 5), j = R.int(1, Math.min(k - 1, w)); if (k - j > m) throw new Error('k'); const ans = M.nCr(w, j) * M.nCr(m, k - j);
      return mcq({ q: `A committee of ${k} is to be formed from ${m} men and ${w} women, with exactly ${j} ${j > 1 ? 'women' : 'woman'}. In how many ways can this be done?`, ans, f: String, explain: `Choose ${j} from ${w} women: ${w}C${j} = ${M.nCr(w, j)}; choose ${k - j} from ${m} men: ${m}C${k - j} = ${M.nCr(m, k - j)}. Total = ${ans}.`, formula: 'Multiply independent selections' }); },
    Hd((d) => { const n = R.int(5, 9), t = R.int(0, 1); return t ? mcq({ q: `In how many ways can ${n} people be seated around a circular table?`, ans: M.fact(n - 1), f: String, explain: `Circular arrangements = (n − 1)! = ${n - 1}! = ${M.fact(n - 1)}.`, formula: '(n − 1)!' }) : mcq({ q: `In how many ways can ${n} boys and ${n} girls be seated around a circular table so that no two boys sit together?`, ans: M.fact(n - 1) * M.fact(n), f: String, explain: `Seat the boys in (${n}−1)! = ${M.fact(n - 1)} ways; the girls fill the ${n} gaps in ${n}! = ${M.fact(n)} ways. Total = ${M.fact(n - 1) * M.fact(n)}.`, formula: 'Circular: (n−1)! × n!' }); }),
    Hd((d) => { const w = R.pick(['DAUGHTER', 'TRIANGLE', 'MACHINE', 'LEADING', 'PLANET', 'ORANGE']), v = w.split('').filter((c) => 'AEIOU'.includes(c)).length, n = w.length, ans = M.fact(n - v + 1) * M.fact(v);
      return mcq({ q: `In how many ways can the letters of the word "${w}" be arranged so that all the vowels come together?`, ans, f: String, explain: `Treat the ${v} vowels as one block: (${n} − ${v} + 1)! = ${M.fact(n - v + 1)} ways. Vowels inside the block: ${v}! = ${M.fact(v)}. Total = ${ans}.`, formula: 'Block method: (n − v + 1)! × v!' }); }),
    (d) => { const t = R.int(0, 3), n = R.int(5, 12);
      if (t === 0) return mcq({ q: `In a party of ${n} people each person shakes hands with every other person exactly once. How many handshakes take place?`, ans: M.nCr(n, 2), f: String, explain: `Handshakes = ${n}C2 = ${M.nCr(n, 2)}.`, formula: 'ⁿC₂' });
      if (t === 1) return mcq({ q: `How many diagonals does a polygon with ${n} sides have?`, ans: (n * (n - 3)) / 2, f: String, explain: `Diagonals = n(n−3)/2 = ${n} × ${n - 3}/2 = ${(n * (n - 3)) / 2}.`, formula: 'n(n − 3)/2' });
      const digs = R.pick([[1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 7]]), e = digs.filter((x) => x % 2 === 0).length, L = digs.length;
      return t === 2 ? mcq({ q: `How many 3-digit numbers can be formed from the digits ${digs.join(', ')} if no digit is repeated?`, ans: M.nPr(L, 3), f: String, explain: `${L}P3 = ${L} × ${L - 1} × ${L - 2} = ${M.nPr(L, 3)}.`, formula: 'ⁿPᵣ' }) : mcq({ q: `How many even 3-digit numbers can be formed from the digits ${digs.join(', ')} if no digit is repeated?`, ans: e * M.nPr(L - 1, 2), f: String, explain: `Units place: ${e} choices (even digits). Remaining two places: ${L - 1}P2 = ${M.nPr(L - 1, 2)}. Total = ${e * M.nPr(L - 1, 2)}.`, formula: 'Fill the restricted place first' }); },
  ]);
})();
