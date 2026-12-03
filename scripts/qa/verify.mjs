import { execSync, spawn } from 'node:child_process';
import { chromium } from 'playwright';

const ARTIFACT_DIR =
  '/Users/selle/.gemini/antigravity/brain/9ef61ff5-3b5e-4f0e-9040-2444b3327961';
const BASE_URL = 'http://localhost:4181';

function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve();
      } catch {
        // retry
      }
      if (Date.now() - start > timeoutMs) {
        return reject(new Error(`Server did not respond at ${url} within ${timeoutMs}ms`));
      }
      setTimeout(check, 250);
    };
    check();
  });
}

function detectChangedWorlds(playableWorlds) {
  let changedFiles = [];
  try {
    const porcelain = execSync('git status --porcelain', { encoding: 'utf8' });
    const diff = execSync('git diff --name-only HEAD 2>/dev/null || true', { encoding: 'utf8' });
    const lines = [
      ...porcelain
        .split(/\r?\n/)
        .filter(Boolean)
        .map((l) => l.slice(3).trim().replace(/^.* -> /, '')),
      ...diff.split(/\r?\n/).filter(Boolean),
    ];
    changedFiles = Array.from(new Set(lines));
  } catch {
    return { worlds: [...playableWorlds], reason: 'git-unavailable' };
  }

  if (changedFiles.length === 0) {
    return { worlds: [...playableWorlds], reason: 'clean-tree-fallback-all' };
  }

  const detected = new Set();
  for (const file of changedFiles) {
    if (file === 'src/components/LandingPage.tsx') {
      detected.add(0);
      continue;
    }
    if (file === 'src/engines/E2/SeriesBlockEngine.tsx') {
      detected.add(2);
      continue;
    }
    if (file === 'src/engines/E3/ConformalGridEngine.tsx') {
      detected.add(3);
      continue;
    }
    const lvlMatch = file.match(/^docs\/levels\/level_(\d{3})_/);
    if (lvlMatch) {
      const num = Number(lvlMatch[1]);
      if (num === 0) detected.add(0);
      else detected.add(Math.ceil(num / 10));
      continue;
    }
    // Shared runtime, E1, math, or QA harness changes affect all playable worlds
    if (
      file.startsWith('src/') ||
      file.startsWith('scripts/qa/') ||
      file === 'package.json'
    ) {
      return { worlds: [...playableWorlds], reason: `shared-file:${file}` };
    }
  }

  const valid = Array.from(detected)
    .filter((w) => playableWorlds.includes(w))
    .sort((a, b) => a - b);

  if (valid.length === 0) {
    return { worlds: [], reason: 'no-playable-world-changes' };
  }
  return { worlds: valid, reason: `git-diff(${changedFiles.length} files)` };
}

function parseTargetWorlds() {
  const playableWorlds = [0, 1, 2, 3];
  const args = process.argv.slice(2);

  if (args.includes('--all')) {
    return { worlds: playableWorlds, mode: 'all', reason: 'explicit-all' };
  }

  const worldArg = args.find((a) => a.startsWith('--world='));
  if (worldArg) {
    const requested = worldArg
      .slice('--world='.length)
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && playableWorlds.includes(n));
    return {
      worlds: Array.from(new Set(requested)).sort((a, b) => a - b),
      mode: 'explicit',
      reason: worldArg,
    };
  }

  if (args.includes('--changed')) {
    const res = detectChangedWorlds(playableWorlds);
    return { worlds: res.worlds, mode: 'changed', reason: res.reason };
  }

  return { worlds: playableWorlds, mode: 'all', reason: 'default-all' };
}

