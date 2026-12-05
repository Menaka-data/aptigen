/* AptiGen – question engine: template selection, validation, de-duplication, mock/daily builders */
(function () {
  'use strict';
  const APQ = window.APQ, { R } = APQ;
  const LEVELS = ['easy', 'medium', 'hard'];
  APQ.LEVELS = LEVELS;
  let uidN = 0;
  APQ.uid = () => 'q' + Date.now().toString(36) + (uidN++).toString(36) + Math.floor(Math.random() * 1e4).toString(36);

  function pickTemplate(topicId, d) {
    const fns = APQ.GEN[topicId]; if (!fns || !fns.length) return null;
    const ok = fns.filter((f) => (f.min || 0) <= d); const pool = ok.length ? ok : fns;
    const weighted = []; pool.forEach((f) => { const w = (f.min || 0) === d ? 3 : 1; for (let i = 0; i < w; i++) weighted.push(f); });
    return R.pick(weighted);
  }
  const keyOf = (q) => (q.q || '') + '||' + (q.vtext || '') + '||' + q.options.join('|');
  const qKey = (q) => (q.q || '') + '||' + (q.vtext || '') + '||' + q.options[q.answer];
  APQ.qKey = qKey;

  /** Generate one validated question for a topic + difficulty index (0-2). Returns null on failure. */
  APQ.genOne = function (topicId, d) {
    for (let tries = 0; tries < 25; tries++) {
      const fn = pickTemplate(topicId, d); if (!fn) return null;
      let q; try { q = fn(d); } catch (e) { continue; }
      if (!APQ.validate(q)) continue;
      const t = APQ.topicById(topicId), c = APQ.catById(t.cat);
      return Object.assign(q, { id: APQ.uid(), topic: topicId, topicName: t.name, cat: c.id, catName: c.name, level: LEVELS[d], source: 'built-in' });
    }
    return null;
  };

  /**
   * Generate a set of unique questions.
   * opts: { topicIds:[], difficulty:'easy|medium|hard|mixed', count, exclude:Set }
   * returns { questions, shortfall, relaxed }
   */
  APQ.generate = function (opts) {
    const topics = opts.topicIds.filter((t) => APQ.GEN[t]); const out = [], seen = new Set(opts.exclude || []); let relaxed = false;
    const lvl = () => (opts.difficulty === 'mixed' ? R.int(0, 2) : Math.max(0, LEVELS.indexOf(opts.difficulty)));
    const order = R.shuffle(topics); let i = 0, fails = 0;
    while (out.length < opts.count && fails < opts.count * 25 + 60) {
      const tid = order[i++ % order.length]; let d = lvl();
      if (fails > opts.count * 12 && opts.difficulty !== 'mixed') { d = R.int(0, 2); }
      const q = APQ.genOne(tid, d);
      if (!q) { fails++; continue; }
      const k = qKey(q); if (seen.has(k)) { fails++; continue; }
      if (opts.difficulty !== 'mixed' && q.level !== opts.difficulty) relaxed = true;
      seen.add(k); out.push(q);
    }
    out.forEach((q, n) => (q.no = n + 1));
    return { questions: out, shortfall: Math.max(0, opts.count - out.length), relaxed };
  };

  APQ.topicsOf = (catId) => APQ.catById(catId).topics.map((t) => t.id);
  APQ.allTopicIds = () => APQ.ALL_TOPICS.map((t) => t.id);

  /** Mock test: weighted mix of the four categories */
  APQ.generateMock = function (total, difficulty) {
    const w = { quant: 0.4, logic: 0.25, verbal: 0.2, di: 0.15 }; const seen = new Set(), qs = []; let left = total;
    const cats = Object.keys(w); cats.forEach((c, i) => { const n = i === cats.length - 1 ? left : Math.round(total * w[c]); left -= n; const r = APQ.generate({ topicIds: APQ.topicsOf(c), difficulty, count: n, exclude: seen }); r.questions.forEach((q) => { seen.add(qKey(q)); qs.push(q); }); });
    qs.forEach((q, n) => { q.no = n + 1; });
    return { questions: qs, shortfall: total - qs.length };
  };

  /** Daily challenge: deterministic per date */
  APQ.dailySeed = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  APQ.generateDaily = function () {
    return APQ.withSeed('apq-daily-' + APQ.dailySeed(), () => {
      const seen = new Set(), qs = []; const plan = [['quant', 4], ['logic', 3], ['verbal', 2], ['di', 1]];
      plan.forEach(([c, n]) => { const r = APQ.generate({ topicIds: APQ.topicsOf(c), difficulty: 'medium', count: n, exclude: seen }); r.questions.forEach((q) => { seen.add(qKey(q)); qs.push(q); }); });
      qs.forEach((q, n) => { q.no = n + 1; q.id = 'daily-' + APQ.dailySeed() + '-' + n; });
      return qs;
    });
  };

  /** Plain-text version of a question (PDF export / copy) */
  APQ.plainText = (q) => (q.q || '') + (q.vtext ? '\n[Data] ' + q.vtext : '');
  APQ.optionText = (q, i) => (q.optionsText ? q.optionsText[i] : q.options[i]);
})();
