import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const snapshotDir = path.join(root, 'snapshots');
await mkdir(snapshotDir, { recursive: true });

let mongo;
let apiServer;
let vite;
let browser;
const browserErrors = [];
const checks = [];

async function waitForServer(url, attempts = 100) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The development server may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function apiRequest(pathname, token, options = {}) {
  const response = await fetch(`http://localhost:3000${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || `API request failed: ${response.status}`);
  return body;
}

async function screenshot(page, name) {
  await page.screenshot({ path: path.join(snapshotDir, name), fullPage: true });
}

try {
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'portfolio-browser-test' } });
  process.env.MONGO_URI = mongo.getUri();
  process.env.ADMIN_EMAIL = 'admin@nihadportfolio.com';
  process.env.ADMIN_PASSWORD = 'Admin123!';
  process.env.ADMIN_NAME = 'Nihad Idelah';

  const [{ default: app }, { connectDatabase }, { seedAdmin }] = await Promise.all([
    import('../src/app.js'),
    import('../src/db.js'),
    import('../src/seedAdmin.js'),
  ]);
  await connectDatabase(mongo.getUri());
  await seedAdmin();
  await new Promise((resolve) => {
    apiServer = app.listen(3000, resolve);
  });

  const adminLogin = await apiRequest('/auth/signin', null, {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@nihadportfolio.com', password: 'Admin123!' }),
  });
  const token = adminLogin.token;

  await apiRequest('/api/contacts', token, {
    method: 'POST',
    body: JSON.stringify({
      firstname: 'Nihad',
      lastname: 'Idelah',
      email: 'nihad.idelah@example.com',
      message: 'Portfolio contact record stored through the protected Express API.',
    }),
  });
  await apiRequest('/api/education', token, {
    method: 'POST',
    body: JSON.stringify({
      title: 'Web Application Development — COMP 229',
      firstname: 'Nihad',
      lastname: 'Idelah',
      email: 'nihad.idelah@example.com',
      completion: '2026-11-02',
      description: 'Full-stack portfolio coursework covering React, Express, MongoDB, authentication, forms, and state management.',
    }),
  });
  await apiRequest('/api/projects', token, {
    method: 'POST',
    body: JSON.stringify({
      title: 'MERN Portfolio Application',
      firstname: 'Nihad',
      lastname: 'Idelah',
      email: 'nihad.idelah@example.com',
      completion: '2026-11-02',
      description: 'A responsive portfolio with JWT authentication, role-based CRUD, controlled forms, and persistent MongoDB records.',
    }),
  });
  checks.push('Seeded MongoDB through the real admin API');

  vite = spawn(
    process.execPath,
    [path.join(root, 'client/node_modules/vite/bin/vite.js'), path.join(root, 'client'), '--host', '127.0.0.1', '--port', '7100', '--strictPort'],
    { cwd: root, stdio: 'inherit' },
  );
  await waitForServer('http://127.0.0.1:7100/');

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', (error) => browserErrors.push(error.message));

  await page.goto('http://127.0.0.1:7100/', { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Nihad Idelah', exact: true }).waitFor();
  await screenshot(page, '01-home.png');
  checks.push('Home page renders Nihad Idelah ');

  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  await page.getByLabel('Email address').fill('admin@nihadportfolio.com');
  await page.getByLabel('Password').fill('Admin123!');
  await screenshot(page, '02-signin.png');
  await page.locator('form').getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/projects');
  await page.getByRole('heading', { name: 'MERN Portfolio Application' }).waitFor();
  await screenshot(page, '03-admin-projects.png');
  checks.push('Admin signs in and reads API-backed project records');

  await page.getByRole('button', { name: 'Add record', exact: true }).click();
  await page.getByLabel('Project title').fill('Browser Verification Project');
  await page.getByLabel('Completion date').fill('2026-11-02');
  await page.getByLabel('Description').fill('Created through the Material UI controlled form during end-to-end verification.');
  await page.getByRole('button', { name: 'Create record', exact: true }).click();
  await page.getByText('Project created successfully.').waitFor();
  await page.getByRole('heading', { name: 'Browser Verification Project' }).waitFor();
  checks.push('Admin creates a project through the React form');

  await page.getByRole('button', { name: 'Edit Browser Verification Project', exact: true }).click();
  await page.getByLabel('Project title').fill('Browser Verification Project — Updated');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await page.getByText('Project updated successfully.').waitFor();
  await page.getByRole('heading', { name: 'Browser Verification Project — Updated' }).waitFor();
  await screenshot(page, '04-admin-crud.png');
  checks.push('Admin updates the project and sees refreshed state');

  await page.getByRole('button', { name: 'Delete Browser Verification Project — Updated', exact: true }).click();
  await page.getByRole('button', { name: 'Delete record', exact: true }).click();
  await page.getByText('Project deleted successfully.').waitFor();
  checks.push('Admin deletes the project through the confirmation dialog');

  await page.getByRole('button', { name: 'Contacts', exact: true }).click();
  await page.getByRole('heading', { name: 'Nihad Idelah' }).last().waitFor();
  await screenshot(page, '05-contacts.png');

  await page.getByRole('button', { name: 'Education', exact: true }).click();
  await page.getByRole('heading', { name: 'Web Application Development — COMP 229' }).waitFor();
  await screenshot(page, '06-education.png');

  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.getByRole('button', { name: 'Create account', exact: true }).first().click();
  await page.getByLabel('Full name').fill('Read Only Demo');
  await page.getByLabel('Email address').fill('viewer.demo@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Viewer123!');
  await page.getByLabel('Confirm password').fill('Viewer123!');
  await screenshot(page, '07-signup.png');
  await page.getByRole('button', { name: 'Create user account', exact: true }).click();
  await page.waitForURL('**/projects');
  await page.getByText(/You are signed in with the/).waitFor();
  if (await page.getByRole('button', { name: 'Add record', exact: true }).count()) {
    throw new Error('Read-only user can see the Add record button.');
  }
  if (await page.getByRole('button', { name: /Edit / }).count()) {
    throw new Error('Read-only user can see edit controls.');
  }
  await screenshot(page, '08-user-read-only.png');
  checks.push('Signup creates a user who can read but receives no mutation controls');

  if (browserErrors.length) throw new Error(`Browser errors: ${browserErrors.join('; ')}`);
  checks.push('No uncaught browser errors during the workflow');

  await writeFile(
    path.join(snapshotDir, 'verification-results.json'),
    JSON.stringify({ status: 'passed', checks, browserErrors }, null, 2),
  );
  console.log(`PASS: ${checks.length} browser checks. Screenshots saved to ${snapshotDir}`);
} finally {
  if (browser) await browser.close();
  if (vite && !vite.killed) vite.kill('SIGTERM');
  if (apiServer) await new Promise((resolve) => apiServer.close(resolve));
  const { default: mongoose } = await import('mongoose');
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
}
