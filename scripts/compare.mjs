import { readFile } from "node:fs/promises";
import init, { Engine } from "../src/engine/pkg/mosaic.js";
await init({
  module_or_path: await readFile(new URL("../src/engine/pkg/mosaic_bg.wasm", import.meta.url)),
});
const size = 128,
  target = new Uint8Array(size * size * 4);
for (let i = 0; i < size * size; i++)
  target.set([(i % size) * 2, Math.floor(i / size) * 2, 96, 255], 4 * i);
console.log("algorithm,seed,attempts,best_mse,active_ms");
for (const algorithm of ["Hill climbing", "Annealing", "Genetic"]) {
  for (const seed of [42, 43, 44]) {
    const e = new Engine(target, size, size, seed, 32, 20, "blank");
    try {
      e.configure("Mixed", 0xf0e9dd, "sampled");
      e.strategy(algorithm, 0.001, 8);
      const start = performance.now();
      for (let i = 0; i < 8; i++) {
        e.step(128);
        console.log(
          [
            algorithm,
            seed,
            e.attempts(),
            e.mse().toFixed(3),
            (performance.now() - start).toFixed(2),
          ].join(","),
        );
      }
    } finally {
      e.free();
    }
  }
}