async function scrubLevel(page, levelNum, screenshotName) {
  await page.goto(`${BASE_URL}/#/level/${levelNum}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);

  const tabs = page.getByRole('tab');
  const lastIdx = (await tabs.count()) - 1;
  // Bidirectional scrub: 1 -> 3 -> 1 -> final -> 2 -> final
  await tabs.nth(2).click();
  await page.waitForTimeout(280);
  await tabs.nth(0).click();
  await page.waitForTimeout(450);
  const hudStep1 = await page.evaluate(() => {
    const el = document.querySelector('[data-id="hud-header"]');
    return el ? getComputedStyle(el).opacity : null;
  });
  await tabs.nth(lastIdx).click();
  await page.waitForTimeout(450);
  const hudStep4 = await page.evaluate(() => {
    const el = document.querySelector('[data-id="hud-header"]');
    return el ? getComputedStyle(el).opacity : null;
  });
  await tabs.nth(1).click();
  await page.waitForTimeout(280);
  await tabs.nth(lastIdx).click();
  await page.waitForTimeout(450);

  if (screenshotName) {
    await page.screenshot({ path: `${ARTIFACT_DIR}/${screenshotName}`, fullPage: false });
  }

  return { hudStep1, hudStep4 };
}

async function checkLevelRange(page, startLvl, endLvl) {
  const deadSliders = [];
  const katexIssues = [];
  const missingSegues = [];

  for (let lvl = startLvl; lvl <= endLvl; lvl++) {
    await page.goto(`${BASE_URL}/#/level/${lvl}`, { waitUntil: 'networkidle' });
    const tabs = page.getByRole('tab');
    const tabCount = await tabs.count();
    for (let tIdx = 0; tIdx < tabCount; tIdx++) {
      if (tIdx > 0) {
        await tabs.nth(tIdx).click();
        await page.waitForTimeout(180);
      }
      const stepKatexErr = await page.locator('.katex-error').count();
      if (stepKatexErr > 0) {
        katexIssues.push(`L${lvl} step ${tIdx + 1}: errors=${stepKatexErr}`);
      }
    }
    await page.waitForTimeout(260);

    const katexCount = await page.locator('.narration-pane .katex').count();
    const katexErrCount = await page.locator('.katex-error').count();
    if (katexCount === 0 || katexErrCount > 0) {
      katexIssues.push(`L${lvl}: katex=${katexCount}, errors=${katexErrCount}`);
    }
    const segueText = await page.locator('.narration-pane .segue-box').textContent().catch(() => '');
    if (!segueText || !segueText.trim()) {
      missingSegues.push(`L${lvl}`);
    }

    const sliders = page.locator('section.story-ribbon input[type="range"]');
    const count = await sliders.count();
    if (count === 0) {
      deadSliders.push(`L${lvl}: no sliders found`);
      continue;
    }
    for (let sIdx = 0; sIdx < count; sIdx++) {
      const slider = sliders.nth(sIdx);
      const min = Number(await slider.getAttribute('min'));
      const max = Number(await slider.getAttribute('max'));
      const cur = Number(await slider.inputValue());
      const target = Math.abs(cur - min) > Math.abs(max - cur) ? min : max;
      const beforeSvg = await page.locator('svg[role="img"]').innerHTML();
      await slider.fill(String(target));
      await page.waitForTimeout(60);
      const afterSvg = await page.locator('svg[role="img"]').innerHTML();
      if (beforeSvg === afterSvg) {
        deadSliders.push(`L${lvl} slider[${sIdx}]`);
      }
    }
  }

  return { deadSliders, katexIssues, missingSegues };
}

