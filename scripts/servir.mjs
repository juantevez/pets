import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { networkInterfaces } from 'node:os';
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
const raiz = path.resolve('dist');
const puerto = process.env.PORT ?? 4321;
createServer(async (req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = path.join(raiz, ruta);
  try {
    if (!archivo.startsWith(raiz)) throw 0;
    const d = await readFile(archivo);
    res.writeHead(200, { 'Content-Type': T[path.extname(archivo)] ?? 'application/octet-stream' }).end(d);
  } catch {
    res.writeHead(404, { 'Content-Type': T['.html'] }).end(await readFile(path.join(raiz, '404.html')));
  }
}).listen(puerto, '0.0.0.0', () => {
  console.log(`En esta compu:  http://localhost:${puerto}`);
  // IPv4 de la red local (se saltean las interfaces virtuales, como virbr0 o docker)
  for (const [nombre, ips] of Object.entries(networkInterfaces()))
    for (const ip of ips) if (ip.family === 'IPv4' && !ip.internal && !/^(virbr|docker|br-|veth)/.test(nombre)) console.log(`En la red (${nombre}): http://${ip.address}:${puerto}`);
});
