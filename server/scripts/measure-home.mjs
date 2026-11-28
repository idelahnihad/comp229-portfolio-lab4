import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const results = join(root, 'performance/results');
await mkdir(results, { recursive: true });

const samples = {};
const browser = await chromium.launch();
try {
  for (const [label, folder] of Object.entries({ baseline: 'performance/baseline', optimized: 'client/dist' })) {
    const directory = resolve(root, folder);
    await readFile(join(directory, 'index.html'));
    const server = createServer(async (request, response) => {
      const pathname = new URL(request.url, 'http://localhost').pathname;
      const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
      try {
        const data = await readFile(join(directory, relative));
        const type = pathname.endsWith('.js') ? 'text/javascript' : pathname.endsWith('.css') ? 'text/css' : 'text/html';
        response.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'gzip' });
        response.end(gzipSync(data));
      } catch {
        response.writeHead(404).end();
      }
    });
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    try {
      samples[label] = [];
      for (let run = 0; run < 5; run += 1) {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        try {
          await page.goto(`http://127.0.0.1:${server.address().port}/`);
          await page.getByRole('heading', { name: 'Nihad Idelah', exact: true }).waitFor();
          const metrics = await page.evaluate(() => {
            const scripts = performance.getEntriesByType('resource').filter(({ name }) => new URL(name).pathname.endsWith('.js'));
            return {
              jsRequests: scripts.length,
              decodedJsBytes: scripts.reduce((sum, entry) => sum + entry.decodedBodySize, 0),
              gzipJsBytes: scripts.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
              domContentLoadedMs: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
            };
          });
          samples[label].push(metrics);
        } finally {
          await page.close();
        }
      }
    } finally {
      await new Promise((done) => server.close(done));
    }
  }
} finally {
  await browser.close();
}

const medians = Object.fromEntries(Object.entries(samples).map(([label, runs]) => [
  label,
  Object.fromEntries(Object.keys(runs[0]).map((key) => [key, runs.map((run) => run[key]).sort((a, b) => a - b)[2]])),
]));
const report = JSON.stringify({ methodology: 'Five cold browser contexts per production build, local HTTP with gzip', medians, samples }, null, 2);
await writeFile(join(results, 'home.json'), report + '\n');
console.table(medians);
