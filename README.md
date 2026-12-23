# Mascotas urbanas

Portfolio estático: HTML + Tailwind, álbumes en MEGA S4, publicado en AWS Amplify.

## Cómo funciona

1. `npm run album` procesa una carpeta de fotos en tu máquina (versiones WebP de 1000 y 2000 px, sin metadatos ni GPS) y las sube a `web/<álbum>/` en S4.
2. Amplify corre `npm run traer`, que baja `web/` desde S4, y `npm run build`, que genera el HTML.
3. El CDN de Amplify sirve las fotos. El bucket queda privado y las claves nunca llegan al navegador.

## Ver el sitio en tu máquina (Node 20.12 o superior)

    npm install
    npm run demo
    npm run ver        # http://localhost:4321

Para probar con fotos tuyas sin subir nada, agregá `--local` al comando de álbum.
Para sacar la demo: `rm -rf contenido/demo-*`.

## Configurar

- `sitio.json`: WhatsApp (549 + área + número, solo dígitos), Instagram (usuario sin @) y URL final.
- MEGA S4: creá un bucket privado y dos claves, una de lectura y escritura para tu máquina y otra de solo lectura para Amplify.
- `cp .env.example .env` y completalo con la clave de tu máquina. El endpoint exacto está en el panel de S4.

## Subir un álbum

    npm run album -- ./fotos/luna --titulo Luna --barrio "Villa Crespo"

| Opción | Para qué |
|---|---|
| `--portada IMG_12.jpg` | Elegir la tapa (por defecto, la primera foto) |
| `--fecha 2026-12-23` | Ordenar álbumes: el más nuevo va a la portada del sitio |
| `--descripcion "..."` | Texto debajo del título |
| `--slug luna-2` | Otra dirección, si ya hay un álbum con ese nombre |
| `--originales` | Guardar también los originales en `originales/`, fuera del sitio |

Repetir el comando con el mismo título reemplaza el álbum.
Para quitarlo del sitio: `npm run album -- --borrar luna`.

## Desplegar en Amplify

1. Subí el proyecto a GitHub. Las fotos y `.env` están excluidos.
2. En Amplify Hosting, conectá el repositorio. Toma `amplify.yml` solo.
3. Cargá `S4_ENDPOINT`, `S4_REGION`, `S4_BUCKET`, `S4_ACCESS_KEY` y `S4_SECRET_KEY` (la de solo lectura) como variables de entorno.
4. Creá un webhook de build y pegá su URL en `AMPLIFY_WEBHOOK` de tu `.env`. Cada subida republica el sitio.
