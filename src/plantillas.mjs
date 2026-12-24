export const esc = (t = '') => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const wa = (sitio, texto) => `https://wa.me/${sitio.whatsapp}?text=${encodeURIComponent(texto)}`;
const ruta = (a, id, t) => `/fotos/${a.slug}/${id}-${t}.webp`;
const nFotos = (a) => `${a.fotos.length} ${a.fotos.length === 1 ? 'foto' : 'fotos'}`;
const tapa = (a) => a.fotos.find((f) => f.id === a.portada) ?? a.fotos[0];
const donde = (a) => (a.barrio ? `${a.titulo} de ${a.barrio}` : a.titulo);
const chapa = (a, etiqueta = 'p') => `<${etiqueta} class="chapa"><b>${esc(a.titulo)}</b>${a.barrio ? `<span>${esc(a.barrio)}</span>` : ''}</${etiqueta}>`;

function foto(a, f, { alt, sizes, carga = 'lazy', clase = '' }) {
  const escala = Math.min(1, 1000 / Math.max(f.w, f.h));
  return `<img src="${ruta(a, f.id, 'm')}" srcset="${ruta(a, f.id, 'm')} ${Math.round(f.w * escala)}w, ${ruta(a, f.id, 'g')} ${f.w}w" sizes="${sizes}" width="${f.w}" height="${f.h}" alt="${esc(alt)}" ${carga === 'lazy' ? 'loading="lazy" decoding="async"' : 'fetchpriority="high" decoding="sync"'} class="${clase}">`;
}

