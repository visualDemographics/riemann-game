import { spawn } from 'node:child_process';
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

async function scrubLevel(page, levelNum, screenshotName) {
  await page.goto(`${BASE_URL}/#/level/${levelNum}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(450);

  const tabs = page.getByRole('tab');
  // Bidirectional scrub: 1 -> 3 -> 1 -> 4 -> 2 -> 4
  await tabs.nth(2).click();
  await page.waitForTimeout(280);
  await tabs.nth(0).click();
  await page.waitForTimeout(450);
  const hudStep1 = await page.evaluate(() => {
    const el = document.querySelector('[data-id="hud-header"]');
    return el ? getComputedStyle(el).opacity : null;
  });
  await tabs.nth(3).click();
  await page.waitForTimeout(450);
  const hudStep4 = await page.evaluate(() => {
    const el = document.querySelector('[data-id="hud-header"]');
    return el ? getComputedStyle(el).opacity : null;
  });
  await tabs.nth(1).click();
  await page.waitForTimeout(280);
  await tabs.nth(3).click();
  await page.waitForTimeout(450);

  if (screenshotName) {
    await page.screenshot({ path: `${ARTIFACT_DIR}/${screenshotName}`, fullPage: false });
  }

  return { hudStep1, hudStep4 };
}

async function main() {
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

    // Check Level 000 Landing Page (slow conformal draw + KaTeX title card)
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3500);
    const canvasBox = await page.locator('canvas').boundingBox();
    const landingKatex = await page.locator('.katex').count();
    const landingKatexErr = await page.locator('.katex-error').count();
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l000_landing.png`, fullPage: false });
    await page.getByRole('button', { name: /Begin the Journey/i }).click();
    await page.waitForTimeout(300);
    const landedOnL00 = page.url().includes('#/level/0');

    // Check Chapter 1 & Chapter 2 Cover Pages (slow animated canvas + KaTeX + CTA)
    await page.goto(`${BASE_URL}/#/chapter/1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const ch1Canvas = await page.locator('canvas').boundingBox();
    const ch1KatexErr = await page.locator('.katex-error').count();
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_chapter1_cover.png`, fullPage: false });
    await page.getByRole('button', { name: /Start Chapter 1/i }).click();
    await page.waitForTimeout(250);
    const ch1ToL01 = page.url().includes('#/level/1');

    await page.goto(`${BASE_URL}/#/chapter/2`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const ch2Canvas = await page.locator('canvas').boundingBox();
    const ch2KatexErr = await page.locator('.katex-error').count();
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_chapter2_cover.png`, fullPage: false });
    await page.getByRole('button', { name: /Start Chapter 2/i }).click();
    await page.waitForTimeout(250);
    const ch2ToL11 = page.url().includes('#/level/11');

    // Spot-check L00 Step 3 (Display Formula + Anatomy) and Step 4 conformal map + live slider
    await page.goto(`${BASE_URL}/#/level/0`, { waitUntil: 'networkidle' });
    await page.getByRole('tab').nth(2).click();
    await page.waitForTimeout(550);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l00_step3_formula.png`, fullPage: false });

    await page.getByRole('tab').nth(3).click();
    await page.waitForTimeout(550);
    const beforePath = await page.locator('#w-conformal-continued').getAttribute('d');
    const sigmaSlider = page.locator('input[type="range"]').first();
    await sigmaSlider.fill('-0.8');
    await page.waitForTimeout(150);
    const afterPath = await page.locator('#w-conformal-continued').getAttribute('d');
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l00_conformal.png`, fullPage: false });

    // Regression check: Narration (N) hide/show toggle & Next Level (L01) button on Step 4
    await page.keyboard.press('KeyN');
    await page.waitForTimeout(120);
    const narrationHidden = (await page.locator('.narration-pane').count()) === 0;
    await page.keyboard.press('KeyN');
    await page.waitForTimeout(120);
    const narrationRestored = (await page.locator('.narration-pane').count()) === 1;

    await page.getByRole('button', { name: /Next Level \(L01\)/i }).click();
    await page.waitForTimeout(250);
    const nextLevelToL01 = page.url().includes('#/level/1');

    // Spot-check L01 mid-rotation on Step 2 and 2x scale on Step 3
    await page.goto(`${BASE_URL}/#/level/1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.getByRole('tab').nth(1).click();
    await page.waitForTimeout(550);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l01_mid_spin.png`, fullPage: false });
    await page.getByRole('tab').nth(2).click();
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l01_step3_scale2.png`, fullPage: false });

    // Exhaustive live-slider + KaTeX + Segue check across ALL 21 playable levels (L00..L20)
    const deadSliders = [];
    const katexIssues = [];
    const missingSegues = [];
    for (let lvl = 0; lvl <= 20; lvl++) {
      await page.goto(`${BASE_URL}/#/level/${lvl}`, { waitUntil: 'networkidle' });
      await page.getByRole('tab').nth(3).click();
      await page.waitForTimeout(420);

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

    // Spot-check L04 Step 2 Heading Angle
    await page.goto(`${BASE_URL}/#/level/4`, { waitUntil: 'networkidle' });
    await page.getByRole('tab').nth(1).click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l04_heading.png`, fullPage: false });

    // Regression check: L08 Step 2 spiral-phasor grows along spiral-locus instead of fixed radius
    await page.goto(`${BASE_URL}/#/level/8`, { waitUntil: 'networkidle' });
    await page.getByRole('tab').nth(1).click();
    await page.waitForTimeout(300);
    const l08MidLen = await page.evaluate(() => {
      const line = document.querySelector('[data-id="spiral-phasor"] line');
      if (!line) return 0;
      const dx = Number(line.getAttribute('x2')) - Number(line.getAttribute('x1'));
      const dy = Number(line.getAttribute('y2')) - Number(line.getAttribute('y1'));
      return Math.hypot(dx, dy);
    });
    await page.waitForTimeout(1300);
    const l08EndLen = await page.evaluate(() => {
      const line = document.querySelector('[data-id="spiral-phasor"] line');
      if (!line) return 0;
      const dx = Number(line.getAttribute('x2')) - Number(line.getAttribute('x1'));
      const dy = Number(line.getAttribute('y2')) - Number(line.getAttribute('y1'));
      return Math.hypot(dx, dy);
    });
    const l08PhasorGrowsAlongSpiral = l08EndLen - l08MidLen > 20;

    // Regression check: L08 Step 4 t-slider changes spiral-phasor length along the spiral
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

    // Spot-check L13 Step 3 KaTeX (regression) and Step 4 Explosion Wall
    await page.goto(`${BASE_URL}/#/level/13`, { waitUntil: 'networkidle' });
    await page.getByRole('tab').nth(2).click();
    await page.waitForTimeout(300);
    const l13Step3KatexErr = await page.locator('.katex-error').count();
    await page.getByRole('tab').nth(3).click();
    await page.waitForTimeout(550);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r1_l13_explosion.png`, fullPage: false });

    // Spot-check E1 -> E2 -> E1 -> E2 across L06, L10, L14, L17, L19, L20
    const r06 = await scrubLevel(page, 6, 'r1_l06_scale_spin.png');
    const r10 = await scrubLevel(page, 10, 'r1_l10_zeta_atom.png');
    const r14 = await scrubLevel(page, 14, 'r1_l14_harmonic_cliff.png');
    const r17 = await scrubLevel(page, 17, 'r1_l17_coiling.png');
    const r19 = await scrubLevel(page, 19, 'r1_l19_re1_wall.png');
    const r20 = await scrubLevel(page, 20, 'r1_l20_eta_breach.png');

    // Toggle Object ID Inspector on L20
    await page.keyboard.press('KeyI');
    await page.waitForTimeout(150);
    const inspectorCount = await page.locator('#layer-inspector > g').count();
    await page.keyboard.press('KeyI');

    const passed =
      errors.length === 0 &&
      Boolean(canvasBox && canvasBox.width > 800 && canvasBox.height > 500) &&
      landingKatex > 0 &&
      landingKatexErr === 0 &&
      landedOnL00 &&
      Boolean(ch1Canvas && ch1Canvas.width > 800 && ch1Canvas.height > 500) &&
      ch1KatexErr === 0 &&
      ch1ToL01 &&
      Boolean(ch2Canvas && ch2Canvas.width > 800 && ch2Canvas.height > 500) &&
      ch2KatexErr === 0 &&
      ch2ToL11 &&
      beforePath !== afterPath &&
      narrationHidden &&
      narrationRestored &&
      nextLevelToL01 &&
      l13Step3KatexErr === 0 &&
      l08PhasorGrowsAlongSpiral &&
      l08Step4FollowsSpiral &&
      deadSliders.length === 0 &&
      katexIssues.length === 0 &&
      missingSegues.length === 0 &&
      [r06, r10, r14, r17, r19, r20].every((r) => r.hudStep1 === '0' && r.hudStep4 === '1') &&
      inspectorCount >= 7;

    console.log(
      JSON.stringify(
        {
          status: passed ? 'PASS' : 'FAIL',
          errors,
          landing: { canvasBox, landingKatex, landingKatexErr, landedOnL00 },
          chapters: { ch1KatexErr, ch1ToL01, ch2KatexErr, ch2ToL11 },
          regressions: {
            l00SliderChangedPath: beforePath !== afterPath,
            narrationHidden,
            narrationRestored,
            nextLevelToL01,
            l13Step3KatexErr,
            l08PhasorGrowsAlongSpiral,
            l08Step4FollowsSpiral,
          },
          deadSliders,
          katexIssues,
          missingSegues,
          checks: { r06, r10, r14, r19, r20 },
          inspectorCount,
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
