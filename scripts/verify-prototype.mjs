import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve('dist');
const OUT_DIR = path.resolve('evidence/prototype');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.join(OUT_DIR, 'video'), { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(path.join(DIST_DIR, '404.html')).pipe(res);
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
const failedRequests = [];

try {
  // Desktop 1440x900 recording the continuous Opening -> Eyelid -> Tunnel -> Memory emergence sequence
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: path.join(OUT_DIR, 'video'), size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} (${req.failure()?.errorText})`));

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_00_opening_idle.png') });

  // Click BEGIN OUR FILM and record continuously through Act I -> Silhouette/Leaf -> Eyelids -> Tunnel -> Memory 01
  await page.click('.opening-title-card button.btn-cinema-start');
  await page.waitForTimeout(6200);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_01_leaf_and_silhouette.png') });

  await page.waitForTimeout(4400);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_02_eyelids_closing.png') });

  await page.waitForTimeout(5400);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_03_fade1_tunnel.png') });

  await page.waitForTimeout(3800);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_04_memory_from_tunnel.png') });

  const metrics = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    motionAttr: document.documentElement.dataset.motion,
    currentAct: document.querySelector('[data-act]')?.getAttribute('data-act') ?? null,
    currentSceneId: document.querySelector('[data-scene-id]')?.getAttribute('data-scene-id') ?? null,
    h1Text: document.querySelector('h1')?.textContent?.trim(),
  }));

  await ctx.close();

  // Mobile 390x844
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const mPage = await mCtx.newPage();
  mPage.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await mPage.goto(baseUrl, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(900);
  await mPage.screenshot({ path: path.join(OUT_DIR, 'mobile_00_opening.png') });

  await mPage.tap('.opening-title-card button.btn-cinema-start');
  await mPage.waitForTimeout(6000);
  await mPage.screenshot({ path: path.join(OUT_DIR, 'mobile_01_leaf_and_silhouette.png') });

  await mPage.tap('button:has-text("Skip intro")');
  await mPage.waitForTimeout(2600);
  await mPage.screenshot({ path: path.join(OUT_DIR, 'mobile_02_tunnel.png') });

  const mobileMetrics = await mPage.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));

  await mCtx.close();

  console.log(JSON.stringify({ metrics, mobileMetrics, errors, failedRequests }, null, 2));
} finally {
  await browser.close();
  server.close();
}
