import http from 'node:http';
import { spawn } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const host = '127.0.0.1';
const port = Number(process.env.EXPORT_SERVER_PORT || 4318);
const rootDir = process.cwd();
const exportsDir = path.join(rootDir, 'exports');

let isBusy = false;

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
};

const sanitizeFileName = (value) => path.basename(value);

const buildFileName = ({ country, view, lang, format }) =>
  `lifechild_${country}_${view}_${lang}.${format}`;

const randomPort = () => 4400 + Math.floor(Math.random() * 400);

const runExporter = (payload) =>
  new Promise((resolve, reject) => {
    const exporter = spawn(
      'node',
      [
        'scripts/export-dashboard.mjs',
        `--country=${payload.country}`,
        `--view=${payload.view}`,
        `--lang=${payload.lang}`,
        `--theme=${payload.theme}`,
        `--format=${payload.format}`,
        `--port=${payload.port}`,
      ],
      {
        cwd: rootDir,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );

    let stdout = '';
    let stderr = '';

    exporter.stdout.on('data', (chunk) => {
      stdout += String(chunk);
    });

    exporter.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });

    exporter.on('close', (code) => {
      if (code === 0) {
        resolve(stdout.trim());
        return;
      }

      reject(new Error(stderr.trim() || stdout.trim() || `Exporter exited with code ${code}`));
    });
  });

const parseBody = (req) =>
  new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += String(chunk);
    });

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', reject);
  });

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    sendJson(res, 400, { error: 'Missing URL.' });
    return;
  }

  const url = new URL(req.url, `http://${host}:${port}`);

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, { ok: true, busy: isBusy });
    return;
  }

  if (req.method === 'GET' && url.pathname.startsWith('/files/')) {
    try {
      const fileName = sanitizeFileName(url.pathname.replace('/files/', ''));
      const filePath = path.join(exportsDir, fileName);
      const content = await readFile(filePath);
      const extension = path.extname(fileName).toLowerCase();
      const contentType =
        extension === '.pdf'
          ? 'application/pdf'
          : extension === '.jpg' || extension === '.jpeg'
            ? 'image/jpeg'
            : 'image/png';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Access-Control-Allow-Origin': '*',
      });
      res.end(content);
    } catch {
      sendJson(res, 404, { error: 'File not found.' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/export') {
    if (isBusy) {
      sendJson(res, 409, { error: 'Export already in progress.' });
      return;
    }

    try {
      const body = await parseBody(req);
      const payload = {
        country: String(body.country || 'mozambique'),
        view: String(body.view || '2025'),
        lang: body.lang === 'en' ? 'en' : 'pt',
        theme: body.theme === 'light' ? 'light' : 'dark',
        format: body.format === 'png' || body.format === 'jpg' ? body.format : 'pdf',
        port: Number(body.port || randomPort()),
      };

      isBusy = true;
      const outputPath = await runExporter(payload);
      const fileName = buildFileName(payload);
      const filePath = path.join(exportsDir, fileName);
      await access(filePath);

      sendJson(res, 200, {
        ok: true,
        fileName,
        filePath: outputPath,
        downloadUrl: `http://${host}:${port}/files/${encodeURIComponent(fileName)}`,
      });
    } catch (error) {
      sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Export failed.',
      });
    } finally {
      isBusy = false;
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found.' });
});

server.listen(port, host, () => {
  console.log(`Export server running at http://${host}:${port}`);
});