async function runWorld0(page) {
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const canvasBox = await page.locator('canvas').boundingBox();
  const landingKatex = await page.locator('.katex').count();
  const landingKatexErr = await page.locator('.katex-error').count();
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l000_landing.png`, fullPage: false });
  await page.getByRole('button', { name: /Begin the Journey/i }).click();
  await page.waitForTimeout(300);
  const landedOnL00 = page.url().includes('#/level/0');

  await page.goto(`${BASE_URL}/#/level/0`, { waitUntil: 'networkidle' });
  await page.getByRole('tab').nth(2).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l00_step3_formula.png`, fullPage: false });

  await page.getByRole('tab').nth(3).click();
  await page.waitForTimeout(500);
  const beforePath = await page.locator('#w-conformal-continued').getAttribute('d');
  const sigmaSlider = page.locator('input[type="range"]').first();
  await sigmaSlider.fill('-0.8');
  await page.waitForTimeout(150);
  const afterPath = await page.locator('#w-conformal-continued').getAttribute('d');
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l00_conformal.png`, fullPage: false });

  await page.keyboard.press('KeyN');
  await page.waitForTimeout(120);
  const narrationHidden = (await page.locator('.narration-pane').count()) === 0;
  await page.keyboard.press('KeyN');
  await page.waitForTimeout(120);
  const narrationRestored = (await page.locator('.narration-pane').count()) === 1;

  await page.getByRole('button', { name: /Next Level \(L01\)/i }).click();
  await page.waitForTimeout(250);
  const nextLevelToL01 = page.url().includes('#/level/1');

  const sweep = await checkLevelRange(page, 0, 0);
  const pass =
    Boolean(canvasBox && canvasBox.width > 800 && canvasBox.height > 500) &&
    landingKatex > 0 &&
    landingKatexErr === 0 &&
    landedOnL00 &&
    beforePath !== afterPath &&
    narrationHidden &&
    narrationRestored &&
    nextLevelToL01 &&
    sweep.deadSliders.length === 0 &&
    sweep.katexIssues.length === 0 &&
    sweep.missingSegues.length === 0;

  return {
    pass,
    landingKatexErr,
    landedOnL00,
    l00SliderChangedPath: beforePath !== afterPath,
    narrationHidden,
    narrationRestored,
    nextLevelToL01,
    ...sweep,
  };
}

async function runWorld1(page) {
  await page.goto(`${BASE_URL}/#/chapter/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  const ch1Canvas = await page.locator('canvas').boundingBox();
  const ch1KatexErr = await page.locator('.katex-error').count();
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_chapter1_cover.png`, fullPage: false });
  await page.getByRole('button', { name: /Start Chapter 1/i }).click();
  await page.waitForTimeout(250);
  const ch1ToL01 = page.url().includes('#/level/1');

  await page.goto(`${BASE_URL}/#/level/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.getByRole('tab').nth(1).click();
  await page.waitForTimeout(550);
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l01_mid_spin.png`, fullPage: false });
  await page.getByRole('tab').nth(2).click();
  await page.waitForTimeout(1050);
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l01_step3_scale2.png`, fullPage: false });

  await page.goto(`${BASE_URL}/#/level/4`, { waitUntil: 'networkidle' });
  await page.getByRole('tab').nth(1).click();
  await page.waitForTimeout(1150);
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l04_heading.png`, fullPage: false });

  await page.goto(`${BASE_URL}/#/level/8`, { waitUntil: 'networkidle' });
  await page.getByRole('tab').nth(1).click();
  await page.waitForTimeout(300);
  const l08MidLen = await page.evaluate(() => {
    const line = document.querySelector('[data-id="spiral-phasor"] line');
    if (!line) return 0;
    return Math.hypot(
      Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
      Number(line.getAttribute('y2')) - Number(line.getAttribute('y1')),
    );
  });
  await page.waitForTimeout(1300);
  const l08EndLen = await page.evaluate(() => {
    const line = document.querySelector('[data-id="spiral-phasor"] line');
    if (!line) return 0;
    return Math.hypot(
      Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
      Number(line.getAttribute('y2')) - Number(line.getAttribute('y1')),
    );
  });
  const l08PhasorGrowsAlongSpiral = l08EndLen - l08MidLen > 20;

  await page.getByRole('tab').nth(3).click();
  await page.waitForTimeout(350);
  const l08TSlider = page.locator('section.story-ribbon input[type="range"]').nth(1);
  await l08TSlider.fill('2');
  await page.waitForTimeout(80);
  const l08Step4LenLow = await page.evaluate(() => {
    const line = document.querySelector('[data-id="spiral-phasor"] line');
    if (!line) return 0;
    return Math.hypot(
      Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
      Number(line.getAttribute('y2')) - Number(line.getAttribute('y1')),
    );
  });
  await l08TSlider.fill('12');
  await page.waitForTimeout(80);
  const l08Step4LenHigh = await page.evaluate(() => {
    const line = document.querySelector('[data-id="spiral-phasor"] line');
    if (!line) return 0;
    return Math.hypot(
      Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
      Number(line.getAttribute('y2')) - Number(line.getAttribute('y1')),
    );
  });
  const l08Step4FollowsSpiral = l08Step4LenHigh - l08Step4LenLow > 20;

  const r06 = await scrubLevel(page, 6, 'r1_l06_scale_spin.png');
  const r10 = await scrubLevel(page, 10, 'r1_l10_zeta_atom.png');
  const sweep = await checkLevelRange(page, 1, 10);

  const pass =
    Boolean(ch1Canvas && ch1Canvas.width > 800 && ch1Canvas.height > 500) &&
    ch1KatexErr === 0 &&
    ch1ToL01 &&
    l08PhasorGrowsAlongSpiral &&
    l08Step4FollowsSpiral &&
    [r06, r10].every((r) => r.hudStep1 === '0' && r.hudStep4 === '1') &&
    sweep.deadSliders.length === 0 &&
    sweep.katexIssues.length === 0 &&
    sweep.missingSegues.length === 0;

  return {
    pass,
    ch1KatexErr,
    ch1ToL01,
    l08PhasorGrowsAlongSpiral,
    l08Step4FollowsSpiral,
    checks: { r06, r10 },
    ...sweep,
  };
}

