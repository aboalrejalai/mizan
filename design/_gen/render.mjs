import { chromium } from '/Users/aboalrejal/.npm/_npx/af752b90495482d7/node_modules/playwright-core/index.mjs';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const dir = path.dirname(url.fileURLToPath(import.meta.url));
const views = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const only = process.argv[3] ? process.argv[3].split(',') : null;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const out = fs.existsSync(path.join(dir,'points.json')) ? JSON.parse(fs.readFileSync(path.join(dir,'points.json'),'utf8')) : {};
for (const v of views) {
  if (only && !only.includes(v.name)) continue;
  const page = await browser.newPage({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr ?? 2 });
  page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 200)); });
  await page.goto('file://' + path.join(dir, 'map.html') + '#' + encodeURIComponent(JSON.stringify(v)));
  await page.waitForFunction('window.__done === true', null, { timeout: 60000 });
  out[v.name] = { w: v.w, h: v.h, pts: await page.evaluate('window.__pts') };
  await page.screenshot({ path: path.join(dir, v.name + '.jpg'), type: 'jpeg', quality: v.q ?? 86 });
  console.log(v.name, fs.statSync(path.join(dir, v.name + '.jpg')).size);
  await page.close();
}
fs.writeFileSync(path.join(dir, 'points.json'), JSON.stringify(out, null, 1));
await browser.close();
