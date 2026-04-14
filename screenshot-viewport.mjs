// Viewport-only screenshot (no full page) for inspecting specific regions
// Usage: node screenshot-viewport.mjs <url> [label] [scrollY]
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const ROOT = path.dirname(url.fileURLToPath(import.meta.url));
const OUT_DIR = path.join(ROOT, 'temporary screenshots');
const target = process.argv[2];
const label  = process.argv[3] || 'viewport';
const scrollY = parseInt(process.argv[4] || '0', 10);

if (!target) { console.error('usage'); process.exit(1); }
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

function nextIndex() {
  const files = fs.readdirSync(OUT_DIR).filter(f => /^screenshot-\d+/.test(f));
  const used = new Set(files.map(f => parseInt(f.match(/^screenshot-(\d+)/)[1], 10)));
  let i = 1; while (used.has(i)) i++;
  return i;
}
const idx = nextIndex();
const outPath = path.join(OUT_DIR, `screenshot-${idx}-${label}.png`);

const browser = await puppeteer.launch({ headless: 'new', args:['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.goto(target, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise(r => setTimeout(r, 700));
  if (scrollY) await page.evaluate(y => window.scrollTo(0, y), scrollY);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: outPath, fullPage: false });
  console.log(`[shot] saved → ${outPath}`);
} finally { await browser.close(); }
