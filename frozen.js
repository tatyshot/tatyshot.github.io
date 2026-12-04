// The hero is a frozen screen: drag on it for a selection and its size in physical pixels, as in the
// app. Decoration only, so a mouse or pen gets it and touch keeps scrolling. Each change goes out as a
// frozen-select event (CSS pixels, or null once it is gone), so the stopped time in gl.js clears inside it.
const hero = document.querySelector('.hero');

if (hero && matchMedia('(pointer: fine)').matches) {
  const drag = document.createElement('div');
  const size = document.createElement('span');
  drag.className = 'drag';
  drag.hidden = true;
  drag.setAttribute('aria-hidden', 'true');
  drag.append(size);
  hero.append(drag);
  hero.classList.add('live');

  let start = null;
  const tell = (detail) => hero.dispatchEvent(new CustomEvent('frozen-select', { detail }));
  const at = (e) => {
    const r = hero.getBoundingClientRect();
    return { x: Math.min(Math.max(e.clientX - r.left, 0), r.width), y: Math.min(Math.max(e.clientY - r.top, 0), r.height) };
  };
  const draw = (e) => {
    const p = at(e);
    const w = Math.abs(p.x - start.x);
    const h = Math.abs(p.y - start.y);
    Object.assign(drag.style, { left: `${Math.min(p.x, start.x)}px`, top: `${Math.min(p.y, start.y)}px`, width: `${w}px`, height: `${h}px` });
    size.textContent = `${Math.round(w * devicePixelRatio)} × ${Math.round(h * devicePixelRatio)}`;
    drag.hidden = w < 3 && h < 3;
    tell(drag.hidden ? null : { x: Math.min(p.x, start.x), y: Math.min(p.y, start.y), w, h });
  };

  hero.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    e.preventDefault();
    start = at(e);
    hero.setPointerCapture(e.pointerId);
    draw(e);
  });
  hero.addEventListener('pointermove', (e) => { if (start) draw(e); });
  hero.addEventListener('pointerup', () => { start = null; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { drag.hidden = true; tell(null); } });
}
