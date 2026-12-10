// Check encoded dimensions before asking the browser to allocate a decoded bitmap.
export async function validateUpload(file: File) {
  if (file.size > 8 * 1024 * 1024) throw Error("Choose an image smaller than 8 MiB.");
  const data = new DataView(await file.arrayBuffer());
  const tag = (i: number) => data.getUint32(i);
  let w = 0,
    h = 0;
  try {
    if (tag(0) === 0x89504e47 && tag(4) === 0x0d0a1a0a && tag(12) === 0x49484452) {
      w = tag(16);
      h = tag(20);
    } else if (data.getUint16(0) === 0xffd8) {
      let i = 2;
      while (i + 4 <= data.byteLength && data.getUint8(i++) === 0xff) {
        while (data.getUint8(i) === 0xff) i++;
        const marker = data.getUint8(i++);
        if (marker === 0xda || marker === 0xd9) break;
        if ([0xc0, 0xc1, 0xc2].includes(marker)) {
          h = data.getUint16(i + 3);
          w = data.getUint16(i + 5);
          break;
        }
        const size = data.getUint16(i);
        if (size < 2) break;
        i += size;
      }
    } else if (tag(0) === 0x52494646 && tag(8) === 0x57454250) {
      const format = tag(12);
      if (format === 0x56503858) {
        const u24 = (i: number) => data.getUint16(i, true) + 65536 * data.getUint8(i + 2);
        w = 1 + u24(24);
        h = 1 + u24(27);
      } else if (format === 0x5650384c) {
        const packed = data.getUint32(21, true);
        w = 1 + (packed & 16383);
        h = 1 + ((packed >>> 14) & 16383);
      } else if (format === 0x56503820) {
        w = data.getUint16(26, true) & 16383;
        h = data.getUint16(28, true) & 16383;
      }
    }
  } catch {
    /* Truncated headers follow the same unsupported-file path. */
  }
  if (!w || !h) throw Error("Choose a valid PNG, JPEG, or WebP image.");
  if (w * h > 12_000_000 || Math.max(w, h) > 16384)
    throw Error("Choose an image up to 12 megapixels and 16,384 pixels per side.");
}

export function histogram(bytes: Uint8Array | Uint8ClampedArray) {
  const bins = Array<number>(48).fill(0);
  for (let i = 0; i < bytes.length; i += 4) {
    const luma = (54 * bytes[i] + 183 * bytes[i + 1] + 19 * bytes[i + 2]) / 256;
    bins[Math.floor((luma * bins.length) / 256)]++;
  }
  return bins;
}
