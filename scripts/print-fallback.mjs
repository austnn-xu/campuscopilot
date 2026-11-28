// Builds a paper walkthrough (PDF) and a static screenshot of the site from a running preview.
// Usage: npm run build && npx vite preview --port 4173 &  then  npm run print-fallback
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch {
  console.error('Playwright is required: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}
const url = process.env.PREVIEW_URL || 'http://localhost:4173/';
mkdirSync('print', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.goto(url, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'print/campus-copilot-hero.jpg', type: 'jpeg', quality: 82 });
await page.setViewportSize({ width: 1440, height: 900 });
await page.screenshot({ path: 'print/campus-copilot-full.jpg', fullPage: true, type: 'jpeg', quality: 72 });
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: 'print/campus-copilot-walkthrough.pdf', format: 'Letter', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log('Wrote print/campus-copilot-walkthrough.pdf, print/campus-copilot-hero.jpg, print/campus-copilot-full.jpg');
