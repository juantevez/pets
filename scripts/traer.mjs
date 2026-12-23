// Deja contenido/ igual a web/ en S4. Lo corre Amplify antes de cada build.
import { mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CONTENIDO } from '../lib/fotos.mjs';
import { crearS4, enParalelo } from '../lib/s4.mjs';

const s4 = crearS4();
const remotos = await s4.listar('web/').catch((e) => {
  // Error legible en el log de Amplify, sin mostrar las claves
  const v = (n) => JSON.stringify(process.env[n]);
  console.error(`No se pudo leer S4: ${e.$metadata?.httpStatusCode ?? 'sin respuesta'} ${e.name}: ${e.message}`);
  console.error(`  S4_ENDPOINT=${v('S4_ENDPOINT')} S4_REGION=${v('S4_REGION')} S4_BUCKET=${v('S4_BUCKET')}`);
  console.error(`  S4_ACCESS_KEY: ${process.env.S4_ACCESS_KEY.length} caracteres, S4_SECRET_KEY: ${process.env.S4_SECRET_KEY.length} caracteres`);
  process.exit(1);
});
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
