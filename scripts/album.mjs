// npm run album -- ./fotos/luna --titulo Luna --barrio "Villa Crespo"
import { readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { CONTENIDO, procesarAlbum, slugificar } from '../lib/fotos.mjs';
import { crearS4, enParalelo } from '../lib/s4.mjs';

const TIPOS = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.tif': 'image/tiff', '.tiff': 'image/tiff', '.json': 'application/json' };
const tipo = (f) => TIPOS[path.extname(f).toLowerCase()] ?? 'application/octet-stream';

const { values: o, positionals: [carpeta] } = parseArgs({
  allowPositionals: true,
  options: {
    titulo: { type: 'string' }, barrio: { type: 'string', default: '' }, fecha: { type: 'string' },
    descripcion: { type: 'string', default: '' }, portada: { type: 'string' }, slug: { type: 'string' },
    originales: { type: 'boolean', default: false }, local: { type: 'boolean', default: false },
    borrar: { type: 'string' },
  },
});

async function republicar() {
  if (!process.env.AMPLIFY_WEBHOOK) return console.log('Falta republicar: iniciá un build en Amplify o configurá AMPLIFY_WEBHOOK.');
  const r = await fetch(process.env.AMPLIFY_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  if (!r.ok) throw new Error(`El álbum se guardó, pero Amplify respondió ${r.status} al webhook`);
  console.log('Amplify está republicando el sitio.');
}

try {
  if (o.borrar) {
    const slug = slugificar(o.borrar);
    const s4 = crearS4();
    const objetos = await s4.listar(`web/${slug}/`);
    if (!objetos.length) throw new Error(`No existe el álbum "${slug}" en S4`);
    await enParalelo(objetos, 6, ({ clave }) => s4.borrar(clave));
    await rm(path.join(CONTENIDO, slug), { recursive: true, force: true });
    console.log(`Álbum "${slug}" quitado del sitio. Los originales, si los subiste, siguen en S4.`);
    await republicar();
  } else {
    if (!carpeta || !o.titulo) throw new Error('Uso: npm run album -- <carpeta> --titulo "Luna" [--barrio "Villa Crespo"] [--portada IMG_1.jpg] [--originales] [--local]');
    const fecha = o.fecha ?? new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error('La fecha va como AAAA-MM-DD');
    const slug = slugificar(o.slug ?? o.titulo);
    if (!slug) throw new Error('El título necesita al menos una letra o un número');
    const s4 = o.local ? null : crearS4();

    console.log(`Procesando ${carpeta} → ${slug}`);
    const { destino, archivos } = await procesarAlbum({ ...o, carpeta, slug, fecha });
    if (!s4) {
      console.log('Listo en local. Miralo con: npm run ver');
    } else {
      const prefijo = `web/${slug}/`;
      const viejos = await s4.listar(prefijo);
      const nuevos = (await readdir(destino)).filter((f) => f !== 'album.json');
      await enParalelo(nuevos, 6, async (f) => s4.subir(prefijo + f, await readFile(path.join(destino, f)), tipo(f)));
      // album.json va último: el álbum no aparece hasta que están todas las fotos
      await s4.subir(`${prefijo}album.json`, await readFile(path.join(destino, 'album.json')), tipo('.json'));
      const vigentes = new Set([...nuevos, 'album.json'].map((f) => prefijo + f));
      await enParalelo(viejos.filter((v) => !vigentes.has(v.clave)), 6, ({ clave }) => s4.borrar(clave));
      if (o.originales) {
        console.log('Subiendo originales (quedan privados)…');
        await enParalelo(archivos, 3, async (f) => s4.subir(`originales/${slug}/${f}`, await readFile(path.join(carpeta, f)), tipo(f)));
      }
      console.log(`Subido a S4: ${archivos.length} fotos.`);
      await republicar();
    }
  }
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}
