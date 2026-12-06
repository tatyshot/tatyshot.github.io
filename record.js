// The Record chapter's picture played as the recording it shows. Two frames of the same recording, shot by
// screenshots/shoot.js: the one it starts from (the switch off, nothing drawn) and the finished one. Over the first,
// the pointer turns the switch on and draws the ellipse, the arrow and the words with the real tools, each mark cut
// from the finished frame as the tool lays it down; the side bar lights the tool in use, the bar's clock counts, and
// each press leaves the recorder's gold ring (record.rs paint_ring). show(t) draws the moment t seconds in, so the
// scroll can play it either way. Only where motion.js runs; without it the finished frame stands still.

export const LENGTH = 24;

// Places in the frames' 2560 × 1440 pixels (a 1280 × 720 screen at 200 %), measured from 08-record-*.png against
// 08-record-base-*.png. The words differ in width by language; everything else lies where it does in both.
const WORDS = { en: 1100, uk: 1070 };
const WORDS_END = 1430;
const RING = { cx: 1698, cy: 258, rx: 86, ry: 54, from: [1612, 204], to: [1784, 312] };
const ARROW = { from: 1456, to: 1600, y: 258, head: 1548 };
const SAVE = [1610, 779];
const BAR = 'rgb(31,34,40)';

// When each thing happens, in seconds: presses (each rings), the drags, the typing, the side bar's tool.
const PRESSES = [3.2, 6, 10.4, 14.4, 21.6];
const SWITCH = 3.2;
const ELLIPSE = [6, 8];
const DRAW_ARROW = [10.4, 12.2];
const TYPE = [15, 18.6];
const TOOLS = { ellipse: 5, arrow: 9.4, text: 13.6 };
const UNDO = 8;
const RING_LIFE = 0.6;

const svgNS = 'http://www.w3.org/2000/svg';
const clamp = (v) => Math.min(1, Math.max(0, v));
const two = (n) => String(Math.floor(n)).padStart(2, '0');