async function verifySequentialSpiralOrder(page, levelNum, stepIndex, pathSelector, linkSelectorPrefix) {
  await page.goto(`${BASE_URL}/#/level/${levelNum}`, { waitUntil: 'networkidle' });
  if (stepIndex > 0) {
    await page.getByRole('tab').nth(stepIndex).click();
  }
  await page.waitForTimeout(350);
  const t1 = await page.evaluate(
    ({ pathSelector, linkSelectorPrefix }) => {
      const p = document.querySelector(pathSelector);
      const len = p ? p.getTotalLength() : 0;
      const offset = p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0;
      const l2 = document.querySelector(`[data-id="${linkSelectorPrefix}-2"] line`);
      const l3 = document.querySelector(`[data-id="${linkSelectorPrefix}-3"] line`);
      const l4 = document.querySelector(`[data-id="${linkSelectorPrefix}-4"] line`);
      return {
        len,
        offset,
        l2Op: l2 ? getComputedStyle(l2).opacity : '0',
        l3Op: l3 ? getComputedStyle(l3).opacity : '0',
        l4Op: l4 ? getComputedStyle(l4).opacity : '0',
      };
    },
    { pathSelector, linkSelectorPrefix },
  );

  await page.waitForTimeout(650); // ~1000ms total
  const t2 = await page.evaluate(
    ({ pathSelector, linkSelectorPrefix }) => {
      const p = document.querySelector(pathSelector);
      const offset = p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0;
      const l3 = document.querySelector(`[data-id="${linkSelectorPrefix}-3"] line`);
      const l4 = document.querySelector(`[data-id="${linkSelectorPrefix}-4"] line`);
      return {
        offset,
        l3Op: l3 ? getComputedStyle(l3).opacity : '0',
        l4Op: l4 ? getComputedStyle(l4).opacity : '0',
      };
    },
    { pathSelector, linkSelectorPrefix },
  );

  await page.waitForTimeout(550); // ~1550ms total
  const t3 = await page.evaluate(
    ({ pathSelector, linkSelectorPrefix }) => {
      const p = document.querySelector(pathSelector);
      const offset = p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0;
      const l4 = document.querySelector(`[data-id="${linkSelectorPrefix}-4"] line`);
      return {
        offset,
        l4Op: l4 ? getComputedStyle(l4).opacity : '0',
      };
    },
    { pathSelector, linkSelectorPrefix },
  );

  await page.waitForTimeout(1050); // ~2600ms total
  const t4 = await page.evaluate(
    ({ pathSelector }) => {
      const p = document.querySelector(pathSelector);
      return { offset: p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0 };
    },
    { pathSelector },
  );

  return {
    pass:
      t1.len > 0 &&
      t1.l2Op === '1' &&
      t1.l3Op === '0' &&
      t1.l4Op === '0' &&
      t1.offset >= t1.len &&
      t2.l3Op === '1' &&
      t2.l4Op === '0' &&
      t2.offset >= t1.len &&
      t3.l4Op === '1' &&
      t3.offset >= t1.len &&
      t4.offset < t1.len * 0.85,
    t1,
    t2,
    t3,
    t4,
  };
}

