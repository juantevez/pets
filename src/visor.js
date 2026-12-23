// Visor de fotos. Sin JS, cada foto sigue siendo un enlace a la imagen grande.
const visor = document.querySelector('dialog.visor');
const fotos = [...document.querySelectorAll('[data-foto]')];
const img = visor.querySelector('img');
const cuenta = visor.querySelector('[data-cuenta]');
let actual = 0;

function mostrar(i) {
  actual = (i + fotos.length) % fotos.length;
  img.src = fotos[actual].href;
  img.alt = fotos[actual].querySelector('img').alt;
  cuenta.textContent = `${actual + 1} de ${fotos.length}`;
  new Image().src = fotos[(actual + 1) % fotos.length].href;
}

fotos.forEach((a, i) => a.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  mostrar(i);
  visor.showModal();
}));
visor.querySelector('[data-anterior]').addEventListener('click', () => mostrar(actual - 1));
visor.querySelector('[data-siguiente]').addEventListener('click', () => mostrar(actual + 1));
visor.querySelector('[data-cerrar]').addEventListener('click', () => visor.close());
visor.addEventListener('close', () => fotos[actual].focus());
visor.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(actual - 1);
  if (e.key === 'ArrowRight') mostrar(actual + 1);
});
let x0 = null;
img.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
img.addEventListener('touchend', (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
});
