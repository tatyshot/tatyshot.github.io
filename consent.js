// Google Analytics, and only after a visitor allows it: until then nothing loads from Google and the site
// stores nothing but the answer. The bar is a popover: the top layer keeps it on screen even inside
// ScrollSmoother's transformed page.
const ID = 'G-J07FJK52EV'; // The GA4 Measurement ID (account ТаТиШот); emptied, the site asks nothing and loads nothing.
const KEY = 'analytics';
const bar = document.querySelector('.consent');
const reopen = document.querySelector('.consent-open');

function load() {
  window.dataLayer = window.dataLayer || [];
  // gtag.js reads Arguments objects, not arrays, so this stays a plain function.
  const gtag = (window.gtag = function gtag() { window.dataLayer.push(arguments); });
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('js', new Date());
  gtag('config', ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(script);
}

if (ID && bar && reopen) {
  const answer = localStorage.getItem(KEY);
  if (answer === 'granted') load();
  else if (!answer) bar.showPopover();
  reopen.hidden = false;
  reopen.addEventListener('click', () => bar.showPopover());
  bar.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-consent]')?.dataset.consent;
    if (!choice) return;
    const was = localStorage.getItem(KEY);
    localStorage.setItem(KEY, choice);
    bar.hidePopover();
    if (choice === 'granted' && was !== 'granted') load();
    if (choice === 'denied' && was === 'granted') {
      // Withdrawn: GA's cookies go, and the reload drops the tag already running.
      // A date long past, not Max-Age=0, which expires at "now" and can outlive the same millisecond.
      const gone = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      for (const name of document.cookie.match(/(?<=^|; )_ga\w*(?==)/g) ?? []) {
        document.cookie = `${name}=; ${gone}; domain=${location.hostname}`;
        document.cookie = `${name}=; ${gone}`;
      }
      location.reload();
    }
  });
}
