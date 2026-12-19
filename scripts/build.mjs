#!/usr/bin/env node
/**
 * Token-Tokens build.
 *
 * Generates dist/ from the source files at the repo root:
 *   1. wipes dist/
 *   2. copies the static app (html, js, css, images, manifest, robots, sitemap)
 *   3. derives a release hash from the app shell and shipped assets
 *   4. stamps that hash onto local versioned assets and the service worker cache
 *
 * Zero dependencies, so `npm run build` works without an install.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');

// Everything the site actually serves. Only top-level files are copied.
const EXTENSIONS = new Set([
  '.html', '.js', '.mjs', '.css', '.json',
  '.png', '.jpg', '.jpeg', '.svg', '.ico', '.webp',
  '.txt', '.xml', '.webmanifest',
]);

// Repo tooling that must never be published.
const SKIP = new Set([
  'package.json', 'package-lock.json',
]);

// These are linked with an explicit release query so the browser cannot reuse old code.
const VERSIONED = ['main.js', 'v10-features.js', 'chart-views.js', 'style.css'];

const files = (await readdir(root, { withFileTypes: true }))
  .filter((e) => e.isFile())
  .filter((e) => !e.name.startsWith('.'))
  .filter((e) => !SKIP.has(e.name))
  .filter((e) => EXTENSIONS.has(path.extname(e.name).toLowerCase()))
  .map((e) => e.name)
  .sort();

const missing = ['index.html', ...VERSIONED, 'sw.js'].filter((f) => !files.includes(f));
if (missing.length) {
  console.error(`build: missing required file(s): ${missing.join(', ')}`);
  process.exit(1);
}

const hash = createHash('sha256');
for (const file of files) {
  hash.update(file + '\0');
  hash.update(await readFile(path.join(root, file)));
}
const version = hash.digest('hex').slice(0, 10);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

let bytes = 0;
const written = [];

for (const file of files) {
  let data = await readFile(path.join(root, file));

  if (file.endsWith('.html')) {
    const html = data.toString('utf8');
    const stamped = html.replace(/(\.\/(?:style\.css|main\.js|v10-features\.js|chart-views\.js)\?v=)[\w.-]+/g, `$1${version}`);
    if (stamped === html) console.warn(`build: warn: no ?v= stamps found in ${file}`);
    data = Buffer.from(stamped, 'utf8');
  } else if (file === 'sw.js') {
    const sw = data.toString('utf8');
    const stamped = sw.replace(/(const BUILD_REV = ')[\w.-]+(';)/, `$1${version}$2`);
    if (stamped === sw) throw new Error('build: service worker BUILD_REV marker not found');
    data = Buffer.from(stamped, 'utf8');
  }

  await writeFile(path.join(out, file), data);
  bytes += data.length;
  written.push(file);
}

const kb = (bytes / 1024).toFixed(1);
console.log(`build: dist/ generated — ${written.length} files, ${kb} KB, version ${version}`);
console.log(`build: ${written.join(' ')}`);
