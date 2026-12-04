/* eslint-disable */
// Downloads the source-site media (images, video posters, PDFs) that imported pages reference
// and stores it in the project's media folder, so pages no longer load media from jll.com and
// its image services.
//
// Each page's media goes to content/media/<page path>/<name>-<hash>.<ext>, the local copy of the
// project's /media folder in Document Authoring (/media/<page path>/ there too). <hash> is the first
// 8 hex digits of the MD5 of the source URL, so the same URL always gets the same file name.
//
// The page is rewritten to the local copies and tools/importer/media-map.json records
// { "<page path>": { "<source URL>": "/media/..." } }. The import scripts read that map
// (transformers/jll-local-media.js), so re-importing a page keeps using the local copies; media a
// re-import finds that isn't in the map yet stays remote until this tool is run again.
//
// Usage (from the workspace root):
//   node tools/importer/localize-media.mjs [--dry-run] <page path or folder under content/>...
//   e.g. node tools/importer/localize-media.mjs index en-us demo-sites drafts
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';

const CONTENT_DIR = 'content';
const MEDIA_ROOT = 'media';
const MAP_FILE = 'tools/importer/media-map.json';
const CONCURRENCY = 6;

// Media hosts the JLL pages use; links to any other host are left alone.
const MEDIA_HOSTS = [
  /(^|\.)scene7\.com$/,
  /(^|\.)cloudinary\.com$/,
  /(^|\.)boltdns\.net$/,
  /(^|\.)jll\.com$/,
];
const MEDIA_EXT = /\.(jpe?g|png|gif|webp|avif|svg|mp4|webm|pdf)$/i;
const TYPE_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'application/pdf': 'pdf',
};

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const targets = args.filter((a) => !a.startsWith('--'));
if (targets.length === 0) {
  console.error('Usage: node tools/importer/localize-media.mjs [--dry-run] <page path or folder>...');
  process.exit(1);
}

const decode = (s) => s.replace(/&amp;/g, '&');
const encode = (s) => s.replace(/&/g, '&amp;');

/** A source-site media URL worth storing locally (image service URL or a media file). */
function isMediaUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return false; }
  if (!/^https?:$/.test(u.protocol) || !MEDIA_HOSTS.some((re) => re.test(u.hostname))) return false;
  if (/(^|\.)scene7\.com$/.test(u.hostname)) return u.pathname.includes('/is/image/');
  if (/(^|\.)cloudinary\.com$/.test(u.hostname)) return u.pathname.includes('/image/upload/');
  if (u.pathname.includes('/content/dam/')) return true;
  return MEDIA_EXT.test(u.pathname);
}

/** File name stem and extension implied by the URL (DAM renditions use their rendition name). */
function nameParts(raw) {
  const { pathname } = new URL(raw);
  const last = decodeURIComponent(pathname.split('/').filter(Boolean).pop() || 'media');
  const m = last.match(/^(.*?)\.([a-z0-9]{2,4})$/i);
  const stem = (m ? m[1] : last).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'media';
  const ext = m && MEDIA_EXT.test(`.${m[2]}`) ? m[2].toLowerCase() : null;
  return { stem: stem.slice(0, 80), ext };
}

const md5 = (s) => createHash('md5').update(s).digest('hex').slice(0, 8);

function listPages(target) {
  const clean = target.replace(/^content\//, '').replace(/\.plain\.html$/, '').replace(/\/$/, '');
  const asFile = join(CONTENT_DIR, `${clean}.plain.html`);
  const asDir = join(CONTENT_DIR, clean);
  const out = [];
  if (existsSync(asFile)) out.push(asFile);
  if (existsSync(asDir) && statSync(asDir).isDirectory()) {
    const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        if (e.name !== MEDIA_ROOT && e.name !== 'media-da') walk(p);
      } else if (e.name.endsWith('.plain.html')) out.push(p);
    });
    walk(asDir);
  }
  if (out.length === 0) console.warn(`⚠️  No page found for ${target}`);
  return out;
}

async function download(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (media localization)' }, redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const body = Buffer.from(await res.arrayBuffer());
      if (body.length === 0) throw new Error('empty response');
      if (type.startsWith('text/html')) throw new Error('got an HTML page, not media');
      return { body, type };
    } catch (err) {
      lastError = err;
      await new Promise((r) => { setTimeout(r, 500 * attempt); });
    }
  }
  throw lastError;
}

