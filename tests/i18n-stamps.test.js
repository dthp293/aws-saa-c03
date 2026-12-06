// Stale translations: fails when Vietnamese source text (question explanations, lessons, glossary, service cards,
// quick summaries; for ja also the English stem and options) was edited after its en/ja translation was last synced.
// tests/i18n-stamps.json holds, per language, the hash of the source each translation was made from.
// Usage: node tests/i18n-stamps.test.js [project root]
const path = require('path');
const { LANGS, current, readStamps, diff } = require('../scripts/i18n-stamp.js');
const ROOT = process.argv[2] || path.resolve(__dirname, '..');
const stamps = readStamps(), now = current(ROOT);
let fails = 0;
for (const lang of LANGS) {
  const d = diff(stamps, now, lang), n = d.stale.length + d.unstamped.length + d.gone.length;
  if (!n) { console.log(`ok   ${lang}: every translation is stamped with the current Vietnamese source (${Object.values(now[lang]).reduce((s, k) => s + Object.keys(k).length, 0)} ids)`); continue; }
  fails++;
  console.log(`FAIL ${lang}: the source text changed since i18n/${lang} was last synced`);
  const show = (title, list) => { if (list.length) console.log(`  ${title} (${list.length}): ${list.slice(0, 30).join(', ')}${list.length > 30 ? ', …' : ''}`); };
  show('source edited, translation not re-synced', d.stale);
  show('new ids without a stamp', d.unstamped);
  show('stamped ids that no longer exist', d.gone);
  console.log(`  → Update these ids in i18n/${lang}/ (or check that the translation still matches), then run: npm run i18n:stamp -- --lang ${lang}`);
}
if (fails) console.log('  (When both languages are up to date: npm run i18n:stamp)');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
