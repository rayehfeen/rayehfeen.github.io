// The website reads without this. It adds the try-it checkpoint, the evening sky, and installs the app.
const hours = new Date().getHours();
if (hours >= 18 || hours < 6) document.documentElement.dataset.sky = 'night';

// Each part of the page waits for its reader, then arrives once.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in globalThis) {
  document.documentElement.dataset.motion = '';
  const watch = new IntersectionObserver((list) => { for (const { isIntersecting, target } of list) if (isIntersecting) { target.classList.replace('unseen', 'seen'); watch.unobserve(target); } }, { rootMargin: '0px 0px -22% 0px' });
  for (const s of document.querySelectorAll('main > section')) { s.classList.add('unseen'); watch.observe(s); }
}

const button = document.getElementById('try');
const demo = document.getElementById('demo');
button.addEventListener('click', () => {
  const on = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(on));
  demo.classList.toggle('done', on);
  for (const el of [button, ...demo.querySelectorAll('[data-on]')]) el.textContent = on ? el.dataset.on : el.dataset.off;
});

const install = document.getElementById('install');
let ask;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; install.hidden = false; document.getElementById('open').hidden = true; });
install.addEventListener('click', async () => { await ask.prompt(); });
const inPhone = Boolean(globalThis.StationPhone);
if (inPhone) for (const el of document.querySelectorAll('#app, [href="#app"]')) el.remove();
if ('serviceWorker' in navigator && !inPhone) navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
