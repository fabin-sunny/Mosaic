import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4187/mosaic/",
    viewport: { width: 1440, height: 960 },
    launchOptions: { executablePath: process.env.CHROME_BIN },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4187 --strictPort --base /mosaic/",
    url: "http://127.0.0.1:4187/mosaic/",
    reuseExistingServer: false,
  },
});
