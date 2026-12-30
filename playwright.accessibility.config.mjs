import { defineConfig } from '@playwright/test'

const buildDir = process.env.AUDIT_BUILD_DIR ?? 'dist'
const port = Number(process.env.AUDIT_PORT ?? 4177)
const origin = process.env.AUDIT_ORIGIN ? new URL(process.env.AUDIT_ORIGIN).origin : `http://127.0.0.1:${port}`
const highContrast = process.env.AUDIT_THEME === 'high'

export default defineConfig({
  testDir: './tests/accessibility',
  testMatch: '**/*.pw.mjs',
  fullyParallel: true,
  workers: 2,
  outputDir: `node_modules/.cache/poisave-audit/playwright${process.env.AUDIT_ORIGIN ? '-production' : ''}${highContrast ? '-high' : ''}`,
  reporter: 'list',
  use: {
    baseURL: origin,
    launchOptions: { executablePath: process.env.AUDIT_CHROME_PATH },
    reducedMotion: 'reduce',
    storageState: highContrast ? {
      cookies: [],
      origins: [{ origin, localStorage: [{ name: 'poisave_contrast', value: 'high' }] }],
    } : undefined,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-320', use: { viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true } },
  ],
  webServer: process.env.AUDIT_ORIGIN ? undefined : {
    command: 'node -e "import(\'vite\').then(({ preview }) => preview({ build: { outDir: process.env.AUDIT_BUILD_DIR }, preview: { host: \'127.0.0.1\', port: Number(process.env.AUDIT_PORT), strictPort: true } }))"',
    env: { AUDIT_BUILD_DIR: buildDir, AUDIT_PORT: String(port) },
    url: `http://127.0.0.1:${port}`,
  },
})
