import { S3Client, ListObjectsV2Command, GetObjectCommand, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

try { process.loadEnvFile('.env'); } catch { /* en Amplify las variables ya vienen del entorno */ }

const requeridas = ['S4_ENDPOINT', 'S4_REGION', 'S4_BUCKET', 'S4_ACCESS_KEY', 'S4_SECRET_KEY'];

export function crearS4() {
  const faltan = requeridas.filter((v) => !process.env[v]);
  if (faltan.length) throw new Error(`Faltan variables de entorno: ${faltan.join(', ')} (ver .env.example)`);

  const Bucket = process.env.S4_BUCKET;
  const cliente = new S3Client({
    endpoint: process.env.S4_ENDPOINT,
    region: process.env.S4_REGION,
    forcePathStyle: true,
    credentials: { accessKeyId: process.env.S4_ACCESS_KEY, secretAccessKey: process.env.S4_SECRET_KEY },
    // S4 no implementa los checksums CRC32 que el SDK v3 agrega por defecto
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });

  return {
    async listar(prefijo) {
      const objetos = [];
      let token;
      do {
        const r = await cliente.send(new ListObjectsV2Command({ Bucket, Prefix: prefijo, ContinuationToken: token }));
        for (const o of r.Contents ?? []) objetos.push({ clave: o.Key, bytes: o.Size });
        token = r.IsTruncated ? r.NextContinuationToken : undefined;
      } while (token);
      return objetos;
    },
    async bajar(clave) {
      const r = await cliente.send(new GetObjectCommand({ Bucket, Key: clave }));
      return Buffer.from(await r.Body.transformToByteArray());
    },
    subir: (clave, cuerpo, tipo) =>
      cliente.send(new PutObjectCommand({ Bucket, Key: clave, Body: cuerpo, ContentType: tipo })),
    borrar: (clave) => cliente.send(new DeleteObjectCommand({ Bucket, Key: clave })),
  };
}

/** Ejecuta fn sobre cada item con un máximo de n en paralelo. */
export async function enParalelo(items, n, fn) {
  const cola = [...items];
  await Promise.all(Array.from({ length: n }, async () => {
    while (cola.length) await fn(cola.shift());
  }));
}
