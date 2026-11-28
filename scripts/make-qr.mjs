// Generates print-ready QR codes for the LIVE site URL only.
// Usage: SITE_URL=https://example.org npm run qr   (or set publicUrl in site.config.json)
import { readFileSync, mkdirSync } from 'node:fs';
import QRCode from 'qrcode';

const config = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
const url = (process.env.SITE_URL || config.publicUrl || '').trim();

function refuse(msg) {
  console.error(`QR not generated: ${msg}`);
  process.exit(1);
}
if (!url) refuse('no URL. Set publicUrl in site.config.json (or SITE_URL) to the exact live https:// address.');
let parsed;
try { parsed = new URL(url); } catch { refuse(`"${url}" is not a valid URL.`); }
if (parsed.protocol !== 'https:') refuse('URL must use https://.');
const host = parsed.hostname;
if (/^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.)/.test(host) || host.endsWith('.local'))
  refuse('refusing to encode a local address.');
if (/(^|\.)(example\.(com|org|net)|your-?domain|placeholder|todo)/i.test(host))
  refuse('refusing to encode a placeholder domain.');

const res = await fetch(url, { method: 'GET' }).catch(() => null);
if (!res || !res.ok) refuse(`${url} did not respond with 200. Deploy first, then generate the QR.`);

mkdirSync(new URL('../qr/', import.meta.url), { recursive: true });
const opts = { errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } };
await QRCode.toFile(new URL('../qr/campus-copilot-qr.svg', import.meta.url).pathname, url, { ...opts, type: 'svg' });
await QRCode.toFile(new URL('../qr/campus-copilot-qr.png', import.meta.url).pathname, url, { ...opts, width: 1800 });
console.log(`QR written to qr/ for ${url}. Scan-test it from 8 ft before printing.`);
