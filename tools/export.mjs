/* Жергілікті WordPress-тен үш нұсқаны GitHub Pages-ке арналған статикалық беттерге көшіреді.
   Іске қосу: node tools/export.mjs http://127.0.0.1:9400   (сұраудағы X-Variant тақырыпшасын tools/dev-variant.php оқиды) */
import fs from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const WP = process.argv[2] || 'http://127.0.0.1:9400', only = process.argv[3], ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = '/movi-light', LIVE = 'https://nurmax04.github.io' + BASE, media = new Set();
const slugs = JSON.parse(await fs.readFile(ROOT + '/wp-theme/movi-light/demo/catalog.json', 'utf8')).map(p => p.id);
const pages = ['/', '/katalog/', '/baylanys/', ...slugs.map(s => `/katalog/${s}/`)];
const save = async (f, b) => { await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, b); };
const get = async (u, o) => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, o); if (r.ok) return r; if (r.status === 404 && o?.any) return r; } catch { } await new Promise(r => setTimeout(r, 400)); } throw new Error('Ашылмады: ' + u); };
const pool = async (list, n, fn) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), W = esc(WP), E = esc(encodeURIComponent(WP));
const fix = (h, v) => h
  .replace(/<script type="speculationrules">[\s\S]*?<\/script>/g, `<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"${BASE}/*"},"eagerness":"moderate"}]}</script>`)
  .replace(new RegExp(W + '/wp-content/uploads/([^\\s"\'),?]+)', 'g'), (_, f) => { media.add(f); return `${BASE}/media/${path.basename(f)}`; })
  .replace(new RegExp(W + '/wp-content/themes/movi-light/', 'g'), `${BASE}/theme/`)
  .replace(new RegExp(`(<link rel="(?:canonical|alternate)"[^>]*?href="|data-url=")${W}`, 'g'), `$1${LIVE}/${v}`)
  .replace(/(property="og:image" content=")\//g, `$1https://nurmax04.github.io/`)
  .replace(new RegExp(E, 'g'), encodeURIComponent(`${LIVE}/${v}`)).replace(new RegExp(W, 'g'), `${BASE}/${v}`);
for (const v of only ? [only] : ['1', '2', '3']) {
  await fs.rm(`${ROOT}/${v}`, { recursive: true, force: true });
  const jobs = pages.flatMap(p => [p, '/ru' + p]);
  await pool(jobs, 4, async p => save(`${ROOT}/${v}${p}index.html`, fix(await (await get(WP + p, { headers: { 'X-Variant': v } })).text(), v)));
  console.log(`${v}-нұсқа: ${jobs.length} бет`);
}
await pool(media, 6, async f => save(`${ROOT}/media/${path.basename(f)}`, Buffer.from(await (await get(`${WP}/wp-content/uploads/${f}`)).arrayBuffer())));
for (const d of ['assets', 'variants']) await fs.cp(`${ROOT}/wp-theme/movi-light/${d}`, `${ROOT}/theme/${d}`, { recursive: true, filter: f => !/\.(php|json|css)$/.test(f) });
console.log(`${media.size} сурет`);
