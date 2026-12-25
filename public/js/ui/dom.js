// A very small way to write safe HTML: everything put into a template is escaped unless it is itself a template.
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (v) => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(put).join('') : v instanceof Html ? v.s : esc(v));

export const html = (parts, ...values) => new Html(parts.reduce((out, p, i) => out + p + (i < values.length ? put(values[i]) : ''), ''));

const of = (n, name) => n.getAttribute(name) ?? '';
// Two things are the same thing when they have the same name. Another first class is another kind of thing: on-station is not on-check.
const sort = (n) => (n.nodeType === 1 ? [n.nodeName, n.id, of(n, 'data-key'), of(n, 'class').split(' ')[0], of(n, 'type'), of(n, 'name')].join(' ') : String(n.nodeType));

function dress(now, next) {
  for (const { name } of [...now.attributes]) {
    // What the student opened stays open.
    if (!next.hasAttribute(name) && !(name === 'open' && now.hasAttribute('data-key'))) now.removeAttribute(name);
  }
  for (const { name, value } of next.attributes) if (now.getAttribute(name) !== value) now.setAttribute(name, value);
}
/** Makes what is on the page into what it should be, touching only what differs. The rest keeps its place, its focus and its snow. */
export function patch(now, next) {
  let at = now.firstChild;
  for (const want of [...next.childNodes]) {
    const kind = sort(want);
    let have = at;
    while (have && sort(have) !== kind) have = have.nextSibling;
    if (!have) { now.insertBefore(want, at); continue; }
    if (have === at) at = at.nextSibling; else now.insertBefore(have, at);
    if (have.isEqualNode(want)) continue;
    if (want.nodeType === 1) { dress(have, want); patch(have, want); } else have.data = want.data;
  }
  while (at) { const rest = at.nextSibling; at.remove(); at = rest; }
}
/** A field shows what the app decided, even when the student has just pressed something else. */
function settleFields(root) {
  for (const f of root.querySelectorAll('input,textarea,option')) {
    if (f.nodeName === 'OPTION') { if (f.selected !== f.defaultSelected && f.closest('select').querySelector('option[selected]')) f.selected = f.defaultSelected; }
    else if (f.type === 'checkbox' || f.type === 'radio') { if (f.checked !== f.defaultChecked) f.checked = f.defaultChecked; }
    else if (f.value !== f.defaultValue) f.value = f.defaultValue;
  }
  for (const s of root.querySelectorAll('select')) if (!s.querySelector('option[selected]')) s.selectedIndex = 0;
}

/** Draws a screen, keeping the keyboard focus and any opened lines as they were. */
export function draw(root, view) {
  const key = document.activeElement?.dataset?.key;
  const page = document.createElement('template');
  page.innerHTML = view.toString();
  patch(root, page.content);
  settleFields(root);
  if (key && document.activeElement?.dataset?.key !== key) root.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}
