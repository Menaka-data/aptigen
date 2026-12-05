// Headless stress test: node stress.js [iterations]
global.window = global; global.localStorage = undefined;
const fs = require('fs'), vm = require('vm'), path = require('path');
for (const f of ['utils','topics','gen-quant','gen-logical','gen-verbal','gen-di','engine']) vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'), {filename:f});
const N = +process.argv[2] || 60; let bad = 0; const errs = {};
for (const t of APQ.ALL_TOPICS) for (let d = 0; d < 3; d++) {
  let ok = 0, fail = 0, dup = new Set();
  for (let i = 0; i < N; i++) { const q = APQ.genOne(t.id, d); if (q) { ok++; dup.add(APQ.qKey(q)); } else fail++; }
  if (ok < N) { bad++; errs[t.id + ' L' + d] = `ok=${ok}/${N}`; }
  if (process.env.V) console.log(t.id, d, 'ok', ok, 'unique', dup.size);
}
console.log('topics', APQ.ALL_TOPICS.length, 'problem combos:', bad); console.log(errs);
// shortfall check for bank topics at 30 questions
for (const t of APQ.ALL_TOPICS) { const r = APQ.generate({topicIds:[t.id], difficulty:'medium', count:30}); if (r.shortfall) console.log('shortfall', t.id, r.questions.length+'/30'); }
