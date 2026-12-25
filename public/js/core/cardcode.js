// Turns the card and the saved applications into a short code, and back. Nothing in it names the student.
const MARK = 'MWQ1.';

function sum(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36).padStart(7, '0');
}

export function packCard(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const body = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${MARK}${sum(body)}.${body}`;
}

/** @returns the saved data, or null when the code is not ours or is damaged */
export function unpackCard(code) {
  const m = String(code).trim().match(/^MWQ1\.([0-9a-z]{7})\.([\w-]+)$/);
  if (!m || sum(m[2]) !== m[1]) return null;
  try {
    const bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  } catch {
    return null;
  }
}
