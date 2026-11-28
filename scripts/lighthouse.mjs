/**
 * Ejecuta Lighthouse CI usando el Chromium de Playwright si no hay
 * `CHROME_PATH`. Así `npm run lighthouse` funciona igual en Windows y CI.
 */

import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const cli = resolve(import.meta.dirname, '..', 'node_modules/@lhci/cli/src/cli.js');
const env = {
  ...process.env,
  CHROME_PATH: process.env['CHROME_PATH'] ?? chromium.executablePath(),
};

const child = spawn(process.execPath, [cli, 'autorun'], {
  stdio: 'inherit',
  env,
});

child.on('exit', (code) => {
  process.exit(code ?? 1);
});