async function pool(items, worker) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next];
      next += 1;
      await worker(item);
    }
  }));
}

const map = existsSync(MAP_FILE) ? JSON.parse(readFileSync(MAP_FILE, 'utf8')) : {};
const pages = [...new Set(targets.flatMap(listPages))].sort();
const attrRe = /\b(src|srcset|href)="([^"]+)"/g;

// 1. Collect every media URL per page.
const jobs = [];
const pageUrls = new Map();
for (const file of pages) {
  const docPath = relative(CONTENT_DIR, file).replace(/\.plain\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const urls = new Set();
  for (const [, attr, value] of html.matchAll(attrRe)) {
    const candidates = attr === 'srcset'
      ? decode(value).split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean)
      : [decode(value)];
    candidates.filter(isMediaUrl).forEach((u) => urls.add(u));
  }
  pageUrls.set(file, { docPath, urls });
  urls.forEach((url) => {
    if (!map[docPath]?.[url] || !existsSync(join(CONTENT_DIR, map[docPath][url]))) jobs.push({ docPath, url });
  });
}
const totalUrls = [...pageUrls.values()].reduce((n, p) => n + p.urls.size, 0);
console.log(`Pages: ${pages.length}, media references: ${totalUrls}, to download: ${jobs.length}${dryRun ? ' (dry run)' : ''}`);
if (dryRun) process.exit(0);

// 2. Download what isn't stored yet. Same URL on several pages is fetched once.
const fetched = new Map();
const failures = [];
let bytes = 0;
await pool(jobs, async ({ docPath, url }) => {
  try {
    if (!fetched.has(url)) fetched.set(url, download(url));
    const { body, type } = await fetched.get(url);
    const { stem, ext: urlExt } = nameParts(url);
    const ext = urlExt || TYPE_EXT[type] || 'bin';
    const localPath = `/${MEDIA_ROOT}/${docPath}/${stem}-${md5(url)}.${ext}`;
    const file = join(CONTENT_DIR, localPath);
    mkdirSync(dirname(file), { recursive: true });
    if (!existsSync(file)) { writeFileSync(file, body); bytes += body.length; }
    map[docPath] = map[docPath] || {};
    map[docPath][url] = localPath;
  } catch (err) {
    failures.push({ docPath, url, error: err.message });
  }
});

// 3. Rewrite each page to its local copies.
let rewritten = 0;
const changedPages = [];
for (const [file, { docPath, urls }] of pageUrls) {
  if (urls.size === 0) continue;
  const pageMap = map[docPath] || {};
  const html = readFileSync(file, 'utf8');
  const next = html.replace(attrRe, (whole, attr, value) => {
    if (attr === 'srcset') {
      const out = decode(value).split(',').map((part) => {
        const seg = part.trim();
        const [u, ...rest] = seg.split(/\s+/);
        return pageMap[u] ? [pageMap[u], ...rest].join(' ') : seg;
      }).join(', ');
      return `${attr}="${encode(out)}"`;
    }
    const local = pageMap[decode(value)];
    return local ? `${attr}="${local}"` : whole;
  });
  if (next !== html) {
    writeFileSync(file, next);
    rewritten += 1;
    changedPages.push(docPath);
  }
}

// Keep the map stable and readable: pages and URLs sorted.
const sorted = Object.fromEntries(Object.keys(map).sort().map((k) => [k,
  Object.fromEntries(Object.keys(map[k]).sort().map((u) => [u, map[k][u]]))]));
writeFileSync(MAP_FILE, `${JSON.stringify(sorted, null, 2)}\n`);

console.log(`Downloaded ${fetched.size - new Set(failures.map((f) => f.url)).size} file(s), ${(bytes / 1048576).toFixed(1)} MB`);
console.log(`Pages rewritten: ${rewritten}`);
console.log(`CHANGED_PAGES=${JSON.stringify(changedPages)}`);
if (failures.length) {
  console.log(`⚠️  ${failures.length} media reference(s) could not be downloaded and stay remote:`);
  failures.forEach((f) => console.log(`   ${f.docPath}: ${f.url} (${f.error})`));
}
