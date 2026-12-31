// The signs that count down. They are written once a minute, without drawing the screen again.
import { timeLeft } from '../core/times.js';
import { countWords } from './words.js';

/** @returns true when one of them has left, so the screen has to be drawn again */
export function tick(signs, lang, now = new Date()) {
  let left = false;
  for (const sign of signs) {
    const time = timeLeft({ deadline: sign.dataset.until }, now);
    if (!time) { left = true; continue; }
    const words = countWords(time, lang);
    if (sign.textContent !== words) sign.textContent = words;
  }
  return left;
}

/** Turns with the minute, and catches up when someone comes back to the page. */
export function wind(turn) {
  const next = () => setTimeout(() => { if (!document.hidden) turn(); next(); }, 60e3 - (Date.now() % 60e3) + 50);
  next();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) turn(); });
}
