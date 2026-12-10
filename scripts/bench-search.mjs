import { readFile } from "node:fs/promises";
import init, { Engine } from "../src/engine/pkg/mosaic.js";
await init({
  module_or_path: await readFile(new URL("../src/engine/pkg/mosaic_bg.wasm", import.meta.url)),
});
console.log("edge,limit,attempts,ms,fnv1a");
for (const n of [64, 128, 256])
  for (const limit of [16, 64]) {
    const input = new Uint8Array(4 * n * n);
    for (let i = 0; i < n * n; i++) input.set([i % n, Math.floor(i / n), 96, 255], 4 * i);
    const e = new Engine(input, n, n, 42, limit, 20, "sampled");
    try {
      const start = performance.now();
      e.step(256);
      const elapsed = performance.now() - start;
      const hash = e.pixels().reduce((h, b) => Math.imul(h ^ b, 16777619) >>> 0, 2166136261);
      console.log(
        [n, limit, e.attempts(), elapsed.toFixed(3), hash.toString(16).padStart(8, "0")].join(","),
      );
    } finally {
      e.free();
    }
  }
