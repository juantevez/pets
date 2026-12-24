import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { CONTENIDO } from '../lib/fotos.mjs';
import { album, inicio, noEncontrada } from '../src/plantillas.mjs';

const sitio = JSON.parse(await readFile('sitio.json', 'utf8'));
sitio.url = sitio.url.replace(/\/$/, '');
if (/0{6}/.test(sitio.whatsapp)) console.warn('⚠ sitio.json tiene un WhatsApp de ejemplo: poné tu número.');
if (sitio.url.includes('example.com')) console.warn('⚠ sitio.json tiene una URL de ejemplo: sin la real no aparece la foto al compartir.');

const albumes = [];
for (const e of await readdir(CONTENIDO, { withFileTypes: true }).catch(() => [])) {
  if (!e.isDirectory()) continue;
  const json = await readFile(path.join(CONTENIDO, e.name, 'album.json'), 'utf8').catch(() => null);
  if (json) albumes.push({ ...JSON.parse(json), slug: e.name });
}
albumes.sort((a, b) => b.fecha.localeCompare(a.fecha) || a.slug.localeCompare(b.slug));

await rm('dist', { recursive: true, force: true });
await mkdir('dist/fuentes', { recursive: true });
await cp('fredoka-one-font/FredokaOne-nRd1V.ttf', 'dist/fuentes/fredoka-one.ttf');
await cp('src/visor.js', 'dist/visor.js');
// Collage de portada: dos tamaños en WebP y la miniatura para compartir (sharp descarta los metadatos)
const collage = sharp('src/collage.jpg').rotate();
const { width: cw, height: ch } = await collage.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
await collage.clone().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 80 }).toFile('dist/collage-g.webp');
await collage.clone().resize({ width: 1000 }).webp({ quality: 76 }).toFile('dist/collage-m.webp');
await collage.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile('dist/collage-og.jpg');
sitio.collage = { w: Math.min(cw, 2400), h: Math.round(ch * Math.min(cw, 2400) / cw) };
await writeFile('dist/icono.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#173a7a"/><g fill="#fff"><ellipse cx="16" cy="21" rx="6" ry="5"/><circle cx="8" cy="14" r="2.6"/><circle cx="13" cy="9" r="2.8"/><circle cx="19" cy="9" r="2.8"/><circle cx="24" cy="14" r="2.6"/></g></svg>');

for (const [i, a] of albumes.entries()) {
  await cp(path.join(CONTENIDO, a.slug), `dist/fotos/${a.slug}`, { recursive: true, filter: (f) => !f.endsWith('.json') });
  await mkdir(`dist/album/${a.slug}`, { recursive: true });
  await writeFile(`dist/album/${a.slug}/index.html`, album(sitio, a, albumes.length > 1 ? albumes[(i + 1) % albumes.length] : null));
}
await writeFile('dist/index.html', inicio(sitio, albumes));
await writeFile('dist/404.html', noEncontrada(sitio));
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...albumes.map((a) => `/album/${a.slug}/`)].map((p) => `<url><loc>${sitio.url}${p}</loc></url>`).join('')}</urlset>`);
console.log(`Sitio generado: ${albumes.length} álbumes.`);
