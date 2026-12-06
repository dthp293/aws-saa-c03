// Content Security Policy in index.html: the policy exists, blocks inline scripts other than the one in index.html
// (allowed by its sha256 hash) and the hash still matches that script.
// Usage: node tests/csp.test.js [project root]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = process.argv[2] || path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const meta = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
ok(!!meta, 'index.html has a Content-Security-Policy meta tag');
const csp = meta ? meta[1] : '';
const dir = name => (csp.split(';').map(s => s.trim()).find(s => s.startsWith(name + ' ')) || '').split(/\s+/).slice(1);
const scriptSrc = dir('script-src');
ok(scriptSrc.includes("'self'") && !scriptSrc.includes("'unsafe-inline'") && !scriptSrc.includes("'unsafe-eval'") && !scriptSrc.some(s => /^https?:|^\*$/.test(s)),
  "script-src allows only this site's files and hashed inline scripts");
ok(dir('object-src').includes("'none'") && dir('base-uri').includes("'none'"), "object-src and base-uri are 'none'");
// every <script> without a src attribute (with or without other attributes, e.g. type="module")
const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => "'sha256-" + crypto.createHash('sha256').update(m[1], 'utf8').digest('base64') + "'");
const missing = inline.filter(h => !scriptSrc.includes(h));
ok(inline.length > 0 && !missing.length, `every inline script in index.html is allowed by its hash (${inline.length})` + (missing.length ? ` — put ${missing.join(' ')} in script-src` : ''));
ok(inline.length && [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].every(m => ![...m[1]].some(c => c.charCodeAt(0) > 127)), 'inline scripts are ASCII only (the hash then cannot depend on the page encoding)');
ok(!/\son[a-z]+=/i.test(html.replace(/<meta[^>]+>/g, '')), 'no inline event handlers (onclick=…) in index.html');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
