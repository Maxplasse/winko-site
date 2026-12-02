// Rendu du panneau 3D (scene.html) en vidéo MP4, une par langue.
// Usage (depuis la racine du dépôt) :
//   node scripts/panneau/render.mjs --t1 "Retail" --t2 "Find|a shift." --out public/videos/panneau-scroll-uk.mp4
//   node scripts/panneau/render.mjs --preview 0,60,130,200   (images PNG de contrôle dans le dossier --tmp)
// Sortie : MP4 H.264 1192 × 1080, 30 i/s, fond blanc, une image clé toutes les 5 images (lecture pilotée par le scroll)
// + affiche WebP (première image) à côté de la vidéo.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

// Playwright est installé globalement (résolu via require, pas via import).
const { chromium } = createRequire(import.meta.url)('playwright');

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
  return acc;
}, []));
const FRAMES = Number(args.frames || 265);
const tmp = resolve(args.tmp || 'scripts/panneau/.frames');
const root = resolve('.');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  try {
    const path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;

const q = new URLSearchParams({ t1: args.t1 || 'Vente', t2: args.t2 || 'Trouver|une|mission.', frames: String(FRAMES) });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1192, height: 1080 } });
page.on('console', (m) => { if (m.type() === 'error') console.error('page:', m.text()); });
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.goto(`http://localhost:${port}/scripts/panneau/scene.html?${q}`);
await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 60000 });

await rm(tmp, { recursive: true, force: true });
await mkdir(tmp, { recursive: true });
const list = args.preview ? args.preview.split(',').map(Number) : [...Array(FRAMES).keys()];
for (const i of list) {
  const data = await page.evaluate((n) => { window.renderFrame(n); return document.querySelector('canvas').toDataURL('image/png'); }, i);
  await writeFile(join(tmp, `f${String(i).padStart(4, '0')}.png`), Buffer.from(data.split(',')[1], 'base64'));
}
await browser.close();
server.close();

if (!args.preview) {
  const out = resolve(args.out || 'public/videos/panneau-scroll-uk.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', join(tmp, 'f%04d.png'),
    '-vf', 'scale=1192:1080:flags=lanczos', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
    '-g', '5', '-movflags', '+faststart', out]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(tmp, 'f0000.png'), '-vf', 'scale=1192:1080:flags=lanczos',
    '-quality', '85', out.replace(/\.mp4$/, '-poster.webp')]);
  console.log('ok', out);
} else {
  console.log('aperçus dans', tmp);
}