async function verifyGhostTraceOrder(page) {
  await page.goto(`${BASE_URL}/#/level/19`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);
  const s1 = await page.evaluate(() => {
    const p = document.querySelector('#uncoil-ghost');
    return { len: p?.getTotalLength() ?? 0, offset: p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0 };
  });
  await page.waitForTimeout(500);
  const s2 = await page.evaluate(() => {
    const p = document.querySelector('#uncoil-ghost');
    return { offset: p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0 };
  });
  await page.waitForTimeout(600);
  const s3 = await page.evaluate(() => {
    const p = document.querySelector('#uncoil-ghost');
    return { offset: p ? parseFloat(getComputedStyle(p).strokeDashoffset) : 0 };
  });
  return {
    pass: s1.len > 0 && s1.offset > s2.offset && s2.offset > s3.offset && s3.offset < s1.len * 0.25,
    s1,
    s2,
    s3,
  };
}

async function runWorld2(page) {
  await page.goto(`${BASE_URL}/#/chapter/2`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2200);
  const ch2Canvas = await page.locator('canvas').boundingBox();
  const ch2KatexErr = await page.locator('.katex-error').count();
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_chapter2_cover.png`, fullPage: false });
  await page.getByRole('button', { name: /Start Chapter 2/i }).click();
  await page.waitForTimeout(250);
  const ch2ToL11 = page.url().includes('#/level/11');

  await page.goto(`${BASE_URL}/#/level/13`, { waitUntil: 'networkidle' });
  await page.getByRole('tab').nth(2).click();
  await page.waitForTimeout(300);
  const l13Step3KatexErr = await page.locator('.katex-error').count();
  await page.getByRole('tab').nth(3).click();
  await page.waitForTimeout(550);
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l13_explosion.png`, fullPage: false });

  const r14 = await scrubLevel(page, 14, 'r1_l14_harmonic_cliff.png');
  const r17 = await scrubLevel(page, 17, 'r1_l17_coiling.png');
  const r18 = await scrubLevel(page, 18, 'r1_l18_zoom.png');
  const r19 = await scrubLevel(page, 19, 'r1_l19_re1_wall.png');
  const r20 = await scrubLevel(page, 20, 'r1_l20_eta_breach.png');

  await page.keyboard.press('KeyI');
  await page.waitForTimeout(150);
  const inspectorCount = await page.locator('#layer-inspector > g').count();
  await page.keyboard.press('KeyI');

  const l19Step1Order = await verifyGhostTraceOrder(page);
  const l19Step2Order = await verifySequentialSpiralOrder(page, 19, 1, '#uncoil-spiral', 'u-link');
  const l20Step1Order = await verifySequentialSpiralOrder(page, 20, 0, '#eta-spiral', 'eta-link');

  const sweep = await checkLevelRange(page, 11, 20);

  const pass =
    Boolean(ch2Canvas && ch2Canvas.width > 800 && ch2Canvas.height > 500) &&
    ch2KatexErr === 0 &&
    ch2ToL11 &&
    l13Step3KatexErr === 0 &&
    l19Step1Order.pass &&
    l19Step2Order.pass &&
    l20Step1Order.pass &&
    [r14, r17, r18, r19, r20].every((r) => r.hudStep1 === '0' && r.hudStep4 === '1') &&
    inspectorCount >= 7 &&
    sweep.deadSliders.length === 0 &&
    sweep.katexIssues.length === 0 &&
    sweep.missingSegues.length === 0;

  return {
    pass,
    ch2KatexErr,
    ch2ToL11,
    l13Step3KatexErr,
    inspectorCount,
    spiralOrder: {
      l19Step1: l19Step1Order.pass,
      l19Step2: l19Step2Order.pass,
      l20Step1: l20Step1Order.pass,
    },
    checks: { r14, r17, r18, r19, r20 },
    ...sweep,
  };
}

async function runWorld3(page) {
  await page.goto(`${BASE_URL}/#/level/20`, { waitUntil: 'networkidle' });
  await page.getByRole('tab').nth(3).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /Next: Chapter 3/i }).click();
  await page.waitForTimeout(2200);
  const l20ToCh3 = page.url().includes('#/chapter/3');
  const ch3Canvas = await page.locator('canvas').boundingBox();
  const ch3KatexErr = await page.locator('.katex-error').count();
  await page.screenshot({ path: `${ARTIFACT_DIR}/r1_chapter3_cover.png`, fullPage: false });
  await page.getByRole('button', { name: /Start Chapter 3/i }).click();
  await page.waitForTimeout(250);
  const ch3ToL21 = page.url().includes('#/level/21');

  const r21 = await scrubLevel(page, 21, 'r1_l21_conformal_grid.png');
  const r24 = await scrubLevel(page, 24, 'r1_l24_protractor.png');
  const r28 = await scrubLevel(page, 28, 'r1_l28_volcanic_pole.png');
  const r30 = await scrubLevel(page, 30, 'r1_l30_true_continuation.png');

  const sweep = await checkLevelRange(page, 21, 30);

  const pass =
    l20ToCh3 &&
    Boolean(ch3Canvas && ch3Canvas.width > 800 && ch3Canvas.height > 500) &&
    ch3KatexErr === 0 &&
    ch3ToL21 &&
    [r21, r24, r28, r30].every((r) => r.hudStep1 === '0' && r.hudStep4 === '1') &&
    sweep.deadSliders.length === 0 &&
    sweep.katexIssues.length === 0 &&
    sweep.missingSegues.length === 0;

  return {
    pass,
    l20ToCh3,
    ch3KatexErr,
    ch3ToL21,
    checks: { r21, r24, r28, r30 },
    ...sweep,
  };
}

