# Mosaic portfolio material

**Introduction and repository description.** A browser-native evolutionary art studio built with Rust, WebAssembly and React.

**Portfolio description.** Mosaic turns a reference image into a layered geometric artwork. Watch three search algorithms work against the same pixel-error objective, inspect earlier shapes and export the result as vector art. The image stays on the device.

**Technical description.** A single worker owns a seeded WASM engine, bounded primitive lists and reusable search state. Rust rasterizes overlapping translucent shapes in order. TypeScript handles validation, transferable frames, local checkpoint files and accessible inspection controls.

## Resume bullets

- Implemented hill climbing, simulated annealing and tournament-based genetic search over layered geometric primitives in Rust.
- Integrated a WASM engine with a module worker, yielding between batches to support interactive pause, resume and cancellation.
- Built PNG and SVG export and versioned JSON checkpoints; verified pixel-identical artwork restoration in automated Chrome tests.
- Benchmarked fixed-budget native and WASM searches on a Ryzen 5 3400G and checked matching output hashes across six fixtures.

## 60-second demo

| Time | Action and narration |
|---|---|
| 0–10 s | Open a print. Explain that the initial triangle mesh is a preview. |
| 10–25 s | Start hill climbing. Point to a changing shape, the attempt count and falling best error. |
| 25–40 s | Pause, inspect a timeline checkpoint and drag the overlay slider. |
| 40–52 s | Save the project, reopen it and show the restored artwork. |
| 52–60 s | Export SVG. Close with the single-worker architecture and local processing. |

## Longer presentation

Start with the task of approximating thousands of pixel values using a small list of shapes. Show how drawing one translucent layer changes everything behind it. Walk through a single mutation, a complete render and an error comparison. Explain why greedy search can stall and how annealing and crossover explore other candidates. Show measured curves from the same proposal budget. Finish with a live checkpoint round trip and discuss cross-browser decoding, vector antialiasing and the cost of full layer recomposition.

## Screenshots and sharing

Capture the side-by-side artboard after a paused run, an intermediate timeline checkpoint and a mobile view. Use actual recorded attempts. Suggested topics: rust, webassembly, evolutionary-algorithms, genetic-algorithm, generative-art, react, web-workers.

**LinkedIn draft.** I built Mosaic to explore how much of an image can be represented by simple shapes. Its Rust engine runs in a browser worker, and you can watch three optimizers search, inspect checkpoints and export editable SVG. One of my favourite engineering tests saves a project, reloads the app and checks that the restored canvas reproduces every pixel.

## Engineering challenges

- Overlap makes isolated-shape scoring unreliable. The reference path composites layers in order and compares the final image.
- A running search must yield to user commands. The worker bounds each batch and sends snapshots periodically.
- Timing alone hides quality differences. Fixed proposal budgets and comparable seeds let the benchmark report both final error and time. See [the measured results](BENCHMARKS.md).
