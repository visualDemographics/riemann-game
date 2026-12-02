import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const ARTIFACT_DIR =
  '/Users/selle/.gemini/antigravity/brain/9ef61ff5-3b5e-4f0e-9040-2444b3327961';
const BASE_URL = 'http://localhost:4180';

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

async function main() {
  const server = spawn('npx', ['vite', 'preview', '--port', '4180', '--strictPort'], {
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

    // 0. Level 00 Overture (Step 3 analytic continuation + Step 4 full conformal map)
    await page.goto(`${BASE_URL}/#/level/0`, { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: /3 ·/ }).click();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_l00_continued.png`, fullPage: false });
    await page.getByRole('tab', { name: /4 ·/ }).click();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_l00_full.png`, fullPage: false });

    // 1. Level 01 (Zoomed Step 1)
    await page.goto(`${BASE_URL}/#/level/1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(750);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_l01_zoomed.png`, fullPage: false });

    // 2. Level 10 (Full Frame Step 4)
    await page.goto(`${BASE_URL}/#/level/10`, { waitUntil: 'networkidle' });
    await page.getByRole('tab', { name: /4 ·/ }).click();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_l10_full.png`, fullPage: false });

    // 3. Level 18 Bidirectional Scrub (1 -> 3 -> 1 -> 4 -> 2)
    await page.goto(`${BASE_URL}/#/level/18`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(750);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_l18_zoomed.png`, fullPage: false });

    const tabs = page.getByRole('tab');
    // 1 -> 3 -> 1 -> 4 -> 2 (0-indexed: 0 -> 2 -> 0 -> 3 -> 1)
    await tabs.nth(2).click();
    await page.waitForTimeout(450);
    await tabs.nth(0).click();
    await page.waitForTimeout(450);
    const hudOpacityOnStep1 = await page.evaluate(() => {
      const el = document.querySelector('[data-id="hud-header"]');
      return el ? getComputedStyle(el).opacity : null;
    });
    await tabs.nth(3).click();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_l18_full.png`, fullPage: false });
    const hudOpacityOnStep4 = await page.evaluate(() => {
      const el = document.querySelector('[data-id="hud-header"]');
      return el ? getComputedStyle(el).opacity : null;
    });
    await tabs.nth(1).click();
    await page.waitForTimeout(450);

    // 4. Press 'I' to toggle Object ID Inspector
    await page.keyboard.press('KeyI');
    await page.waitForTimeout(200);
    const inspectorCount = await page.locator('#layer-inspector > g').count();
    await page.keyboard.press('KeyI');

    // 5. Open 100-Level Atlas Drawer & screenshot
    await page.getByRole('button', { name: /Atlas \(100\)/i }).click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${ARTIFACT_DIR}/r0_atlas_100.png`, fullPage: false });

    const passed =
      errors.length === 0 &&
      hudOpacityOnStep1 === '0' &&
      hudOpacityOnStep4 === '1' &&
      inspectorCount >= 8;

    console.log(
      JSON.stringify(
        {
          status: passed ? 'PASS' : 'FAIL',
          errors,
          hudOpacityOnStep1,
          hudOpacityOnStep4,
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
