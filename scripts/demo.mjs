// Álbumes de muestra con ilustraciones, para ver el sitio antes de tener fotos.
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { procesarAlbum } from '../lib/fotos.mjs';

function dibujo({ w, h, fondo, piso, pelo, oreja, tipo, x = 0.5, r = 0.3, mira = 0 }) {
  const R = Math.min(w, h) * r, cx = w * x, cy = h - R * 1.05, e = R * 0.4, m = mira * R * 0.05;
  const orejas = tipo === 'gato'
    ? [-1, 1].map((s) => `<path d="M${cx + s * R * 0.93} ${cy - R * 0.3} L${cx + s * R * 0.86} ${cy - R * 1.5} L${cx + s * R * 0.12} ${cy - R * 0.92}Z" fill="${pelo}"/><path d="M${cx + s * R * 0.78} ${cy - R * 0.6} L${cx + s * R * 0.76} ${cy - R * 1.22} L${cx + s * R * 0.36} ${cy - R * 0.88}Z" fill="${oreja}"/>`).join('')
    : [-1, 1].map((s) => `<ellipse cx="${cx + s * R * 0.98}" cy="${cy - R * 0.1}" rx="${R * 0.32}" ry="${R * 0.78}" fill="${oreja}" transform="rotate(${s * -14} ${cx + s * R * 0.98} ${cy - R * 0.6})"/>`).join('');
  const ojos = [-1, 1].map((s) => `<circle cx="${cx + s * e}" cy="${cy - R * 0.2}" r="${R * 0.12}" fill="#16211f"/><circle cx="${cx + s * e + m + R * 0.03}" cy="${cy - R * 0.24}" r="${R * 0.035}" fill="#fff"/>`).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${fondo}"/><rect y="${h * 0.8}" width="${w}" height="${h * 0.2}" fill="${piso}"/>
  <ellipse cx="${cx}" cy="${h + R * 0.55}" rx="${R * 1.25}" ry="${R * 1.1}" fill="${pelo}"/>${tipo === 'gato' ? orejas : ''}<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.95}" fill="${pelo}"/>${tipo === 'gato' ? '' : orejas}
  <ellipse cx="${cx}" cy="${cy + R * 0.34}" rx="${R * 0.46}" ry="${R * 0.36}" fill="#fff" opacity=".88"/>${ojos}
  <path d="M${cx - R * 0.13} ${cy + R * 0.12} h${R * 0.26} l${-R * 0.13} ${R * 0.15}Z" fill="#16211f" stroke="#16211f" stroke-width="${R * 0.05}" stroke-linejoin="round"/>
  <path d="M${cx} ${cy + R * 0.27} v${R * 0.1} m${-R * 0.18} ${R * 0.02} q${R * 0.09} ${R * 0.11} ${R * 0.18} 0 q${R * 0.09} ${R * 0.11} ${R * 0.18} 0" fill="none" stroke="#16211f" stroke-width="${R * 0.045}" stroke-linecap="round"/></svg>`);
}

const V = [1600, 2400], H = [2400, 1600];
const albumes = [
  { titulo: 'Luna', barrio: 'Villa Crespo', fecha: '2026-12-12', tipo: 'gato', pelo: '#3d4448', oreja: '#d99a94', c: [['#6fa3b8', '#527f92'], ['#e0b23c', '#b98f28'], ['#93a86b', '#738850']], f: [H, V, H, V, H] },
  { titulo: 'Rocco', barrio: 'San Telmo', fecha: '2026-11-28', tipo: 'perro', pelo: '#c98d4e', oreja: '#7d4f28', c: [['#3f6f8f', '#2f556f'], ['#b5533c', '#8d3d2b']], f: [V, H, V, H] },
  { titulo: 'Mate', barrio: 'Parque Chacabuco', fecha: '2026-11-15', tipo: 'perro', pelo: '#e9e2d4', oreja: '#5b4a3d', c: [['#5f8f63', '#47704b'], ['#d8a13a', '#b1812a']], f: [H, H, V] },
  { titulo: 'Olivia', barrio: 'Boedo', fecha: '2026-10-30', tipo: 'gato', pelo: '#d98a3d', oreja: '#f1c9b0', c: [['#7d6a9c', '#61507e'], ['#4f8f8a', '#3a706c']], f: [V, H, V, V] },
];
const tmp = await mkdtemp(path.join(os.tmpdir(), 'mascotas-'));
for (const a of albumes) {
  const carpeta = path.join(tmp, a.titulo);
  await mkdir(carpeta);
  for (const [i, [w, h]] of a.f.entries()) {
    const [fondo, piso] = a.c[i % a.c.length];
    await sharp(dibujo({ w, h, fondo, piso, ...a, x: [0.62, 0.45, 0.35, 0.55, 0.5][i], r: [0.36, 0.42, 0.28, 0.33, 0.45][i], mira: i % 2 ? 1 : -1 })).jpeg().toFile(path.join(carpeta, `${i + 1}.jpg`));
  }
  await procesarAlbum({ carpeta, slug: `demo-${a.titulo.toLowerCase()}`, titulo: a.titulo, barrio: a.barrio, fecha: a.fecha, descripcion: 'Álbum de muestra con ilustraciones. Lo reemplazan tus fotos.' });
}
await rm(tmp, { recursive: true });
