import { spawn } from 'node:child_process';
import { mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';

const args = Object.fromEntries(
  process.argv.slice(2).map((entry) => {
    const [key, value = ''] = entry.replace(/^--/, '').split('=');
    return [key, value];
  }),
);

const rootDir = process.cwd();
const outputDir = path.resolve(rootDir, args.output || 'exports');
const country = args.country || 'mozambique';
const view = args.view || '2025';
const lang = args.lang || 'pt';
const theme = args.theme || 'dark';
const format = args.format || 'pdf';
const port = Number(args.port || 4173);
const host = '127.0.0.1';

const fileBase = `lifechild_${country}_${view}_${lang}.${format}`;
const outputPath = path.join(outputDir, fileBase);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ensureBuildExists = async () => {
  try {
    await access(path.join(rootDir, 'dist', 'index.html'));
  } catch {
    throw new Error('Build not found. Run "npm run build" first.');
  }
};

const waitForServer = async (url) => {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {}

    await wait(500);
  }

  throw new Error(`Preview server did not start at ${url}`);
};

const viteBinary = path.join(rootDir, 'node_modules', '.bin', 'vite');

const startPreviewServer = () =>
  spawn(
    viteBinary,
    ['preview', '--host', host, '--port', String(port), '--strictPort'],
    {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

const run = async () => {
  await ensureBuildExists();
  await mkdir(outputDir, { recursive: true });

  const server = startPreviewServer();
  const baseUrl = `http://${host}:${port}`;
  let serverOutput = '';

  server.stdout?.on('data', (chunk) => {
    serverOutput += String(chunk);
  });

  server.stderr?.on('data', (chunk) => {
    serverOutput += String(chunk);
  });

  try {
    await waitForServer(baseUrl);

    const browser = await chromium.launch({ headless: true });

    try {
      const page = await browser.newPage({
        viewport: { width: 1600, height: 2200 },
        deviceScaleFactor: 2,
      });

      // Handle base path /lifechild_infographics/
      const basePath = '/lifechild_infographics';
      const url = `${baseUrl}${basePath}/?exportMode=1&country=${encodeURIComponent(country)}&view=${encodeURIComponent(view)}&lang=${encodeURIComponent(lang)}&theme=${encodeURIComponent(theme)}&format=${encodeURIComponent(format)}#/`;

      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-export-ready="true"]');
      await page.waitForTimeout(1200);

      const exportRoot = page.locator('[data-export-root="true"]');

      if (format === 'pdf') {
        await page.pdf({
          path: outputPath,
          printBackground: true,
          width: '1600px',
          preferCSSPageSize: false,
          margin: { top: '12px', right: '12px', bottom: '12px', left: '12px' },
        });
      } else {
        await exportRoot.screenshot({
          path: outputPath,
          type: format === 'jpg' ? 'jpeg' : 'png',
          quality: format === 'jpg' ? 92 : undefined,
          animations: 'disabled',
        });
      }

      console.log(outputPath);
    } finally {
      await browser.close();
    }
  } finally {
    if (server.exitCode && serverOutput) {
      console.error(serverOutput);
    }
    server.kill('SIGTERM');
  }
};

run().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
