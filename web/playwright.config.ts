import { defineConfig } from '@playwright/test';

// The books are locked (src/lib/access.ts). The tests run the server with a test password and a test Bunny key,
// and tests/unlocked.setup.ts writes an unlocked cookie that every test starts with (tests/access.spec.ts
// clears it to check the lock itself).
process.env.BOOK_PASSWORD = 'test-password';
process.env.BOOK_ACCESS_SECRET = 'test-secret-for-playwright';
process.env.BUNNY_TOKEN_KEY = 'test-bunny-key';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  globalSetup: './tests/unlocked.setup.ts',
  use: { baseURL: 'http://127.0.0.1:3100', channel: 'chrome', headless: true, storageState: 'test-results/unlocked.json' },
  webServer: { command: 'node node_modules/next/dist/bin/next start --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: !process.env.CI },
});
