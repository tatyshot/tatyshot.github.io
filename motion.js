// Scroll motion for the home page: GSAP's ScrollSmoother, and ScrollTrigger playing each chapter as it
// arrives. Only with motion allowed; otherwise, and without JavaScript, the page stands still in its
// final state. The light chapters' dim, the shield's scan and each screenshot's selection are drawn in
// style.css under .motion and driven here through custom properties and inline styles. The WebGL scenes
// (gl.js: the hero's stopped time, the shield's pass, the floating pins) and the recording that plays in the
// Record chapter (record.js) start here too, so they share its rules.
import { freeze, hide, pins } from './gl.js';
import { LENGTH, recording } from './record.js';

const { gsap, ScrollTrigger, ScrollSmoother } = window;

if (gsap && document.documentElement.classList.contains('home')) {
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
  const mm = gsap.matchMedia();

  // One context for both, so a change in either rebuilds the whole page's motion cleanly.
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 64rem)' }, ({ conditions }) => {
    if (!conditions.motion) return undefined;
    const root = document.documentElement;
    root.classList.add('motion');

    // ScrollSmoother needs the page inside a wrapper and a content box; built here so the markup, and
    // the page without JavaScript, stay plain.
    const wrapper = document.createElement('div');
    const content = document.createElement('div');
    wrapper.id = 'smooth-wrapper';
    content.id = 'smooth-content';
    // The boot, the header, the rail and the skip link stay outside: inside the transformed content their
    // position: fixed would scroll with the page, and moving the boot would restart its animation.
    content.append(...[...document.body.childNodes].filter((n) => !n.matches?.('.boot, .bar, .rail, .skip')));
    wrapper.append(content);
    document.body.append(wrapper);
    // Light enough that the page still follows the wheel, so reading and Ctrl+F don't wait on it.
    const smoother = ScrollSmoother.create({ wrapper, content, smooth: 0.7, smoothTouch: false });

    // In-page links glide instead of jumping; the transformed page would make a native jump land wrong.
    const go = (hash, smooth = true) => {
      const target = hash.length > 1 && document.getElementById(hash.slice(1));
      if (target) smoother.scrollTo(target, smooth, 'top top');
    };
    const onClick = (e) => {
      const link = e.target.closest('a[href^="#"]');
      // The skip link is used at the top, where the native jump lands right and moves the keyboard's focus too.
      if (!link || link.classList.contains('skip')) return;
      e.preventDefault();
      history.replaceState(null, '', link.hash);
      go(link.hash);
    };
    document.addEventListener('click', onClick);
    if (location.hash) requestAnimationFrame(() => go(location.hash, false));

    // WebGL where it comes up; each scene is null where it does not, and the picture under it shows.
    const lang = document.documentElement.lang.startsWith('uk') ? 'uk' : 'en';
    const hero = document.querySelector('.hero');
    const leak = document.querySelector('#hide .shot:not(.scan)');
    const stack = conditions.wide && document.querySelector('#pin .stack');
    const shield = leak && hide(leak, lang);
    const floating = stack && pins(stack, lang);
    if (floating) stack.classList.add('gl');
    const scenes = [hero && freeze(hero), shield, floating];
    // Built before the screenshots' selections, which open it with the picture under it.
    const rec = document.querySelector('.rec');
    const film = rec && recording(rec.querySelector('.shot'), lang);

    // The shield crosses the leaky chat as it comes up, the scroll moving its line, and is done by the time the chat
    // is in the middle of the screen: there the arrow's "Safe to send!" must already be true.
    if (shield) {
      const pass = { scan: -0.05 };
      gsap.to(pass, { scan: 1.08, ease: 'none', onUpdate: () => shield.set(pass.scan), scrollTrigger: { trigger: leak, start: 'top 75%', end: 'center 50%', scrub: true } });
    }

    // The hero: the frozen screen drifts and the words lift away as the page scrolls on.
    gsap.to('.frozen, .still', { yPercent: 10, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-text', { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

    // A light chapter arrives dimmed, as the desktop does under the overlay, and the dim lifts before its words are read.
    for (const light of document.querySelectorAll('.light')) {
      gsap.fromTo(light, { '--dim': 0.85 }, { '--dim': 0, ease: 'none', scrollTrigger: { trigger: light, start: 'top bottom', end: 'top 70%', scrub: true } });
    }

    // Headings, leads and the smaller pieces rise in as they come into view.
    const rise = (targets, trigger, extra = {}) => gsap.from(targets, {
      y: 56, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09,
      scrollTrigger: { trigger, start: 'top 82%', toggleActions: 'play none none reverse' }, ...extra,
    });
    for (const head of document.querySelectorAll('.head')) rise(head.children, head);
    for (const moves of document.querySelectorAll('.moves')) rise(moves.children, moves, { stagger: 0.15 });
    for (const text of document.querySelectorAll('.split .text, .everything > h3, .more, .agents, .rec .facts, .closing .text > *')) rise(text, text);
    ScrollTrigger.batch('.features li', {
      start: 'top 90%',
      onEnter: (items) => gsap.from(items, { x: -16, opacity: 0, duration: 0.6, stagger: 0.04, ease: 'power2.out' }),
    });

    // Each screenshot is captured as it scrolls in: a selection drags open over it, its size counting
    // up as in the app, and the picture shows inside it; the marching ants go once it is full size. It is
    // whole by the time it reaches the upper part of the screen; on a narrower one, where it would only get
    // there near the top, it plays once as it arrives.
    for (const img of document.querySelectorAll('.shot > img, .stack:not(.gl) .front img')) {
      const figure = img.closest('figure');
      // The shield pass's picture of before, and the recording's film, are captured with the one they lie on.
      const layers = [img, ...figure.querySelectorAll('.before img, canvas, .film')];
      const grab = document.createElement('span');
      const size = document.createElement('b');
      grab.className = 'grab';
      grab.setAttribute('aria-hidden', 'true');
      grab.append(size);
      figure.append(grab);
      const [w, h] = [Number(img.getAttribute('width')), Number(img.getAttribute('height'))];
      const box = { inset: 32 };
      const draw = () => {
        const i = box.inset;
        for (const layer of layers) {
          layer.style.clipPath = `inset(${i}% ${i * 1.2}% ${i}% ${i * 1.2}%)`;
          // The selection outlines it meanwhile; a picture's own border, clipped, leaves a hairline at its edge in some GPU rasters.
          if (layer instanceof HTMLImageElement) layer.style.borderColor = i < 0.5 ? '' : 'transparent';
        }
        Object.assign(grab.style, { top: `${i}%`, bottom: `${i}%`, left: `${i * 1.2}%`, right: `${i * 1.2}%`, opacity: i < 0.5 ? 0 : 1 });
        size.textContent = `${Math.round(w * (1 - i * 2.4 / 100))} × ${Math.round(h * (1 - i * 2 / 100))}`;
      };
      draw();
      if (conditions.wide) gsap.to(box, { inset: 0, ease: 'power2.inOut', onUpdate: draw, scrollTrigger: { trigger: figure, start: 'top 88%', end: 'top 60%', scrub: 0.6 } });
      else gsap.to(box, { inset: 0, duration: 0.8, ease: 'power2.out', onUpdate: draw, scrollTrigger: { trigger: figure, start: 'top 85%', once: true } });
    }

    // Pins at two depths: the one behind drifts slower than the page.
    for (const back of document.querySelectorAll('.stack:not(.gl) .back')) {
      gsap.fromTo(back, { y: 70 }, { y: -70, ease: 'none', scrollTrigger: { trigger: back.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    // The shield passes over the record once it has been captured whole, so it is first seen as it was, and is done
    // while it is still in view: behind the line every value is hidden.
    for (const scan of document.querySelectorAll('.scan')) {
      gsap.fromTo(scan, { '--scan': '0%' }, { '--scan': '100%', ease: 'none', scrollTrigger: { trigger: scan, start: 'top 60%', end: 'center 35%', scrub: true } });
    }

    // The recording plays while the page holds it in the middle of the screen, the scroll its playhead: the film,
    // the timeline under it and its clock. Refreshed first, so the triggers below it count the scroll it holds.
    const clock = document.querySelector('.timeline span');
    const track = document.querySelector('.track i');
    if (rec && track) {
      const play = { t: 0 };
      const show = () => {
        film?.show(play.t);
        track.style.width = `${(play.t / LENGTH) * 100}%`;
        if (clock) clock.textContent = `00:${String(Math.floor(play.t)).padStart(2, '0')}`;
      };
      show();
      gsap.to(play, {
        t: LENGTH, ease: 'none', onUpdate: show,
        scrollTrigger: { trigger: rec, start: 'center center', end: () => `+=${Math.round(innerHeight * 1.4)}`, pin: true, scrub: 0.5, refreshPriority: 1, invalidateOnRefresh: true },
      });
    }

    // The guide's steps are dealt in order, as they were recorded.
    const deck = document.querySelector('.deck');
    if (deck) {
      gsap.timeline({ scrollTrigger: { trigger: deck, start: 'top 85%', end: 'top 35%', scrub: 0.8 } })
        .from(deck.querySelectorAll('.step'), { y: -60, opacity: 0, rotation: (i) => (i % 2 ? 2 : -2), stagger: 0.25, ease: 'power2.out' });
    }

    return () => {
      document.removeEventListener('click', onClick);
      for (const s of scenes) s?.kill();
      film?.remove();
      stack?.classList.remove('gl');
      smoother.kill();
      document.body.append(...content.childNodes);
      wrapper.remove();
      for (const grab of document.querySelectorAll('.grab')) grab.remove();
      for (const img of document.querySelectorAll('.shot img, .stack .front img')) Object.assign(img.style, { clipPath: '', borderColor: '' });
      root.classList.remove('motion');
    };
  });
}