/** The film over `figure`'s picture, or null when it has none; show(t) draws second t, remove() takes it away. */
export function recording(figure, lang) {
  const img = figure.querySelector(':scope > img');
  if (!img) return null;
  const words = WORDS[lang] ?? WORDS.en;
  const { gsap } = window;
  const move = gsap.parseEase('power2.inOut');
  const drag = gsap.parseEase('power1.inOut');

  // Where the pointer is, by key: [second, x, y, ease of the way there]. It holds between keys.
  const path = [
    [0, 1180, 560], [0.6, 1180, 560, move], [2.8, RING.cx, RING.cy, move], [3.4, RING.cx, RING.cy, move],
    [5.4, ...RING.from, move], [ELLIPSE[0], ...RING.from, move], [ELLIPSE[1], ...RING.to, drag], [8.6, ...RING.to, drag],
    [10, ARROW.from, ARROW.y, move], [DRAW_ARROW[0], ARROW.from, ARROW.y, move], [DRAW_ARROW[1], ARROW.to, ARROW.y, drag], [12.8, ARROW.to, ARROW.y, drag],
    [14, words + 4, 222, move], [14.4, words + 4, 222, move], [14.9, words - 24, 300, move], [18.8, words - 24, 300, move],
    [21, ...SAVE, move], [LENGTH, ...SAVE, move],
  ];
  const pointerAt = (t) => {
    let i = 1;
    while (i < path.length - 1 && path[i][0] < t) i++;
    const [t0, x0, y0] = path[i - 1], [t1, x1, y1, ease] = path[i];
    const k = ease(clamp((t - t0) / (t1 - t0 || 1)));
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  };

  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'film');
  svg.setAttribute('viewBox', '0 0 2560 1440');
  svg.setAttribute('aria-hidden', 'true');
  const pic = (id, extra = '') => `<image class="${id}" width="2560" height="1440" ${extra}/>`;
  svg.innerHTML = `
    <defs>
      <clipPath id="rec-switch"><rect x="1642" y="226" width="112" height="64" rx="32"/></clipPath>
      <mask id="rec-band" maskUnits="userSpaceOnUse" x="0" y="0" width="2560" height="1440"><ellipse cx="${RING.cx}" cy="${RING.cy}" rx="${RING.rx}" ry="${RING.ry}" fill="none" stroke="#fff" stroke-width="28"/></mask>
      <clipPath id="rec-shaft"><rect class="shaft" x="1440" y="242" width="0" height="30"/></clipPath>
      <clipPath id="rec-head"><rect x="1546" y="226" width="66" height="62"/></clipPath>
      <clipPath id="rec-words"><rect class="typed" x="${words}" y="218" width="0" height="66"/></clipPath>
      <clipPath id="rec-select"><rect x="2128" y="104" width="72" height="72"/></clipPath>
      <clipPath id="rec-shape"><rect x="2128" y="260" width="72" height="72"/></clipPath>
      <clipPath id="rec-shape-icon"><rect x="2136" y="268" width="56" height="56"/></clipPath>
      <clipPath id="rec-arrow-icon"><rect x="2136" y="336" width="56" height="56"/></clipPath>
      <clipPath id="rec-text-tool"><rect x="2128" y="392" width="80" height="76"/></clipPath>
      <clipPath id="rec-undo"><rect x="1828" y="900" width="40" height="32"/></clipPath>
      <filter id="rec-lit" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.1216  0 0 0 0 0.1333  0 0 0 0 0.157  0.413 0.413 0.413 0 -0.165"/></filter>
    </defs>
    ${pic('base')}
    ${pic('marked switch', 'clip-path="url(#rec-switch)"')}
    <g class="ring">${pic('marked', 'mask="url(#rec-band)"')}</g>
    ${pic('marked', 'clip-path="url(#rec-shaft)"')}
    <g class="head">${pic('marked', 'clip-path="url(#rec-head)"')}</g>
    ${pic('marked', 'clip-path="url(#rec-words)"')}
    ${pic('marked select', 'clip-path="url(#rec-select)"')}
    ${pic('marked shape', 'clip-path="url(#rec-shape)"')}
    <g class="lit-ellipse"><rect x="2132" y="264" width="64" height="64" rx="4" fill="#ffd700"/>${pic('marked', 'clip-path="url(#rec-shape-icon)" filter="url(#rec-lit)"')}</g>
    <g class="lit-arrow"><rect x="2132" y="332" width="64" height="64" rx="4" fill="#ffd700"/>${pic('marked', 'clip-path="url(#rec-arrow-icon)" filter="url(#rec-lit)"')}</g>
    ${pic('marked text-tool', 'clip-path="url(#rec-text-tool)"')}
    ${pic('marked undo', 'clip-path="url(#rec-undo)"')}
    <rect x="830" y="902" width="74" height="32" fill="${BAR}"/>
    <text class="clock" x="837" y="927.5" font-family="Segoe UI, system-ui, sans-serif" font-size="26" fill="rgb(238,241,244)" textLength="58" lengthAdjust="spacingAndGlyphs">00:00</text>
    ${PRESSES.map(() => '<circle class="press" fill="none" stroke="#ffd700" r="0" opacity="0"/>').join('')}
    <path class="pointer" d="M0 0V16L4 12.5L6.6 18.4L9.2 17.3L6.6 11.5H11.5Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/>`;
  img.after(svg);

  const one = (selector) => svg.querySelector(selector);
  const [switchOn, ring, shaft, head, typed, select, shape, litEllipse, litArrow, textTool, undo, clock, pointer] =
    ['.switch', '.ring', '.shaft', '.head', '.typed', '.select', '.shape', '.lit-ellipse', '.lit-arrow', '.text-tool', '.undo', '.clock', '.pointer'].map(one);
  const presses = [...svg.querySelectorAll('.press')];
  const shown = (el, on) => el.setAttribute('opacity', on ? 1 : 0);

  // The two frames at the width the page chose for the picture; the film shows once both are in.
  const source = () => {
    const finished = img.currentSrc || img.src;
    const start = finished.replace('/08-record-', '/08-record-base-');
    let waiting = 2;
    const loaded = () => (--waiting || svg.classList.add('on'));
    svg.querySelectorAll('image').forEach((el) => el.setAttribute('href', el.classList.contains('base') ? start : finished));
    for (const url of [start, finished]) {
      const probe = new Image();
      probe.onload = loaded;
      probe.src = url;
    }
  };
  if (img.complete && img.naturalWidth) source();
  else img.addEventListener('load', source, { once: true });

  // The pointer and the rings keep about the size they have on a real screen, but never shrink past legible.
  let scale = 2;
  const measure = () => { scale = Math.max(2, (17 * 2560) / Math.max(figure.clientWidth, 1) / 18); };
  measure();
  addEventListener('resize', measure);

  const show = (t) => {
    switchOn.setAttribute('opacity', clamp((t - SWITCH) / 0.2));
    const p = Math.max(drag(clamp((t - ELLIPSE[0]) / (ELLIPSE[1] - ELLIPSE[0]))), 0.001);
    ring.setAttribute('transform', `translate(${RING.from[0] * (1 - p)} ${RING.from[1] * (1 - p)}) scale(${p})`);
    shown(ring, t > ELLIPSE[0]);
    const q = drag(clamp((t - DRAW_ARROW[0]) / (DRAW_ARROW[1] - DRAW_ARROW[0])));
    const behind = (ARROW.to - ARROW.from) * (1 - q);
    shaft.setAttribute('width', Math.max(0, ARROW.head - 1440 - behind));
    head.setAttribute('transform', `translate(${-behind} 0)`);
    shown(head, t > DRAW_ARROW[0]);
    // The words come a letter at a time; both languages' are twelve.
    typed.setAttribute('width', (Math.floor(clamp((t - TYPE[0]) / (TYPE[1] - TYPE[0])) * 12) / 12) * (WORDS_END - words));
    shown(select, t >= TOOLS.ellipse);
    shown(litEllipse, t >= TOOLS.ellipse && t < TOOLS.arrow);
    shown(shape, t >= TOOLS.arrow);
    shown(litArrow, t >= TOOLS.arrow && t < TOOLS.text);
    shown(textTool, t >= TOOLS.text);
    shown(undo, t >= UNDO);
    clock.textContent = `${two(t / 60)}:${two(t % 60)}`;
    const [x, y] = pointerAt(t);
    pointer.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
    PRESSES.forEach((at, i) => {
      const age = (t - at) / RING_LIFE;
      const live = age >= 0 && age <= 1;
      presses[i].setAttribute('opacity', live ? 1 - age : 0);
      if (!live) return;
      const [px, py] = pointerAt(at);
      presses[i].setAttribute('cx', px);
      presses[i].setAttribute('cy', py);
      presses[i].setAttribute('r', (8 + 14 * age) * scale);
      presses[i].setAttribute('stroke-width', 3 * scale);
    });
  };
  show(0);

  return {
    svg,
    show,
    remove: () => {
      removeEventListener('resize', measure);
      svg.remove();
    },
  };
}
