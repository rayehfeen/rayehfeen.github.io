// The counter of visits. It adds one to a page, and says which app or site the page was opened from. Nothing about the person.
// It is ours, so no outside code runs on the site: it only calls the address that GoatCounter keeps for this (goatcounter.com/help/pixel).
const APPS = ['tiktok', 'instagram', 'youtube', 'facebook', 'whatsapp', 'telegram', 'linkedin', 'x'];
const hostOf = (address) => { try { return new URL(address).host; } catch { return ''; } };

/** The app whose link we gave out (?from=tiktok), or the name of the site before this one. Never its whole address: that can carry what someone searched for. */
export function sourceOf({ href, referrer, site }) {
  const from = new URL(href).searchParams.get('from');
  if (APPS.includes(from)) return from;
  const host = hostOf(referrer);
  return host === hostOf(site) ? '' : host;
}

/** @param given { code, site, href, title, referrer, phone, robot, refuses, send(address) } */
export function counterOf({ code, site, href, title, referrer, phone, robot, refuses, send }) {
  const on = Boolean(code && site) && !phone && !robot && !refuses && hostOf(href) === hostOf(site);
  let from = on ? sourceOf({ href, referrer, site }) : '';
  const add = (path, name, step) => {
    if (!on) return;
    const asked = new URLSearchParams({ p: path, ...(name && { t: name }), ...(from && { r: from }), ...(step && { e: 'true' }), rnd: String(Math.random()).slice(2, 9) });
    from = '';
    send(`https://${code}.goatcounter.com/count?${asked}`);
  };
  return {
    page: () => add(new URL(href).pathname, title),
    /** A screen of the app by its name. Its address is never sent, because a friend's link carries what they chose to share. */
    screen: (name, id) => add(`/app/${name}${id ? `/${id}` : ''}`),
    /** A step somebody took: finished the questions, or opened an official page. */
    did: (what, id) => add(id ? `${what}/${id}` : what, '', true),
  };
}
