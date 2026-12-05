/* AptiGen – Logical Reasoning generators (answers derived by computation or brute-force search) */
(function () {
  'use strict';
  const { R, M, mcq, tmcq, reg, fmt, sup, esc } = window.APQ;
  const Hd = (f) => { f.min = 1; return f; };
  const Xd = (f) => { f.min = 2; return f; };
  const L = 'logic';
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ch = (n) => A[((n % 26) + 26) % 26];
  const pos = (c) => A.indexOf(c) + 1;
  const NS = 'Only conclusion I follows', NS2 = 'Only conclusion II follows', NB = 'Both I and II follow', NN = 'Neither I nor II follows';
  const concOpts = (t1, t2, q, expl, formula) => tmcq(q, t1 && t2 ? NB : t1 ? NS : t2 ? NS2 : NN, [NS, NS2, NB, NN], expl, formula);

  /* ---- Number Series ---- */
  reg(L, 'Number Series', [
    (d) => { const a = R.int(2, 30), s = R.int(2, 12) + d * 3, n = 5, arr = Array.from({ length: n }, (_, i) => a + i * s), ans = a + n * s;
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `Common difference = ${s}. Next = ${arr[n - 1]} + ${s} = ${ans}.`, formula: 'Arithmetic series: tₙ = a + (n−1)d' }); },
    (d) => { const a = R.int(1, 5), r = R.int(2, 4), arr = Array.from({ length: 5 }, (_, i) => a * r ** i), ans = a * r ** 5;
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `Each term is multiplied by ${r}. Next = ${arr[4]} × ${r} = ${ans}.`, formula: 'Geometric series: tₙ = a·rⁿ⁻¹' }); },
    (d) => { const s = R.int(2, 12), p = R.pick([2, 3]), arr = Array.from({ length: 5 }, (_, i) => (s + i) ** p), ans = (s + 5) ** p;
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `The terms are ${Array.from({ length: 5 }, (_, i) => `${s + i}${sup(p)}`).join(', ')}. Next = ${s + 5}${sup(p)} = ${ans}.`, formula: 'Squares / cubes of consecutive numbers' }); },
    Hd((d) => { const a = R.int(1, 20), d1 = R.int(1, 4), dd = R.int(1, 3), arr = [a]; let df = d1; for (let i = 0; i < 5; i++) { arr.push(arr[arr.length - 1] + df); df += dd; } const ans = arr.pop();
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `Differences: ${arr.slice(1).map((v, i) => v - arr[i]).join(', ')} – increasing by ${dd} each time. Next difference = ${df - dd}, so next term = ${arr[arr.length - 1]} + ${df - dd} = ${ans}.`, formula: 'Second-order differences' }); }),
    Hd((d) => { const a = R.int(1, 6), b = R.int(1, 6), arr = [a, b]; for (let i = 0; i < 4; i++) arr.push(arr[i] + arr[i + 1]); const ans = arr[4] + arr[5]; arr.length = 6;
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `Each term is the sum of the previous two. Next = ${arr[4]} + ${arr[5]} = ${ans}.`, formula: 'Fibonacci-type series' }); }),
    Xd((d) => { const k = R.int(2, 3), c = R.int(1, 6), a = R.int(1, 5), arr = [a]; for (let i = 0; i < 5; i++) arr.push(arr[i] * k + c); const ans = arr.pop();
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `Pattern: term × ${k} + ${c}. Next = ${arr[arr.length - 1]} × ${k} + ${c} = ${ans}.`, formula: 'tₙ₊₁ = k·tₙ + c' }); }),
    Xd((d) => { const a = R.int(2, 20), s1 = R.int(2, 6), b = R.int(30, 80), s2 = R.int(2, 7), arr = [a, b, a + s1, b - s2, a + 2 * s1, b - 2 * s2, a + 3 * s1], ans = b - 3 * s2;
      return mcq({ q: `Find the next number in the series: ${arr.join(', ')}, ?`, ans, f: String, explain: `Two interleaved series. Odd positions: +${s1} each (${a}, ${a + s1}, ${a + 2 * s1}, ${a + 3 * s1}). Even positions: −${s2} each (${b}, ${b - s2}, ${b - 2 * s2}) → next ${b - 3 * s2}.`, formula: 'Split into alternating series' }); }),
    Xd((d) => { const a = R.int(3, 20), s = R.int(3, 9), arr = Array.from({ length: 7 }, (_, i) => a + i * s), k = R.int(2, 5), bad = arr[k] + R.pick([-3, -2, 2, 3, 4]); const shown = arr.slice(); shown[k] = bad;
      return mcq({ q: `One number in the series is wrong. Find the wrong number: ${shown.join(', ')}`, ans: bad, f: String, explain: `The series increases by ${s} each time; the correct term at that place is ${arr[k]}, so ${bad} is wrong.`, formula: 'Find the rule, then spot the break' }); }),
  ]);

  /* ---- Alphabet Series ---- */
  reg(L, 'Alphabet Series', [
    (d) => { const st = R.int(0, 12), s = R.int(1, 4) + (d > 1 ? 1 : 0), arr = Array.from({ length: 5 }, (_, i) => ch(st + i * s)), ans = ch(st + 5 * s);
      return tmcq(`Find the next letter in the series: ${arr.join(', ')}, ?`, ans, [ch(st + 5 * s + 1), ch(st + 5 * s - 1), ch(st + 5 * s + 2), ch(st + 4 * s)], `Each letter moves ${s} place${s > 1 ? 's' : ''} forward. After ${arr[4]} comes ${ans}.`, 'Use positions A=1 … Z=26'); },
    (d) => { const st = R.int(0, 8), s1 = R.int(1, 3), s2 = R.int(2, 4), arr = []; for (let i = 0; i < 3; i++) { arr.push(ch(st + i * s1)); arr.push(ch(st + 13 + i * s2)); } const ans = ch(st + 3 * s1);
      return tmcq(`Find the next letter in the series: ${arr.join(', ')}, ?`, ans, [ch(st + 13 + 3 * s2), ch(st + 3 * s1 + 1), ch(st + 3 * s1 - 1), ch(st + 3 * s1 + 2)], `Two interleaved series. Odd places move +${s1}: ${arr.filter((_, i) => i % 2 === 0).join(', ')} → ${ans}.`, 'Look for alternating patterns'); },
    Hd((d) => { const st = R.int(0, 10), s = R.int(1, 3), arr = Array.from({ length: 4 }, (_, i) => ch(st + i * s) + ch(st + i * s + 1)), ans = ch(st + 4 * s) + ch(st + 4 * s + 1);
      return tmcq(`Find the next group in the series: ${arr.join(', ')}, ?`, ans, [ch(st + 4 * s + 1) + ch(st + 4 * s + 2), ch(st + 4 * s - 1) + ch(st + 4 * s), ch(st + 4 * s) + ch(st + 4 * s + 2), ch(st + 5 * s) + ch(st + 5 * s + 1)], `The first letters move +${s} each time, and each group has consecutive letters. Next group: ${ans}.`, 'Track each position of the group separately'); }),
    (d) => { const st = R.int(0, 20), k = R.int(2, 9), dir = R.pick(['right', 'left']), ans = ch(dir === 'right' ? st + k : st - k);
      return tmcq(`Which letter is ${k} place${k > 1 ? 's' : ''} to the ${dir} of the letter ${ch(st)} in the English alphabet (cyclic)?`, ans, [ch(st + k + 1), ch(st - k - 1), ch(st + k - 1), ch(st + k + 2)].filter((x) => x !== ans), `Position of ${ch(st)} = ${pos(ch(st))}. ${dir === 'right' ? '+' : '−'}${k} → ${ans}.`, 'Wrap around after Z'); },
  ]);

  /* ---- Coding and Decoding ---- */
  const WORDS = ['PLAN', 'MEAL', 'DOOR', 'FISH', 'LAMP', 'ROAD', 'BIRD', 'TENT', 'COIN', 'WALK', 'GOLD', 'KITE', 'RAIN', 'SHIP', 'TREE', 'MILK'];
  const shiftW = (w, k) => w.split('').map((c) => ch(pos(c) - 1 + k)).join('');
  reg(L, 'Coding and Decoding', [
    (d) => { const k = R.int(1, 5), [w1, w2] = R.sample(WORDS, 2), c = shiftW(w2, k);
      return tmcq(`In a certain code, ${w1} is written as ${shiftW(w1, k)}. How is ${w2} written in that code?`, c, [shiftW(w2, k + 1), shiftW(w2, k - 1), shiftW(w2, -k), shiftW(w2, k + 2)], `Each letter is shifted ${k} place${k > 1 ? 's' : ''} forward (${w1[0]}→${shiftW(w1, k)[0]}). Applying it to ${w2} gives ${c}.`, 'Find the shift for one letter, apply to all'); },
    (d) => { const [w1, w2] = R.sample(WORDS, 2), mir = (w) => w.split('').map((c) => ch(26 - pos(c))).join(''), c = mir(w2);
      return tmcq(`If ${w1} is coded as ${mir(w1)}, how will ${w2} be coded?`, c, [w2.split('').reverse().join(''), shiftW(w2, 1), mir(w2.split('').reverse().join('')), shiftW(w2, 3)], `Each letter is replaced by its opposite (position p → 27 − p). ${w2} becomes ${c}.`, 'Opposite letter = 27 − position'); },
    (d) => { const w = R.pick(WORDS), s = w.split('').reduce((a, c) => a + pos(c), 0);
      return mcq({ q: `If A = 1, B = 2, C = 3 … Z = 26, what is the sum of the letter values in the word "${w}"?`, ans: s, f: String, explain: `${w.split('').map((c) => `${c}=${pos(c)}`).join(' + ')} = ${s}.`, formula: 'Position values A=1 … Z=26' }); },
    Hd((d) => { const nouns = R.sample(['book', 'pen', 'tree', 'lamp', 'door', 'milk', 'cloud', 'river', 'stone'], 6), codes = R.sample(['ka', 'mo', 'ti', 'ra', 'su', 'ne', 'lo', 'pa', 'xe'], 6);
      const [w1, w2, w3, w4, w5, w6] = nouns, [c1, c2, c3, c4, c5, c6] = codes;
      const s1 = [w1, w2, w3], s2 = [w1, w4, w5], s3 = [w2, w4, w6], k1 = [c1, c2, c3], k2 = [c1, c4, c5], k3 = [c2, c4, c6];
      const sh = (a, b) => { const i = R.shuffle([0, 1, 2]); return [i.map((x) => a[x]).join(' '), i.map((x) => b[x]).join(' ')]; };
      const l1 = sh(s1, k1), l2 = sh(s2, k2), l3 = sh(s3, k3);
      return tmcq(`In a code language, "${l1[0]}" means "${l1[1]}"; "${l2[0]}" means "${l2[1]}"; "${l3[0]}" means "${l3[1]}". What is the code for "${w1}"?`, c1, [c2, c3, c4, c5, c6], `"${w1}" is the only word common to statements 1 and 2, and the only code common to both is "${c1}".`, 'Find the common word and the common code'); }),
    Xd((d) => { const k = R.int(1, 4), w = R.pick(WORDS), c = shiftW(w, k).split('').reverse().join('');
      return tmcq(`In a code, each letter of a word is moved ${k} place${k > 1 ? 's' : ''} forward and the result is then written backwards. How is "${w}" coded?`, c, [shiftW(w, k), w.split('').reverse().join(''), shiftW(w, -k).split('').reverse().join(''), shiftW(w, k + 1).split('').reverse().join('')], `Shift +${k}: ${shiftW(w, k)}. Reverse it: ${c}.`, 'Apply steps in the stated order'); }),
  ]);

  /* ---- Blood Relations ---- */
  reg(L, 'Blood Relations', [
    (d) => { const [m1, m2] = R.male(2), [f1, f2] = R.female(2);
      const T = [
        [`${m1} is the brother of ${f1}. ${f1} is the mother of ${m2}. How is ${m1} related to ${m2}?`, 'Maternal uncle', ['Father', 'Grandfather', 'Nephew', 'Paternal uncle']],
        [`${f1} is the daughter of ${m1}. ${m1} is the brother of ${m2}. How is ${f1} related to ${m2}?`, 'Niece', ['Sister', 'Daughter', 'Aunt', 'Cousin']],
        [`${m1} is the father of ${f1}. ${f1} is the wife of ${m2}. How is ${m1} related to ${m2}?`, 'Father-in-law', ['Father', 'Brother-in-law', 'Grandfather', 'Uncle']],
        [`${f1} is the sister of ${m1}. ${m1} is the son of ${f2}. How is ${f2} related to ${f1}?`, 'Mother', ['Aunt', 'Grandmother', 'Sister', 'Daughter']],
        [`${m1} is the son of ${m2}. ${m2} is the father of ${f1}. How is ${f1} related to ${m1}?`, 'Sister', ['Cousin', 'Mother', 'Aunt', 'Niece']],
        [`${f1} is the wife of ${m1}. ${m1} is the brother of ${m2}. How is ${f1} related to ${m2}?`, 'Sister-in-law', ['Sister', 'Aunt', 'Mother-in-law', 'Cousin']],
        [`${m1} is the husband of ${f1}. ${f1} is the sister of ${m2}. How is ${m1} related to ${m2}?`, 'Brother-in-law', ['Brother', 'Uncle', 'Father-in-law', 'Cousin']],
        [`${f1} is the mother of ${m1}. ${m1} is the father of ${f2}. How is ${f1} related to ${f2}?`, 'Paternal grandmother', ['Mother', 'Aunt', 'Maternal grandmother', 'Sister']],
        [`${m1} is the son of ${f1}. ${f1} is the sister of ${m2}. How is ${m1} related to ${m2}?`, 'Nephew', ['Son', 'Brother', 'Cousin', 'Uncle']],
        [`Pointing to a man, ${m1} said, "He is the son of my mother's only brother." How is the man related to ${m1}?`, 'Cousin', ['Brother', 'Nephew', 'Uncle', 'Son']],
        [`Pointing to a woman, ${m1} said, "She is the wife of my father's only son." How is the woman related to ${m1}?`, 'Wife', ['Sister', 'Mother', 'Aunt', 'Sister-in-law']],
        [`${m1} said to ${f1}, "Your mother is the only daughter of my mother." How is ${m1} related to ${f1}?`, 'Maternal uncle', ['Father', 'Brother', 'Grandfather', 'Cousin']],
        [`${m1} is the brother of ${f1}. ${f1} is the sister of ${m2}. ${m2} is the father of ${f2}. How is ${m1} related to ${f2}?`, 'Uncle', ['Father', 'Brother', 'Grandfather', 'Nephew']],
      ];
      const pool = d === 0 ? T.slice(0, 6) : d === 1 ? T.slice(2, 10) : T.slice(7); const t = R.pick(pool);
      return tmcq(t[0], t[1], t[2], `Work through the statements step by step: the answer is ${t[1]}.`, 'Break the chain into one link at a time'); },
  ]);

  /* ---- Direction Sense ---- */
  const DIRS = ['North', 'East', 'South', 'West'];
  reg(L, 'Direction Sense', [
    (d) => { const st = R.int(0, 3), turns = Array.from({ length: d + 2 }, () => R.pick([['left', -1], ['right', 1], ['back', 2]])); const f = (st + turns.reduce((a, t) => a + t[1], 0) + 400) % 4; const [nm] = R.male(1);
      return tmcq(`${nm} is facing ${DIRS[st]}. He turns ${turns.map((t) => (t[0] === 'back' ? 'about (180°)' : t[0])).join(', then ')}. In which direction is he facing now?`, DIRS[f], DIRS.filter((x) => x !== DIRS[f]), `Start: ${DIRS[st]}. A right turn is +90° (clockwise), left −90°, about-turn 180°. Final direction: ${DIRS[f]}.`, 'Right = clockwise; left = anticlockwise'); },
    (d) => { const [a, b] = R.pick([[3, 4], [6, 8], [5, 12], [9, 12], [8, 15], [12, 16], [15, 20], [10, 24]]), st = R.int(0, 3), t = R.pick([1, 3]); const [nm] = R.male(1), kk = d === 2 ? 1 : 1;
      return mcq({ q: `${nm} walks ${a} km ${DIRS[st].toLowerCase()}, then turns ${t === 1 ? 'right' : 'left'} and walks ${b} km. How far is he from the starting point?`, ans: Math.sqrt(a * a + b * b), f: (v) => v + ' km', explain: `The two legs are perpendicular. Distance = √(${a}² + ${b}²) = √${a * a + b * b} = ${Math.sqrt(a * a + b * b)} km.`, formula: "Pythagoras: d = √(x² + y²)" }); },
    Hd((d) => { const [a, b] = R.pick([[3, 4], [6, 8], [5, 12], [9, 12]]), extra = R.int(2, 9), [nm] = R.male(1), dirs = ['North', 'East', 'South', 'West'];
      const x = b, y = a - extra + extra; // move N a, E b, S extra, then back N extra? keep exact
      const legs = [[0, a + extra], [1, b], [2, extra]]; let px = 0, py = 0; legs.forEach(([di, dist]) => { if (di === 0) py += dist; if (di === 1) px += dist; if (di === 2) py -= dist; });
      const dist = Math.hypot(px, py);
      return mcq({ q: `${nm} walks ${a + extra} km north, then ${b} km east, then ${extra} km south. How far is he from the starting point?`, ans: dist, f: (v) => v + ' km', explain: `Net north = ${a + extra} − ${extra} = ${a} km; east = ${b} km. Distance = √(${a}² + ${b}²) = ${dist} km.`, formula: 'Net displacement, then Pythagoras' }); }),
    Hd((d) => { const [nm] = R.male(1), a = R.int(2, 9), b = R.int(2, 9); const px = b, py = a; const dirn = (py > 0 ? 'North' : 'South') + '-' + (px > 0 ? 'East' : 'West');
      return tmcq(`${nm} walks ${a} km towards the North and then ${b} km towards the East. In which direction is he from his starting point?`, 'North-East', ['South-East', 'North-West', 'South-West', 'East'], `He ends up ${a} km north and ${b} km east of the start, so he is to the North-East.`, 'Resultant of two perpendicular moves'); }),
  ]);

  /* ---- Seating Arrangement & Puzzles (brute force uniqueness) ---- */
  function perms(a) { if (a.length <= 1) return [a]; const o = []; a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach((p) => o.push([x, ...p]))); return o; }
  reg(L, 'Seating Arrangement', [
    (d) => {
      const n = d === 2 ? 6 : 5, names = R.people(n), truth = R.shuffle(names), P = (nm, arr) => arr.indexOf(nm);
      const clue = () => {
        const a = R.pick(names), b = R.pick(names.filter((x) => x !== a)), c = R.pick(names.filter((x) => x !== a && x !== b)), t = R.int(0, d === 0 ? 3 : 6);
        const pa = P(a, truth), pb = P(b, truth), pc = P(c, truth);
        if (t === 0) { const k = pa; const txt = k === 0 ? `${a} sits at the extreme left end.` : k === n - 1 ? `${a} sits at the extreme right end.` : `${a} sits at position ${k + 1} from the left.`; return [txt, (arr) => P(a, arr) === k]; }
        if (t === 1 || t === 3) { if (pb !== pa + 1) { if (pa !== pb + 1) return null; return [`${b} sits immediately to the left of ${a}.`, (arr) => P(b, arr) + 1 === P(a, arr)]; } return [`${a} sits immediately to the left of ${b}.`, (arr) => P(a, arr) + 1 === P(b, arr)]; }
        if (t === 2) { if (Math.abs(pa - pb) <= 1) return null; return [`${a} sits somewhere to the ${pa < pb ? 'left' : 'right'} of ${b}, but not next to ${b}.`, (arr) => (pa < pb ? P(a, arr) < P(b, arr) : P(a, arr) > P(b, arr)) && Math.abs(P(a, arr) - P(b, arr)) > 1]; }
        if (t === 4) { if (Math.abs(pb - pa) !== 2 || pc !== Math.min(pa, pb) + 1) return null; return [`${c} sits between ${a} and ${b}, with one person on each side of ${c} being ${a} and ${b}.`, (arr) => P(c, arr) === (P(a, arr) + P(b, arr)) / 2 && Math.abs(P(a, arr) - P(b, arr)) === 2]; }
        if (t === 5) { if (Math.abs(pa - pb) === 1) return null; return [`${a} and ${b} are not sitting next to each other.`, (arr) => Math.abs(P(a, arr) - P(b, arr)) !== 1]; }
        const gap = Math.abs(pa - pb) - 1; if (gap < 1) return null; return [`Exactly ${gap} person${gap > 1 ? 's' : ''} sit${gap > 1 ? '' : 's'} between ${a} and ${b}.`, (arr) => Math.abs(P(a, arr) - P(b, arr)) - 1 === gap];
      };
      const all = perms(names); let cands = all.slice(); const used = [], texts = new Set();
      for (let g = 0; g < 400 && cands.length > 1 && used.length < 9; g++) { const c = clue(); if (!c || texts.has(c[0])) continue; const nc = cands.filter(c[1]); if (nc.length < cands.length && nc.length >= 1) { cands = nc; used.push(c[0]); texts.add(c[0]); } }
      if (cands.length !== 1) throw new Error('not unique'); const sol = cands[0];
      const askPos = R.pick([0, n - 1, Math.floor(n / 2)]), label = askPos === 0 ? 'at the extreme left end' : askPos === n - 1 ? 'at the extreme right end' : n % 2 ? 'in the middle' : `at position ${askPos + 1} from the left`;
      const ans = sol[askPos];
      return tmcq(`${n} friends – ${names.join(', ')} – sit in a row, with positions numbered 1 to ${n} from left to right. Read the clues:\n${R.shuffle(used).map((u, i) => `${i + 1}. ${u}`).join('\n')}\nWho sits ${label}?`, ans, names.filter((x) => x !== ans), `Combining all the clues gives exactly one arrangement (left to right): ${sol.join(', ')}. So ${ans} sits ${label}.`, 'Place certain clues first, then eliminate'); },
  ]);

  reg(L, 'Puzzles', [
    (d) => { const n = d === 0 ? 4 : 5, names = R.people(n), order = R.shuffle(names), tall = R.pick(['taller', 'heavier', 'older']); const rank = (nm, arr) => arr.indexOf(nm);
      const all = perms(names); let cands = all.slice(); const clues = [], seen = new Set();
      for (let g = 0; g < 300 && cands.length > 1; g++) { const i = R.int(0, n - 2), j = R.int(i + 1, n - 1), a = order[i], b = order[j], txt = `${a} is ${tall} than ${b}.`; if (seen.has(txt)) continue; const nc = cands.filter((p) => rank(a, p) < rank(b, p)); if (nc.length < cands.length) { cands = nc; clues.push(txt); seen.add(txt); } }
      if (cands.length !== 1) throw new Error('nu'); const sol = cands[0], adj = tall === 'taller' ? ['tallest', 'shortest'] : tall === 'heavier' ? ['heaviest', 'lightest'] : ['oldest', 'youngest'];
      const k = R.pick([0, n - 1, 1]), idxs = ['', '', 'second'], lab = k === 0 ? adj[0] : k === n - 1 ? adj[1] : `second ${adj[0]}`;
      return tmcq(`Among ${names.join(', ')}:\n${R.shuffle(clues).join('\n')}\nWho is the ${lab}?`, sol[k], names.filter((x) => x !== sol[k]), `The clues give the single order (${adj[0]} → ${adj[1]}): ${sol.join(' > ')}. The ${lab} is ${sol[k]}.`, 'Chain the comparisons into one ordering'); },
    (d) => { const c = R.int(5, 20), k = R.int(5, 20), heads = c + k, legs = 2 * c + 4 * k;
      return mcq({ q: `A farm has hens and cows. Together they have ${heads} heads and ${legs} legs. How many cows are there?`, ans: k, f: String, explain: `Let cows = x. Legs: 2(${heads} − x) + 4x = ${legs} ⇒ 2x = ${legs - 2 * heads} ⇒ x = ${k}.`, formula: 'legs = 2·hens + 4·cows' }); },
    Hd((d) => { const [a, b, r1, r2] = R.until(() => [R.pick([4, 5, 6, 7, 8, 9]), R.pick([4, 5, 6, 7, 8, 9]), R.int(1, 3), R.int(1, 3)], ([a, b, r1, r2]) => a !== b && r1 < a && r2 < b); const l = M.lcm(a, b), ans = (() => { for (let n = Math.max(r1, r2) + 1; n < 1000; n++) if (n % a === r1 && n % b === r2) return n; return null; })();
      if (!ans || ans > 200) throw new Error('x');
      return mcq({ q: `What is the smallest number greater than 10 which leaves a remainder ${r1} when divided by ${a} and a remainder ${r2} when divided by ${b}?`, ans: (() => { for (let n = 11; n < 1000; n++) if (n % a === r1 && n % b === r2) return n; })(), f: String, explain: `Check numbers that give remainder ${r1} on division by ${a}; the first that also gives remainder ${r2} on division by ${b} is the answer.`, formula: 'Search over a ≡ r₁ (mod a) values' }); }),
  ]);

  /* ---- Syllogism (model checking over all Venn-region sets) ---- */
  const ST = {
    all: (a, b) => (m) => m.every((r) => !(r & (1 << a)) || r & (1 << b)),
    no: (a, b) => (m) => m.every((r) => !(r & (1 << a) && r & (1 << b))),
    some: (a, b) => (m) => m.some((r) => r & (1 << a) && r & (1 << b)),
    somenot: (a, b) => (m) => m.some((r) => r & (1 << a) && !(r & (1 << b))),
  };
  const stText = (t, x, y) => ({ all: `All ${x} are ${y}.`, no: `No ${x} are ${y}.`, some: `Some ${x} are ${y}.`, somenot: `Some ${x} are not ${y}.` }[t]);
  const MODELS = []; for (let mask = 0; mask < 256; mask++) { const m = []; for (let r = 0; r < 8; r++) if (mask & (1 << r)) m.push(r); MODELS.push(m); }
  reg(L, 'Syllogism', [
    (d) => {
      const nouns = R.sample(['pens', 'books', 'tables', 'chairs', 'roads', 'houses', 'flowers', 'trees', 'birds', 'cats', 'lamps', 'cars', 'boxes', 'rivers'], 3), types = ['all', 'no', 'some', 'somenot'];
      const mk = () => { const pairs = R.shuffle([[0, 1], [1, 2], [0, 2], [1, 0], [2, 1], [2, 0]]).slice(0, 1); return null; };
      const p1 = [R.pick(types.slice(0, d === 0 ? 3 : 4)), 0, 1], p2 = R.chance(0.5) ? [R.pick(types.slice(0, d === 0 ? 3 : 4)), 1, 2] : [R.pick(types.slice(0, d === 0 ? 3 : 4)), 2, 1];
      const s1 = [p1[0], p1[1], p1[2]], s2 = [p2[0], p2[1], p2[2]]; 
      const prem = [ST[s1[0]](s1[1], s1[2]), ST[s2[0]](s2[1], s2[2])]; const ms = MODELS.filter((m) => prem.every((p) => p(m)));
      if (ms.length === 0) throw new Error('inconsistent'); // premises must be satisfiable (existential statements need regions)
      const cc = () => { const t = R.pick(types), pr = R.pick([[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]]); return [t, pr[0], pr[1]]; };
      const c1 = cc(), c2 = cc(); if (c1.join() === c2.join()) throw new Error('same');
      if ([s1, s2].some((p) => [c1, c2].some((c) => p.join() === c.join()))) throw new Error('premise');
      const f1 = ms.every(ST[c1[0]](c1[1], c1[2])), f2 = ms.every(ST[c2[0]](c2[1], c2[2]));
      if (!f1 && !f2 && ms.every((m) => ST[c1[0]](c1[1], c1[2])(m) || ST[c2[0]](c2[1], c2[2])(m))) throw new Error('either-or');
      if (d === 2 && !(f1 || f2) && R.chance(0.5)) throw new Error('prefer');
      const T = (c) => stText(c[0], nouns[c[1]], nouns[c[2]]);
      return concOpts(f1, f2, `Statements:\n1. ${stText(s1[0], nouns[s1[1]], nouns[s1[2]])}\n2. ${stText(s2[0], nouns[s2[1]], nouns[s2[2]])}\nConclusions:\nI. ${T(c1)}\nII. ${T(c2)}`, `Draw Venn diagrams for every possible way the statements can hold. A conclusion follows only if it is true in every case. Here Conclusion I ${f1 ? 'follows' : 'does not follow'} and Conclusion II ${f2 ? 'follows' : 'does not follow'}.`, 'A conclusion must hold in ALL possible diagrams'); },
  ]);

  /* ---- Analogy ---- */
  const AN = [
    ['Pen : Write', 'Knife', 'Cut', ['Sharpen', 'Kitchen', 'Steel']], ['Doctor : Hospital', 'Teacher', 'School', ['Student', 'Book', 'Class']], ['Bird : Nest', 'Bee', 'Hive', ['Honey', 'Flower', 'Sting']], ['Eye : See', 'Ear', 'Hear', ['Sound', 'Listen', 'Hair']],
    ['Fish : Water', 'Camel', 'Desert', ['Hump', 'Sand', 'Journey']], ['Hot : Cold', 'Day', 'Night', ['Sun', 'Light', 'Morning']], ['Painter : Brush', 'Writer', 'Pen', ['Paper', 'Story', 'Poem']], ['Cow : Calf', 'Dog', 'Puppy', ['Kitten', 'Bark', 'Bone']],
    ['Foot : Shoe', 'Hand', 'Glove', ['Finger', 'Wrist', 'Ring']], ['Book : Library', 'Painting', 'Museum', ['Canvas', 'Artist', 'Colour']], ['Tiger : Cub', 'Lion', 'Cub', ['Pride', 'Roar', 'Mane']], ['Hour : Minute', 'Minute', 'Second', ['Day', 'Clock', 'Week']],
    ['Soldier : Army', 'Player', 'Team', ['Ball', 'Coach', 'Match']], ['Flower : Petal', 'Book', 'Page', ['Cover', 'Author', 'Shelf']], ['Light : Lamp', 'Heat', 'Heater', ['Cold', 'Fire', 'Summer']], ['Surgeon : Scalpel', 'Carpenter', 'Saw', ['Wood', 'Table', 'Nail']],
    ['Thermometer : Temperature', 'Barometer', 'Pressure', ['Weather', 'Rain', 'Wind']], ['Ice : Cold', 'Fire', 'Hot', ['Smoke', 'Red', 'Burn']], ['Cobbler : Shoes', 'Tailor', 'Clothes', ['Needle', 'Cloth', 'Shop']], ['Monarchy : King', 'Democracy', 'President', ['Voter', 'Parliament', 'Law']],
  ];
  reg(L, 'Analogy', [
    (d) => { const t = APQ_pick(AN, d); return tmcq(`Choose the pair that completes the analogy:\n${t[0]} :: ${t[1]} : ?`, t[2], t[3], `The relation in "${t[0]}" is the same as in "${t[1]} : ${t[2]}".`, 'Identify the relationship, then apply it'); },
    (d) => { const n = R.int(2, 12 + d * 6), k = R.pick([2, 3]), m = R.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13].filter((x) => x !== n)), ans = m ** k;
      return mcq({ q: `Find the missing number: ${n} : ${n ** k} :: ${m} : ?`, ans, f: String, explain: `${n}${sup(k)} = ${n ** k}, so ${m}${sup(k)} = ${ans}.`, formula: 'Look for squares / cubes / multiples' }); },
    (d) => { const a = R.pick(['CAT', 'DOG', 'SUN', 'PEN', 'BOX']), b = R.pick(['FAN', 'MAP', 'JAR', 'HEN', 'TOP']), k = R.int(1, 3), c = shiftW(b, k);
      return tmcq(`${a} : ${shiftW(a, k)} :: ${b} : ?`, c, [shiftW(b, k + 1), shiftW(b, -k), b.split('').reverse().join(''), shiftW(b, k - 1)], `Each letter moves ${k} step${k > 1 ? 's' : ''} forward, so ${b} → ${c}.`, 'Letter-shifting analogy'); },
  ]);
  function APQ_pick(bank, d) { return R.pick(bank); }

  /* ---- Classification ---- */
  const POOLS = [['Apple', 'Mango', 'Banana', 'Grapes', 'Orange', 'Papaya'], ['Dog', 'Cat', 'Horse', 'Cow', 'Goat', 'Sheep'], ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn'], ['Iron', 'Copper', 'Gold', 'Silver', 'Zinc', 'Lead'], ['Car', 'Bus', 'Truck', 'Train', 'Bike', 'Scooter'], ['Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Orange'], ['Hindi', 'Tamil', 'Telugu', 'Bengali', 'Marathi', 'Gujarati'], ['Doctor', 'Engineer', 'Lawyer', 'Teacher', 'Pilot', 'Architect'], ['Piano', 'Guitar', 'Violin', 'Flute', 'Drum', 'Sitar']];
  const ODD = { 0: ['Potato', 'Carrot', 'Onion'], 1: ['Eagle', 'Parrot', 'Crow'], 2: ['Moon', 'Sun', 'Comet'], 3: ['Plastic', 'Wood', 'Glass'], 4: ['Aeroplane', 'Ship', 'Helicopter'], 5: ['Table', 'Chair', 'Bed'], 6: ['English', 'French', 'German'], 7: ['Pen', 'Pencil', 'Eraser'], 8: ['Painting', 'Drawing', 'Sketch'] };
  reg(L, 'Classification', [
    (d) => { const i = R.int(0, POOLS.length - 1), grp = R.sample(POOLS[i], 3), odd = R.pick(ODD[i]); if (i === 5 || i === 8 || i === 4) throw new Error('amb');
      return tmcq(`Find the odd one out:`, odd, grp, `${grp.join(', ')} belong to the same group, but ${odd} does not.`, 'Group by common property'); },
    (d) => { const t = R.int(0, 3), pick = (arr, n) => R.sample(arr, n);
      if (t === 0) { const pr = pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29], 3), cm = R.pick([9, 15, 21, 25, 27, 33, 35]); return tmcq(`Find the odd number out:`, String(cm), pr.map(String), `${pr.join(', ')} are prime numbers; ${cm} is composite.`, 'Prime numbers have exactly two factors').constructor === Object ? tmcq(`Find the odd number out (options): ${[...pr, cm].join(', ')}`, String(cm), pr.map(String), `${pr.join(', ')} are prime numbers; ${cm} is composite.`, 'Prime numbers have exactly two factors') : null; }
      if (t === 1) { const sq = pick([4, 9, 16, 25, 36, 49, 64, 81, 100, 121], 3), nn = R.pick([15, 20, 30, 50, 90, 110]); return tmcq(`Find the odd number out (options): ${[...sq, nn].join(', ')}`, String(nn), sq.map(String), `${sq.join(', ')} are perfect squares; ${nn} is not.`, 'Perfect squares'); }
      const k = R.pick([3, 4, 6, 7, 9]), ms = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 3).map((x) => x * k), nn = R.int(2, 12) * k + R.int(1, k - 1);
      return tmcq(`Find the odd number out (options): ${[...ms, nn].join(', ')}`, String(nn), ms.map(String), `${ms.join(', ')} are multiples of ${k}; ${nn} is not.`, 'Multiples of the same number'); },
  ]);
  // Re-wire first classification template to include options in the stem
  APQ.GEN['logic:classification'][0] = (d) => { const i = R.pick([0, 1, 2, 3, 6, 7]), grp = R.sample(POOLS[i], 3), odd = R.pick(ODD[i]); return tmcq(`Find the odd one out from: ${R.shuffle([...grp, odd]).join(', ')}`, odd, grp, `${grp.join(', ')} belong to the same group, but ${odd} does not.`, 'Group by the common property'); };
  APQ.GEN['logic:classification'][1] = (d) => { const t = R.int(0, 2);
    if (t === 0) { const pr = R.sample([2, 3, 5, 7, 11, 13, 17, 19, 23, 29], 3), cm = R.pick([9, 15, 21, 25, 27, 33, 35]); return tmcq(`Find the odd number out: ${R.shuffle([...pr, cm]).join(', ')}`, String(cm), pr.map(String), `${pr.join(', ')} are prime; ${cm} is composite.`, 'Primes have exactly two factors'); }
    if (t === 1) { const sq = R.sample([4, 9, 16, 25, 36, 49, 64, 81, 100, 121], 3), nn = R.pick([15, 20, 30, 50, 90, 110]); return tmcq(`Find the odd number out: ${R.shuffle([...sq, nn]).join(', ')}`, String(nn), sq.map(String), `${sq.join(', ')} are perfect squares; ${nn} is not.`, 'Perfect squares'); }
    const k = R.pick([3, 4, 6, 7, 9]), ms = R.sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 3).map((x) => x * k), nn = R.int(2, 12) * k + R.int(1, k - 1); return tmcq(`Find the odd number out: ${R.shuffle([...ms, nn]).join(', ')}`, String(nn), ms.map(String), `${ms.join(', ')} are multiples of ${k}; ${nn} is not.`, 'Multiples of the same number'); };

  /* ---- Ranking and Order ---- */
  reg(L, 'Ranking and Order', [
    (d) => { const n = R.int(20, 60), p = R.int(3, n - 5), q = n + 1 - p; const [nm] = R.people(1);
      return mcq({ q: `${nm} ranks ${p}th from the top and ${q}th from the bottom in a class. How many students are there in the class?`, ans: n, f: String, explain: `Total = ${p} + ${q} − 1 = ${n}.`, formula: 'Total = Rank from top + Rank from bottom − 1' }); },
    (d) => { const n = R.int(25, 50), a = R.int(5, 15), b = R.int(5, 15), [x, y] = R.people(2);
      return mcq({ q: `In a row of ${n} students, ${x} is ${a}th from the left end and ${y} is ${b}th from the right end. How many students are between them? (Assume they do not overlap and ${x} is to the left of ${y}.)`, ans: n - a - b, f: String, explain: `Positions from left: ${x} = ${a}, ${y} = ${n - b + 1}. Between them = ${n - b + 1} − ${a} − 1 = ${n - a - b}.`, formula: 'Between = Total − (a + b)' }); },
    Hd((d) => { const n = R.int(30, 50), p = R.int(8, 18), q = R.int(5, 12), sh = R.int(3, 7), [x, y] = R.people(2); const ans = p + sh;
      return mcq({ q: `In a row of ${n} students, ${x} is ${p}th from the left. ${y} is ${sh} places to the right of ${x}. What is ${y}'s position from the left end?`, ans, f: (v) => v + 'th', explain: `Position = ${p} + ${sh} = ${ans}th from the left.`, formula: 'Add the shift to the position' }); }),
    Xd((d) => { const n = R.int(30, 60), a = R.int(8, 20), b = R.int(8, 20), s = R.int(4, 9), [x, y] = R.people(2); // after swapping x moves right
      const fromLeft = a + s; // x originally a from left, y at a+s from left; after exchange x is at a+s
      return mcq({ q: `In a row of ${n} students, ${x} is ${a}th from the left and ${y} is ${s} places to the right of ${x}. If they exchange positions, what will ${x}'s position from the right end be?`, ans: n - fromLeft + 1, f: (v) => v + 'th', explain: `${y} is at ${a} + ${s} = ${fromLeft}th from the left. After exchanging, ${x} is at ${fromLeft}th from the left = ${n} − ${fromLeft} + 1 = ${n - fromLeft + 1}th from the right.`, formula: 'Position from right = Total − Position from left + 1' }); }),
  ]);

  /* ---- Statement and Conclusion ---- */
  reg(L, 'Statement and Conclusion', [
    (d) => { const pairs = [['students', 'disciplined'], ['employees', 'punctual'], ['players', 'fit'], ['members', 'eligible to vote'], ['managers', 'trained']], [A_, B_] = R.pick(pairs), [nm] = R.male(1);
      return concOpts(true, false, `Statement: All ${A_} of the institute are ${B_}. ${nm} is one of the ${A_}.\nConclusions:\nI. ${nm} is ${B_}.\nII. All ${B_} persons are ${A_} of the institute.`, `From "All A are B" and "x is A" we get "x is B" (I follows). The reverse (II) does not follow.`, 'All A are B does not imply All B are A'); },
    (d) => { const n = R.int(30, 60), x = R.int(5, n - 5), more = x > n / 2;
      return concOpts(x < n, more, `Statement: In a class of ${n} students, ${x} students passed the test.\nConclusions:\nI. Some students did not pass.\nII. More than half of the class passed.`, `${n - x} students did not pass, so I follows. ${x} ${more ? '>' : '≤'} ${n / 2}, so II ${more ? 'follows' : 'does not follow'}.`, 'Compare with the numbers given'); },
    (d) => { const [nm] = R.female(1), y = R.int(2, 4);
      return concOpts(true, true, `Statement: Only those employees who have completed 5 years of service are eligible for gratuity. ${nm} has completed ${y} years of service.\nConclusions:\nI. ${nm} is not eligible for gratuity.\nII. An employee with 4 years of service is not eligible for gratuity.`, `"Only those with ≥ 5 years" are eligible, so ${nm} (${y} years) is not eligible (I). Anyone with 4 years is also not eligible (II).`, '"Only" restricts the group'); },
    (d) => { const A_ = R.pick(['doctors', 'artists', 'singers', 'teachers']), B_ = R.pick(['women', 'Indians', 'graduates', 'musicians']);
      return concOpts(false, true, `Statement: Some ${A_} are ${B_}.\nConclusions:\nI. All ${B_} are ${A_}.\nII. Some ${B_} are ${A_}.`, `"Some A are B" implies "Some B are A" (II) but not "All B are A" (I).`, 'Some A are B ⇒ Some B are A'); },
    (d) => { const [a, b, c] = R.male(3);
      return concOpts(true, false, `Statement: ${a} is taller than ${b}. ${c} is shorter than ${b}.\nConclusions:\nI. ${a} is taller than ${c}.\nII. ${c} is taller than ${a}.`, `${a} > ${b} > ${c}, so I follows and II does not.`, 'Chain the comparisons'); },
    (d) => { const m = R.int(40, 90), k = R.pick([10, 20, 30]);
      return concOpts(true, false, `Statement: Everyone who scores above ${m}% in the screening test is called for an interview. Rohan scored ${m + k}%.\nConclusions:\nI. Rohan will be called for an interview.\nII. Rohan will be selected for the job.`, `Scoring above ${m}% guarantees an interview call (I). Selection is not mentioned (II).`, 'Stay within the given statement'); },
  ]);

  /* ---- Statement and Assumption ---- */
  const AS_ = [
    ['The company has advertised through newspapers for 50 sales executive posts.', 'Enough qualified candidates read newspapers.', 'The company has no other way to find candidates.', true, false],
    ['"Carry an umbrella; it may rain today."', 'An umbrella gives protection from rain.', 'It will definitely rain today.', true, false],
    ['"Use ABC toothpaste for strong teeth."', 'Strong teeth are desirable.', 'No other toothpaste can give strong teeth.', true, false],
    ['The government has decided to give free textbooks to all primary school students.', 'Education of children is a priority for the government.', 'Some parents may not be able to afford textbooks.', true, true],
    ['The city council has banned plastic bags in all shops.', 'All shops will stop using plastic immediately.', 'Plastic bags are the only cause of pollution.', false, false],
    ['Notice: "Entry to the library is allowed only with a valid ID card."', 'All people have ID cards.', 'An ID card helps the library identify genuine members.', false, true],
    ['Ravi\'s mother told him to carry a jacket as it is cold outside.', 'Ravi never feels cold.', 'A jacket can protect against cold.', false, true],
    ['"Please call me before 8 pm tomorrow." – Rahul to his friend.', 'The friend has a way to call Rahul.', 'Rahul will not be available after 8 pm tomorrow.', true, false],
    ['The school has made yoga compulsory for all students.', 'Yoga is beneficial to students.', 'Students cannot concentrate without yoga.', true, false],
    ['A bank advertised: "Open a savings account with us and earn 6% interest."', 'People want to earn interest on their savings.', 'No other bank offers an interest rate.', true, false],
  ];
  reg(L, 'Statement and Assumption', [
    (d) => { const t = R.pick(AS_), O = ['Only assumption I is implicit', 'Only assumption II is implicit', 'Both I and II are implicit', 'Neither I nor II is implicit'], c = t[3] && t[4] ? O[2] : t[3] ? O[0] : t[4] ? O[1] : O[3];
      return tmcq(`Statement: ${t[0]}\nAssumptions:\nI. ${t[1]}\nII. ${t[2]}`, c, O.filter((x) => x !== c), `An assumption is implicit only if the statement would make no sense without it. Assumption I is ${t[3] ? '' : 'not '}implicit and Assumption II is ${t[4] ? '' : 'not '}implicit.`, 'Ask: "Must this be true for the statement to make sense?"'); },
  ]);

  /* ---- Inequality ---- */
  const SY = ['>', '≥', '=', '≤', '<'];
  function relBetween(syms, i, j) { let up = true, dn = true, strict = false; for (let k = i; k < j; k++) { const s = syms[k]; if (!'>≥='.includes(s)) up = false; if (!'<≤='.includes(s)) dn = false; if (s === '>' || s === '<') strict = true; } if (up) return strict ? '>' : '≥'; if (dn) return strict ? '<' : '≤'; return null; }
  function follows(syms, i, j, rel) { const r = relBetween(syms, Math.min(i, j), Math.max(i, j)); if (!r) return false; const fwd = i < j ? r : { '>': '<', '≥': '≤', '<': '>', '≤': '≥' }[r]; if (rel === '=') return syms.slice(Math.min(i, j), Math.max(i, j)).every((s) => s === '='); if (rel === '>') return fwd === '>'; if (rel === '<') return fwd === '<'; if (rel === '≥') return fwd === '>' || fwd === '≥'; if (rel === '≤') return fwd === '<' || fwd === '≤'; return false; }
  reg(L, 'Inequality', [
    (d) => { const n = d === 0 ? 4 : 5, letters = R.sample('PQRSTUVW'.split(''), n), syms = Array.from({ length: n - 1 }, () => R.pick(d === 0 ? ['>', '<', '='] : SY));
      const stmt = letters.map((l, i) => l + (i < n - 1 ? ' ' + syms[i] + ' ' : '')).join('');
      const mkc = () => { const i = R.int(0, n - 1), j = R.pick([...Array(n).keys()].filter((x) => x !== i)), rel = R.pick(['>', '<', '≥', '≤', '=']); return [i, j, rel]; };
      const c1 = mkc(), c2 = mkc(); if (c1.join() === c2.join()) throw new Error('same'); const f1 = follows(syms, ...c1), f2 = follows(syms, ...c2);
      if (!f1 && !f2) { const co = (c) => ({ '>': '≤', '<': '≥', '≥': '<', '≤': '>' }[c[2]]); if (c1[0] === c2[0] && c1[1] === c2[1] && co(c1) === c2[2]) throw new Error('either'); }
      const T = (c) => `${letters[c[0]]} ${c[2]} ${letters[c[1]]}`;
      return concOpts(f1, f2, `Statement: ${stmt}\nConclusions:\nI. ${T(c1)}\nII. ${T(c2)}\n(A conclusion follows only if it is definitely true.)`, `Join the relations through the common letters. Conclusion I ${f1 ? 'is definitely true' : 'is not definitely true'}; Conclusion II ${f2 ? 'is definitely true' : 'is not definitely true'}.`, 'Combine > with ≥ to get >; > with < gives no conclusion'); },
  ]);

  /* ---- Alphanumeric Series ---- */
  reg(L, 'Alphanumeric Series', [
    (d) => { const st = R.int(0, 8), s = R.int(1, 3), n0 = R.int(1, 9), s2 = R.int(1, 4), arr = Array.from({ length: 4 }, (_, i) => ch(st + i * s) + (n0 + i * s2)), ans = ch(st + 4 * s) + (n0 + 4 * s2);
      return tmcq(`Find the next term: ${arr.join(', ')}, ?`, ans, [ch(st + 4 * s) + (n0 + 4 * s2 + 1), ch(st + 4 * s + 1) + (n0 + 4 * s2), ch(st + 4 * s - 1) + (n0 + 4 * s2 - 1), ch(st + 5 * s) + (n0 + 5 * s2)], `Letters move +${s} and numbers +${s2} each time. Next: ${ans}.`, 'Treat the letter and number parts separately'); },
    (d) => { const len = R.int(14, 18) + d * 2, pool = 'ABEIKMOT57391'.split(''), seq = Array.from({ length: len }, () => R.pick(pool)); const v = 'AEIO'; let c = 0; for (let i = 0; i < len - 1; i++) if (v.includes(seq[i]) && /\d/.test(seq[i + 1])) c++; if (c < 1 || c > 5) throw new Error('c');
      return mcq({ q: `How many vowels in the following series are immediately followed by a digit?\n${seq.join(' ')}`, ans: c, f: String, explain: `Scan the series pair by pair; the pairs (vowel, digit) occur ${c} time${c > 1 ? 's' : ''}.`, formula: 'Scan each adjacent pair' }); },
    Hd((d) => { const st = R.int(0, 6), n0 = R.int(2, 9), arr = Array.from({ length: 4 }, (_, i) => (n0 + i * 2) + ch(st + i * 2)), ans = n0 + 8 + ch(st + 8);
      return tmcq(`Find the next term: ${arr.join(', ')}, ?`, ans, [(n0 + 8) + ch(st + 9), (n0 + 9) + ch(st + 8), (n0 + 6) + ch(st + 8), (n0 + 8) + ch(st + 7)], `Numbers increase by 2 and letters move +2 places each time. Next: ${ans}.`, 'Separate numbers and letters'); }),
  ]);

  /* ---- Calendar ---- */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayOf = (y, m, dd) => DAYS[new Date(Date.UTC(y, m, dd)).getUTCDay()];
  const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  reg(L, 'Calendar', [
    (d) => { const y = R.int(1990 + d * 0, 2030), m = R.int(0, 11), dd = R.int(1, 28), ans = dayOf(y, m, dd);
      return tmcq(`What was the day of the week on ${dd} ${MONTHS[m]} ${y}?`, ans, DAYS.filter((x) => x !== ans), `Using odd-day counting (or a calendar), ${dd} ${MONTHS[m]} ${y} was a ${ans}.`, 'Odd days: ordinary year 1, leap year 2'); },
    (d) => { const day = R.int(0, 6), a = R.int(1, 10), b = a + R.int(5, 18), ans = DAYS[(day + (b - a)) % 7];
      return tmcq(`If the ${a}th of a month is a ${DAYS[day]}, what day is the ${b}th of the same month?`, ans, DAYS.filter((x) => x !== ans), `Difference = ${b - a} days. ${b - a} mod 7 = ${(b - a) % 7}. ${DAYS[day]} + ${(b - a) % 7} = ${ans}.`, 'Day shift = (difference in dates) mod 7'); },
    (d) => { const a = R.int(1900, 1990), b = a + R.int(10, 80); let c = 0; for (let y = a; y < b; y++) if (isLeap(y)) c++;
      return mcq({ q: `How many leap years are there from ${a} to ${b - 1} (both inclusive)?`, ans: c, f: String, explain: `Count years divisible by 4 (excluding centuries not divisible by 400) between ${a} and ${b - 1}: ${c}.`, formula: 'Leap year: divisible by 4; centuries only if divisible by 400' }); },
    Hd((d) => { const y = R.int(1990, 2030), m = R.int(0, 11), dd = R.int(1, 28), k = R.int(20, 400), t = Date.UTC(y, m, dd) + k * 86400000, dt = new Date(t), ans = DAYS[dt.getUTCDay()];
      return tmcq(`If ${dd} ${MONTHS[m]} ${y} is a ${dayOf(y, m, dd)}, what day will it be after ${k} days?`, ans, DAYS.filter((x) => x !== ans), `${k} mod 7 = ${k % 7}. ${dayOf(y, m, dd)} + ${k % 7} days = ${ans}.`, 'Day shift = days mod 7'); }),
  ]);

  /* ---- Clock ---- */
  reg(L, 'Clock', [
    (d) => { const h = R.int(1, 12), m = R.pick(d === 0 ? [0, 15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55, 12, 18]), a = Math.abs(30 * h - 5.5 * m), ang = a > 180 ? 360 - a : a;
      return mcq({ q: `Find the angle between the hour hand and the minute hand of a clock at ${h}:${String(m).padStart(2, '0')}.`, ans: ang, f: (v) => fmt(v) + '°', explain: `Angle = |30H − 5.5M| = |30×${h} − 5.5×${m}| = ${fmt(a)}°${a > 180 ? `; smaller angle = 360 − ${fmt(a)} = ${fmt(ang)}°` : ''}.`, formula: 'θ = |30H − 5.5M|' }); },
    (d) => { const h = R.int(1, 11), m = R.int(0, 59), tot = 11 * 60 + 60 - (h * 60 + m), H = Math.floor(tot / 60), Mi = tot % 60, f = (a, b) => `${a}:${String(b).padStart(2, '0')}`;
      return tmcq(`What is the mirror image of the time ${f(h, m)} on a clock?`, f(H === 0 ? 12 : H, Mi), [f(H === 0 ? 12 : H, (Mi + 5) % 60), f(((H + 1) % 12) || 12, Mi), f(((H + 11) % 12) || 12, Mi), f(h, m === 0 ? 30 : (60 - m) % 60)], `Mirror image = 11:60 − ${f(h, m)} = ${f(H === 0 ? 12 : H, Mi)}.`, 'Mirror image = 11:60 − time'); },
    Hd((d) => mcq({ q: `How many times do the hands of a clock overlap in a day (24 hours)?`, ans: 22, f: String, dist: [11, 12, 24], explain: `The hands overlap 11 times in 12 hours, hence 22 times in 24 hours.`, formula: '11 overlaps per 12 hours' })),
    Hd((d) => { const h = R.int(1, 11), mins = (h * 60) / 5.5, ans = M.round(mins);
      return mcq({ q: `At how many minutes past ${h} o'clock will the minute hand and hour hand coincide? (Give the nearest value in minutes, 2 decimals allowed.)`, ans, f: (v) => fmt(v) + ' min', explain: `Hour hand is ${30 * h}° ahead; minute hand gains 5.5° per minute. Time = ${30 * h}/5.5 = ${fmt(mins)} minutes.`, formula: 't = 30H/5.5 minutes after H' }); }),
  ]);

  /* ---- Non-Verbal Reasoning (SVG figures) ---- */
  function fig(s) {
    const c = 22, r = 17; let pts = [];
    for (let i = 0; i < s.sides; i++) { const a = (i / s.sides) * Math.PI * 2 - Math.PI / 2; pts.push([c + r * Math.cos(a), c + r * Math.sin(a)].map((v) => v.toFixed(1)).join(',')); }
    let g = `<svg viewBox="0 0 44 44" class="nv"><polygon points="${pts.join(' ')}" class="${s.fill ? 'nv-f' : 'nv-s'}" stroke-width="1.6"/>`;
    g += `<g transform="rotate(${s.rot} ${c} ${c})"><line x1="${c}" y1="${c}" x2="${c}" y2="${c - 13}" class="nv-a" stroke-width="2"/><polygon points="${c},${c - 15} ${c - 3},${c - 10} ${c + 3},${c - 10}" class="nv-ah"/></g>`;
    for (let i = 0; i < s.dots; i++) g += `<circle cx="${8 + i * 7}" cy="40" r="2" class="nv-d"/>`;
    return g + '</svg>';
  }
  const figTxt = (s) => `${s.sides}-sided shape, ${s.fill ? 'filled' : 'hollow'}, arrow at ${s.rot}°, ${s.dots} dot${s.dots === 1 ? '' : 's'}`;
  reg(L, 'Non-Verbal Reasoning', [
    (d) => {
      const st = { sides: R.int(3, 5), rot: R.pick([0, 90, 180, 270]), dots: R.int(0, 2), fill: R.chance(0.5) };
      const rules = [() => (s) => ({ ...s, rot: (s.rot + 90) % 360 }), () => (s) => ({ ...s, sides: s.sides + 1 }), () => (s) => ({ ...s, dots: s.dots + 1 }), () => (s) => ({ ...s, fill: !s.fill }), () => (s) => ({ ...s, rot: (s.rot + 270) % 360 })];
      const nr = d === 0 ? 1 : d === 1 ? 2 : 3, use = R.sample([0, 1, 2, 3, 4].filter((x) => !(x === 0 && 0)), nr);
      if (use.includes(0) && use.includes(4)) throw new Error('conflict');
      const step = (s) => use.reduce((acc, k) => rules[k]()(acc), s); const series = [st]; for (let i = 0; i < 3; i++) series.push(step(series[i])); const next = step(series[3]);
      if (next.sides > 8 || next.dots > 5 || series.some((s) => s.sides > 8)) throw new Error('big');
      const wr = (m) => ({ ...next, ...m }); const cands = [wr({ rot: (next.rot + 90) % 360 }), wr({ sides: next.sides + (next.sides > 3 ? -1 : 1) }), wr({ dots: next.dots + 1 }), wr({ fill: !next.fill }), wr({ rot: (next.rot + 180) % 360 }), wr({ dots: Math.max(0, next.dots - 1) })];
      const key = (s) => JSON.stringify(s), seen = new Set([key(next)]), ds = []; R.shuffle(cands).forEach((c) => { if (!seen.has(key(c))) { seen.add(key(c)); ds.push(c); } });
      const opts = R.shuffle([next, ...ds.slice(0, 3)]), ai = opts.findIndex((o) => key(o) === key(next));
      const desc = use.map((k) => ['rotates 90° clockwise', 'gains one side', 'gains one dot', 'toggles between hollow and filled', 'rotates 90° anticlockwise'][k]);
      return { q: 'Which figure comes next in the series?', visual: `<div class="nv-row">${series.map((s) => `<div class="nv-cell">${fig(s)}</div>`).join('')}<div class="nv-cell nv-q">?</div></div>`, vtext: 'Series: ' + series.map(figTxt).join(' → ') + ' → ?', options: opts.map((o, i) => `<span class="nv-opt">${fig(o)}</span>`), optionsText: opts.map(figTxt), optHtml: true, answer: ai, explanation: `At each step the figure ${desc.join(' and ')}. Applying this once more gives: ${figTxt(next)}.`, formula: 'Track each attribute (shape, rotation, dots, shading) separately' };
    },
  ]);
})();
