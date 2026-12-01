// Takes the entry's screenshots: serves game/ locally, opens each ?shot= scene listed in shots.json
// in headless Chromium at 1280x800, injects tools/stage-shots.js to stage it through the game's
// own API, and saves a JPEG under screenshots/ that fits the 256 KiB cap.
// usage: node tools/shoot.mjs   (PLAYWRIGHT_DIR points at a playwright install; MKFN_CHROME at a chrome binary)

import http from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { homedir } from 'node:os';

const root = resolve(new URL('..', import.meta.url).pathname);
const gameDir = join(root, 'game');
const shots = JSON.parse(await readFile(join(root, 'shots.json'), 'utf8'));
const pwDir = process.env.PLAYWRIGHT_DIR || join(homedir(), '.makefun/tools/node_modules/playwright');
const { chromium } = await import(join(pwDir, 'index.mjs'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const server = http.createServer(async (req, res) => {
  try {
    let file = normalize(join(gameDir, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!file.startsWith(gameDir)) throw new Error('outside');
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

const localChrome = join(homedir(), '.cache/ms-playwright/chromium-1223/chrome-linux64/chrome');
const chrome = process.env.MKFN_CHROME || (existsSync(localChrome) ? localChrome : undefined);
const browser = await chromium.launch({ executablePath: chrome });
await mkdir(join(root, 'screenshots'), { recursive: true });
for (const { name, query } of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (e) => console.error(`${name}: ${e.message}`));
  await page.goto(`${base}/${query}`);
  await page.waitForFunction(() => !!window.kindlewild, null, { timeout: 30000 });
  await page.addScriptTag({ path: join(root, 'tools', 'stage-shots.js') });
  await page.evaluate((scene) => window.stageShot(scene), new URLSearchParams(query).get('shot'));
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
  let quality = 90, buf;
  do {
    buf = await page.screenshot({ type: 'jpeg', quality });
    quality -= 4;
  } while (buf.length > 255 * 1024 && quality > 40);
  await writeFile(join(root, 'screenshots', name), buf);
  console.log(`${name}: ${(buf.length / 1024).toFixed(0)} KiB at q${quality + 4}`);
  await page.close();
}
await browser.close();
server.close();
