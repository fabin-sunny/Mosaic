# Architecture

## Execution path

```text
Local File or bundled print
        │
        ├── React displays the source using a local URL
        ▼
Dedicated module worker → decode and resize → opaque normalized RGBA
        │
        ▼
wasm-bindgen → mosaic-core → triangle raster and RGB error
        │
        ▼
Transferable pixel buffer + dimensions + measurements
        │
        └── React → Canvas 2D, histogram, comparison and PNG
```

| Boundary | Owner | Responsibility |
| --- | --- | --- |
| Pixel mathematics | crates/mosaic-core | Seeded mesh construction, rasterization and MSE. No runtime dependencies or browser APIs. |
| Foreign-function interface | crates/mosaic-wasm | Validate through the core, convert errors, return scalar metrics and transfer ownership of output pixels. |
| Runtime scheduling | src/engine | A dedicated module worker initializes WASM, decodes the source, normalizes it on OffscreenCanvas and measures a render. |
| Interaction | src/components and src/App.tsx | Settings drafts, local source selection, drag-and-drop, canvas display, PNG export and an accessible native dialog. |
| Packaging | Vite and wasm-pack | Build Rust first, import generated ES modules, emit a fingerprinted WASM asset and relative static URLs. |

## Decisions

**Rust outside the browser boundary.** Integer geometry and bounded buffers can be tested with Cargo and benchmarked without a browser. The same code compiles to a portable WASM module. The cost is an explicit build step and copies at the JS/WASM boundary.

**One worker per active source.** The worker keeps one decoded image across renders. Settings messages contain only scalars. Source replacement terminates the previous worker, and response IDs protect the view from stale settings. A one-shot preview transfers one completed bitmap. During search, the worker holds a resident optimizer, yielding after roughly 10 ms of work. A single evaluation can exceed that interval. Periodic frames carry a transferred bitmap and bounded history.

**Canvas for pixels, SVG for the small chart.** Canvas displays the exact computed working pixels and encodes PNG. An inline SVG plots 48 measured luminance bins without a charting dependency. The split view preserves image proportions and the comparison control has a keyboard-operable range input.

**Local processing.** Examples, fonts, scripts and the module ship with the static site. A local file is passed as a File object to the worker. Object URLs support the UI preview and are revoked when replaced. Source data lives in memory for the active session.

**Browser normalization.** The worker preserves aspect ratio, rounds each working edge to at least one pixel and composites transparency onto opaque paper (#f0e9dd). Rust accepts normalized opaque RGBA only. Browser image decoders and resamplers can differ. Determinism begins with identical normalized pixels, settings and engine version.

## Resource limits and failures

The normal long edge is 256 pixels. The two alternatives are 128 and 512. Mesh density is 4–32 cells across the longer edge, with at most 2,048 generated faces. The core validates dimensions and exact byte length before allocating the result. A 512² RGBA working image is 1 MiB; input, result, decoder and display buffers add to that amount.

Uploads accept standard JPEG, PNG and WebP with an 8 MiB compressed-size cap. Header checks bound declared dimensions to 12 megapixels and 16,384 pixels per axis before presentation and decode. The browser validates encoded image data during decode. The worker reports decode, WASM and rendering errors to the studio. Native dialog focus containment, labeled inputs, status text and reduced-motion styling are part of the initial interface.

## Reproducible builds and hosting

Cargo.lock and package-lock.json pin resolved dependencies. CI specifies the Rust compiler, wasm-pack and Node versions. The web release uses Cargo LTO and one codegen unit. The optional Binaryen post-pass is disabled to minimize tooling. Benchmark before changing compiler flags.

The production artifact is dist/. Relative asset references support the root of a domain and repository subpaths. An HTTP static server must serve .wasm as application/wasm. The browser needs WebAssembly, module workers, OffscreenCanvas 2D and createImageBitmap. No backend, cross-origin isolation headers or GPU features are required.

## Checkpoint lifecycle

The worker emits the best ordered layer list, its score and counters. React retains a thinned timeline of up to 16 vector snapshots. Project export embeds the source and best layers in a bounded JSON file. Import validates the source, recreates the normalized target, rasterizes the saved layers, recomputes their score and opens a fresh paused optimizer. A temperature schedule, RNG stream or population from an earlier run is not serialized.
