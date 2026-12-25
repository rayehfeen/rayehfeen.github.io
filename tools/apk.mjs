// Reads the names inside a finished app file the way a phone does, so a page the phone could not open stops the packing.
/** @returns every name in the file, exactly as written */
export function namesIn(file) {
  const end = file.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (end < 0) throw new Error('This is not an app file');
  const names = [];
  let at = file.readUInt32LE(end + 16);
  for (let left = file.readUInt16LE(end + 10); left > 0; left--) {
    const size = file.readUInt16LE(at + 28);
    names.push(file.toString('utf8', at + 46, at + 46 + size));
    at += 46 + size + file.readUInt16LE(at + 30) + file.readUInt16LE(at + 32);
  }
  return names;
}
/** @param files the station's own files, as paths inside www @returns the ones a phone would not find */
export function notInside(names, files) {
  const have = new Set(names);
  return files.filter((f) => !have.has(`assets/www/${f.replaceAll('\\', '/')}`));
}
