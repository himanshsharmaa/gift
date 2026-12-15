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
  '.mp3': 'audio/mpeg',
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

const browser = await chromium.launch({ headless: true });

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
    await page.waitForTimeout(500);
    const bootVitals = await page.evaluate(() => ({
      lcp: window.__vitals.lcp,
      cls: +window.__vitals.cls.toFixed(4),
    }));
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act1_idle.png') });

    // Autoplay where permitted, otherwise expose a one-tap sound fallback
    await page.waitForFunction(
      () => {
        const audio = document.querySelector('[data-testid="film-bgm"]');
        const controls = document.querySelector('button[aria-label="Soundtrack controls"]');
        return (audio instanceof HTMLAudioElement && !audio.paused && audio.currentTime > 2.1) ||
          controls?.textContent?.includes('Tap for music');
      },
      null,
      { timeout: 10000 }
    );
    const filmAutoplaySucceeded = await page.locator('[data-testid="film-bgm"]').evaluate(
      (audio) => !audio.paused && audio.currentTime > 2.1
    );
    if (!filmAutoplaySucceeded) {
      await page.click('button[aria-label="Soundtrack controls"]');
      await page.waitForTimeout(200);
      await page.click('.film-sound-row button:has-text("Enable Sound")');
    }
    await page.waitForFunction(
      () => {
        const audio = document.querySelector('[data-testid="film-bgm"]');
        return audio instanceof HTMLAudioElement && !audio.paused && audio.currentTime > 2.1;
      },
      null,
      { timeout: 10000 }
    );
    const soundStartedBeforeFilm = await page.locator('[data-testid="film-bgm"]').evaluate(
      (audio) => !audio.paused && audio.currentTime > 2.1
    );
    if (!soundStartedBeforeFilm) {
      throw new Error('Enabling soundtrack from the opening screen did not start music.');
    }
    await page.keyboard.press('Escape');

    // Start Act I opening sequence and let it run continuously through leaf, silhouette, eyelid closure, fade 1, tunnel & mem-01
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    });
    await page.click('.opening-title-card button.btn-cinema-start');
    await page.waitForTimeout(6600);
    await page.waitForFunction(
      () => {
        const audio = document.querySelector('[data-testid="film-bgm"]');
        return audio instanceof HTMLAudioElement && !audio.paused && audio.currentTime > 0.1;
      },
      null,
      { timeout: 10000 }
    );
    const filmAudio = page.locator('[data-testid="film-bgm"]');
    const filmAudioState = await filmAudio.evaluate((audio) => ({
      paused: audio.paused,
      volume: audio.volume,
    }));
    const audioStartedInHiddenTab =
      (await page.evaluate(() => document.hidden)) &&
      !filmAudioState.paused;
    const filmAudioAudible = filmAutoplaySucceeded
      ? filmAudioState.volume > 0
      : filmAudioState.volume === 1;
    await page.evaluate(() => {
      delete document.hidden;
    });
    if (!audioStartedInHiddenTab || !filmAudioAudible) {
      throw new Error(
        `Film audio failed in a hidden tab or at an audible level: hiddenStart=${audioStartedInHiddenTab}, volume=${filmAudioState.volume}.`
      );
    }
    await page.click('button[aria-label="Soundtrack controls"]');
    const audioCredit = await page.locator('.film-audio-hint').innerText();
    if (!audioCredit.includes('Scott Buckley') || !audioCredit.includes('Listen on YouTube')) {
      throw new Error('Film soundtrack attribution or YouTube link is missing.');
    }
    await page.click('.film-sound-row button:has-text("Mute")');
    const mutedDuringFilm = await filmAudio.evaluate((audio) => audio.muted);
    await page.click('.film-sound-row button:has-text("Unmute")');
    const unmutedDuringFilm = await filmAudio.evaluate((audio) => !audio.muted);
    await page.keyboard.press('Escape');
    if (!mutedDuringFilm || !unmutedDuringFilm) {
      throw new Error(`Soundtrack mute controls failed: muted=${mutedDuringFilm}, unmuted=${unmutedDuringFilm}.`);
    }
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act1_leaf_notice.png') });

    // Catch curved organic eyelid closure mid-sweep (~9.8s into 13.5s opening)
    await page.waitForTimeout(3200);
    const eyelidObserved = await page.locator('.eyelid-curtain[data-eyelid-active="true"]').isVisible();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act1_eyelids.png') });

    // Wait for automatic transition into Fade 1 ("Our Memories") -> Pink-Gold Memory Tunnel (~4.5s later)
    await page.waitForTimeout(6200);
    const fade1Title = await page.locator('.blackout-heading').innerText();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_fade1_blackout_tunnel.png') });

    // Wait for automatic transition from Pink-Gold Tunnel into mem-01 Spotlight (~3.2s later)
    await page.waitForTimeout(3600);
    const autoAdvancedScene = await page.locator('[data-scene-id]').getAttribute('data-scene-id');
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act2_spotlight.png') });

    await page.click('button[aria-label="Next film scene"]');
    await page.waitForFunction(
      () => document.querySelector('[data-scene-id]')?.getAttribute('data-scene-id') === 'mem-02-expressions'
    );
    const fivePhotoCollageCount = await page.locator('.cinema-comp--collage .memory-frame').count();
    const filmPolaroidsFitTheirPhotos = await page
      .locator('.cinema-comp--collage .memory-frame--polaroid')
      .evaluateAll((frames) =>
        frames.every((frame) => {
          const aperture = frame.querySelector('.memory-frame__aperture');
          return aperture &&
            frame.getBoundingClientRect().width <= aperture.getBoundingClientRect().width + 64;
        })
      );
    if (!filmPolaroidsFitTheirPhotos) {
      throw new Error('Film collage polaroid frames are wider than their photos.');
    }
    await page.click('button[aria-label="Next film scene"]');
    await page.waitForFunction(
      () => document.querySelector('[data-scene-id]')?.getAttribute('data-scene-id') === 'mem-03-little-things'
    );
    const sixPhotoCollageCount = await page.locator('.cinema-comp--collage .memory-frame').count();
    if (fivePhotoCollageCount !== 5 || sixPhotoCollageCount !== 6) {
      throw new Error(
        `Film collage omitted photos: five-photo scene rendered ${fivePhotoCollageCount}, six-photo scene rendered ${sixPhotoCollageCount}.`
      );
    }

    await page.click('button[aria-controls="film-chapter-menu"]');
    await page.click('#film-chapter-menu button:has-text("01 · The Little Things About You")');
    await page.waitForFunction(
      () => document.querySelector('[data-scene-id]')?.getAttribute('data-scene-id') === 'mem-01-beginning'
    );
    await page.click('.film-pill--accent'); // Resume after the manual scene check

    // Test Pause & Resume on Act II clock
    await page.click('.film-pill--accent'); // Pause
    await page.waitForTimeout(150);
    const pausedLabel = await page.locator('.film-pill--accent').innerText();
    const audioPausedWithFilm = await filmAudio.evaluate((audio) => audio.paused);
    await page.click('.film-pill--accent'); // Resume
    await page.waitForTimeout(150);
    const audioResumedWithFilm = await filmAudio.evaluate((audio) => !audio.paused);
    if (!audioPausedWithFilm || !audioResumedWithFilm) {
      throw new Error(`Film pause/resume did not sync soundtrack: paused=${audioPausedWithFilm}, resumed=${audioResumedWithFilm}.`);
    }

    // Test Lightbox inside Act II photo scene (opening Lightbox also pauses playback)
    await page.click('.memory-stage-frame .memory-frame__trigger');
    await page.waitForTimeout(300);
    const lightboxTitle1 = await page.locator('#lightbox-title').innerText();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_lightbox.png') });
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    const lightboxTitle2 = await page.locator('#lightbox-title').innerText();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const lightboxClosed = !(await page.locator('.memory-lightbox').evaluate((d) => d.open));

    // Wheel forward moves to mem-02 Polaroid Pair & pauses autoplay
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act2_pair.png') });

    // Step through Collage & Contact Reel in Act II before Birthday so screenshots & video inspect all compositions
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(700);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act2_collage.png') });

    // Jump directly to 06 · A Wish For You
    await page.click('button[aria-controls="film-chapter-menu"]');
    await page.waitForTimeout(200);
    await page.click('#film-chapter-menu button:has-text("A Wish For You")');
    await page.waitForTimeout(900);
    await page.click('.cinema-bday-wish button.btn-cinema-start');
    await page.waitForTimeout(350);
    const wishVisible = await page.locator('.cinema-wish-card').isVisible();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act2_birthday.png') });

    // Chapter 06 remains available before the fade to the sunset finale
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act2_twilight.png') });

    await page.click('button[aria-label="Next film scene"]');
    await page.waitForTimeout(1600);
    const fade2Line = await page.locator('.blackout-heading').innerText();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_fade2_blackout.png') });

    // Advance into Act III Sunset Garden Finale & Open the Letter
    await page.click('button[aria-label="Next film scene"]');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act3_sunset.png') });

    await page.click('.ending-actions button:has-text("Open the Letter")');
    await page.waitForTimeout(400);
    const letterVisible = await page.locator('#ending-letter-drawer').isVisible();
    await page.screenshot({ path: path.join(QA_DIR, 'shots/1440_act3_letter_open.png') });

    // Test archive transition, Chapter 02 heart pop & verify public photographs load in order
    await page.click('.ending-actions button:has-text("Full Scrapbook Index")');
    await page.waitForTimeout(900);
    const polaroidsFitTheirPhotos = await page.locator('.memory-frame--polaroid').evaluateAll((frames) =>
      frames.every((frame) => {
        const trigger = frame.querySelector('.memory-frame__trigger');
        const aperture = frame.querySelector('.memory-frame__aperture');
        return trigger && aperture &&
          trigger.getBoundingClientRect().width <= aperture.getBoundingClientRect().width + 48;
      })
    );
    if (!polaroidsFitTheirPhotos) {
      throw new Error('Polaroid frames are wider than their photos.');
    }
    await page.waitForFunction(
      () => {
        const audio = [...document.querySelectorAll('audio')].find((item) =>
          item.currentSrc.endsWith('/audio/romantic-cinematic.mp3')
        );
        const controls = document.querySelector('.doc-topbar button');
        return (audio && !audio.paused) || controls?.textContent?.includes('Play music');
      },
      null,
      { timeout: 10000 }
    );
    const archiveAudioAutoplaySucceeded = await page.locator('audio').evaluate(
      (audio) => !audio.paused
    );
    if (!archiveAudioAutoplaySucceeded) {
      await page.click('.doc-topbar button:has-text("Play music")');
    }
    await page.waitForFunction(
      () => {
        const audio = [...document.querySelectorAll('audio')].find((item) =>
          item.currentSrc.endsWith('/audio/romantic-cinematic.mp3')
        );
        return audio && !audio.paused && audio.currentTime > 2.1;
      },
      null,
      { timeout: 10000 }
    );
    const archiveAudioAudible = await page.locator('audio').evaluate(
      (audio) => !audio.muted && audio.volume > 0
    );
    if (!archiveAudioAudible) {
      throw new Error('Archive soundtrack did not use an audible output level.');
    }
    const archiveMusicCredit = await page.locator('.music-attribution').allTextContents();
    if (!archiveMusicCredit.some((text) => text.includes('Scott Buckley')) ||
        !archiveMusicCredit.some((text) => text.includes('Listen on YouTube'))) {
      throw new Error('Archive soundtrack attribution or YouTube link is missing.');
    }
    await page.click('.doc-topbar button:has-text("Sound on")');
    const archiveAudioPaused = await page.locator('audio').evaluate((audio) => audio.paused);
    if (!archiveAudioPaused) {
      throw new Error('Archive soundtrack did not pause after toggling sound off.');
    }
    const stopBadgeCount = await page.locator('#chapter-03 .ch03-stop-badge').count();
    const stopHeadings = await page.locator('#chapter-03 .ch03-stop-title').allTextContents();
    if (stopBadgeCount > 0 || stopHeadings.some((text) => /\bstop\s+0[1-3]\b/i.test(text))) {
      throw new Error('Chapter 03 still contains numbered stop headings.');
    }

    const frameLocators = page.locator('.memory-frame__img');
    const frameCount = await frameLocators.count();
    for (let idx = 0; idx < frameCount; idx++) {
      await frameLocators.nth(idx).scrollIntoViewIfNeeded();
      await page.waitForTimeout(45);
    }
    await page.waitForTimeout(450);

    const archivePhotos = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('.memory-frame__img')];
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
                setTimeout(res, 2500);
              })
        )
      );
      return imgs.map((img) => {
        const pathname = new URL(img.src).pathname;
        const apRect = img.closest('.memory-frame__aperture')?.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();
        const fit = getComputedStyle(img).objectFit;
        return {
          path: pathname,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          objectFit: fit,
          withinAperture: Boolean(
            apRect &&
              imgRect.left >= apRect.left - 2 &&
              imgRect.right <= apRect.right + 2 &&
              imgRect.top >= apRect.top - 2 &&
              imgRect.bottom <= apRect.bottom + 2
          ),
        };
      });
    });

    const excludedPublicIds = new Set([25, 30, 40, 45]);
    const expectedPaths = Array.from({ length: 45 }, (_, i) => i + 1)
      .filter((id) => !excludedPublicIds.has(id))
      .map((id) => `/memories/${id}.webp`);
    const actualPaths = archivePhotos.map((p) => p.path);
    const brokenImages = archivePhotos.filter((p) => !p.complete || p.naturalWidth <= 0);
    const uncontainedImages = archivePhotos.filter((p) => p.objectFit !== 'contain' || !p.withinAperture);
    const orderMatches =
      actualPaths.length === expectedPaths.length &&
      actualPaths.every((p, i) => p === expectedPaths[i]);
    if (!orderMatches || brokenImages.length > 0) {
      throw new Error(
        `Photo audit failed: count=${actualPaths.length}, orderMatches=${orderMatches}, broken=${JSON.stringify(brokenImages.map((b) => b.path))}`
      );
    }

    await page.locator('#chapter-02').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.click('.ch02-heart-btn');
    const heartLabel = await page.locator('.ch02-heart-btn').innerText();
    await page.click('button:has-text("Film screening")');
    await page.waitForTimeout(600);

    report.probe1440 = await page.evaluate(PROBE_FN);
    report.vitals.fullMotionBoot = bootVitals;
    report.vitals.fullMotionAfterScroll = await page.evaluate(() => ({
      cls: +window.__vitals.cls.toFixed(4),
    }));
    report.interactions = {
      eyelidObserved,
      pausedLabel,
      audioPausedWithFilm,
      audioResumedWithFilm,
      mutedDuringFilm,
      unmutedDuringFilm,
      audioStartedInHiddenTab,
      filmAudioAudible,
      archiveAudioAudible,
      filmAutoplaySucceeded,
      archiveAudioAutoplaySucceeded,
      autoAdvancedScene,
      filmCollagePhotoCounts: [fivePhotoCollageCount, sixPhotoCollageCount],
      fade1Title,
      fade2Line,
      heartLabel,
      wishVisible,
      letterVisible,
      lightboxTitle1,
      lightboxTitle2,
      lightboxClosed,
      archivePhotoCount: archivePhotos.length,
      archiveUniqueCount: new Set(actualPaths).size,
      archiveNumericOrderVerified: orderMatches,
      stopHeadingsRemoved: stopBadgeCount === 0,
      brokenImageCount: brokenImages.length,
      uncontainedImageCount: uncontainedImages.length,
    };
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
    await page.waitForTimeout(550);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_act1_idle.png') });
    await page.tap('.opening-title-card button.btn-cinema-start');
    await page.waitForTimeout(650);
    await page.tap('button:has-text("Skip intro")');
    await page.waitForTimeout(500);
    await page.tap('button[aria-label="Next film scene"]');
    await page.waitForTimeout(850);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_act2_spotlight.png') });
    const mobilePhotoOk = await page.evaluate(() => {
      const img = document.querySelector('.memory-frame__img');
      return Boolean(img && img.complete && img.naturalWidth > 0 && getComputedStyle(img).objectFit === 'contain');
    });

    // Open mobile cinema chapter menu and jump to Act III Sunset Ending
    await page.tap('.film-topbar button[aria-controls="film-chapter-menu"]');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_menu_open.png') });
    await page.tap('#film-chapter-menu button:has-text("Sunset Garden")');
    await page.waitForTimeout(950);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_act3_ending.png') });
    const mobileEndingFits = await page.evaluate(() => {
      const stage = document.querySelector('.ending-stage');
      const copy = document.querySelector('.ending-copy-col');
      const sr = stage?.getBoundingClientRect();
      const cr = copy?.getBoundingClientRect();
      return Boolean(stage && copy && sr && cr && cr.right <= sr.right + 2 && stage.scrollWidth <= stage.clientWidth + 2);
    });
    if (!mobileEndingFits) {
      throw new Error('Mobile Act III ending stage clipped or overflowed copy column.');
    }

    await page.tap('.ending-actions button:has-text("Open the Letter")');
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(QA_DIR, 'shots/390_act3_letter.png') });

    report.probe390 = await page.evaluate(PROBE_FN);
    report.scenarios.mobile390 = { errors, mobilePhotoOk, mobileEndingFits };
    if (!mobilePhotoOk) {
      throw new Error('Mobile Act II spotlight photo failed to load or used non-contain fit.');
    }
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
