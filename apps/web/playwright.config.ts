import os from "node:os"
import { defineConfig, devices } from "@playwright/test"
import { OWNER_STATE_PATH } from "./e2e/helpers/local-owner"

// Must match AUTH_ORIGIN in apps/api/wrangler.jsonc: passkeys and auth cookies are bound to it.
const PREVIEW_PORT = 3000
const BASE_URL = `http://localhost:${PREVIEW_PORT}`
const HEALTH_URL = `${BASE_URL}/api/health`
const E2E_DIRECTORY = "./e2e"
// .dev.vars must exist before the build copies it, and the local D1 needs the current schema.
const BUILD_AND_PREVIEW_COMMAND =
  "node e2e/helpers/prepare-local-api.mjs && pnpm build && pnpm preview"
const SERVER_START_TIMEOUT_MS = 180_000
const CI_RETRIES = 1
const LOCAL_RETRIES = 0
const CHROMIUM_PROJECT_NAME = "chromium"
const SETUP_PROJECT_NAME = "setup"
const SETUP_FILE_PATTERN = /.*\.setup\.ts/
const CI_REPORTERS = [["dot"], ["html", { open: "never" }]] as const
const LOCAL_REPORTER = "list"
const TRACE_MODE = "on-first-retry"

export default defineConfig({
  testDir: E2E_DIRECTORY,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? os.cpus().length : undefined,
  retries: process.env.CI ? CI_RETRIES : LOCAL_RETRIES,
  reporter: process.env.CI ? [...CI_REPORTERS] : LOCAL_REPORTER,
  use: {
    baseURL: BASE_URL,
    trace: TRACE_MODE,
  },
  projects: [
    {
      name: SETUP_PROJECT_NAME,
      testMatch: SETUP_FILE_PATTERN,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: CHROMIUM_PROJECT_NAME,
      dependencies: [SETUP_PROJECT_NAME],
      use: { ...devices["Desktop Chrome"], storageState: OWNER_STATE_PATH },
    },
  ],
  webServer: {
    command: BUILD_AND_PREVIEW_COMMAND,
    url: HEALTH_URL,
    reuseExistingServer: !process.env.CI,
    timeout: SERVER_START_TIMEOUT_MS,
  },
})
