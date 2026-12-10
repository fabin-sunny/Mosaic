# Local release audit · 10 December 2026

**Status: local prerelease.** The project is ready for a portfolio demonstration and static deployment testing. Public hosting has not been verified.

| Gate | Evidence |
|---|---|
| Engine | Seeded hill climbing, annealing and steady-state population search. Rust tests exercise geometry, layering, bounded mutation, repeatability and best-score preservation. |
| Performance | Native/WASM and full/cutoff hashes match across six fixed fixtures. Equal-budget optimizer curves and conditions are in BENCHMARKS.md. |
| Application | Chrome drives the production WASM worker, controls, uploads, comparison, history, exports and local project restoration. |
| Persistence | Best artwork survives JSON download, page reload and import with identical canvas pixels. Restored searches begin a fresh optimizer trajectory. |
| Hosting | A plain HTTP server successfully served the release under a repository subpath. GitHub Actions and Cloudflare instructions are provided. |
| Attribution | The two local prints have source and rights notes in public/art/CREDITS.md. Fonts and runtime license notices are bundled. |
| Reproduce | Run npm ci, then CHROME_BIN=/usr/bin/google-chrome npm run verify. Run npm run bench for performance fixtures. |

## Open coverage and optional work

- Hosted workflows, a public URL, Safari and Firefox verification are pending. The final local run used Chrome on Fedora.
- Optional IndexedDB library, animated export, and exact optimizer-state checkpointing are deferred. The portable JSON file is the supported save mechanism.
- The GA uses steady-state replacement and counts attempts. The comparison tool generates CSV curves from fixed workloads. Interactive side-by-side algorithm benchmarking is a future UI feature.
- Long-run memory and thermal profiling, isolated worker messaging latency, and a Rust dependency advisory scan remain open. These limitations keep the project at prerelease status.
