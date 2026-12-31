// Watches the official AWS pages behind tests/facts.json for changes.
// For every source URL: is the page still reachable? For every fact with a verbatim quote or `watch` terms: is that
// text still on one of the fact's source pages? Missing text usually means AWS changed the page (a new limit, a
// renamed service…), so that fact needs a human re-check. Facts with neither a quote nor watch terms only get the
// reachability check; the report says how many. Needs network access; not part of `npm test`.
// Usage: node scripts/facts-watch.js [--report report.md]   (exit code 1 when something needs attention)
const fs = require('fs'), path = require('path');

// &amp; last, so "&amp;lt;" stays "&lt;"
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&apos;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
  .replace(/&ndash;|&mdash;/g, '-').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&amp;/g, '&');
// Compare text loosely: lower case, unify quotes/dashes, collapse whitespace and table separators. Also drop the space
// before , . ; : ) and after ( — pageText turns every tag into a space, so a link such as "<a>Amazon CloudFront</a>, a CDN"
// becomes "Amazon CloudFront , a CDN" and would never match the quote.
const norm = s => decode(s).toLowerCase().replace(/[“”„"]/g, '"').replace(/[‘’`]/g, "'").replace(/[–—−]/g, '-')
  .replace(/[|•·]/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.;:)])/g, '$1').replace(/\( /g, '(').trim();
const pageText = html => norm(html.replace(/<script\b[\s\S]*?<\/script\b[^>]*>|<style\b[\s\S]*?<\/style\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, ' '));
// A quote may be abridged with "…": every fragment of 3+ words must be on the page. (A table row quoted with "|" is one
// fragment: norm drops the separators on both sides.)
const fragments = q => norm(q).split(/\.\.\.|…/).map(x => x.trim()).filter(x => x.split(' ').length >= 3);

// What must be on the page for a fact: its watch terms (exact terms, used when the quote summarizes a list or the
// fact has no quote), otherwise the fragments of its quote. Empty: the fact only gets the reachability check.
const needles = f => (f.watch || []).length ? f.watch.map(norm) : f.quote ? fragments(f.quote) : [];
// texts: the normalized text of each source page of the fact that could be loaded. Returns what is missing ([] = fine).
// Watch terms may come from different source pages, so each term must be on at least one of them. A quote comes from
// one page, so one page must have all its fragments (the page that misses the fewest is reported).
function missingFrom(f, texts) {
  const need = needles(f);
  if ((f.watch || []).length) return need.filter(x => !texts.some(t => t.includes(x)));
  const perPage = texts.map(t => need.filter(x => !t.includes(x)));
  return perPage.sort((a, b) => a.length - b.length)[0] || need;
}

// A failed load is tried again after a pause: network errors, timeouts, and statuses that are often temporary on
// docs.aws.amazon.com (404 while a page is being republished, 429 rate limiting, 5xx). In one run from GitHub's runners
// three pages returned 404 that loaded fine minutes later, which opened a false facts-watch issue.
const RETRY_STATUS = s => s === 404 || s === 408 || s === 429 || s >= 500;
const RETRY_WAIT = [5000, 20000];   // pause before the 2nd and the 3rd attempt
// At most this many retries per run: if AWS (or the network) is really down, the run still ends well within the job's
// 20-minute timeout and reports the pages instead of timing out.
const RETRY_BUDGET = 20;
const budget = { left: RETRY_BUDGET };
// fetchPage and wait are parameters so the retry logic can be unit-tested without network or real pauses
async function get(url, fetchPage = fetch, wait = ms => new Promise(r => setTimeout(r, ms)), retries = budget) {
  let last = null;
  for (let attempt = 0; attempt <= RETRY_WAIT.length; attempt++) {
    if (attempt) { if (retries.left <= 0) break; retries.left--; await wait(RETRY_WAIT[attempt - 1]); }
    try {
      const res = await fetchPage(url, { redirect: 'follow', signal: AbortSignal.timeout(30000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; study-site-facts-watch)' } });
      const body = await res.text();
      last = { status: res.status, finalUrl: res.url, text: res.ok ? pageText(body) : '', attempts: attempt + 1 };
      if (res.ok || !RETRY_STATUS(res.status)) return last;
    } catch (e) {
      last = { status: 0, error: e.message, text: '', attempts: attempt + 1 };
    }
  }
  return last;
}

async function main() {
  const R = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tests', 'facts.json'), 'utf8'));
  const urls = [...new Set([...R.facts.flatMap(f => f.sources || []), ...R.deny.map(d => d.source)])];
  const pages = {};
  for (const u of urls) { pages[u] = await get(u); await new Promise(r => setTimeout(r, 300)); }
  const down = urls.filter(u => !(pages[u].status >= 200 && pages[u].status < 300));
  const checked = R.facts.filter(f => needles(f).length);
  const missing = [];
  for (const f of checked) {
    const texts = f.sources.map(u => pages[u].text).filter(Boolean);
    if (!texts.length) continue;   // every source of this fact is already listed as unreachable
    const gone = missingFrom(f, texts);
    if (gone.length) missing.push({ f, gone });
  }
  const rest = R.facts.length - checked.length;
  const lines = [`Loaded ${urls.length} source pages from \`tests/facts.json\`. Page content was checked for ${checked.length} of ${R.facts.length} facts (those with a verbatim quote or watch terms); for the other ${rest} facts, only that their source pages still load.`, ''];
  if (down.length) {
    lines.push(`### Pages that could not be loaded (${down.length})`, '');
    down.forEach(u => lines.push(`- ${u} (${pages[u].status ? 'HTTP ' + pages[u].status : pages[u].error}; ${pages[u].attempts} ${pages[u].attempts === 1 ? 'attempt' : 'attempts'})`));
    lines.push('');
  }
  if (missing.length) {
    lines.push(`### Quotes or watch terms no longer found on their source pages (${missing.length})`, '', 'The page may have changed. Re-check the fact, fix the content if needed, and update the quote or watch terms in `tests/facts.json`.', '');
    missing.forEach(({ f, gone }) => lines.push(`- **${f.id}** (${f.where}): "${f.quote || f.watch.join(', ')}" — missing: "${gone.slice(0, 3).join('", "').slice(0, 120)}" — ${f.sources.join(' , ')}`));
    lines.push('');
  }
  if (!down.length && !missing.length) lines.push('Every page loaded, and every quote and watch term was found. No action needed.');
  return { report: lines.join('\n'), code: down.length || missing.length ? 1 : 0 };
}

if (require.main === module) {
  const out = process.argv.includes('--report') ? process.argv[process.argv.indexOf('--report') + 1] : null;
  // On a crash, still write a report, so the workflow can open an issue instead of failing without one
  main().catch(e => ({ report: `The check script failed before finishing: ${e && e.stack || e}`, code: 2 })).then(({ report, code }) => {
    console.log(report);
    if (out) fs.writeFileSync(out, report + '\n');
    process.exit(code);
  });
} else {
  module.exports = { decode, norm, pageText, fragments, needles, missingFrom, get, RETRY_STATUS };
}
