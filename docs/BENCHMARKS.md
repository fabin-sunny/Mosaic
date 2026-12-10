# Preview baseline

Measured on 9 December 2026 on the development workstation. These figures measure one complete seeded mesh render. Optimizer evaluations per second, long-run memory and search quality become measurable in later phases.

| Square working edge | Native median | Native p95 | WASM median | WASM p95 | RGBA checksum, both builds |
| --- | ---: | ---: | ---: | ---: | --- |
| 128 px | 0.327 ms | 0.359 ms | 0.446 ms | 0.709 ms | b21a6ef0 |
| 256 px | 0.877 ms | 0.938 ms | 1.399 ms | 1.908 ms | a73f66bd |
| 512 px | 2.715 ms | 3.087 ms | 5.004 ms | 5.777 ms | 331ad5cf |

## Method

- Fedora 44 Workstation. Ryzen 5 3400G with four cores and eight logical CPUs. The OS reported 5.71 GiB usable memory. CPU governor was schedutil. Both paths used one thread.
- Rust 1.95.0 release profile, LTO, one codegen unit. WASM used wasm-pack 0.15.1, wasm-bindgen 0.2.130, Node 22.22.2 and V8 12.4.254.21-node.39. The release WASM file was 27,045 bytes.
- Each fixture has RGBA values (x mod 256, 3y mod 256, (x XOR y) mod 256, 255). Seed 42, density 18 and 648 triangles at every resolution.
- For each size, generate the input once, warm up eight times and time 31 individual calls. Median is the 16th sorted sample and nearest-rank p95 is the 30th. An additional untimed run produces a 32-bit FNV-1a pixel checksum.
- Native timing includes rasterization, allocation and MSE. WASM timing also includes input marshaling, extracting the RGBA array and releasing the wrapper. Image decoding, module startup, worker transfer and display are outside the timed interval.
- This is a single workstation run with normal scheduling. Browser interactive latency and sustained iterative optimization require separate measurements. The UI also measures individual real WASM renders inside its browser worker.

## Reproduce

```bash
cargo run -p mosaic-core --release --locked --example bench_preview
npm run wasm
node scripts/bench-wasm.mjs
```

## Decisions and next measurements

Retain 256 px as the default long edge and offer 128 px for a smaller buffer. A one-shot render fits comfortably within the intended interactive use on this system. Phase 2 must measure repeated full-image candidate evaluations before choosing optimizer speed defaults. Phase 6 will compare full and regional rendering on identical mutation streams, recording quality, wall time, memory and UI update frequency.

## Release search measurements · 10 December 2026

Same workstation as above. Timings are single runs, including normal scheduler variation. The native and Node WASM fixtures use seed 42, sampled initialization, RGB gradient, 256 proposals, 64/128/256 square pixels, and limits of 16 or 64 primitives. Checksums match for all six outputs before and after cutoff scoring. At 256 px and limit 16, WASM took 280.418 ms before and 211.141 ms after. No dirty-region renderer was enabled. Binary size after the change was 177527 bytes. Browser IPC, peak memory and long-run thermal behavior were not isolated.

Run `cargo run --release --locked -p mosaic-core --example bench_search`, `npm run wasm`, `node scripts/bench-search.mjs` and `node scripts/compare.mjs`. [Raw CSV records](measurements/)

### Equal evaluation budget

128 px, 32-shape limit, 1,024 proposals per seed, initial sampled shapes, seeds 42–44. Median best MSE and median cumulative milliseconds in Node/V8 WASM follow. Lower error is better.

| Algorithm | MSE | ms |
|---|---:|---:|
| Hill climbing | 215.286 | 671.92 |
| Annealing | 470.004 | 581.47 |
| Genetic | 760.833 | 572.57 |
