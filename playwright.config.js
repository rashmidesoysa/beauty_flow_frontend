import { defineConfig } from "@playwright/test";
import path from "node:path";

/**
 * End-to-end tests run the real Laravel API against the dedicated
 * BEAUTYFLOW_E2E database (reset + demo-seeded in global-setup) and the
 * Vite dev server. They never touch the development database.
 */
const BACKEND_DIR = process.env.BF_BACKEND_DIR || path.resolve("../beauty_flow_backend_api");
const API_PORT = 8001;
const WEB_PORT = 5174;

export const E2E_ENV = {
  APP_ENV: "local",
  APP_DEBUG: "true",
  DB_DATABASE: "BEAUTYFLOW_E2E",
  CACHE_STORE: "array",
  QUEUE_CONNECTION: "sync",
  MAIL_MAILER: "log",
  FRONTEND_URL: `http://localhost:${WEB_PORT}`,
  CORS_ALLOWED_ORIGINS: `http://localhost:${WEB_PORT}`,
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  globalSetup: "./e2e/global-setup.js",
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: process.env.PW_CHANNEL || "chrome",
    headless: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      // PHP's built-in server inherits our env (artisan serve would strip it and fall back to .env).
      command: `php -S 127.0.0.1:${API_PORT} ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`,
      cwd: path.join(BACKEND_DIR, "public"),
      env: E2E_ENV,
      url: `http://127.0.0.1:${API_PORT}/up`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      env: { VITE_API_URL: `http://127.0.0.1:${API_PORT}` },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
