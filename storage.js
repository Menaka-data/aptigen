/* AptiGen – LocalStorage persistence with safe in-memory fallback */
(function () {
  'use strict';
  const APQ = window.APQ, mem = {};
  const P = 'apq_';
  const S = {
    get(key, def) { try { const v = window.localStorage.getItem(P + key); if (v !== null) return JSON.parse(v); } catch (e) { if (key in mem) return mem[key]; } return key in mem ? mem[key] : def; },
    set(key, val) { mem[key] = val; try { window.localStorage.setItem(P + key, JSON.stringify(val)); } catch (e) { /* storage unavailable – memory fallback */ } },
    del(key) { delete mem[key]; try { window.localStorage.removeItem(P + key); } catch (e) { /* ignore */ } },
  };
  APQ.store = S;

  APQ.history = {
    all: () => S.get('history', []),
    add(rec) { const h = S.get('history', []); h.unshift(rec); S.set('history', h.slice(0, 100)); },
    clear: () => S.set('history', []),
    stats() { const h = S.get('history', []); const tq = h.reduce((a, r) => a + r.total, 0), tc = h.reduce((a, r) => a + r.correct, 0), att = h.reduce((a, r) => a + r.correct + r.wrong, 0); return { tests: h.length, questions: h.reduce((a, r) => a + r.correct + r.wrong, 0), accuracy: att ? Math.round((tc / att) * 100) : 0, totalAsked: tq }; },
  };
  APQ.bookmarks = {
    all: () => S.get('bookmarks', []),
    has: (id) => S.get('bookmarks', []).some((q) => q.id === id),
    toggle(q) { let b = S.get('bookmarks', []); if (b.some((x) => x.id === q.id)) { b = b.filter((x) => x.id !== q.id); S.set('bookmarks', b); return false; } b.unshift(clean(q)); S.set('bookmarks', b.slice(0, 300)); return true; },
    remove(id) { S.set('bookmarks', S.get('bookmarks', []).filter((q) => q.id !== id)); },
  };
  APQ.mistakes = {
    all: () => S.get('mistakes', []),
    add(qs) { let m = S.get('mistakes', []); qs.forEach((q) => { if (!m.some((x) => APQ.qKey(x) === APQ.qKey(q))) m.unshift(clean(q)); }); S.set('mistakes', m.slice(0, 300)); },
    removeKeys(keys) { S.set('mistakes', S.get('mistakes', []).filter((q) => !keys.includes(APQ.qKey(q)))); },
    clear: () => S.set('mistakes', []),
  };
  function clean(q) { const c = JSON.parse(JSON.stringify(q)); delete c.no; return c; }
  APQ.cleanQuestion = clean;
  APQ.settings = {
    get: () => Object.assign({ provider: 'openai', baseUrl: '', model: '', apiKey: '', remember: false, useAI: false, negative: false }, S.get('settings', {}), { apiKey: sessionKey() }),
    set(s) { const copy = Object.assign({}, s); try { window.sessionStorage.setItem('apq_key', copy.apiKey || ''); } catch (e) { mem.__key = copy.apiKey || ''; } if (!copy.remember) delete copy.apiKey; S.set('settings', copy); },
  };
  function sessionKey() { try { return window.sessionStorage.getItem('apq_key') || (S.get('settings', {}).apiKey || ''); } catch (e) { return mem.__key || (S.get('settings', {}).apiKey || ''); } }
})();
