import { spawn } from 'node:child_process';

const forwarded = process.argv.slice(2);
const children = [
  // Keep the API process stable while Vite reloads the frontend. Node's
  // recursive watcher can otherwise restart on dependency/database driver files
  // midway through authentication requests.
  spawn(process.execPath, ['server/src/server.js'], { stdio: 'inherit' }),
  spawn(
    process.execPath,
    ['client/node_modules/vite/bin/vite.js', 'client', '--host', '0.0.0.0', ...forwarded],
    { stdio: 'inherit' },
  ),
];

let closing = false;
function closeAll(code = 0) {
  if (closing) return;
  closing = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 300).unref();
}

for (const child of children) {
  child.on('error', (error) => {
    console.error(error.message);
    closeAll(1);
  });
  child.on('exit', (code) => {
    if (!closing && code) closeAll(code);
  });
}

process.on('SIGINT', () => closeAll(0));
process.on('SIGTERM', () => closeAll(0));
