// Pure helpers of scripts/facts-watch.js (the weekly check of the AWS pages behind tests/facts.json).
// No network: only the text normalization and the quote/watch matching are tested here.
// Usage: node tests/facts-watch.test.js
const { decode, norm, pageText, fragments, needles, missingFrom, get, RETRY_STATUS } = require('../scripts/facts-watch.js');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const eq = (a, b, m) => { const same = JSON.stringify(a) === JSON.stringify(b); ok(same, m + (same ? '' : ` — got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`)); };

// decode
eq(decode('a&nbsp;b &lt;p&gt; &quot;x&quot; &apos;y&apos;'), 'a b <p> "x" \'y\'', 'decode: named entities');
eq(decode('&lsquo;a&rsquo; &ldquo;b&rdquo; 1&ndash;2 &mdash;'), '\'a\' "b" 1-2 -', 'decode: typographic quotes and dashes');
eq(decode('&#36;29 &#8804; &#x24;5 &#X3c;1 &#x1F600;'), '$29 ≤ $5 <1 😀', 'decode: decimal and hex numeric entities (any case, beyond U+FFFF)');
eq(decode('&amp;lt; R&amp;D &amp;#36;'), '&lt; R&D &#36;', 'decode: &amp; is decoded last, so escaped entities stay escaped');

// norm
eq(norm('  Less  Than\n30\tMinutes '), 'less than 30 minutes', 'norm: lower case, whitespace collapsed and trimmed');
eq(norm('“A” „B" ‘c’ `d`'), '"a" "b" \'c\' \'d\'', 'norm: curly quotes become straight quotes');
eq(norm('1–2 — 3 − 4'), '1-2 - 3 - 4', 'norm: en/em dash and minus become a hyphen');
eq(norm('Basic | Core checks • Health · API'), 'basic core checks health api', 'norm: table and list separators become spaces');
eq(norm('&lt; 30&nbsp;mins'), '< 30 mins', 'norm: entities are decoded first');
eq(pageText('These PoPs host <a href="x">Amazon CloudFront</a>, a CDN (<a>Amazon Route 53</a> ) and more.'),
  'these pops host amazon cloudfront, a cdn (amazon route 53) and more.', 'pageText: no stray space where a link meets punctuation');

// pageText
eq(pageText('<html><head><style>p { color: red }</style><script>var x = "<b>no</b>";</script></head><body><h1>S3</h1><p>Up to <b>50&nbsp;TB</b></p></body></html>'),
  's3 up to 50 tb', 'pageText: tags, scripts and styles removed; text normalized');
eq(pageText('<p>S3</p><SCRIPT>var x = 1;</SCRIPT ><p>EBS</p>'), 's3 ebs', 'pageText: upper-case script tags and "</script >" are removed too');
eq(pageText('<td>&lt; 15 mins</td><td>&#x3c; 1 hour</td>'), '< 15 mins < 1 hour', 'pageText: an escaped "<" in the text survives tag removal');

// fragments
eq(fragments('All new object uploads are encrypted'), ['all new object uploads are encrypted'], 'fragments: a plain quote is one fragment');
eq(fragments('up to eight MFA devices ... of any type you like … more'), ['up to eight mfa devices', 'of any type you like'], 'fragments: split on "..." and "…"; parts under 3 words are dropped');
eq(fragments('Standard RIs | up to 72% off | 1-year or 3-year terms'), ['standard ris up to 72% off 1-year or 3-year terms'], 'fragments: a table row quoted with "|" is one fragment without the separators');
eq(fragments('Too short'), [], 'fragments: nothing to check when every part is under 3 words');

// needles: watch terms win over the quote; a fact with neither is only checked for reachability
eq(needles({ quote: 'One two three four', watch: ['T3.Micro', '< 30 mins'] }), ['t3.micro', '< 30 mins'], 'needles: watch terms (normalized) are used when present');
eq(needles({ quote: 'One two three four' }), ['one two three four'], 'needles: otherwise the fragments of the quote');
eq(needles({ sources: ['x'] }), [], 'needles: none for a fact without quote or watch terms');
eq(needles({ watch: [] }), [], 'needles: an empty watch list counts as none');

// missingFrom: all of a fact's source pages are searched
const p1 = pageText('<p>Spot Instances: up to a 90% discount</p>'), p2 = pageText('<p>A warning that is issued two minutes before the interruption</p>');
eq(missingFrom({ watch: ['90% discount', 'two minutes before'] }, [p1, p2]), [], 'missingFrom: each watch term may be on a different source page');
eq(missingFrom({ watch: ['90% discount', 'five minutes before'] }, [p1, p2]), ['five minutes before'], 'missingFrom: a watch term on no page is reported');
eq(missingFrom({ quote: 'issued two minutes before the interruption' }, [p1, p2]), [], 'missingFrom: a quote found on the second source passes');
eq(missingFrom({ quote: 'up to a 90% discount ... issued two minutes before' }, [p1, p2]).length, 1, 'missingFrom: a quote must be whole on one page (fragments spread over two pages do not pass)');
eq(missingFrom({ quote: 'this text is gone' }, [p1, p2]), ['this text is gone'], 'missingFrom: a quote on no page is reported');

// get(): temporary failures are retried after a pause; permanent ones are not; the retry budget caps the total
const page = (status, text = '<p>ok</p>') => ({ ok: status >= 200 && status < 300, status, url: 'u', text: async () => text });
const seq = list => { let i = 0; const calls = []; return { calls, fetch: async () => { const x = list[Math.min(i++, list.length - 1)]; calls.push(x); if (x instanceof Error) throw x; return page(x); } }; };
const noWait = [], wait = ms => { noWait.push(ms); return Promise.resolve(); };
(async () => {
  let s = seq([404, 200]); let r = await get('u', s.fetch, wait, { left: 5 });
  eq([r.status, r.attempts, s.calls.length], [200, 2, 2], 'get: a 404 that recovers is retried and counts as loaded');
  s = seq([503, 502, 500]); r = await get('u', s.fetch, wait, { left: 5 });
  eq([r.status, r.attempts], [500, 3], 'get: gives up after 3 attempts and reports the last status');
  s = seq([new Error('reset'), 200]); r = await get('u', s.fetch, wait, { left: 5 });
  eq([r.status, r.attempts], [200, 2], 'get: a network error is retried');
  s = seq([403]); r = await get('u', s.fetch, wait, { left: 5 });
  eq([r.status, r.attempts], [403, 1], 'get: a permanent error (403) is not retried');
  const b = { left: 1 }; s = seq([404, 404, 404]); r = await get('u', s.fetch, wait, b);
  eq([r.attempts, b.left], [2, 0], 'get: the shared retry budget caps retries across pages');
  eq([RETRY_STATUS(404), RETRY_STATUS(429), RETRY_STATUS(503), RETRY_STATUS(403), RETRY_STATUS(200)], [true, true, true, false, false], 'RETRY_STATUS: 404, 429 and 5xx are retried');
  eq(noWait.slice(0, 3), [5000, 5000, 20000], 'get: waits 5 s then 20 s between attempts');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})();