async function main() {
  const plan = parseTargetWorlds();
  if (plan.worlds.length === 0) {
    console.log(
      JSON.stringify({ status: 'PASS', mode: plan.mode, reason: plan.reason, worlds: [] }, null, 2),
    );
    return;
  }

  try {
    execSync('lsof -ti:4181 | xargs -r kill -9 2>/dev/null || true', { stdio: 'ignore' });
  } catch {
    // ignore
  }

  const server = spawn('npx', ['vite', 'preview', '--port', '4181', '--strictPort'], {
    stdio: 'ignore',
    detached: false,
  });

  const errors = [];
  let browser;

  try {
    await waitForServer(BASE_URL);
    browser = await chromium.launch({
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader'],
    });

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    const results = {};
    if (plan.worlds.includes(0)) results.w0 = await runWorld0(page);
    if (plan.worlds.includes(1)) results.w1 = await runWorld1(page);
    if (plan.worlds.includes(2)) results.w2 = await runWorld2(page);
    if (plan.worlds.includes(3)) results.w3 = await runWorld3(page);

    const passed =
      errors.length === 0 && Object.values(results).every((r) => Boolean(r.pass));

    console.log(
      JSON.stringify(
        {
          status: passed ? 'PASS' : 'FAIL',
          mode: plan.mode,
          reason: plan.reason,
          worlds: plan.worlds,
          errors,
          results,
        },
        null,
        2,
      ),
    );
    if (!passed) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
