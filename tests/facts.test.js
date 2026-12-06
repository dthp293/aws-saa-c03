// Fact register (tests/facts.json): every entry has an official AWS source and points (`where`) to content that still
// exists, and outdated values listed under `deny` do not appear anywhere in the content or its translations (unless the
// sentence says it is the old value).
// Usage: node tests/facts.test.js [project root]
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2] || path.resolve(__dirname, '..');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'facts.json'), 'utf8'));
const C = require('./lib/load.js')(ROOT).CLF;
let fails = 0;
const ok = (c, m, list = []) => { if (!c) { fails++; console.log('FAIL', m + (list.length ? ':\n  ' + list.slice(0, 10).join('\n  ') : '')); } else console.log('ok  ', m); };

const OFFICIAL = /^https:\/\/(docs\.aws\.amazon\.com|aws\.amazon\.com|d1\.awsstatic\.com)\//;
const noSource = R.facts.filter(f => !(f.sources || []).length || !f.sources.every(u => OFFICIAL.test(u))).map(f => f.id);
ok(!noSource.length, `${R.facts.length} registered facts each cite an official AWS page`, noSource);
const badResult = R.facts.filter(f => !['confirmed', 'fixed', 'indirect'].includes(f.result) || ![1, 2].includes(f.checks) || (f.checks === 2 && !f.quote && !f.id.startsWith('q:'))).map(f => f.id);
ok(!badResult.length, 'each fact says how it was checked (result, number of checks; a quote when double-checked)', badResult);
const badWatch = R.facts.filter(f => f.watch !== undefined && !(Array.isArray(f.watch) && f.watch.length && f.watch.every(x => typeof x === 'string' && x.trim()))).map(f => f.id);
ok(!badWatch.length, 'watch, when present, is a non-empty list of terms', badWatch);

// `where` says which content a fact was read from. Formats (several may be joined with ", "):
//   question <id> | q <id> [exp | why<N>]   a question, its explanation or the reason of option N
//   lesson <id> [summary | §<N>]            a lesson, its summary or its N-th heading (h3/h4)
//   quick <domain>/<N>                      card N (from 0) of the quick summary of a domain
//   service <name> | glossary <term>        a service card or a glossary entry
// When content is removed or renumbered, the fact must be moved or deleted with it.
const questions = new Map([...C.questions, ...C.examPool].map(q => [q.id, q])), course = new Map(C.course.map(l => [l.id, l]));
const services = new Set(C.services.map(x => x.name)), glossary = new Set(C.glossary.map(g => g.term));
function whereExists(ref) {
  let m;
  if ((m = ref.match(/^(?:question|q) (\S+)(?: (exp|why(\d+)))?$/))) { const q = questions.get(m[1]); return !!q && (m[3] === undefined || +m[3] < q.opts.length); }
  if ((m = ref.match(/^lesson (\S+)(?: (summary|§(\d+)))?$/))) { const l = course.get(m[1]); return !!l && (m[3] === undefined || (+m[3] >= 1 && +m[3] <= (l.html.match(/<h[34]\b/g) || []).length)); }
  if ((m = ref.match(/^quick (\d)\/(\d+)$/))) return !!(C.lessons[m[1]] && C.lessons[m[1]][+m[2]]);
  if ((m = ref.match(/^service (.+)$/))) return services.has(m[1]);
  if ((m = ref.match(/^glossary (.+)$/))) return glossary.has(m[1]);
  return false;
}
const badWhere = R.facts.flatMap(f => String(f.where || '').split(/,\s+(?=(?:question|q|lesson|quick|service|glossary) )/).filter(r => !whereExists(r)).map(r => `${f.id}: "${r}"`));
ok(!badWhere.length, `every fact's \`where\` points to a question, lesson, quick summary card, service or glossary entry that exists`, badWhere);
ok(R.deny.every(d => OFFICIAL.test(d.source) && d.why), `${R.deny.length} deny rules each give a reason and an official source`);

// all text the learner can see: content/ (Vietnamese source) and i18n/ (English, Japanese)
const files = [];
const walk = d => fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p); });
walk(path.join(ROOT, 'content')); walk(path.join(ROOT, 'i18n'));
const text = files.map(f => [path.relative(ROOT, f), fs.readFileSync(f, 'utf8')]);
for (const d of R.deny) {
  // near: only count a match when this topic is mentioned close by; allowIf: skip a match when its context says it is
  // the old value or another topic; window: how many characters around the match form that context
  const re = new RegExp(d.pattern, 'gi'), allow = d.allowIf ? new RegExp(d.allowIf, 'i') : null, near = d.near ? new RegExp(d.near, 'i') : null;
  const w = d.window || 100;
  const hits = [];
  for (const [f, s] of text) {
    for (const m of s.matchAll(re)) {
      const ctx = s.slice(Math.max(0, m.index - w), m.index + m[0].length + w);
      const wide = s.slice(Math.max(0, m.index - 150), m.index + m[0].length + 150);
      if (near && !near.test(wide)) continue;
      if (!allow || !allow.test(ctx)) hits.push(`${f}: …${ctx.replace(/\s+/g, ' ')}…`);
    }
  }
  ok(!hits.length, `no outdated value: ${d.why}`, hits);
}
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
