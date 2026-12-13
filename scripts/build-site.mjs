// Builds the site for GitHub Pages in _site/: the app + a copy of every PDF in the library under files/<key>.pdf,
// so phones download each file from the site itself (Drive refuses downloads made from inside a browser) and keep it.
//
//   node scripts/build-site.mjs            (GitHub Actions: .github/workflows/publish.yml)
//
// - The library list comes from the same Apps Script the site reads (config.js), the files from Google Drive.
// - A file already on the live site with the same source and size is copied from there (fast), otherwise from Drive.
// - Writes changed=true|false to $GITHUB_OUTPUT: false = the live site already has this app version and exactly these files.
// - Files are NOT committed to the repo: they exist only on the published site.
import { cp, mkdir, readdir, readFile, rm, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, '_site');
const SITE_URL = (process.env.SITE_URL || 'https://a7medovic.github.io/pdf-icons-hub/').replace(/\/?$/, '/');
const SKIP = new Set(['.git', '.github', '_site', 'node_modules', 'scripts', 'apps-script', 'README.md']);
const MAX_BYTES = 100 * 1024 * 1024;

function driveIdOf(raw) {
  try {
    const u = new URL(String(raw || '').trim(), SITE_URL);
    if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) return null;
    const m = u.pathname.match(/\/file\/d\/([\w-]+)/);
    return m ? m[1] : (u.searchParams.get('id') || null);
  } catch {
    return null;
  }
}

// Same key as offline.js (keyOf) — the phone looks the file up by it
export function keyOf(item) {
  const id = String(item.fileId || '').replace(/[^\w-]/g, '') || driveIdOf(item.url);
  if (id) return `d-${id}`;
  let h = 0;
  const s = String(item.url || '').trim();
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return `u-${(h >>> 0).toString(36)}`;
}

function sourceOf(item) {
  const id = String(item.fileId || '').replace(/[^\w-]/g, '') || driveIdOf(item.url);
  if (id) return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
  return new URL(String(item.url).trim(), SITE_URL).href;
}

const isPdf = (b) => b.length > 5 && b[0] === 37 && b[1] === 80 && b[2] === 68 && b[3] === 70 && b[4] === 45;

async function getBytes(url, tries = 3) {
  let last;
  for (let n = 1; n <= tries; n++) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = new Uint8Array(await res.arrayBuffer());
      if (buf.length > MAX_BYTES) throw new Error('too big');
      return buf;
    } catch (err) {
      last = err;
      await new Promise((r) => setTimeout(r, 1500 * n));
    }
  }
  throw last;
}

async function getJson(url) {
  const res = await fetch(url, { redirect: 'follow', headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

async function output(name, value) {
  console.log(`${name}=${value}`);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

async function main() {
  const config = await readFile(path.join(ROOT, 'config.js'), 'utf8');
  const endpoint = (config.match(/endpoint:\s*"([^"]+)"/) || [])[1];
  if (!endpoint) throw new Error('No endpoint in config.js');

  const lib = await getJson(`${endpoint}?action=lib&do=get`);
  if (!lib || lib.ok !== true || !Array.isArray(lib.items)) throw new Error('The library answer is not valid');
  const items = lib.items.filter((i) => i && i.name && /^(https?:)?\/\/|^\.?\//i.test(String(i.url || '')));

  let live = { files: {} };
  try { live = await getJson(`${SITE_URL}files/index.json?t=${Date.now()}`); } catch { /* first run */ }
  live.files = live.files || {};

  await rm(OUT, { recursive: true, force: true });
  await mkdir(path.join(OUT, 'files'), { recursive: true });
  for (const name of await readdir(ROOT)) {
    if (SKIP.has(name) || name.startsWith('.')) continue;
    await cp(path.join(ROOT, name), path.join(OUT, name), { recursive: true });
  }
  await writeFile(path.join(OUT, '.nojekyll'), '');

  const files = {};
  const failed = [];
  for (const item of items) {
    const key = keyOf(item);
    if (files[key]) continue;
    const src = sourceOf(item);
    const old = live.files[key];
    let bytes = null;
    if (old && old.src === src) {
      try {
        const b = await getBytes(`${SITE_URL}files/${encodeURIComponent(key)}.pdf`, 2);
        if (isPdf(b) && b.length === old.size) bytes = b;
      } catch { /* take it from Drive */ }
    }
    if (!bytes) {
      try {
        const b = await getBytes(src);
        if (!isPdf(b)) throw new Error('not a PDF (is the file shared as "anyone with the link"?)');
        bytes = b;
      } catch (err) {
        failed.push(`${item.name}: ${err.message}`);
        continue;
      }
    }
    await writeFile(path.join(OUT, 'files', `${key}.pdf`), bytes);
    files[key] = { size: bytes.length, src };
    console.log(`✓ ${item.name} → files/${key}.pdf (${Math.round(bytes.length / 1024)} KB)`);
  }

  const app = process.env.GITHUB_SHA || 'local';
  const index = { updatedAt: new Date().toISOString(), app, files };
  await writeFile(path.join(OUT, 'files', 'index.json'), JSON.stringify(index, null, 1) + '\n');

  const same = (a, b) => {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k].size === b[k].size && a[k].src === b[k].src);
  };
  if (failed.length) console.warn(`Could not copy ${failed.length} file(s):\n  ${failed.join('\n  ')}`);
  console.log(`${Object.keys(files).length} of ${items.length} file(s) on the site.`);
  await output('changed', same(files, live.files) && live.app === app ? 'false' : 'true');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
