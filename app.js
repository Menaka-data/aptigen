/* AptiGen – app shell: routing, dashboard, practice setup, formulas, bookmarks, history, settings */
(function () {
  'use strict';
  const APQ = window.APQ, { esc, fmt, R } = APQ, { $, $$, toast } = APQ.ui;
  const ROUTES = ['home', 'dashboard', 'practice', 'formulas', 'bookmarks', 'history', 'ai-setup'];
  const PR = { mode: 'topic', level: 'medium', source: 'builtin', cat: 'quant', topic: null, pending: null };

  /* ---------- Theme ---------- */
  function setTheme(t) { document.documentElement.setAttribute('data-theme', t); APQ.store.set('theme', t); $$('#segTheme button').forEach((b) => b.classList.toggle('on', b.dataset.v === t)); }
  setTheme(APQ.store.get('theme', null) || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#themeBtn').onclick = () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  $('#menuBtn').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); };

  /* ---------- Router ---------- */
  APQ.show = function (name) {
    $$('.view').forEach((v) => (v.hidden = v.id !== 'view-' + name));
    $$('#nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === name)); $('#nav').classList.remove('open');
    const r = { home: renderHome, dashboard: renderDashboard, practice: renderPractice, formulas: renderFormulas, bookmarks: renderBookmarks, history: renderHistory, 'ai-setup': renderSettings }[name]; r && r();
    window.scrollTo(0, 0);
  };
  function route() { const h = (location.hash || '#home').slice(1); APQ.show(ROUTES.includes(h) ? h : 'home'); }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === (location.hash || '#home')) { e.preventDefault(); route(); } });

  /* ---------- Shared bits ---------- */
  const catCards = () => APQ.CATEGORIES.map((c) => `<a class="card cat-card" href="#practice" data-cat="${c.id}" style="--cc:var(--${c.color})"><span class="ci">${c.icon}</span><h3>${c.name}</h3><p>${c.desc}</p><span class="meta">${c.topics.length} topics →</span></a>`).join('');
  document.addEventListener('click', (e) => { const c = e.target.closest('[data-cat]'); if (c && c.classList.contains('cat-card')) { PR.cat = c.dataset.cat; PR.topic = null; PR.mode = 'topic'; } });
  const lastN = (n) => APQ.history.all().slice(0, n);
  const modeName = { topic: 'Topic practice', random: 'Random practice', mock: 'Mock test', mistakes: 'Mistakes review', daily: 'Daily challenge', retry: 'Retry', bookmarks: 'Bookmarks' };
  function trendChart(list) { const d = list.slice().reverse(); if (!d.length) return '<div class="empty">Complete a test to see your accuracy trend.</div>'; return APQ.V.bar(d.map((_, i) => '#' + (i + 1)), d.map((r) => Math.max(r.accuracy, 1)), 'Accuracy % (oldest → latest)'); }

  /* ---------- Home ---------- */
  function renderHome() { $('#homeCats').innerHTML = catCards(); }

  /* ---------- Dashboard ---------- */
  function renderDashboard() {
    const h = new Date().getHours(); $('#welcome').textContent = `${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'} 👋 Ready to practise?`;
    const s = APQ.history.stats(), act = APQ.Test.active(), dl = APQ.store.get('daily', null), done = dl && dl.date === APQ.dailySeed();
    $('#resumeBox').innerHTML = act ? `<div class="card resume"><div><b>You have a test in progress</b><div class="muted">${esc(act.title)} · ${act.ans.filter((a) => a != null).length}/${act.qs.length} answered</div></div><div class="cta-row"><button class="btn btn-primary" id="resumeBtn">Resume test</button><button class="btn btn-ghost" id="discardBtn">Discard</button></div></div>` : '';
    $('#statGrid').innerHTML = [['🧠', s.questions, 'Questions practised'], ['📝', s.tests, 'Tests completed'], ['🎯', s.accuracy + '%', 'Average accuracy'], ['🔁', APQ.mistakes.all().length, 'Mistakes to review'], ['⭐', APQ.bookmarks.all().length, 'Bookmarked']].map(([i, v, l]) => `<div class="card stat"><span class="si">${i}</span><b>${v}</b><span>${l}</span></div>`).join('');
    $('#dailyCard').innerHTML = `<div class="daily"><h3>🔥 Daily challenge</h3><p class="muted">${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} · 10 mixed questions, same for everyone today.</p>${done ? `<p class="big"><b>${dl.score}/${dl.total}</b> <span class="muted">completed today</span></p>` : ''}<button class="btn btn-primary" id="dailyStart">${done ? 'Try again' : 'Start today’s challenge'}</button></div>`;
    $('#trend').innerHTML = trendChart(lastN(10));
    const rec = lastN(5); $('#recent').innerHTML = rec.length ? rec.map((r) => `<div class="row-item"><div><b>${esc(r.title)}</b><small>${new Date(r.date).toLocaleDateString()} · ${modeName[r.mode] || r.mode} · ${ui_time(r.time)}</small></div><span class="score-pill">${fmt(r.score)}/${r.total}</span></div>`).join('') : '<div class="empty">No tests yet – generate your first set!</div>';
    $('#shortcuts').innerHTML = [['practice', 'topic', '📚 Topic-wise practice'], ['practice', 'mock', '🧪 Take a mock test'], ['practice', 'mistakes', '🔁 Review my mistakes'], ['formulas', '', '📐 Formula reference']].map(([r, m, l]) => `<a class="btn btn-ghost" href="#${r}" data-mode="${m}">${l}<span>→</span></a>`).join('');
    $('#dashCats').innerHTML = catCards();
  }
  const ui_time = (s) => APQ.ui.time(s);
  document.addEventListener('click', (e) => {
    const t = e.target; if (t.id === 'quickPractice') return quick(); if (t.id === 'resumeBtn') return APQ.Test.resume(); if (t.id === 'discardBtn') { APQ.Test.discard(); return renderDashboard(); }
    if (t.id === 'dailyStart') { PR.mode = 'daily'; location.hash = '#practice'; return route(); }
    const m = t.closest('#shortcuts a'); if (m && m.dataset.mode) PR.mode = m.dataset.mode;
  });
  function quick() { const r = APQ.generate({ topicIds: APQ.allTopicIds(), difficulty: 'medium', count: 10 }); APQ.Test.start({ title: 'Quick practice – 10 mixed questions', mode: 'random', level: 'medium', qs: r.questions, durationSec: 600, neg: APQ.settings.get().negative }); }

  /* ---------- Practice setup ---------- */
  const HELP = { topic: 'Practise one topic at your chosen difficulty.', random: 'Mixed questions from different topics – optionally limited to one category.', mock: 'A complete aptitude paper: 40% quantitative, 25% logical, 20% verbal, 15% data interpretation.', mistakes: 'Re-attempt questions you answered incorrectly in earlier tests.', daily: 'A fresh set of 10 mixed questions every day (medium level).' };
  function renderPractice() {
    $$('#modeTabs button').forEach((b) => b.classList.toggle('on', b.dataset.mode === PR.mode));
    $('#selCat').innerHTML = (PR.mode === 'random' ? '<option value="all">All categories</option>' : '') + APQ.CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
    if (PR.mode !== 'random' && PR.cat === 'all') PR.cat = 'quant'; $('#selCat').value = PR.cat; fillTopics();
    const m = PR.mode; $('#modeHelp').textContent = HELP[m];
    $('#fSearch').hidden = m !== 'topic'; $('#fCat').hidden = !(m === 'topic' || m === 'random'); $('#fTopic').hidden = m !== 'topic';
    $('#fLevel').hidden = m === 'mistakes' || m === 'daily'; $('#fCount').hidden = m === 'mock' || m === 'daily'; $('#fMock').hidden = m !== 'mock'; $('#fTimer').hidden = m === 'daily';
    $('#genBtn').textContent = m === 'daily' ? '🔥 Generate today’s challenge' : '✨ Generate Questions'; $('#readyCard').hidden = !PR.pending; PR.pending && renderReady();
    const s = APQ.settings.get(); $('#chkNeg').checked = s.negative; $('#aiHint').textContent = s.apiKey ? 'AI uses your key from Settings; invalid questions are replaced by built-in ones.' : 'Add an API key under AI & Settings to enable AI generation. Built-in generation works offline.';
    $$('#segSource button').forEach((b) => b.classList.toggle('on', b.dataset.v === PR.source)); $$('#segLevel button').forEach((b) => b.classList.toggle('on', b.dataset.v === PR.level));
    $('#fSearch').hidden = m !== 'topic'; $('#genStatus').textContent = ''; $('#genStatus').className = 'status';
  }
  function fillTopics() { const c = APQ.catById($('#selCat').value); if (!c) { $('#selTopic').innerHTML = ''; return; } $('#selTopic').innerHTML = c.topics.map((t) => `<option value="${t.id}">${t.name}</option>`).join(''); if (PR.topic && c.topics.some((t) => t.id === PR.topic)) $('#selTopic').value = PR.topic; }
  $('#selCat').onchange = () => { PR.cat = $('#selCat').value; PR.topic = null; fillTopics(); };
  $('#selTopic').onchange = () => (PR.topic = $('#selTopic').value);
  $('#modeTabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; PR.mode = b.dataset.mode; PR.pending = null; renderPractice(); };
  const segHandler = (id, key) => ($(id).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (key === 'source' && b.dataset.v === 'ai' && !APQ.settings.get().apiKey) { toast('Add an API key under AI & Settings first.'); return; } PR[key] = b.dataset.v; $$(id + ' button').forEach((x) => x.classList.toggle('on', x === b)); });
  segHandler('#segLevel', 'level'); segHandler('#segSource', 'source');
  $('#topicSearch').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase(), box = $('#searchRes'); if (!q) { box.hidden = true; return; }
    const hits = APQ.ALL_TOPICS.filter((t) => t.name.toLowerCase().includes(q) || APQ.catById(t.cat).name.toLowerCase().includes(q)).slice(0, 10);
    box.innerHTML = hits.length ? hits.map((t) => `<button type="button" data-t="${t.id}">${t.name}<small>${APQ.catById(t.cat).name}</small></button>`).join('') : '<div class="empty">No matching topic</div>'; box.hidden = false;
  };
  $('#searchRes').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const t = APQ.topicById(b.dataset.t); PR.cat = t.cat; PR.topic = t.id; $('#selCat').value = t.cat; fillTopics(); $('#selTopic').value = t.id; $('#searchRes').hidden = true; $('#topicSearch').value = t.name; toast('Selected: ' + t.name); };

  $('#genForm').onsubmit = async (e) => {
    e.preventDefault(); const btn = $('#genBtn'), st = $('#genStatus'); const level = PR.level, neg = $('#chkNeg').checked; APQ.settings.set(Object.assign(APQ.settings.get(), { negative: neg }));
    const say = (m, c) => { st.className = 'status ' + (c || ''); st.innerHTML = m; }; btn.disabled = true; say('<span class="spinner"></span>Generating…');
    try {
      let qs = [], title = '', topicLabel = '', note = '', cat = '', mode = PR.mode, dur = 0;
      const count = +$('#selCount').value, timer = $('#selTimer').value, mins = (n) => (timer === 'auto' ? n * 60 : +timer * 60);
      if (mode === 'mock') { const n = +$('#selMock').value; const r = APQ.generateMock(n, level); qs = r.questions; title = `Mock test – ${n} questions`; dur = timer === 'auto' ? n * 60 : +timer * 60; topicLabel = 'All categories'; }
      else if (mode === 'daily') { qs = APQ.generateDaily(); title = 'Daily challenge – ' + new Date().toLocaleDateString(); dur = 600; topicLabel = 'Mixed'; }
      else if (mode === 'mistakes') { const pool = APQ.mistakes.all(); if (!pool.length) { say('You have no saved mistakes yet. Take a test first – incorrect answers are saved automatically.', 'err'); btn.disabled = false; return; } qs = R.sample(pool, Math.min(count, pool.length)).map((q, i) => Object.assign(APQ.cleanQuestion(q), { no: i + 1 })); title = 'Review mistakes'; dur = mins(qs.length); topicLabel = 'Previously incorrect'; if (qs.length < count) note = `Only ${qs.length} saved mistakes available.`; }
      else {
        const topicIds = mode === 'random' ? (PR.cat === 'all' || $('#selCat').value === 'all' ? APQ.allTopicIds() : APQ.topicsOf($('#selCat').value)) : [$('#selTopic').value]; PR.topic = mode === 'topic' ? $('#selTopic').value : PR.topic;
        const t = mode === 'topic' ? APQ.topicById(topicIds[0]) : null; topicLabel = t ? t.name : $('#selCat').value === 'all' ? 'All categories' : APQ.catById($('#selCat').value).name; cat = t ? t.cat : '';
        let r; if (PR.source === 'ai') { r = await APQ.generateAI({ topicIds, difficulty: level, count }, (m) => say('<span class="spinner"></span>' + esc(m))); if (r.rejected || r.topup) note = `AI: ${r.rejected} question${r.rejected === 1 ? '' : 's'} failed validation${r.topup ? `; ${r.topup} replaced by built-in questions` : ''}.`; } else r = APQ.generate({ topicIds, difficulty: level, count });
        qs = r.questions; if (r.shortfall) note = `Only ${qs.length} unique questions are available for this topic – generated ${qs.length} instead of ${count}.`; else if (r.relaxed) note = 'Not enough unique questions at this level – a few come from other difficulty levels.';
        title = `${topicLabel} – ${level === 'mixed' ? 'mixed levels' : level}`; dur = mins(qs.length);
      }
      if (!qs.length) { say('Could not generate questions – please try again.', 'err'); btn.disabled = false; return; }
      qs.forEach((q, i) => (q.no = i + 1)); PR.pending = { qs, title, mode, level: mode === 'mock' ? level : level, topic: topicLabel, cat, dur, neg, note, source: PR.source };
      say(`Generated ${qs.length} questions.`, 'ok'); renderReady(); $('#readyCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) { say('Could not generate: ' + esc(err.message || err), 'err'); }
    btn.disabled = false;
  };
  function renderReady() {
    const p = PR.pending, card = $('#readyCard'); card.hidden = false;
    card.innerHTML = `<h3>✅ Your test is ready</h3><p class="muted">${esc(p.title)}</p><div class="chips"><span class="chip">${p.qs.length} questions</span>${['easy', 'medium', 'hard'].includes(p.level) ? `<span class="chip ${p.level}">${p.level}</span>` : '<span class="chip">mixed levels</span>'}<span class="chip">${p.dur ? Math.round(p.dur / 60) + ' min' : 'untimed'}</span><span class="chip">${modeName[p.mode]}</span>${p.source === 'ai' ? '<span class="chip ai">AI</span>' : ''}${p.neg ? '<span class="chip">−0.25 negative</span>' : ''}</div>${p.note ? `<div class="notice warn">${esc(p.note)}</div>` : ''}
      <div class="btns"><button class="btn btn-primary btn-lg" id="startBtn">▶ Start test</button><button class="btn btn-ghost" id="pdfBtn">⬇ Download PDF (questions + answers)</button><button class="btn btn-ghost" id="paperBtn">📄 Download question paper only (no answers)</button><button class="btn btn-ghost" id="prevBtn2">👁 Preview questions</button></div><div class="preview" id="preview" hidden></div>`;
  }
  document.addEventListener('click', (e) => {
    const id = e.target.id, p = PR.pending; if (!p) return;
    if (id === 'startBtn') { APQ.Test.start({ title: p.title, mode: p.mode, level: p.level, topic: p.topic, cat: p.cat, qs: p.qs, durationSec: p.dur, neg: p.neg }); PR.pending = null; }
    if (id === 'pdfBtn') { try { APQ.downloadBlob(APQ.questionsPDF(p.title, p.qs), 'AptiGen-' + APQ.slug(p.title) + '.pdf'); } catch (err) { toast('PDF export failed: ' + err.message); } }
    if (id === 'paperBtn') APQ.downloadBlob(APQ.questionsPDF(p.title, p.qs, { answers: false }), 'AptiGen-' + APQ.slug(p.title) + '-paper.pdf');
    if (id === 'prevBtn2') { const pv = $('#preview'); pv.hidden = !pv.hidden; if (!pv.hidden) pv.innerHTML = '<ol>' + p.qs.map((q) => `<li><b>${esc(q.topicName)}:</b> ${esc(APQ.plainText(q))}</li>`).join('') + '</ol>'; }
  });

  /* ---------- Formulas ---------- */
  let fCat = 'all';
  function renderFormulas() {
    const tabs = [['all', 'All'], ...APQ.CATEGORIES.map((c) => [c.id, c.name])]; $('#formulaTabs').innerHTML = tabs.map(([k, n]) => `<button data-c="${k}" class="${k === fCat ? 'on' : ''}">${n}</button>`).join(''); drawFormulas();
  }
  function drawFormulas() {
    const q = $('#formulaSearch').value.trim().toLowerCase(); let out = '';
    Object.entries(APQ.FORMULAS).forEach(([c, list]) => { if (fCat !== 'all' && fCat !== c) return; list.forEach(([name, fs]) => { if (q && !(name + fs.join(' ')).toLowerCase().includes(q)) return; out += `<article class="card"><div class="cat">${APQ.catById(c).name}</div><h3>${name}</h3><ul>${fs.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></article>`; }); });
    $('#formulaList').innerHTML = out || '<div class="empty">No formulas match your search.</div>';
  }
  $('#formulaSearch').oninput = drawFormulas; $('#formulaTabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; fCat = b.dataset.c; renderFormulas(); };

  /* ---------- Bookmarks ---------- */
  function renderBookmarks() {
    const list = APQ.bookmarks.all(); $('#bmList').innerHTML = list.length ? list.map((q, i) => `<div class="card rv" style="margin-bottom:1rem" data-bi="${i}"><div class="qhead"><div>${APQ.ui.levelChip(q.level)} <span class="chip">${esc(q.topicName)}</span></div><div class="cta-row"><button class="btn btn-ghost sm" data-show="${i}">Show answer</button><button class="btn btn-danger sm" data-rm="${q.id}">Remove</button></div></div>${APQ.ui.qBody(q, { reveal: false })}<div class="bm-ans" id="bma${i}" hidden>${APQ.ui.explain(q)}</div></div>`).join('') : '<div class="card empty">No bookmarks yet. Use the ☆ Bookmark button during a test or review to save tough questions.</div>';
    $('#practiceBm').disabled = !list.length; $('#pdfBm').disabled = !list.length;
  }
  $('#bmList').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.show !== undefined) { const el = $('#bma' + b.dataset.show); el.hidden = !el.hidden; b.textContent = el.hidden ? 'Show answer' : 'Hide answer'; } if (b.dataset.rm) { APQ.bookmarks.remove(b.dataset.rm); renderBookmarks(); } };
  $('#practiceBm').onclick = () => { const l = APQ.bookmarks.all().map((q, i) => Object.assign(APQ.cleanQuestion(q), { no: i + 1 })); if (l.length) APQ.Test.start({ title: 'Bookmarked questions', mode: 'bookmarks', level: 'mixed', qs: l, durationSec: l.length * 60, neg: false }); };
  $('#pdfBm').onclick = () => { const l = APQ.bookmarks.all(); try { APQ.downloadBlob(APQ.questionsPDF('Bookmarked questions', l), 'AptiGen-bookmarks.pdf'); } catch (e) { toast('PDF export failed.'); } };

  /* ---------- History ---------- */
  function renderHistory() {
    const h = APQ.history.all(); $('#histTrend').innerHTML = trendChart(h.slice(0, 10));
    $('#histTable').innerHTML = h.length ? `<thead><tr><th>Date</th><th>Test</th><th>Mode</th><th>Score</th><th>Correct / Wrong / Skipped</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>${h.map((r) => `<tr><td>${new Date(r.date).toLocaleString()}</td><td>${esc(r.title)}</td><td>${modeName[r.mode] || r.mode}</td><td><b>${fmt(r.score)}/${r.total}</b></td><td>${r.correct} / ${r.wrong} / ${r.skipped}</td><td>${r.accuracy}%</td><td>${APQ.ui.time(r.time)}</td></tr>`).join('')}</tbody>` : '<tbody><tr><td class="empty">No tests completed yet.</td></tr></tbody>';
  }
  $('#clearHist').onclick = () => APQ.ui.modal('Clear history?', '<p>All saved scores will be deleted from this browser.</p>', [{ label: 'Cancel' }, { label: 'Clear', cls: 'btn-danger', fn: () => { APQ.history.clear(); renderHistory(); toast('History cleared'); } }]);

  /* ---------- Settings / AI ---------- */
  function renderSettings() {
    const s = APQ.settings.get(); $('#aiProvider').value = s.provider; $('#aiKey').value = s.apiKey || ''; $('#aiModel').value = s.model || ''; $('#aiUrl').value = s.baseUrl || ''; $('#aiRemember').checked = !!s.remember; $('#setNeg').checked = !!s.negative; $('#aiStatus').textContent = '';
    $$('#segTheme button').forEach((b) => b.classList.toggle('on', b.dataset.v === document.documentElement.getAttribute('data-theme')));
  }
  const readAI = () => ({ provider: $('#aiProvider').value, apiKey: $('#aiKey').value.trim(), model: $('#aiModel').value.trim(), baseUrl: $('#aiUrl').value.trim(), remember: $('#aiRemember').checked, negative: $('#setNeg').checked });
  $('#aiSave').onclick = () => { APQ.settings.set(readAI()); const s = $('#aiStatus'); s.className = 'status ok'; s.textContent = 'Saved. ' + ($('#aiKey').value ? 'AI mode is now available on the Practice page.' : 'No key set – built-in generation only.'); };
  $('#setNeg').onchange = () => APQ.settings.set(Object.assign(APQ.settings.get(), { negative: $('#setNeg').checked }));
  $('#aiTest').onclick = async () => { const s = $('#aiStatus'), cfg = readAI(); if (!cfg.apiKey) { s.className = 'status err'; s.textContent = 'Enter an API key first.'; return; } s.className = 'status'; s.innerHTML = '<span class="spinner"></span>Testing…'; try { const r = await APQ.testAI(cfg); s.className = 'status ok'; s.textContent = 'Connected. Model replied: ' + r; } catch (e) { s.className = 'status err'; s.textContent = 'Failed: ' + e.message + ' (browsers may block API calls due to CORS or network policy).'; } };
  $('#segTheme').onclick = (e) => { const b = e.target.closest('button'); if (b) setTheme(b.dataset.v); };
  $('#clrMist').onclick = () => { APQ.mistakes.clear(); toast('Saved mistakes cleared'); };
  $('#clrBm').onclick = () => { S_clear('bookmarks'); toast('Bookmarks cleared'); };
  const S_clear = (k) => APQ.store.set(k, []);
  $('#clrAll').onclick = () => APQ.ui.modal('Reset all data?', '<p>This deletes history, bookmarks, saved mistakes, daily progress and settings from this browser.</p>', [{ label: 'Cancel' }, { label: 'Reset everything', cls: 'btn-danger', fn: () => { ['history', 'bookmarks', 'mistakes', 'daily', 'active', 'settings'].forEach((k) => APQ.store.del(k)); toast('All data cleared'); renderSettings(); } }]);

  route();
})();
