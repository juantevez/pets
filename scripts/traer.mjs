// Deja contenido/ igual a web/ en S4. Lo corre Amplify antes de cada build.
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CONTENIDO } from '../lib/fotos.mjs';
import { crearS4, enParalelo } from '../lib/s4.mjs';

const s4 = crearS4();
const remotos = await s4.listar('web/');
const vigentes = new Set();
let bajados = 0;

await enParalelo(remotos, 8, async ({ clave, bytes }) => {
  const destino = path.resolve(CONTENIDO, clave.slice('web/'.length));
  if (clave.endsWith('/') || !destino.startsWith(path.resolve(CONTENIDO) + path.sep)) return;
  vigentes.add(destino);
  // Las fotos llevan hash en el nombre: si ya está con el mismo tamaño, no cambió
  const local = await stat(destino).catch(() => null);
  if (local?.size === bytes && !clave.endsWith('.json')) return;
  const datos = await s4.bajar(clave);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, datos);
  bajados++;
});

await mkdir(CONTENIDO, { recursive: true });
for (const e of await readdir(CONTENIDO, { recursive: true, withFileTypes: true })) {
  const ruta = path.resolve(e.parentPath, e.name);
  if (e.isFile() && !vigentes.has(ruta)) await rm(ruta);
}
console.log(`S4: ${vigentes.size} archivos, ${bajados} descargados.`);
