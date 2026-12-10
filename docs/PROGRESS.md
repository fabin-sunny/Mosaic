# Project progress

## Phase 1 · Architecture and development environment

**9 December 2026.** Started from an empty directory on Fedora Linux 44. Initialized a local Git repository on main. No remote or hosting account was configured. Node, npm, Cargo, Rust, the WASM standard library target, rustfmt, Clippy, wasm-pack and Chrome were already present. Installed only project dependencies. System packages were left as found.

### Delivered

| New files or directory | Purpose |
| --- | --- |
| AGENTS.md, README.md, LICENSE | Persistent project instructions, screenshot, setup and MIT license |
| Cargo.toml, Cargo.lock, crates/mosaic-core/ | Native core, validated RGBA rasterization, repeatable seeds, fitness calculation, unit tests and release benchmark |
| crates/mosaic-wasm/ | Browser binding and owned result buffer |
| package.json, package-lock.json, .nvmrc, .gitignore | Pinned JS tools, scripts and generated-file exclusions |
| index.html, vite.config.ts, tsconfig.json, biome.json | Static application entry, build and quality checks |
| src/engine/ | Typed messages, source lifecycle, worker initialization, normalization, upload validation and histogram |
| src/components/, src/App.tsx, src/main.tsx, src/styles.css | Responsive studio, inspector, canvas, keyboard comparison slider, gallery, guide and PNG export |
| public/art/, public/licenses/, public/mark.svg | Attributed public-domain prints, font/runtime notices and geometric brand mark |
| tests/studio.spec.ts, playwright.config.ts | Frontend integration tests using a real production worker and WASM module |
| scripts/bench-wasm.mjs | Repeatable release WASM timings and output checksum |
| .github/workflows/studio.yml | CI on pushes and pull requests, tested-artifact packaging and manual Pages deployment |
| docs/ | Architecture, algorithms, seven-phase plan, measured baselines, screenshots and this handoff |

The integration exercise renders a seeded triangle mesh and sends its pixels back to Canvas. This gives the user a real geometric result before iterative optimization exists. The native crate stays independent of DOM APIs, the worker owns the decoded target, and all UI measurements derive from the returned frame. Full architecture and trade-offs are recorded in [ARCHITECTURE.md](ARCHITECTURE.md).

### Local verification

- Native suite exercised three test groups covering deterministic output, distinct seeds, complete shared-edge coverage, thin and odd image sizes, independent SSE and invalid buffer/geometry rejection.
- Ran rustfmt check and Clippy with warnings denied across the workspace and all targets.
- Ran TypeScript checking, Biome lint and a release WASM/Vite build. Verified static loading under /mosaic/ in headless Chrome with the actual worker and generated module.
- Exercised settings, deterministic reset, export signature and size, comparison slider, gallery selection, keyboard dialog dismissal, local import, drop validation and 390 px mobile layout.
- A clean npm ci followed by lint, type checking, release build and all three Playwright tests passed. The third test dropped a transparent PNG, checked the exact paper RGB and 100% similarity, rejected an oversized declared image and monitored network requests during upload.
- Measured release native and WASM renders at three sizes. Matching pixel checksums and timing conditions appear in [BENCHMARKS.md](BENCHMARKS.md).
- Local GitHub Actions execution and public-host deployment are outside the verified results. Firefox and Safari browser coverage is pending.

### Reproduce

```bash
npm ci
npm run dev
```

