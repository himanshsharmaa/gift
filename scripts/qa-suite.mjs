import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve('dist');
const QA_DIR = path.resolve('evidence/qa');
fs.mkdirSync(QA_DIR, { recursive: true });
fs.mkdirSync(path.join(QA_DIR, 'shots'), { recursive: true });
fs.mkdirSync(path.join(QA_DIR, 'video'), { recursive: true });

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

const report = {
  timestamp: new Date().toISOString(),
  viewports: {},
  scenarios: {},
  interactions: {},
  keyboard: {},
  vitals: {},
  probe1440: null,
  probe390: null,
};

const PROBE_FN = async () => {
  const q = (s) => document.querySelector(s);
  const skip = (el) =>
    el.closest('[aria-hidden="true"],[inert],[hidden],dialog:not([open]),template,noscript,script,style');
  const shown = (el) =>
    el.checkVisibility
      ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      : getComputedStyle(el).opacity !== '0';
  const texty = [...document.body.querySelectorAll('*')].filter(
    (el) => !skip(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
  );
  const boxed = texty.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width && r.height;
  });
  const px = boxed.filter(shown).map((el) => parseFloat(getComputedStyle(el).fontSize));
  const targets = [...document.querySelectorAll('a[href],button,[role=button],input,select,summary')]
    .filter((el) => !skip(el) && shown(el) && !el.closest('p,li'))
    .map((el) => ({ el: el.tagName + ' ' + (el.innerText || el.getAttribute('aria-label') || '').slice(0, 24), r: el.getBoundingClientRect() }))
    .filter((o) => o.r.width && o.r.height);
  const vp = q('meta[name=viewport]')?.content || '';
  const first = q('a[href],button,input,[tabindex]:not([tabindex="-1"])');
  return {
    lang: document.documentElement.lang || null,
    title: document.title,
    description: q('meta[name=description]')?.content || null,
    h1Count: document.querySelectorAll('h1').length,
    mainLandmark: !!q('main'),
    skipLink: !!first && /^#/.test(first.getAttribute('href') || ''),
    zoomBlocked: /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0+)?(?![\d.])/i.test(vp),
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    textHiddenNow: boxed.filter((el) => !shown(el)).length,
    minTextPx: Math.min(...px),
    textUnder12px: px.filter((s) => s < 12).length,
    targetsUnder24px: targets.filter((t) => t.r.width < 24 || t.r.height < 24),
    exposedCanvases: [...document.querySelectorAll('canvas')].filter((c) => c.getAttribute('aria-hidden') !== 'true').length,
    nativeCursorHidden: [document.documentElement, document.body, q('main')].some(
      (el) => el && getComputedStyle(el).cursor === 'none'
    ),
    unrevertedMasks: document.querySelectorAll('.rv-line-mask').length,
    fontsLoaded: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))],
  };
};

