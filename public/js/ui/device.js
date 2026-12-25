// What the website asks of the browser, and the Android app asks of the phone. See android/ for the other side.
export const phone = () => globalThis.StationPhone ?? null;

async function toBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export async function download(blob, name) {
  if (phone()) { phone().file(name, blob.type, await toBase64(blob)); return; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

export function printPage(name) {
  if (phone()) phone().print(name); else globalThis.print();
}
