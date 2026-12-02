// Run: node pwa.test.js  (checks the home-screen / full-screen setup)
const assert = require('assert'), fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const m = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
assert(/<link rel="manifest" href="manifest\.webmanifest(\?v=\d+)?">/.test(html), 'manifest link');
assert.strictEqual(m.display, 'standalone');
assert.strictEqual(m.start_url, './'); assert.strictEqual(m.scope, './');
const touch = html.match(/rel="apple-touch-icon" href="([^"]+)"/)[1];
for (const f of [touch, ...m.icons.map(i => i.src)]) assert(fs.existsSync(f.split('?')[0]), 'missing ' + f) // ?v=N busts the phone's icon cache;
assert(html.includes('viewport-fit=cover') && html.includes('env(safe-area-inset-top)'), 'notch padding');
console.log('pwa.test.js: all passed');