In another terminal from the same checkout:

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
npm test
npm run lint
npm run build
CHROME_BIN=/usr/bin/google-chrome npm run test:browser
cargo run -p mosaic-core --release --locked --example bench_preview
node scripts/bench-wasm.mjs
```

### Next phase

Phase 2 adds the ordered primitive genome, alpha compositing, seeded mutations and the full-render hill-climbing reference. The preview currently performs one deterministic fit. Search iterations, convergence history and optimizer benchmarks begin with the reference engine. The remaining phase gates are in [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Expanded plan · Phase 2 verified
Decoded dimensions are checked alongside the encoded upload limits. The inspector explains the 512 px cost. Production build and three Chrome tests passed. The expanded roadmap supersedes earlier phase numbers.

## Phase 3 verified
scene.rs draws clipped, ordered, alpha-blended primitives. Six native tests passed.

## Phase 4 verified
fitness.rs computes MSE, RMSE, MAE, similarity and PSNR. Seven native tests and Clippy passed.

## Phase 5 verified
search.rs implements seeded, bounded full-render hill climbing. Eight native tests and Clippy passed. The test checks improvement, monotonicity, layer bounds and equivalence across batch boundaries.

## Phase 6 verified
Engine in mosaic-wasm exposes bounded stepping, best pixels, layer data and real counters. Node loaded the release module, ran 80 improving attempts, checked outputs, rejected a batch of 257 and freed the engine. Checkpoint restoration is tracked under Phase 12.

## Phase 7 verified
The worker retains the normalized target and Rust engine and yields between small batches. A production Chrome test exercises start, pause, resume, stop and reset. All four browser tests passed.

## Phase 8 studio design
Implemented a paper surround, foldable settings, stacked phone views and live status. Four production browser tests and lint passed. The Phase 9 clear-project flow supplies the empty state.

## Phase 9 interactive controls
Added clear and reopen, initialization, primitive selection, background, bounded search parameters, presets, zoom and an expanded artboard. Actual best-error samples drive the chart. Four production browser tests passed and the preset wiring type-checked.

## Phase 10 verified
Annealing accepts worsening moves probabilistically but retains the best genome. Steady-state genetic search fills a population, selects tournament parents, crosses layer sequences and competes against the worst member. Nine native tests passed, including seeded repeats and annealing regression coverage. scripts/compare.mjs produced measured curves for three seeds and equal budgets in release WASM.

## Phase 11 verified
Timeline retains at most 16 thinned vector checkpoints and supports scrubbing, thumbnails and returning to live. Chrome verified inspecting a completed genetic run. Fixed an ambiguous accessible select label found by the test.

## Phase 12 verified
Fixed project.ts Blob validation; production build passed. The saved-project Chrome test compares the restored canvas byte-for-byte and resumes. Portable JSON stores source, parameters and best layers. Local IndexedDB library deferred.

## Phases 13–14 verified
Bounded SSE cutoff for hill climbing agrees with full fitness. Ten Rust tests passed. All six fixtures retained matching hashes across native and WASM before and after. See BENCHMARKS.md and measurements/ for timings and equal-budget optimizer results.

## Phase 15 verified
Inspected four viewport screenshots, checked width and tested the guide shortcut. Updated screenshot and preview assets.

## Phase 16 verified
Ten Rust and seven production Chrome tests passed with both release builds, formatting, Clippy, TypeScript and lint. Added SVG, PNG size, malformed project and round-trip coverage.

## Phase 17 verified
Validated project envelope fields and cleared crashed worker references. Three privacy/import/export browser checks passed. npm audit reported zero advisories; cargo-audit was unavailable.

## Phase 18 verified
Added verify and bench commands and DEPLOYMENT.md. A plain static HTTP server under /mosaic/ loaded the release bundle and ran the optimizer in Chrome. Hosting accounts were not used.

## Phase 19 documentation
Updated README, ARCHITECTURE and ALGORITHMS and added USER_GUIDE. Deployment, benchmarks, privacy, checkpoint semantics and known limitations are documented.

## Phase 20 documentation
Added portfolio copy, four resume bullets, demo scripts, screenshot suggestions and an interview guide grounded in implementations and measured results.

## Phase 21 local release audit
After a clean npm ci, npm run verify passed Rust formatting, Clippy, ten Rust tests, lint, TypeScript, release WASM/Vite build and seven Chrome tests. Native release build passed in Phase 16. Fixed settings display after project restore or preset changes. Documentation links resolved. See RELEASE.md for limitations and remaining hosted verification. Keep version 0.1.0 as a local prerelease.

Run locally: npm ci followed by npm run dev. Verify: CHROME_BIN=/usr/bin/google-chrome npm run verify. Benchmark: npm run bench. Deployment requires owner authorization.
