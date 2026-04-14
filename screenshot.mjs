// Full-page screenshot via Puppeteer.
// Usage:
//   node screenshot.mjs <url> [label]
//   node screenshot.mjs http://localhost:3000
//   node screenshot.mjs http://localhost:3000 hero
// Output: ./temporary screenshots/screenshot-N[-label].png  (auto-incremented)

import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const ROOT = path.dirname(url.fileURLToPath(import.meta.url));
const OUT_DIR = path.join(ROOT, 'temporary screenshots');

const target = process.argv[2];
const label  = process.argv[3];

if (!target) {
  console.error('usage: node screenshot.mjs <url> [label]');
  process.exit(1);
}

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// Find next available screenshot-N index
function nextIndex() {
  const files = fs.readdirSync(OUT_DIR).filter(f => /^screenshot-\d+/.test(f));
  const used = new Set(files.map(f => parseInt(f.match(/^screenshot-(\d+)/)[1], 10)));
  let i = 1; while (used.has(i)) i++;
  return i;
}

const idx = nextIndex();
const name = label ? `screenshot-${idx}-${label}.png` : `screenshot-${idx}.png`;
const outPath = path.join(OUT_DIR, name);

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.goto(target, { waitUntil: 'networkidle0', timeout: 60000 });
  // Let fonts/animations settle
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: outPath, fullPage: true });
  console.log(`[shot] saved → ${outPath}`);
} finally {
  await browser.close();
}
