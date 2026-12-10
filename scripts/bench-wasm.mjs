import { readFile } from "node:fs/promises";
import init, { render_preview } from "../src/engine/pkg/mosaic.js";
await init({
  module_or_path: await readFile(new URL("../src/engine/pkg/mosaic_bg.wasm", import.meta.url)),
});
for (const size of [128, 256, 512]) {
  const input = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = Math.floor(i / size);
    input.set([x, 3 * y, x ^ y, 255], 4 * i);
  }
  function run() {
    const result = render_preview(input, size, size, 18, 42);
    try {
      return result.take_pixels();
    } finally {
      result.free();
    }
  }
  for (let i = 0; i < 8; i++) run();
  const times = [];
  for (let i = 0; i < 31; i++) {
    const start = performance.now();
    run();
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const hash = run()
    .reduce((h, b) => Math.imul(h ^ b, 16777619) >>> 0, 2166136261)
    .toString(16)
    .padStart(8, "0");
  console.log(
    `${size} px   median ${times[15].toFixed(3)} ms   p95 ${times[29].toFixed(3)} ms   fnv1a ${hash}`,
  );
}
