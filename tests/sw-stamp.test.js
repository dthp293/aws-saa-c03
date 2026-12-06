// Service worker VERSION rule: installed apps serve the files in sw.js FILES only from the cache of their VERSION, so
// changing any of those files without bumping VERSION means installed users never get the change.
// tests/sw-stamp.json records the VERSION and a hash of every file in FILES (written by `npm run sw:stamp`).
// Usage: node tests/sw-stamp.test.js [project root]
const path = require('path');
const { current, readStamp } = require('../scripts/sw-stamp.js');
const ROOT = process.argv[2] || path.resolve(__dirname, '..');
const now = current(ROOT), stamp = readStamp();
let msg = '';
if (stamp.hash === now.hash && stamp.version === now.version) console.log(`ok   app files match the stamp for ${now.version}`);
else if (stamp.version === now.version) msg = `the files in sw.js FILES changed but VERSION is still ${now.version}: installed apps would never get them. Bump VERSION in sw.js, then run: npm run sw:stamp`;
else msg = `VERSION is ${now.version} but tests/sw-stamp.json records ${stamp.version || 'nothing'}: run npm run sw:stamp`;
if (msg) console.log('FAIL ' + msg);
console.log(msg ? '1 FAILED' : 'ALL PASSED');
process.exit(msg ? 1 : 0);
