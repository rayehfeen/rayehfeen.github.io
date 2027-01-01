// A picture for each destination. They are drawn in tools/scenes.mjs and kept as files, so a phone draws each one once and not at every tap.
import { html } from './dom.js';

export const SCENES = 'cairo campus capetown podium desk alps singapore redsea barcelona vienna helsinki tokyo un health children food stockholm istanbul italy holland beijing europe heidelberg tubingen hamburg okinawa washington hague farm stadium camp heritage lab home abudhabi london paris seoul hq books code newyork'.split(' ');
/** From the page that is open: the app, the website's first page and its English one all find the same folder. */
const FOLDER = import.meta.url.startsWith('file:') ? '../pics/' : new URL('../../pics/', import.meta.url).pathname;
/** Decoration: the name next to it says the same thing. */
export function scene(key, soon = false) {
  if (!SCENES.includes(key)) throw new Error(`no picture: ${key}`);
  return html`<img class="scene" src="${FOLDER}${key}.svg" alt="" width="400" height="240" decoding="async" ${soon ? '' : html`loading="lazy"`}>`;
}
