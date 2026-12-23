import { createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const CONTENIDO = 'contenido';
const EXT = /\.(jpe?g|png|tiff?|webp)$/i;

export const slugificar = (t) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Convierte una carpeta de fotos en un álbum listo para la web.
 * sharp corrige la orientación, pasa a sRGB y descarta los metadatos (incluido el GPS).
 */
export async function procesarAlbum({ carpeta, slug, titulo, barrio, fecha, descripcion, portada }) {
  const archivos = (await readdir(carpeta)).filter((f) => EXT.test(f)).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  if (!archivos.length) throw new Error(`No hay fotos JPG, PNG, TIFF o WebP en ${carpeta}`);
  if (portada && !archivos.includes(portada)) throw new Error(`La portada "${portada}" no está en ${carpeta}`);

  const destino = path.join(CONTENIDO, slug);
  await rm(destino, { recursive: true, force: true });
  await mkdir(destino, { recursive: true });

  const fotos = [];
  for (const archivo of archivos) {
    const base = await sharp(path.join(carpeta, archivo)).rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
    const id = createHash('sha256').update(base.data).digest('hex').slice(0, 12);
    const { width: w, height: h } = base.info;
    await sharp(base.data).webp({ quality: 82 }).toFile(path.join(destino, `${id}-g.webp`));
    await sharp(base.data).resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 }).toFile(path.join(destino, `${id}-m.webp`));
    fotos.push({ id, w, h, archivo });
    console.log(`  ✓ ${archivo} (${w}×${h})`);
  }

  const tapa = fotos.find((f) => f.archivo === portada) ?? fotos[0];
  // Miniatura que muestran WhatsApp e Instagram al compartir el enlace
  await sharp(path.join(destino, `${tapa.id}-g.webp`)).resize(1200, 630, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 80 }).toFile(path.join(destino, `${tapa.id}-og.jpg`));

  const album = {
    slug, titulo, barrio, fecha, descripcion, portada: tapa.id,
    fotos: fotos.map(({ id, w, h }) => ({ id, w, h })),
  };
  await writeFile(path.join(destino, 'album.json'), JSON.stringify(album, null, 2));
  return { album, destino, archivos };
}
