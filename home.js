// The home page's own: the header that comes back on the way up, the one chapter rail, and on a phone, a way to
// send the page to the PC the app is for. The header and the rail stand outside ScrollSmoother's moving page
// (motion.js), so they work the same with motion and without it.
const root = document.documentElement;
const bar = document.querySelector('.bar');
const hero = document.querySelector('.hero');
const rail = document.querySelector('.rail');

// The header: over the hero it stays; past it, it goes while the page goes down and is back the moment it goes up,
// so the Store is never more than a flick away. An open language list keeps it.
if (bar && hero) {
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    bar.classList.toggle('away', y > last && y > hero.offsetHeight * 0.6 && !bar.querySelector('.pick[open]'));
    last = y;
  }, { passive: true });
}

// The rail: shown while a chapter crosses the line of the rail's foot, which is then the current one. That line,
// not the screen's middle, so the rail is gone before the closing's words come up under it. IntersectionObserver
// sees the smoother's transforms; the line is in pixels, so a resize draws it again.
if (rail) {
  const chapters = [...document.querySelectorAll('.chapter')];
  const links = [...rail.querySelectorAll('a')];
  const under = new Set();
  let watch;
  root.classList.add('railed');
  const mark = (entries) => {
    for (const e of entries) (e.isIntersecting ? under.add(e.target) : under.delete(e.target));
    const now = chapters.find((c) => under.has(c));
    rail.classList.toggle('shown', Boolean(now));
    if (now) for (const a of links) (a.hash === `#${now.id}` ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
  };
  const observe = () => {
    watch?.disconnect();
    under.clear();
    // Below 64rem the rail isn't laid out and its foot is 0: any line will do, nothing shows.
    const foot = Math.round(rail.getBoundingClientRect().bottom) || Math.round(innerHeight / 2);
    watch = new IntersectionObserver(mark, { rootMargin: `-${foot}px 0px -${Math.max(innerHeight - foot - 1, 0)}px 0px` });
    for (const c of chapters) watch.observe(c);
  };
  observe();
  addEventListener('resize', observe);
}

// Send the link to my PC: on a phone or tablet the Store can't install a Windows app, so the page offers to go where
// it can. The system's Share sheet where there is one, else the link copied.
const shares = document.querySelectorAll('.share');
if (shares.length && matchMedia('(pointer: coarse)').matches && !/Windows/.test(navigator.userAgent) && (navigator.share || navigator.clipboard)) {
  const url = document.querySelector('link[rel="canonical"]').href;
  for (const share of shares) {
    share.hidden = false;
    share.addEventListener('click', async () => {
      try {
        if (navigator.share) await navigator.share({ title: document.title, url });
        else {
          await navigator.clipboard.writeText(url);
          share.textContent = share.dataset.done;
        }
      } catch {
        // The sheet closed unanswered, or the browser refused: the page stays as it was.
      }
    });
  }
}
