/* AptiGen – OPTIONAL AI question generation (browser → API).
   SECURITY: any key used in frontend JavaScript is visible to the user and to browser extensions.
   Use a restricted/low-limit key for personal use only. Production use needs a backend/proxy. */
(function () {
  'use strict';
  const APQ = window.APQ, { R, M } = APQ;
  const DEFAULTS = { openai: { url: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' }, anthropic: { url: 'https://api.anthropic.com/v1/messages', model: 'claude-sonnet-5-5' } };

  function prompt(topic, level, n, quant) {
    return `You are an expert aptitude-test author. Create ${n} ORIGINAL multiple-choice questions.
Category: ${topic.catName}. Topic: ${topic.name}. Difficulty: ${level} (easy = beginner, medium = intermediate, hard = competitive-exam level).
Rules: exactly 4 options; exactly one correct; no ambiguity; distractors must be plausible; no duplicate questions; no "all of the above".
${quant ? 'Because this is numerical, also give "computation": a single JavaScript arithmetic expression (digits, + - * / ( ) and Math.pow/Math.sqrt only) that evaluates to the numeric value of the correct option.' : ''}
Return ONLY a JSON array (no markdown). Each item: {"question": string, "options": [string,string,string,string], "correctIndex": 0-3, "explanation": string (step by step), "formula": string (or ""), ${quant ? '"computation": string' : '"computation": ""'}}`;
  }
  function safeEval(expr) {
    if (typeof expr !== 'string' || !expr.trim() || expr.length > 200) return null;
    const stripped = expr.replace(/Math\.(pow|sqrt|abs|floor|ceil|round|min|max|PI)/g, '');
    if (!/^[0-9+\-*/().,\s]*$/.test(stripped)) return null;
    try { const v = Function('"use strict";return (' + expr + ')')(); return typeof v === 'number' && isFinite(v) ? v : null; } catch (e) { return null; }
  }
  const numOf = (s) => { const m = String(s).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  function parseJSON(txt) { const t = txt.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim(); const a = t.indexOf('['), b = t.lastIndexOf(']'); return JSON.parse(a >= 0 ? t.slice(a, b + 1) : t); }

  async function call(s, content) {
    const cfg = DEFAULTS[s.provider === 'anthropic' ? 'anthropic' : 'openai']; const url = s.baseUrl || cfg.url, model = s.model || cfg.model;
    let res;
    if (s.provider === 'anthropic') res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': s.apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: 4000, messages: [{ role: 'user', content }] }) });
    else res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + s.apiKey }, body: JSON.stringify({ model, temperature: 0.8, messages: [{ role: 'user', content }] }) });
    if (!res.ok) throw new Error(`API error ${res.status}: ${(await res.text()).slice(0, 160)}`);
    const j = await res.json(); return s.provider === 'anthropic' ? j.content.map((c) => c.text || '').join('') : j.choices[0].message.content;
  }

  /** Validate and normalise one AI question. Returns question object or null. */
  APQ.aiValidate = function (it, topic, level) {
    try {
      if (!it || typeof it.question !== 'string' || !Array.isArray(it.options) || it.options.length !== 4) return null;
      const opts = it.options.map((o) => String(o).trim()), ci = it.correctIndex;
      if (!Number.isInteger(ci) || ci < 0 || ci > 3 || new Set(opts.map((o) => o.toLowerCase())).size !== 4) return null;
      if (/all of the above|none of the above/i.test(opts.join('|'))) return null;
      const quant = topic.cat === 'quant' || topic.cat === 'di';
      if (quant && it.computation) { const v = safeEval(it.computation), n = numOf(opts[ci]); if (v === null || n === null || Math.abs(v - n) > Math.max(0.011, Math.abs(n) * 0.005)) return null; }
      const q = { q: it.question.trim(), options: opts, answer: ci, explanation: String(it.explanation || '').trim(), formula: String(it.formula || ''), visual: '', vtext: '', textOnly: true };
      if (!APQ.validate(q)) return null;
      return Object.assign(q, { id: APQ.uid(), topic: topic.id, topicName: topic.name, cat: topic.cat, catName: APQ.catById(topic.cat).name, level, source: 'AI' });
    } catch (e) { return null; }
  };

  /** Generate with AI; top up with built-in questions when AI returns fewer valid ones. */
  APQ.generateAI = async function (opts, onStatus) {
    const s = APQ.settings.get(); if (!s.apiKey) throw new Error('Add an API key in Settings first.');
    const topics = R.shuffle(opts.topicIds.map((id) => Object.assign({ catName: APQ.catById(APQ.topicById(id).cat).name }, APQ.topicById(id)))); const out = [], seen = new Set(); let rejected = 0;
    const plan = []; for (let i = 0; i < opts.count; i++) plan.push(topics[i % topics.length]); const groups = {}; plan.forEach((t) => (groups[t.id] = (groups[t.id] || 0) + 1));
    for (const [tid, n] of Object.entries(groups)) {
      const t = APQ.topicById(tid), level = opts.difficulty === 'mixed' ? R.pick(APQ.LEVELS) : opts.difficulty; let left = n;
      for (let batch = 0; batch < 2 && left > 0; batch++) {
        onStatus && onStatus(`Asking AI for ${left} “${t.name}” question${left > 1 ? 's' : ''}…`);
        const arr = parseJSON(await call(s, prompt({ catName: APQ.catById(t.cat).name, name: t.name }, level, Math.min(left + 1, 10), t.cat === 'quant' || t.cat === 'di')));
        for (const it of arr) { const q = APQ.aiValidate(it, t, level); if (!q) { rejected++; continue; } const k = APQ.qKey(q); if (seen.has(k) || left <= 0) continue; seen.add(k); out.push(q); left--; }
      }
    }
    let topup = 0;
    if (out.length < opts.count) { const r = APQ.generate({ topicIds: opts.topicIds, difficulty: opts.difficulty, count: opts.count - out.length, exclude: seen }); topup = r.questions.length; out.push(...r.questions); }
    out.forEach((q, i) => (q.no = i + 1));
    return { questions: out, rejected, topup };
  };

  APQ.testAI = async function (s) { const t = await call(s, 'Reply with the single word: ok'); return t.slice(0, 60); };
  APQ.AI_DEFAULTS = DEFAULTS;
})();
