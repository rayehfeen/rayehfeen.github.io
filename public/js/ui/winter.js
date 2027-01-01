// The winter dress: snow, lights, and Santa hanging out of the door of a flying microbus. One button takes it all off.
import { season, snows, tipFor } from '../core/winter.js';
import { santaBus, gift } from './art.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLIGHTS = 4;

/** @param host () => the box he flies across, or null when he should stay away @param onTip (words) => shows the tip he drops */
export function dressWinter({ lang, her = false, choice, host, onTip, first = 5000, every = 80000 }) {
  const today = new Date();
  let snow = null;
  let worn = false;
  let timer = 0;
  let flown = 0;
  let tips = today.getDate();
  let language = lang;

  function fly() {
    const box = host();
    if (!box || document.hidden || calm()) { timer = setTimeout(fly, 6000); return; }
    const bus = Object.assign(document.createElement('div'), { className: 'santa', innerHTML: santaBus(language, her).toString() });
    bus.setAttribute('aria-hidden', 'true');
    bus.dir = 'ltr';
    bus.classList.toggle('back', language === 'ar');
    bus.addEventListener('click', () => {
      const seat = bus.firstElementChild.getBoundingClientRect();
      const drop = Object.assign(document.createElement('div'), { className: 'gift', innerHTML: gift().toString() });
      drop.style.left = `${seat.left + seat.width / 2 + scrollX}px`; drop.style.top = `${seat.top + seat.height * 0.6 + scrollY}px`;
      document.body.append(drop);
      drop.addEventListener('animationend', () => drop.remove());
      onTip(tipFor(language, tips)); tips += 1;
    });
    bus.addEventListener('animationend', (e) => { if (e.target === bus) bus.remove(); });
    box.append(bus);
    flown += 1;
    if (flown < FLIGHTS) timer = setTimeout(fly, every);
  }
  function wear(next) {
    const on = snows({ choice: next, today });
    worn = on;
    const { feast } = season(today);
    document.documentElement.toggleAttribute('data-feast', on && feast);
    // Its code arrives with the first press, so nobody else carries it.
    if (on && !snow) import('./snow.js').then(({ startSnow }) => { if (!worn || snow) return; snow = startSnow(); if (feast) timer = setTimeout(fly, first); }, (err) => console.warn('No snow:', err));
    if (!on && snow) { snow.stop(); snow = null; clearTimeout(timer); for (const el of document.querySelectorAll('.santa,.gift')) el.remove(); }
    return on;
  }
  return { on: wear(choice), wear, speak(l) { language = l; }, heights: () => snow?.heights() };
}
export const inSeason = () => season(new Date()).snow;
