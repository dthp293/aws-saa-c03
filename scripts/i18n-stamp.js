// Records which version of the Vietnamese source each en/ja translation was last synced with.
// tests/i18n-stamps.json maps, per language and content kind, every translatable id to a short hash of its source
// text. tests/i18n-stamps.test.js fails when the current source hash differs from the stamp, i.e. the Vietnamese text
// was edited and the translation was not looked at again.
// After updating (or re-checking) the translations, run:
//   npm run i18n:stamp                  stamp everything for en and ja
//   npm run i18n:stamp -- --lang ja     stamp only one language (when the other one is not updated yet)
// The script prints the ids whose stamp changed: these are the ids you declare to be in sync. Same content in, same
// file out (ids in content order, nothing time-dependent), so running it twice changes nothing.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const load = require('../tests/lib/load.js');
const LANGS = ['en', 'ja'];
const FILE = path.join(__dirname, '..', 'tests', 'i18n-stamps.json');

// Whitespace-only edits do not count as a change
const hash = parts => crypto.createHash('sha256').update(JSON.stringify(parts, (k, v) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : v)).digest('hex').slice(0, 10);

// { kind: { id: hash } } of the source text that a translation into `lang` is made from.
// The source is the Vietnamese text; for questions, ja also translates the English stem and options (en shows them as is).
function sourceHashes(C, lang) {
  const entries = (list, id, parts) => Object.fromEntries(list.map(x => [id(x), hash(parts(x))]));
  return {
    q: entries([...C.questions, ...C.examPool], q => q.id, q => lang === 'ja' ? [q.en, q.opts.map(o => o[0]), q.exp, q.why] : [q.exp, q.why]),
    course: entries(C.course, l => l.id, l => [l.title, l.goals, l.html, l.summary, l.terms]),
    glossary: entries(C.glossary, g => g.term, g => [g.vi, g.hint || '']),
    services: entries(C.services, s => s.name, s => [s.vi, s.confuse || '']),
    quick: entries(Object.keys(C.lessons).flatMap(d => C.lessons[d].map((l, i) => ({ id: `${d}/${i}`, l }))), x => x.id, x => [x.l.t, x.l.h]),
    domains: entries(C.domains, d => String(d.id), d => [d.vi]),
  };
}
const current = root => { const C = load(root).CLF; return Object.fromEntries(LANGS.map(lang => [lang, sourceHashes(C, lang)])); };
const readStamps = () => fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
// Ids whose stamp differs from the current source: { stale: edited since the last sync, unstamped: new ids, gone: ids no longer in the content }
function diff(stamps, now, lang) {
  const out = { stale: [], unstamped: [], gone: [] };
  for (const kind of Object.keys(now[lang])) {
    const a = (stamps[lang] || {})[kind] || {}, b = now[lang][kind];
    for (const id of Object.keys(b)) { if (!(id in a)) out.unstamped.push(`${kind} ${id}`); else if (a[id] !== b[id]) out.stale.push(`${kind} ${id}`); }
    for (const id of Object.keys(a)) if (!(id in b)) out.gone.push(`${kind} ${id}`);
  }
  return out;
}
// One id per line, so a content change shows up as a small diff
const serialize = stamps => '{\n' + [` "about": ${JSON.stringify(stamps.about)}`, ...LANGS.map(lang => ` "${lang}": {\n` + Object.entries(stamps[lang]).map(([kind, ids]) =>
  `  "${kind}": {\n` + Object.entries(ids).map(([id, h]) => `   ${JSON.stringify(id)}: "${h}"`).join(',\n') + '\n  }').join(',\n') + '\n }')].join(',\n') + '\n}\n';

if (require.main === module) {
  const i = process.argv.indexOf('--lang'), only = i < 0 ? LANGS : [process.argv[i + 1]];
  if (!only.every(l => LANGS.includes(l))) { console.error('Usage: node scripts/i18n-stamp.js [--lang en|ja]'); process.exit(2); }
  const old = readStamps(), now = current(path.join(__dirname, '..'));
  const next = { about: 'Hash of the Vietnamese source text (for ja questions also the English stem and options) that each en/ja translation was last synced with. Written by scripts/i18n-stamp.js (npm run i18n:stamp); checked by tests/i18n-stamps.test.js. Do not edit by hand.' };
  for (const lang of LANGS) {
    next[lang] = only.includes(lang) ? now[lang] : old[lang] || {};
    if (!only.includes(lang)) continue;
    const d = diff(old, now, lang), n = d.stale.length + d.unstamped.length + d.gone.length;
    console.log(`${lang}: ${n ? `${d.stale.length} re-stamped, ${d.unstamped.length} new, ${d.gone.length} removed` : 'already up to date'}`);
    [...d.stale.map(x => '~ ' + x), ...d.unstamped.map(x => '+ ' + x), ...d.gone.map(x => '- ' + x)].slice(0, 40).forEach(x => console.log('  ' + x));
    if (n > 40) console.log(`  … and ${n - 40} more`);
  }
  fs.writeFileSync(FILE, serialize(next));
} else {
  module.exports = { LANGS, current, readStamps, diff };
}
