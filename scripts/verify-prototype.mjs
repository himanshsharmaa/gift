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
  // Desktop 1440x900 with video recording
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
  await page.waitForTimeout(1600);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_00_cover.png') });

  // Click flower emblem to test interactive petal burst & bloom
  await page.click('.botanical-flower-btn');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_01_bloom_burst.png') });

  // Click "Begin our little story" to scroll cleanly into Chapter 01
  await page.click('button.btn-story');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT_DIR, 'desktop_02_ch01_revealed.png') });

  const metrics = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    motionAttr: document.documentElement.dataset.motion,
    hasLenis: document.documentElement.classList.contains('lenis'),
    h1Text: document.querySelector('h1')?.textContent,
    bgVar: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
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
  await mPage.waitForTimeout(1500);
  await mPage.screenshot({ path: path.join(OUT_DIR, 'mobile_00_cover.png') });

  await mPage.tap('.botanical-flower-btn');
  await mPage.waitForTimeout(250);
  await mPage.tap('button.btn-story');
  await mPage.waitForTimeout(1500);
  await mPage.screenshot({ path: path.join(OUT_DIR, 'mobile_01_ch01.png') });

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
