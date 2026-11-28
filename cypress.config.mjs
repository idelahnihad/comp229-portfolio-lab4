import { defineConfig } from 'cypress';

export default defineConfig({
  video: true,
  viewportWidth: 1440,
  viewportHeight: 900,
  e2e: {
    baseUrl: 'http://127.0.0.1:7104',
    supportFile: false,
  },
});
