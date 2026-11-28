import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  esbuild: { jsx: "automatic" },
  ssr: { noExternal: [/^@mui\//] },
  server: { middlewareMode: true, ws: false },
  appType: 'custom',
});

try {
  await vite.ssrLoadModule('/tests/PageHeader.test.jsx');
} finally {
  await vite.close();
}
