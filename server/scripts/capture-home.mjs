import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { chromium } from 'playwright';
import app from '../src/app.js';

const [stage, url] = process.argv.slice(2);
assert.ok(stage === 'before' || stage === 'after', 'Use before or after, followed by the hosted URL if available.');
const server = url ? null : app.listen(0, '127.0.0.1');
if (server) await once(server, 'listening');

let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url || `http://127.0.0.1:${server.address().port}/`);
  await page.getByRole('heading', { name: 'Nihad Idelah', exact: true }).waitFor();
  await page.getByText('This release adds automated checks', { exact: false })
    .waitFor({ state: stage === 'before' ? 'hidden' : 'visible' });

  const evidence = new URL('../../evidence/', import.meta.url);
  await mkdir(evidence, { recursive: true });
  const scope = url ? 'hosted' : 'local';
  await page.screenshot({ path: fileURLToPath(new URL(`${scope}-${stage}.png`, evidence)) });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((done) => server.close(done));
}
