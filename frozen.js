// The hero is a frozen screen: drag on it for a selection and its size in physical pixels, as in the
// app, or click to take the part under the pointer, as the app's window snapping does. Letting go takes
// the shot: the crop lifts with a flash, flies to the corner and the app's Copied notice shows. Decoration
// only, so a mouse or pen gets it and touch keeps scrolling. Each change goes out as a frozen-select event
// (CSS pixels, or null once it is gone), so the stopped time in gl.js clears inside it, and each shot as
// frozen-shot, so time ticks once there. Before any press, the part a click would take is lit with its size, as
// the app lights the window under the pointer, and goes out as frozen-hover for gl.js's dim to follow.
const hero = document.querySelector('.hero');

// The parts of the hero screenshot a click takes, in the picture's own 0–1 coordinates: its heading,
// the three cards, the row under them, and the app's own selection, round them all.
const ZONES = [
  [0.159, 0.094, 0.522, 0.189],
  [0.159, 0.219, 0.378, 0.55], [0.391, 0.219, 0.609, 0.55], [0.622, 0.219, 0.841, 0.55],
  [0.322, 0.714, 0.495, 0.922], [0.505, 0.714, 0.669, 0.922], [0.678, 0.714, 0.841, 0.922],
  [0.148, 0.074, 0.852, 0.585],
];
const COPIED = { uk: 'Скопійовано', de: 'Kopiert', pl: 'Skopiowano' }[document.documentElement.lang.slice(0, 2)] ?? 'Copied';
const CHECK = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m4 10.5 4 4 8-9"/></svg>';