function pagina({ sitio, titulo, descripcion, camino, og, cuerpo, script = '' }) {
  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${esc(sitio.url + camino)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${esc(sitio.url + camino)}">
${og ? `<meta property="og:image" content="${esc(sitio.url + og)}">` : ''}
<meta name="theme-color" content="#173a7a">
<link rel="icon" href="/icono.svg" type="image/svg+xml">
<link rel="preload" href="/fuentes/fredoka-one.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/estilos.css">
</head>
<body>
<header class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-8">
  <a href="/" class="inline-flex min-h-11 items-center font-titulo text-xl font-bold">${esc(sitio.nombre)}</a>
  <nav aria-label="Principal" class="flex gap-5">
    <a class="enlace no-underline hover:underline" href="/#servicios">Servicios</a>
    <a class="enlace no-underline hover:underline" href="/#albumes">Álbumes</a>
    <a class="enlace no-underline hover:underline" href="/#copias">Copias</a>
    <button type="button" data-contacto class="enlace cursor-pointer no-underline hover:underline">Contacto</button>
  </nav>
</header>
<main>${cuerpo}</main>
<dialog id="contacto" class="contacto" aria-labelledby="contacto-titulo">
  <form method="dialog" class="flex justify-end"><button class="cerrar" aria-label="Cerrar">✕</button></form>
  <h2 id="contacto-titulo" class="text-3xl sm:text-4xl">Contame de tu mascota</h2>
  <p class="mt-3 text-lg text-baldosa">Cómo se llama, en qué barrio pasea y qué día te queda bien.</p>
  <div class="mt-8 grid gap-3">
    <a class="boton justify-center" href="${esc(wa(sitio, '¡Hola! Quiero una sesión de fotos para mi mascota.'))}" target="_blank" rel="noopener">WhatsApp</a>
    ${sitio.instagram ? `<a class="boton justify-center bg-white hover:bg-cordon" href="https://www.instagram.com/${esc(sitio.instagram)}/" target="_blank" rel="noopener">Instagram</a>` : ''}
  </div>
</dialog>
<script>
  const d = document.getElementById('contacto');
  document.querySelector('[data-contacto]').addEventListener('click', () => d.showModal());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
</script>
${script}
</body>
</html>`;
}

export function inicio(sitio, albumes) {
  const [a] = albumes;
  const t = a && tapa(a);
  const c = sitio.collage;
  const servicios = sitio.servicios ?? [];
  const cuerpo = `
<section>
  <div class="border-b-[12px] border-cordon bg-asfalto">
    <img src="/collage-m.webp" srcset="/collage-m.webp 1000w, /collage-g.webp ${c.w}w" sizes="100vw" width="${c.w}" height="${c.h}" alt="Collage de retratos de perros y gatos" fetchpriority="high" class="mx-auto block h-auto w-full max-w-[1800px]">
  </div>
  <div class="mx-auto grid max-w-7xl gap-x-12 gap-y-5 px-4 py-10 sm:px-8 lg:grid-cols-[3fr_2fr] lg:items-end lg:py-14">
    <h1 class="text-5xl leading-[0.98] sm:text-7xl">Fotos profesionales de tu mascota, para tenerla siempre presente</h1>
    <p class="max-w-prose text-lg leading-relaxed text-gris">Con mi cámara réflex y cuatro lentes saco desde retratos bien de cerca hasta fotos en plena carrera. Voy a tu casa, a la vereda o a la plaza, donde tu perro o gato esté más cómodo, y llevo juguetes para sacar fotos divertidas. Si quieren, la familia sale en la foto también. Te quedan recuerdos para enmarcar en la pared o la mesa de luz, o para pegar en la puerta de la heladera.</p>
  </div>
</section>
${servicios.length ? `<section id="servicios" class="mx-auto max-w-7xl scroll-mt-4 px-4 py-12 sm:px-8">
  <h2 class="text-4xl">Servicios</h2>
  <ul class="mt-8 grid gap-5 md:grid-cols-3">
    ${servicios.map((s) => `<li class="servicio${s.destacado ? ' servicio-destacado' : ''}">
      ${s.destacado ? `<p class="servicio-etiqueta">${esc(s.destacado)}</p>` : ''}
      <h3 class="text-3xl">${esc(s.nombre)}</h3>
      <ul class="mt-4 grow space-y-2 text-lg">${s.detalle.map((d) => `<li class="flex gap-3"><span aria-hidden="true" class="text-chapa">●</span>${esc(d)}</li>`).join('')}</ul>
      <a class="boton mt-6 justify-center" href="${esc(wa(sitio, `¡Hola! Quiero consultar por el servicio "${s.nombre}" (${s.detalle.join(', ').toLowerCase()}). Estoy en `))}" target="_blank" rel="noopener">Pedir presupuesto</a>
    </li>`).join('\n')}
  </ul>
  <p class="mt-6 max-w-prose text-lg text-gris">El precio depende de la zona: no es lo mismo una sesión a la vuelta de casa que en Capital. Escribime por WhatsApp, contame dónde están y te paso el presupuesto.</p>
</section>` : ''}
<section id="albumes" class="mx-auto max-w-7xl scroll-mt-4 px-4 py-12 sm:px-8">
  <h2 class="text-4xl">Álbumes</h2>
  ${albumes.length ? `<ul class="filas mt-8">
    ${albumes.map((x) => { const f = tapa(x); return `<li style="--r:${(f.w / f.h).toFixed(4)}"><a href="/album/${x.slug}/" class="group relative block">
      ${foto(x, f, { alt: donde(x), sizes: '(min-width: 64rem) 50vw, 100vw' })}
      <span class="absolute bottom-3 left-3 transition-transform group-hover:-translate-y-1 motion-reduce:transition-none">${chapa(x, 'span')}</span>
    </a><p class="mt-2 text-gris">${nFotos(x)}</p></li>`; }).join('\n')}
  </ul>` : '<p class="mt-6 text-lg text-gris">Los primeros álbumes se publican pronto.</p>'}
</section>
<section id="copias" class="mt-12 scroll-mt-4 bg-baldosa">
  <div class="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-8 lg:grid-cols-2 lg:items-center">
    <div>
      <h2 class="text-4xl sm:text-5xl">Del carrete a la pared</h2>
      <p class="mt-5 max-w-prose text-lg leading-relaxed">En el celular, una foto queda perdida entre miles. Una copia de 20×30 cm se mira todos los días. Acá las ves a la misma escala.</p>
      <a class="boton mt-8" href="${esc(wa(sitio, '¡Hola! Quiero consultar por una copia impresa de 20×30 cm.'))}">Consultar por una copia</a>
    </div>
    ${a ? (() => { const v = albumes.flatMap((x) => x.fotos.map((f) => ({ x, f }))).find(({ f }) => f.h > f.w) ?? { x: a, f: t }; const src = ruta(v.x, v.f.id, 'm'); return `<div class="mx-auto flex w-full max-w-md items-end justify-center gap-[10%]">
      <figure class="w-[21.3%]"><img src="${src}" alt="" loading="lazy" class="aspect-[7.1/14.7] w-full rounded-xl border-4 border-asfalto bg-asfalto object-contain"><figcaption class="mt-3">Celular</figcaption></figure>
      <figure class="w-[60%]"><img src="${src}" alt="${esc(donde(v.x))}" loading="lazy" class="aspect-[2/3] w-full border-[10px] border-white object-cover shadow-xl"><figcaption class="mt-3">Copia de 20×30 cm</figcaption></figure>
    </div>`; })() : ''}
  </div>
</section>`;
  return pagina({ sitio, titulo: `${sitio.nombre}: retratos de perros y gatos`, descripcion: 'Fotografía profesional de perros y gatos a domicilio, para guardar en familia: fotos digitales y copias impresas de 20×30 cm.', camino: '/', og: '/collage-og.jpg', cuerpo });
}

export function album(sitio, a, otro) {
  const cuerpo = `
<section class="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-8">
  <h1 class="chapa tracking-normal"><b class="text-4xl sm:text-5xl">${esc(a.titulo)}</b>${a.barrio ? `<span class="text-xl font-normal">${esc(a.barrio)}</span>` : ''}</h1>
  ${a.descripcion ? `<p class="mt-5 max-w-prose text-lg leading-relaxed text-gris">${esc(a.descripcion)}</p>` : ''}
  <ul class="filas mt-8">
    ${a.fotos.map((f, i) => `<li style="--r:${(f.w / f.h).toFixed(4)}"><a data-foto href="${ruta(a, f.id, 'g')}" class="block cursor-zoom-in">${foto(a, f, { alt: `${donde(a)}, foto ${i + 1}`, sizes: '(min-width: 64rem) 50vw, 100vw', carga: i < 2 ? 'ya' : 'lazy' })}</a></li>`).join('\n')}
  </ul>
  <p class="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
    <a class="boton" href="${esc(wa(sitio, `¡Hola! Vi el álbum de ${a.titulo} y quiero consultar por una copia.`))}">Pedir una copia de este álbum</a>
    ${otro ? `<a class="enlace" href="/album/${otro.slug}/">Ver el álbum de ${esc(otro.titulo)}</a>` : ''}
  </p>
</section>
<dialog class="visor" aria-label="Fotos de ${esc(a.titulo)}">
  <div class="flex h-full flex-col">
    <div class="flex items-center justify-between"><p data-cuenta class="px-4" aria-live="polite"></p><button data-cerrar>Cerrar</button></div>
    <img alt="" class="min-h-0 w-full flex-1 object-contain">
    <div class="flex justify-between sm:justify-center sm:gap-8"><button data-anterior>Anterior</button><button data-siguiente>Siguiente</button></div>
  </div>
</dialog>`;
  return pagina({ sitio, titulo: `${donde(a)} | ${sitio.nombre}`, descripcion: a.descripcion || `Álbum de ${donde(a)}: ${nFotos(a)}.`, camino: `/album/${a.slug}/`, og: `/fotos/${a.slug}/${a.portada}-og.jpg`, cuerpo, script: '<script type="module" src="/visor.js"></script>' });
}

export const noEncontrada = (sitio) => pagina({ sitio, titulo: `Página no encontrada | ${sitio.nombre}`, descripcion: '', camino: '/404.html', cuerpo: `<section class="mx-auto max-w-7xl px-4 py-24 sm:px-8"><h1 class="text-5xl">Esta página no existe</h1><p class="mt-5 text-lg">Puede que el álbum haya cambiado de nombre. <a class="enlace" href="/#albumes">Ver todos los álbumes</a></p></section>` });