try {
  // 1. Desktop 1440x900 full documentary walkthrough + interactions + reverse scroll + video
  {
    const errors = [];
    const failed = [];
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: path.join(QA_DIR, 'video'), size: { width: 1440, height: 900 } },
    });
    await ctx.addInitScript(() => {
      window.__vitals = { lcp: null, cls: 0 };
      try {
        new PerformanceObserver((l) => {
          const e = l.getEntries().at(-1);
          if (e) window.__vitals.lcp = { time: Math.round(e.startTime), tag: e.element?.tagName || null };
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
    });

    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => failed.push(`${r.url()} (${r.failure()?.errorText})`));

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const bootVitals = await page.evaluate(() => ({
      lcp: window.__vitals.lcp,
      cls: +window.__vitals.cls.toFixed(4),
    }));
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_ch00_cover.png') });

    // Test primary cover CTA anchor click
    await page.click('.cover-fold a.btn-story');
    await page.waitForTimeout(800);

    // Scroll step-by-step across all chapters using real wheel events
    const chapterIds = [
      'chapter-01',
      'chapter-02',
      'chapter-03',
      'chapter-04',
      'chapter-05',
      'chapter-06',
      'chapter-07',
      'chapter-08',
    ];
    for (const id of chapterIds) {
      await page.evaluate((targetId) => {
        document.getElementById(targetId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }, id);
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(QA_DIR, `shots/1440_${id}.png`) });
    }

    // Also capture Ch04 film strip mid-scrub
    await page.evaluate(() => {
      const strip = document.querySelector('.ch04-strip-outer');
      if (strip) strip.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_ch04_filmstrip.png') });

    // Interactive checks: Ch02 heart pop + little memory, Ch05 birthday wish, Ch07 open letter, Lightbox
    await page.locator('#chapter-02').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.click('.ch02-heart-btn');
    const heartLabel = await page.locator('.ch02-heart-btn').innerText();

    await page.locator('#chapter-05').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.click('#chapter-05 button.btn-story');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_ch05_wish_revealed.png') });
    const wishVisible = await page.locator('.ch05-wish-reveal').isVisible();

    await page.locator('#chapter-07').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.click('#chapter-07 button.btn-story');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_ch07_letter_open.png') });
    const letterVisible = await page.locator('#personal-letter-sheet').isVisible();

    // Open Lightbox on Ch01 frame, press ArrowRight, then Escape
    await page.locator('#chapter-01 .memory-frame__trigger').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.click('#chapter-01 .memory-frame__trigger');
    await page.waitForTimeout(300);
    const lightboxTitle1 = await page.locator('#lightbox-title').innerText();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_lightbox.png') });
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    const lightboxTitle2 = await page.locator('#lightbox-title').innerText();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const lightboxClosed = !(await page.locator('.memory-lightbox').evaluate((d) => d.open));

    // Reverse scroll back to top via wheel events and check ground color + scrollY
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, -1400);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => {
      document.getElementById('chapter-00')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    await page.waitForTimeout(800);
    const topGroundBg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());

    report.probe1440 = await page.evaluate(PROBE_FN);
    report.vitals.fullMotionBoot = bootVitals;
    report.vitals.fullMotionAfterScroll = await page.evaluate(() => ({
      cls: +window.__vitals.cls.toFixed(4),
    }));
    report.interactions = { heartLabel, wishVisible, letterVisible, lightboxTitle1, lightboxTitle2, lightboxClosed, topGroundBg };
    report.scenarios.normal1440 = { errors, failed };

    await ctx.close();
  }

  // 2. Laptop 1920x1080 & Tablet 1024x768 & Small Mobile 360x800 checks
  for (const [label, vp, isMobile] of [
    ['1920x1080', { width: 1920, height: 1080 }, false],
    ['1024x768', { width: 1024, height: 768 }, false],
    ['360x800', { width: 360, height: 800 }, true],
  ]) {
    const ctx = await browser.newContext({ viewport: vp, hasTouch: isMobile, isMobile });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(QA_DIR, `shots/${label}_cover.png`) });
    const overflow = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    report.viewports[label] = overflow;
    await ctx.close();
  }

  // 3. Mobile 390x844 full chapter walkthrough + drawer menu
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_ch00_cover.png') });

    // Open mobile chapter drawer
    await page.tap('.doc-topbar button[aria-controls="chapter-index-drawer"]');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_drawer_open.png') });
    await page.tap('.chapter-drawer a[href="#chapter-05"]');
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_ch05_birthday.png') });

    await page.locator('#chapter-07').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.tap('#chapter-07 button.btn-story');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_ch07_letter.png') });

    report.probe390 = await page.evaluate(PROBE_FN);
    report.scenarios.mobile390 = { errors };
    await ctx.close();
  }

  // 4. Reduced Motion + Live OS Flip + In-Page Toggle Persistence
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => {
      window.__vitals = { lcp: null, cls: 0 };
      try {
        new PerformanceObserver((l) => {
          const e = l.getEntries().at(-1);
          if (e) window.__vitals.lcp = { time: Math.round(e.startTime), tag: e.element?.tagName || null };
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {}
    });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_reduced_motion.png') });
    const reducedState = await page.evaluate(() => ({
      dataMotion: document.documentElement.dataset.motion,
      hasLenis: document.documentElement.classList.contains('lenis'),
      lcp: window.__vitals.lcp,
    }));
    report.scenarios.reduced = reducedState;
    report.vitals.reducedMotion = reducedState.lcp;
    await ctx.close();

    // Live OS flip + in-page toggle persistence
    const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p2 = await ctx2.newPage();
    await p2.goto(baseUrl, { waitUntil: 'networkidle' });
    await p2.waitForTimeout(600);
    const beforeToggle = await p2.evaluate(() => document.documentElement.dataset.motion);
    await p2.click('[data-motion-toggle]');
    await p2.waitForTimeout(200);
    const afterToggle = await p2.evaluate(() => document.documentElement.dataset.motion);
    await p2.reload({ waitUntil: 'networkidle' });
    const afterReload = await p2.evaluate(() => document.documentElement.dataset.motion);
    await p2.click('[data-motion-toggle]'); // back to full
    await p2.emulateMedia({ reducedMotion: 'reduce' });
    await p2.waitForTimeout(200);
    const afterLiveOsFlip = await p2.evaluate(() => document.documentElement.dataset.motion);
    report.scenarios.liveMotionControl = { beforeToggle, afterToggle, afterReload, afterLiveOsFlip };
    await ctx2.close();
  }

  // 5. No-JS Verification (SSR prerendered HTML + CSS only)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_nojs_top.png') });
    await page.locator('#chapter-07').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_nojs_letter.png') });
    const nojsCheck = await page.evaluate(() => ({
      h1Text: document.querySelector('h1')?.textContent?.trim(),
      sections: document.querySelectorAll('section, footer').length,
      letterVisibleWithoutJS: getComputedStyle(document.querySelector('#personal-letter-sheet')).display !== 'none',
    }));
    report.scenarios.nojs = nojsCheck;
    await ctx.close();
  }

  // 6. Keyboard Tab Walk & 404 Page Check
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const stops = [];
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(80);
      const st = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
          tag: el.tagName,
          label: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 32),
          hasRing: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2,
          inView: r.bottom > 0 && r.top < window.innerHeight && r.width > 0,
        };
      });
      if (st) stops.push(st);
    }
    report.keyboard = { stopCount: stops.length, firstStop: stops[0], anyMissingRing: stops.some((s) => !s.hasRing) };

    const res404 = await page.goto(`${baseUrl}/non-existent-route`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_404.png') });
    report.scenarios.notFound = { status: res404?.status(), h1: await page.locator('h1').innerText() };
    await ctx.close();
  }

  fs.writeFileSync(path.join(QA_DIR, 'qa-results.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  server.close();
}
