import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const ARTIFACT_DIR =
  '/Users/selle/.gemini/antigravity/brain/9ef61ff5-3b5e-4f0e-9040-2444b3327961';
const BASE_URL = 'http://localhost:4179';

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
  // 1. Verify dist/assets code-splitting chunks exist
  const assets = fs.readdirSync('dist/assets');
  const expectedPrefixes = [
    'three-',
    'katex-',
    'ModulusSaddle3DWidget-',
    'Act1View-',
    'Act2View-',
    'Act3View-',
    'Act4View-',
    'Act5View-',
    'Act6View-',
    'Act7View-',
    'Act8View-',
    'Act9View-',
  ];
  const missingChunks = expectedPrefixes.filter(
    (prefix) => !assets.some((f) => f.startsWith(prefix) && f.endsWith('.js')),
  );

  const server = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], {
    stdio: 'ignore',
    detached: false,
  });

  const errors = [];
  const atlasRequests = [];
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

    // 2. Code-splitting check on Atlas (#/)
    const trackRequests = (req) => {
      atlasRequests.push(req.url());
    };
    page.on('request', trackRequests);
    await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle' });
    page.off('request', trackRequests);
    const threeRequestedOnAtlas = atlasRequests.some((url) => /\/three-.*\.js/.test(url));

    // 3. Cross-Track gating checks
    await page.goto(`${BASE_URL}/#/act/6`, { waitUntil: 'networkidle' });
    const track2GateBtn = page.getByRole('button', {
      name: /Switch to Track II & Unlock Act VI/i,
    });
    await track2GateBtn.waitFor({ state: 'visible', timeout: 8000 });
    await track2GateBtn.click();
    await page.waitForTimeout(150);

    await page.goto(`${BASE_URL}/#/act/7`, { waitUntil: 'networkidle' });
    const track3GateBtn = page.getByRole('button', {
      name: /Switch to Track III & Unlock Act VII/i,
    });
    await track3GateBtn.waitFor({ state: 'visible', timeout: 8000 });
    await track3GateBtn.click();
    await page.waitForTimeout(150);

    // 4. Full 10-module sequential tour + WebGL re-entry
    const tourRoutes = [
      '#/prologue/0.1',
      '#/prologue/0.2',
      '#/prologue/0.3',
      '#/prologue/0.4',
      '#/prologue/quiz',
      '#/act/1',
      '#/act/2',
      '#/act/3',
      '#/act/4',
      '#/act/5',
      '#/act/6',
      '#/act/7',
      '#/act/8',
      '#/act/9',
    ];
    for (const route of tourRoutes) {
      await page.goto(`${BASE_URL}/${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(120);
    }

    // Re-enter Act I and mount 3D Modulus Saddle tab if present to test WebGL mount/unmount
    await page.goto(`${BASE_URL}/#/act/1`, { waitUntil: 'networkidle' });
    const saddleTab = page.getByRole('tab', { name: /1\.2/i });
    if ((await saddleTab.count()) > 0) {
      await saddleTab.first().click();
      await page.waitForTimeout(300);
    }

    // Return to Atlas (#/) and check for leaked RAF loops
    await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(150);
    const rafCalls = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let count = 0;
          const orig = window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame = (cb) => {
            count++;
            return orig(cb);
          };
          setTimeout(() => {
            window.requestAnimationFrame = orig;
            resolve(count);
          }, 500);
        }),
    );

    // Capture cp7_atlas_track3.png at 1440x900
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/#/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${ARTIFACT_DIR}/cp7_atlas_track3.png`, fullPage: false });

    // Capture cp7_act4_hero_release.png at 1440x900
    await page.goto(`${BASE_URL}/#/act/4`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${ARTIFACT_DIR}/cp7_act4_hero_release.png`, fullPage: false });

    // 5. Responsive audit across 1280x800, 1440x900, 1920x1080
    const viewports = [
      { name: '1280x800', width: 1280, height: 800 },
      { name: '1440x900', width: 1440, height: 900 },
      { name: '1920x1080', width: 1920, height: 1080 },
    ];
    const auditRoutes = ['#/', '#/prologue/0.1', '#/act/1', '#/act/4', '#/act/6', '#/act/9'];
    const overflowAudit = {};
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      overflowAudit[vp.name] = {};
      for (const route of auditRoutes) {
        await page.goto(`${BASE_URL}/${route}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(100);
        overflowAudit[vp.name][route] = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
      }
    }

    const anyOverflow = Object.values(overflowAudit).some((vpMap) =>
      Object.values(vpMap).some(Boolean),
    );
    const passed =
      errors.length === 0 &&
      missingChunks.length === 0 &&
      !threeRequestedOnAtlas &&
      rafCalls <= 5 &&
      !anyOverflow;

    console.log(
      JSON.stringify(
        {
          status: passed ? 'PASS' : 'FAIL',
          errors,
          missingChunks,
          threeRequestedOnAtlas,
          rafCallsOnAtlas500ms: rafCalls,
          overflowAudit,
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
