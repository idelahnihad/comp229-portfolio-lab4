import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { chromium } from '../server/node_modules/playwright/index.mjs';

const log = await readFile(new URL('../evidence/unit.txt', import.meta.url), 'utf8');
if (!/# pass 2\b/.test(log) || !/# fail 0\b/.test(log)) {
  throw new Error('Capture requires a passing two-test unit log.');
}
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 880 } });
  await page.setContent('<title>Unit test output</title><style>body{background:#142329;color:#f2f7f7;margin:0;padding:28px}pre{font:19px/1.45 Consolas,monospace;white-space:pre-wrap;margin:0}</style><pre></pre>');
  await page.locator('pre').evaluate((element, text) => { element.textContent = text.trim(); }, log);
  await page.screenshot({ path: fileURLToPath(new URL('../evidence/unit-tests.png', import.meta.url)), fullPage: true });
} finally {
  await browser.close();
}
