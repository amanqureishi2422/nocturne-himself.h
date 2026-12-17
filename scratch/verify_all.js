const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function assertExactFile(relPath) {
  const clean = relPath.replace(/^\.\//, '');
  const parts = clean.split('/');
  let cur = '.';
  for (const part of parts) {
    const entries = fs.readdirSync(cur);
    assert(entries.includes(part), `Exact case-sensitive path missing: ${clean} (failed at '${part}' in '${cur}')`);
    cur = path.join(cur, part);
  }
  const st = fs.statSync(cur);
  assert(st.isFile() || st.isDirectory(), `Invalid entry: ${clean}`);
}

// 1. JSON files
for (const jf of ['vercel.json', 'manifest.webmanifest', 'package.json']) {
  JSON.parse(fs.readFileSync(jf, 'utf8'));
}
console.log('PASS: JSON files valid');

// 2. Manifest icons
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
for (const icon of manifest.icons || []) {
  assertExactFile(icon.src);
}
console.log('PASS: Manifest icons exist (exact case)');

// 3. Service Worker APP_SHELL_URLS
const swCode = fs.readFileSync('sw.js', 'utf8');
const shellMatch = swCode.match(/const APP_SHELL_URLS\s*=\s*\[([\s\S]*?)\];/);
assert(shellMatch, 'APP_SHELL_URLS not found in sw.js');
const shellUrls = [...shellMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
for (const u of shellUrls) {
  if (u === './') continue;
  assertExactFile(u);
}
console.log(`PASS: All ${shellUrls.length} sw.js APP_SHELL_URLS exist (exact case)`);

// 4. Supplications images in config.js
const ctx = { window: {}, self: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/config.js', 'utf8'), ctx);
const sups = ctx.self.NocturneConfig.supplications;
const supFolder = (sups.folder || 'Supplications/').replace(/\/+$/, '');
let supImgCount = 0;
for (const item of sups.items) {
  for (const k of ['file', 'mobileFile']) {
    if (item[k]) {
      assertExactFile(`${supFolder}/${item[k]}`);
      supImgCount++;
    }
  }
  if (Array.isArray(item.pages)) {
    for (const p of item.pages) {
      for (const k of ['file', 'mobileFile']) {
        if (p[k]) {
          assertExactFile(`${supFolder}/${p[k]}`);
          supImgCount++;
        }
      }
    }
  }
}
console.log(`PASS: All ${supImgCount} Supplications image paths exist (exact case)`);

// 5. index.html Gen/ & assets/ src + CSP checks
const html = fs.readFileSync('index.html', 'utf8');
assert.strictEqual(/<script(?![^>]*\bsrc=)/i.test(html), false, 'Inline script found in index.html');
assert.strictEqual(/\son[a-z]+\s*=/i.test(html), false, 'Inline event handler found in index.html');
const htmlSrcs = [...html.matchAll(/\b(?:src|href)="(Gen\/[^"]+|assets\/[^"]+)"/g)].map((m) => decodeURIComponent(m[1]));
for (const s of htmlSrcs) {
  assertExactFile(s);
}
console.log(`PASS: All ${htmlSrcs.length} index.html Gen/assets paths exist & CSP inline check clean`);

// 6. API handlers load cleanly
for (const ep of ['../api/session', '../api/activity', '../api/auth/password', '../api/otp/send', '../api/otp/verify']) {
  assert.strictEqual(typeof require(ep), 'function', `${ep} must export a function`);
}
console.log('PASS: All 5 API route handlers export functions');

// 7. Security leak check
for (const file of [...fs.readdirSync('js').filter((f) => f.endsWith('.js')).map((f) => path.join('js', f)), 'index.html', 'sw.js']) {
  const txt = fs.readFileSync(file, 'utf8');
  assert.strictEqual(/emailjs|OFFLINE_TICKET_PRIVATE_KEY|EMAILJS_PRIVATE_KEY|UPSTASH_REDIS_REST_TOKEN|SESSION_SECRET/i.test(txt), false, `Sensitive term found in ${file}`);
}
console.log('PASS: Zero sensitive/EmailJS strings in frontend files');
