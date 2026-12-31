// The page of one opportunity, and the list of them all. Both read without this: it adds what depends on today.
import { tick, wind } from './ui/clock.js';
import { leftWords } from './ui/words.js';
import { plain } from './core/plain.js';
import { count } from './count.js';

count.page();
const { lang } = document.documentElement;
const hours = new Date().getHours();
if (hours >= 18 || hours < 6) document.documentElement.dataset.sky = 'night';

/** How long is left, or that it has left since the page was made this morning. */
const box = document.querySelector('.t-left');
function turn() {
  const sign = box.querySelector('[data-until]');
  if (sign) box.hidden = tick([sign], lang);
  else box.hidden = !(box.textContent = leftWords({ deadline: box.dataset.day, noHour: true }, lang));
  if (box.hidden) { const day = document.querySelector('[data-gone]'); day.textContent = day.dataset.gone; }
}
if (box) { turn(); wind(turn); }

const copy = document.getElementById('copy');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', () => navigator.clipboard.writeText(document.querySelector('link[rel=canonical]')?.href ?? location.href).then(() => { copy.textContent = copy.dataset.done; }, () => {}));
}

const find = document.getElementById('find');
if (find) {
  const rows = [...document.querySelectorAll('[data-find]')].map((row) => [row, plain(row.dataset.find)]);
  const parts = [...document.querySelectorAll('.g-part')];
  find.hidden = false;
  find.addEventListener('input', () => {
    const asked = plain(find.value).split(/\s+/).filter(Boolean);
    let any = false;
    for (const [row, all] of rows) { row.hidden = !asked.every((w) => all.includes(w)); any ||= !row.hidden; }
    // While someone is looking for a name, only the kinds that have it stay, opened.
    for (const part of parts) { part.hidden = !part.querySelector('[data-find]:not([hidden])'); part.open = asked.length > 0; }
    document.getElementById('none').hidden = any;
  });
}
