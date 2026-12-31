// Connects the counter of visits to this page. While `counter` in settings.js is null it does nothing.
import { SETTINGS } from './settings.js';
import { counterOf } from './core/count.js';

export const count = counterOf({
  code: SETTINGS.counter, site: SETTINGS.url, href: location.href, title: document.title, referrer: document.referrer,
  phone: Boolean(globalThis.StationPhone), robot: Boolean(navigator.webdriver), refuses: navigator.globalPrivacyControl === true || navigator.doNotTrack === '1',
  // Without cookies, without this page's address, and without waiting for it: when it is blocked, nobody notices.
  send: (address) => { fetch(address, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {}); },
});

if (SETTINGS.counter) {
  // The mark we put on a link is for the first page only. Whoever copies the address copies it clean.
  const here = new URL(location.href);
  if (here.searchParams.has('from')) { here.searchParams.delete('from'); history.replaceState(history.state, '', here); }
  document.addEventListener('click', (e) => { const to = e.target.closest?.('[data-official]'); if (to) count.did('official', to.dataset.official); }, true);
}
