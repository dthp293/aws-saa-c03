// Records which content of the app files belongs to the service worker's VERSION.
// Installed apps serve every file in sw.js FILES only from the cache of their VERSION (see sw.js), so a change to any of
// those files reaches them only when VERSION changes. tests/sw-stamp.json stores { version, hash } where hash covers
// the bytes of every file in FILES; tests/sw-stamp.test.js fails when the files changed but VERSION did not.
// After bumping VERSION in sw.js, run:  npm run sw:stamp
// Still unreleased (the VERSION on main is older)? `npm run sw:stamp -- --force` re-stamps the same VERSION after more
// edits in the same pull request.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const FILE = path.join(__dirname, '..', 'tests', 'sw-stamp.json');

// VERSION and FILES as sw.js defines them (run in a sandbox with the service-worker globals stubbed)
function swInfo(root) {
  const ctx = { self: { addEventListener() {} }, caches: {}, location: { origin: 'https://x' }, URL };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8') + ';this.__v = VERSION; this.__f = FILES;', ctx);
  return { version: ctx.__v, files: [...ctx.__f] };
}
// One hash over every precached file, in FILES order ('./' is index.html)
function filesHash(root, files) {
  const h = crypto.createHash('sha256');
  for (const f of files) {
    const p = path.join(root, f === './' ? 'index.html' : f);
    h.update(f + '\0'); h.update(fs.existsSync(p) ? fs.readFileSync(p) : 'MISSING'); h.update('\0');
  }
  return h.digest('hex').slice(0, 16);
}
const current = root => { const { version, files } = swInfo(root); return { version, hash: filesHash(root, files) }; };
const readStamp = () => fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
module.exports = { swInfo, filesHash, current, readStamp, FILE };

if (require.main === module) {
  const now = current(path.join(__dirname, '..')), old = readStamp();
  if (old.hash && old.hash !== now.hash && old.version === now.version && !process.argv.includes('--force')) {
    console.log(`The app files changed but VERSION is still ${now.version}. Bump VERSION in sw.js first, then run this again.`);
    console.log('(If this VERSION has not been released yet — main still has an older one — use: npm run sw:stamp -- --force)');
    process.exit(1);
  }
  fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n');
  console.log(`Stamped ${now.version} (${now.hash}).`);
}
