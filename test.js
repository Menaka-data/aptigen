/* AptiGen – shared UI helpers + practice-test engine + results/review */
(function () {
  'use strict';
  const APQ = window.APQ, { esc, fmt, R } = APQ;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ui = (APQ.ui = { $, $$ });

  /* ---------- helpers ---------- */
  let toastT; ui.toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); };
  ui.time = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
  ui.modal = (title, body, buttons) => {
    $('#mTitle').textContent = title; $('#mBody').innerHTML = body; const box = $('#mBtns'); box.innerHTML = '';
    buttons.forEach((b) => { const el = document.createElement('button'); el.className = 'btn ' + (b.cls || 'btn-ghost'); el.textContent = b.label; el.onclick = () => { ui.closeModal(); b.fn && b.fn(); }; box.appendChild(el); });
    $('#modal').hidden = false; const f = box.querySelector('.btn-primary') || box.querySelector('button'); f && f.focus();
  };
  ui.closeModal = () => { $('#modal').hidden = true; };
  ui.levelChip = (l) => `<span class="chip ${l}">${l[0].toUpperCase() + l.slice(1)}</span>`;
  ui.optHtml = (q, i) => (q.optHtml ? q.options[i] : esc(q.options[i]));

  /** Question body: text, visual, options. state: {sel, reveal} */
  ui.qBody = (q, st = {}) => {
    const opts = q.options.map((_, i) => {
      let cls = 'opt'; if (st.reveal) { if (i === q.answer) cls += ' right'; else if (i === st.sel) cls += ' wrong'; } else if (i === st.sel) cls += ' sel';
      return `<button type="button" class="${cls}" data-i="${i}" ${st.reveal ? 'disabled' : ''} aria-pressed="${i === st.sel}"><span class="k">${'ABCD'[i]}</span><span>${ui.optHtml(q, i)}</span></button>`;
    }).join('');
    return `<div class="qtext">${esc(q.q || '')}</div>${q.visual ? `<div class="vis">${q.visual}</div>` : ''}<div class="options">${opts}</div>`;
  };
  ui.explain = (q) => `<div class="expl">${q.formula ? `<div class="formula">Formula: ${esc(q.formula)}</div>` : ''}<b>Correct answer: (${'ABCD'[q.answer]})</b> ${q.optHtml ? '' : esc(q.options[q.answer])}<br>${esc(q.explanation).replace(/\n/g, '<br>')}</div>`;

  /* ---------- Test engine ---------- */
  let T = null, tick = null;
  const save = () => { if (T && !T.done) APQ.store.set('active', Object.assign({}, T, { savedAt: Date.now() })); };
  APQ.Test = {
    active: () => (T && !T.done) || APQ.store.get('active', null),
    start(cfg) {
      T = { id: 't' + Date.now(), title: cfg.title, mode: cfg.mode, level: cfg.level, topic: cfg.topic || '', cat: cfg.cat || '', qs: cfg.qs, ans: cfg.qs.map(() => null), mark: cfg.qs.map(() => false), cur: 0, duration: cfg.durationSec || 0, elapsed: 0, neg: !!cfg.neg, done: false };
      this.mount();
    },
    resume() { const s = APQ.store.get('active', null); if (!s) return false; T = s; T.done = false; this.mount(); return true; },
    discard() { APQ.store.del('active'); T = null; clearInterval(tick); },
    mount() {
      APQ.show('test'); $('#tTitle').textContent = T.title; $('#tSub').textContent = `${T.qs.length} questions · ${T.neg ? 'negative marking −0.25' : 'no negative marking'}`;
      clearInterval(tick); tick = setInterval(() => this.onTick(), 1000); this.onTick(true); this.render(); save();
    },
    onTick(noInc) {
      if (!T || T.done) return; if (!noInc) T.elapsed++;
      const el = $('#timer'); if (T.duration) { const left = T.duration - T.elapsed; el.textContent = ui.time(left); el.classList.toggle('low', left <= 60); if (left <= 0) { ui.toast('Time is up – submitting your test.'); this.submit(true); return; } } else { el.textContent = ui.time(T.elapsed); el.classList.remove('low'); }
      if (T.elapsed % 5 === 0) save();
    },
    render() {
      const q = T.qs[T.cur], n = T.qs.length;
      $('#qcard').innerHTML = `<div class="qhead"><div><span class="qnum">Question ${T.cur + 1} of ${n}</span> ${ui.levelChip(q.level)} <span class="chip">${esc(q.topicName)}</span>${q.source === 'AI' ? ' <span class="chip ai">AI</span>' : ''}</div>
        <div><button class="star ${APQ.bookmarks.has(q.id) ? 'on' : ''}" id="bmBtn" title="Bookmark this question" aria-label="Bookmark">${APQ.bookmarks.has(q.id) ? '★ Saved' : '☆ Bookmark'}</button></div></div>
        ${ui.qBody(q, { sel: T.ans[T.cur] })}
        <div class="qnav"><button class="btn btn-ghost" id="prevBtn" ${T.cur === 0 ? 'disabled' : ''}>← Previous</button>
        <button class="btn btn-ghost" id="clrBtn" ${T.ans[T.cur] == null ? 'disabled' : ''}>Clear</button>
        <button class="btn ${T.mark[T.cur] ? 'btn-primary' : 'btn-ghost'}" id="markBtn">⚑ ${T.mark[T.cur] ? 'Marked for review' : 'Mark for review'}</button><span class="sp"></span>
        <button class="btn btn-primary" id="nextBtn">${T.cur === n - 1 ? 'Finish →' : 'Next →'}</button></div>`;
      this.palette();
    },
    palette() {
      const n = T.qs.length, ans = T.ans.filter((a) => a != null).length, mk = T.mark.filter(Boolean).length;
      $('#palette').innerHTML = T.qs.map((_, i) => `<button class="pbtn ${T.ans[i] != null ? 'ans' : ''} ${T.mark[i] ? 'mark' : ''} ${i === T.cur ? 'cur' : ''}" data-go="${i}" aria-label="Go to question ${i + 1}">${i + 1}</button>`).join('');
      $('#paletteStats').textContent = `${ans} answered · ${n - ans} not answered · ${mk} marked`; $('#tProg').style.width = (ans / n) * 100 + '%';
    },
    go(i) { if (i < 0 || i >= T.qs.length) return; T.cur = i; this.render(); save(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    select(i) { T.ans[T.cur] = i; this.render(); save(); },
    confirmSubmit() {
      const n = T.qs.length, ans = T.ans.filter((a) => a != null).length, mk = T.mark.filter(Boolean).length;
      ui.modal('Submit the test?', `<p>You have answered <b>${ans}</b> of <b>${n}</b> questions.</p><p>${n - ans} unanswered${mk ? ` · ${mk} marked for review` : ''}.</p><p class="muted">You can’t change answers after submitting.</p>`, [{ label: 'Keep working', cls: 'btn-ghost' }, { label: 'Submit now', cls: 'btn-primary', fn: () => this.submit() }]);
    },
    submit() {
      if (!T || T.done) return; T.done = true; clearInterval(tick); APQ.store.del('active');
      const qs = T.qs; let c = 0, w = 0, s = 0; const wrongQs = [], rightKeys = [], by = {};
      qs.forEach((q, i) => { const a = T.ans[i]; const b = (by[q.topicName] = by[q.topicName] || { c: 0, t: 0 }); b.t++; if (a == null) s++; else if (a === q.answer) { c++; b.c++; rightKeys.push(APQ.qKey(q)); } else { w++; wrongQs.push(q); } });
      const score = Math.round((c - (T.neg ? w * 0.25 : 0)) * 100) / 100, att = c + w, acc = att ? Math.round((c / att) * 100) : 0, pctScore = Math.max(0, (score / qs.length) * 100);
      const level = pctScore >= 90 ? 'Outstanding' : pctScore >= 75 ? 'Excellent' : pctScore >= 60 ? 'Good' : pctScore >= 40 ? 'Average' : 'Needs improvement';
      if (wrongQs.length) APQ.mistakes.add(wrongQs); if (T.mode === 'mistakes') APQ.mistakes.removeKeys(rightKeys);
      const rec = { id: T.id, date: Date.now(), mode: T.mode, title: T.title, cat: T.cat, topic: T.topic, level: T.level, total: qs.length, correct: c, wrong: w, skipped: s, score, accuracy: acc, time: T.elapsed };
      APQ.history.add(rec); if (T.mode === 'daily') APQ.store.set('daily', { date: APQ.dailySeed(), score: c, total: qs.length });
      APQ.lastResult = { rec, qs, ans: T.ans.slice(), by, level, neg: T.neg, pctScore, mode: T.mode, tcfg: { title: T.title, level: T.level, topic: T.topic, cat: T.cat } };
      T = null; this.showResults();
    },
    showResults() {
      const r = APQ.lastResult; if (!r) return; APQ.show('results'); const x = r.rec, C = 2 * Math.PI * 78; let off = 0;
      const seg = (v, cls) => { const len = (v / x.total) * C, s = `<circle cx="100" cy="100" r="78" fill="none" stroke-width="22" class="${cls}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"/>`; off += len; return s; };
      const bars = Object.entries(r.by).sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t).map(([k, v]) => { const p = Math.round((v.c / v.t) * 100); return `<div class="tbar"><span>${esc(k)}</span><span class="track"><i style="width:${p}%"></i></span><b>${v.c}/${v.t}</b></div>`; }).join('');
      $('#resultTop').innerHTML = `<div class="card"><div class="res-hero">
        <svg viewBox="0 0 200 200" class="donut" role="img" aria-label="Score chart"><circle cx="100" cy="100" r="78" fill="none" stroke-width="22" style="stroke:var(--surface2)"/>
          ${seg(x.correct, 'ok-seg" style="stroke:var(--ok)')}${seg(x.wrong, 'bad-seg" style="stroke:var(--bad)')}${seg(x.skipped, 'sk-seg" style="stroke:var(--c3)')}
          <text x="100" y="98" text-anchor="middle" font-size="30" font-weight="700">${fmt(x.score)}</text><text x="100" y="122" text-anchor="middle" font-size="13" style="fill:var(--muted)">out of ${x.total}</text></svg>
        <div><span class="level">${r.level}</span><h1>${esc(x.title)}</h1><p class="muted">${new Date(x.date).toLocaleString()} · ${x.accuracy}% accuracy on attempted questions${r.neg ? ' · negative marking applied' : ''}</p>
        <div class="res-stats"><div><b>${x.total}</b><span>Total questions</span></div><div><b style="color:var(--ok)">${x.correct}</b><span>Correct</span></div><div><b style="color:var(--bad)">${x.wrong}</b><span>Incorrect</span></div><div><b style="color:var(--warn)">${x.skipped}</b><span>Unanswered</span></div><div><b>${fmt(x.score)}</b><span>Total score</span></div><div><b>${x.accuracy}%</b><span>Accuracy</span></div><div><b>${ui.time(x.time)}</b><span>Time taken</span></div></div>
        <div class="cta-row"><button class="btn btn-primary" id="rAgain">New test</button>${x.wrong ? '<button class="btn btn-ghost" id="rRetry">Retry mistakes</button>' : ''}<button class="btn btn-ghost" id="rPdf">⬇ PDF with answers</button><a class="btn btn-ghost" href="#dashboard">Dashboard</a></div></div></div>
        ${Object.keys(r.by).length > 1 ? `<hr><h3>Topic-wise performance</h3>${bars}` : ''}</div>`;
      this.reviewFilter('all');
      $$('#reviewTabs button').forEach((b) => b.classList.toggle('on', b.dataset.f === 'all'));
    },
    reviewFilter(f) {
      const r = APQ.lastResult; if (!r) return;
      const html = r.qs.map((q, i) => { const a = r.ans[i], st = a == null ? 'skip' : a === q.answer ? 'good' : 'bad'; if (f === 'correct' && st !== 'good') return ''; if (f === 'wrong' && st !== 'bad') return ''; if (f === 'skipped' && st !== 'skip') return '';
        return `<div class="rv ${st}" data-qi="${i}"><div class="qhead"><div><b class="qnum">Q${i + 1}</b> ${ui.levelChip(q.level)} <span class="chip">${esc(q.topicName)}</span> <span class="verdict ${st}">${st === 'good' ? '✓ Correct' : st === 'bad' ? '✗ Incorrect' : '— Not answered'}</span></div><button class="star ${APQ.bookmarks.has(q.id) ? 'on' : ''}" data-bm="${i}">${APQ.bookmarks.has(q.id) ? '★ Saved' : '☆ Bookmark'}</button></div>${ui.qBody(q, { sel: a, reveal: true })}${ui.explain(q)}</div>`; }).join('');
      $('#reviewList').innerHTML = html || '<div class="empty">Nothing to show in this filter.</div>';
    },
  };

  /* ---------- Event wiring for test + results views ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.closest('#qcard')) {
      if (!T) return; if (t.classList.contains('opt')) return APQ.Test.select(+t.dataset.i);
      if (t.id === 'prevBtn') return APQ.Test.go(T.cur - 1);
      if (t.id === 'nextBtn') return T.cur === T.qs.length - 1 ? APQ.Test.confirmSubmit() : APQ.Test.go(T.cur + 1);
      if (t.id === 'clrBtn') { T.ans[T.cur] = null; APQ.Test.render(); save(); return; }
      if (t.id === 'markBtn') { T.mark[T.cur] = !T.mark[T.cur]; APQ.Test.render(); save(); return; }
      if (t.id === 'bmBtn') { const on = APQ.bookmarks.toggle(T.qs[T.cur]); ui.toast(on ? 'Bookmarked' : 'Bookmark removed'); APQ.Test.render(); return; }
    }
    if (t.dataset.go !== undefined && T) return APQ.Test.go(+t.dataset.go);
    if ((t.id === 'submitTop' || t.id === 'submitSide') && T) return APQ.Test.confirmSubmit();
    if (t.id === 'rAgain') { location.hash = '#practice'; return APQ.show('practice'); }
    if (t.id === 'rRetry') { const r = APQ.lastResult, wq = r.qs.filter((q, i) => r.ans[i] != null && r.ans[i] !== q.answer).map((q) => Object.assign(APQ.cleanQuestion(q), { id: APQ.uid() })); return APQ.Test.start({ title: 'Retry: ' + r.rec.title, mode: 'retry', level: r.rec.level, qs: wq.map((q, i) => (q.no = i + 1, q)), durationSec: wq.length * 60, neg: r.neg }); }
    if (t.id === 'rPdf') { const r = APQ.lastResult; try { APQ.downloadBlob(APQ.questionsPDF(r.rec.title, r.qs), 'AptiGen-results.pdf'); } catch (err) { ui.toast('Could not create the PDF.'); } return; }
    if (t.closest('#reviewTabs') && t.dataset.f) { $$('#reviewTabs button').forEach((b) => b.classList.toggle('on', b === t)); return APQ.Test.reviewFilter(t.dataset.f); }
    if (t.dataset.bm !== undefined && t.closest('#reviewList')) { const q = APQ.lastResult.qs[+t.dataset.bm], on = APQ.bookmarks.toggle(q); t.classList.toggle('on', on); t.textContent = on ? '★ Saved' : '☆ Bookmark'; return; }
  });
  document.addEventListener('keydown', (e) => {
    if (!T || $('#view-test').hidden || !$('#modal').hidden || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase(); const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
    if (i >= 0 && k.length === 1) APQ.Test.select(i); else if (e.key === 'ArrowRight') APQ.Test.go(T.cur + 1); else if (e.key === 'ArrowLeft') APQ.Test.go(T.cur - 1); else if (k === 'm') { T.mark[T.cur] = !T.mark[T.cur]; APQ.Test.render(); save(); }
  });
  window.addEventListener('beforeunload', save);
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') ui.closeModal(); });
})();
