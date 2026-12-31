import { HIDDEN } from './browse.js';

/** The address a student sends to a friend: the ride's own page, which a message can show. Inside the phone app the page's own address means nothing to anyone else. */
export function linkTo({ programme, here, site, inPhone, lang }) {
  if (site && !HIDDEN.includes(programme.kind)) return `${site.replace(/\/$/, '')}/${lang === 'en' ? 'en/' : ''}ride/${programme.id}/`;
  const base = site ? `${site.replace(/\/$/, '')}/app/` : inPhone ? null : here;
  return base ? `${base}#/check/${programme.id}` : programme.apply;
}

/** Where a list is read from. The phone app holds the list of the day it was packed, and the site has today's. */
export function placesOf({ file, site, inPhone }) {
  return [`../data/${file}`, ...(inPhone && site ? [`${site.replace(/\/$/, '')}/data/${file}`] : [])];
}

/** The list at this address when it is newer than ours and written in the same way, otherwise null. Without internet, the last one downloaded counts. */
export async function newer(ours, url, get = fetch, part = 'items') {
  try {
    const res = await get(url, { cache: 'no-cache' }).catch(() => get(url, { cache: 'force-cache' }));
    if (!res.ok) return null;
    const theirs = await res.json();
    return Array.isArray(theirs[part]) && theirs.updated > ours.updated && (theirs.format ?? 1) === (ours.format ?? 1) ? theirs : null;
  } catch { return null; }
}