if (hero && matchMedia('(pointer: fine)').matches) {
  const img = hero.querySelector('.frozen');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const drag = document.createElement('div');
  const size = document.createElement('span');
  drag.className = 'drag';
  drag.hidden = true;
  drag.setAttribute('aria-hidden', 'true');
  drag.append(size);
  const lit = document.createElement('div');
  const litSize = document.createElement('span');
  lit.className = 'lit';
  lit.hidden = true;
  lit.setAttribute('aria-hidden', 'true');
  lit.append(litSize);
  hero.append(lit, drag);
  hero.classList.add('live');

  let start = null, rect = null;
  const tell = (detail) => hero.dispatchEvent(new CustomEvent('frozen-select', { detail }));
  const at = (e) => {
    const r = hero.getBoundingClientRect();
    return { x: Math.min(Math.max(e.clientX - r.left, 0), r.width), y: Math.min(Math.max(e.clientY - r.top, 0), r.height) };
  };
  // The picture as object-fit: cover lays it out in the hero.
  const cover = () => {
    const r = hero.getBoundingClientRect(), k = Math.max(r.width / 16, r.height / 9);
    return { x: (r.width - 16 * k) / 2, y: (r.height - 9 * k) / 2, w: 16 * k, h: 9 * k, hw: r.width, hh: r.height };
  };
  const place = (box) => {
    rect = box;
    Object.assign(drag.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
    size.textContent = `${Math.round(box.w * devicePixelRatio)} × ${Math.round(box.h * devicePixelRatio)}`;
    drag.hidden = box.w < 3 && box.h < 3;
    tell(drag.hidden ? null : box);
  };
  const draw = (e) => {
    const p = at(e);
    place({ x: Math.min(p.x, start.x), y: Math.min(p.y, start.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) });
  };

  /** The smallest zone under a point, in hero pixels, or the whole hero. */
  const zoneAt = (p) => {
    const c = cover();
    const boxes = ZONES.map(([x0, y0, x1, y1]) => ({ x: c.x + x0 * c.w, y: c.y + y0 * c.h, w: (x1 - x0) * c.w, h: (y1 - y0) * c.h }))
      .filter((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h)
      .sort((a, b) => a.w * a.h - b.w * b.h);
    return boxes[0] ?? { x: 0, y: 0, w: c.hw, h: c.hh };
  };

  /** Lights the zone under the pointer, or nothing when the pointer is on none of them. */
  let litBox = null;
  const light = (p) => {
    const box = p && zoneAt(p);
    const zone = box && box.w < hero.clientWidth ? box : null;
    if (zone?.x === litBox?.x && zone?.y === litBox?.y && zone?.w === litBox?.w) return;
    litBox = zone;
    lit.hidden = !zone;
    if (zone) {
      Object.assign(lit.style, { left: `${zone.x}px`, top: `${zone.y}px`, width: `${zone.w}px`, height: `${zone.h}px` });
      litSize.textContent = `${Math.round(zone.w * devicePixelRatio)} × ${Math.round(zone.h * devicePixelRatio)}`;
    }
    hero.dispatchEvent(new CustomEvent('frozen-hover', { detail: zone }));
  };

  /** The shot: a copy of the crop's pixels lifts with a flash and flies to the corner, where the notice shows. */
  const shoot = (box) => {
    hero.dispatchEvent(new CustomEvent('frozen-shot', { detail: box }));
    const c = cover();
    const W = Math.round(box.w * devicePixelRatio), H = Math.round(box.h * devicePixelRatio);
    const notice = document.createElement('p');
    notice.className = 'copied';
    notice.setAttribute('role', 'status');
    notice.innerHTML = `${CHECK}${COPIED}<span>${W} × ${H}</span>`;
    const shot = document.createElement('div');
    shot.className = 'taken';
    Object.assign(shot.style, {
      left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px`,
      backgroundImage: `url("${img.currentSrc || img.src}")`,
      backgroundSize: `${c.w}px ${c.h}px`, backgroundPosition: `${c.x - box.x}px ${c.y - box.y}px`,
    });
    hero.append(shot, notice);
    drag.hidden = true;
    tell(null);
    // The thumbnail lands bottom right, 240 px wide at most, the notice just above it.
    const k = Math.min(240 / box.w, 160 / box.h, 1);
    const tx = c.hw - 32 - box.w * k, ty = c.hh - 32 - box.h * k;
    Object.assign(notice.style, { right: '32px', bottom: `${44 + box.h * k}px` });
    if (still.matches) {
      notice.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2400, fill: 'both' }).finished.then(() => notice.remove());
      shot.remove();
      return;
    }
    const lift = 'translate(-0.75%, -1.5%) scale(1.015)';
    shot.animate([
      { transform: 'none', boxShadow: '0 0 0 rgb(0 0 0 / 0)' },
      { transform: lift, boxShadow: '0 40px 90px rgb(0 0 0 / 0.6)', offset: 0.22, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' },
      { transform: lift, boxShadow: '0 40px 90px rgb(0 0 0 / 0.6)', offset: 0.38, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' },
      { transform: `translate(${tx - box.x}px, ${ty - box.y}px) scale(${k})`, boxShadow: '0 18px 40px rgb(0 0 0 / 0.5)', offset: 0.62 },
      { transform: `translate(${tx - box.x}px, ${ty - box.y}px) scale(${k})`, opacity: 1, offset: 0.9 },
      { transform: `translate(${tx - box.x + 24}px, ${ty - box.y}px) scale(${k})`, opacity: 0 },
    ], { duration: 3000, fill: 'both' }).finished.then(() => shot.remove());
    notice.animate([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 0, transform: 'translateY(8px)', offset: 0.55 },
      { opacity: 1, transform: 'none', offset: 0.65 },
      { opacity: 1, transform: 'none', offset: 0.9 },
      { opacity: 0, transform: 'translateX(24px)' },
    ], { duration: 3000, fill: 'both', easing: 'ease-out' }).finished.then(() => notice.remove());
  };

  hero.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    e.preventDefault();
    drag.classList.remove('snap');
    start = at(e);
    light(null);
    hero.setPointerCapture(e.pointerId);
    draw(e);
  });
  hero.addEventListener('pointermove', (e) => {
    if (start) draw(e);
    else if (e.pointerType !== 'touch' && drag.hidden) light(e.target.closest('a, button') ? null : at(e));
  });
  hero.addEventListener('pointerleave', () => { if (!start) light(null); });
  hero.addEventListener('pointerup', () => {
    if (!start) return;
    const p = start;
    start = null;
    if (!drag.hidden) { shoot(rect); return; }
    // A click: the selection opens at the pointer and glides onto the zone, then the shot.
    place({ x: p.x, y: p.y, w: 3, h: 3 });
    drag.hidden = false;
    const zone = zoneAt(p);
    requestAnimationFrame(() => {
      drag.classList.add('snap');
      place(zone);
      setTimeout(() => { drag.classList.remove('snap'); shoot(zone); }, still.matches ? 0 : 320);
    });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { start = null; drag.hidden = true; tell(null); } });

  // Once, after the intro, if the pointer has not found the hero yet: the three cards light in turn, as they would
  // under it, so the trick shows itself. The first move of the pointer takes over.
  let found = false;
  hero.addEventListener('pointermove', () => { found = true; }, { once: true });
  const show = ([x0, y0, x1, y1]) => {
    const c = cover();
    light({ x: c.x + ((x0 + x1) / 2) * c.w, y: c.y + ((y0 + y1) / 2) * c.h });
  };
  [ZONES[1], ZONES[2], ZONES[3], null].forEach((zone, i) => setTimeout(() => {
    if (!found) zone ? show(zone) : light(null);
  }, (still.matches ? 600 : 2900) + i * 1100));
}
