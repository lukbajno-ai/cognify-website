const { defineConfig } = require('@playwright/test');
const port = 4173;
const baseURL = 'http://127.0.0.1:' + port;
module.exports = defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 60000,
  forbidOnly: true,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'python3 -m http.server ' + port + ' --bind 127.0.0.1 --directory dist',
    url: baseURL,
    reuseExistingServer: false,
    stderr: 'ignore',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    {
      name: 'compact',
      use: { viewport: { width: 320, height: 568 }, contextOptions: { reducedMotion: 'reduce' } },
    },
  ],
});
