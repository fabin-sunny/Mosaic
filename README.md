# Mosaic — Art Through Evolution

Mosaic reconstructs images by evolving layers of triangles, circles and rotated rectangles. A seeded Rust optimizer runs inside a browser worker. Watch hill climbing, annealing or genetic search improve a study, then export pixels, vectors or a reopenable project. Public deployment is pending.

![Mosaic studio displaying a public-domain wave print, its triangular reconstruction and measured render statistics](docs/screenshots/studio.png)

<details>
<summary>Mobile studio screenshot</summary>

<img src="docs/screenshots/mobile.png" alt="Mosaic mobile workspace with the inspector below the artwork" width="300">

</details>

## Run on Fedora

From the project root with Rust 1.95.0, the wasm32-unknown-unknown target, wasm-pack 0.15.1, Node 22.22.2 and npm available:

```bash
npm ci
npm run dev
```

Open [the local Vite studio](http://localhost:5173). If that port is occupied, Vite prints the selected port. The dev command builds the Rust package before starting Vite. React and CSS changes hot-reload. After editing Rust, run `npm run wasm` in a second terminal and reload the page.

## Make a study

Choose a print or upload an image, open Evolution settings, then select **Start evolution**. Pause to examine a checkpoint. **Save project** downloads the source and best shape layers. **Open project** restores the same artwork and lets you continue from it. [User guide](docs/USER_GUIDE.md)

## Architecture

```mermaid
flowchart LR
  Source[Local image] --> Worker[Module worker]
  React[Studio controls] --> Worker
  Worker <--> Engine[Rust engine in WASM]
  Worker --> Canvas[Canvas and analytics]
  Canvas --> Export[PNG / SVG / project JSON]
```

## Benchmark snapshot

On the Ryzen 5 3400G, 256 seeded hill-climbing proposals at 256 × 256 with a 16-layer cap took 211 ms in release WASM on Node/V8. The output checksum matched native Rust. Browser paint and decoding are outside that measurement. [Method and raw results](docs/BENCHMARKS.md)

## Development tools

The inspected Fedora 44 workstation already had Rust/Cargo 1.95.0, rustfmt, Clippy, the WASM target, wasm-pack 0.15.1, Node 22.22.2, npm 10.9.7, Git and Chrome 158. Project dependencies are installed locally by npm and Cargo. The globally installed wasm-bindgen CLI is optional; wasm-pack manages a matching binary.

On another machine with rustup installed, the following commands provide the Rust prerequisites if absent:

```bash
rustup toolchain install 1.95.0 --profile minimal --component rustfmt,clippy --target wasm32-unknown-unknown
rustup override set 1.95.0
cargo install wasm-pack --version 0.15.1 --locked
```

Use the Node version in .nvmrc. Both lockfiles belong in source control. First-time builds need network access to package registries and wasm-pack's helper download. Generated bindings live under src/engine/pkg and are recreated by the build command.

## Build and test

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
npm test
npm run lint
npm run build
CHROME_BIN=/usr/bin/google-chrome npm run test:browser
npm run preview
```

The build regenerates release WASM, runs TypeScript checking and bundles the static site into dist/. Use `npm run typecheck` independently after generating bindings. Vite preview serves the built app at [localhost:4173](http://localhost:4173). Playwright starts a separate preview server on port 4187 under /mosaic/ to check repository-subpath hosting. For a machine without Chrome, run `npx playwright install chromium` and then `npm run test:browser` with CHROME_BIN unset.

## Implementation map

| Location | Contents |
| --- | --- |
| crates/mosaic-core | Native image mathematics, deterministic mesh, fixtures and release benchmark |
| crates/mosaic-wasm | Minimal wasm-bindgen interface |
| src/engine | Worker protocol, local image validation, rendering lifecycle and histogram |
| src/components | Canvas, comparison control, parameter inspector, analysis and dialogs |
| public/art and public/licenses | Bundled public-domain images, provenance and license notices |
| tests and .github/workflows | Real-browser integration checks, CI and manual Pages deployment |

The reference renderer draws shapes in layer order. Every optimizer uses RGB squared error, preserves the best artwork and supports fixed evaluation budgets. [Algorithms](docs/ALGORITHMS.md) · [Roadmap](docs/DEVELOPMENT_PLAN.md)

## Dependencies and compatibility

The installed package releases and peer constraints were checked against their official registries on 9 December 2026. The production build and browser tests exercise the resolved combination.

| Component | Pinned release | Integration reference |
| --- | --- | --- |
| React / React DOM | 19.3.1 | [React release series](https://react.dev/versions) |
| Vite / React plugin | 8.4.2 / 6.3.1 | [Vite guide and Node requirements](https://vite.dev/guide/) |
| TypeScript | 7.0.2 | [Project-local compiler installation](https://www.typescriptlang.org/download/) |
| Tailwind CSS / Vite plugin | 4.3.5 | [Official Vite integration](https://tailwindcss.com/docs/installation/using-vite) |
| wasm-bindgen / wasm-pack | 0.2.130 / 0.15.1 | [Crate documentation](https://docs.rs/wasm-bindgen/0.2.130/wasm_bindgen/) · [Browser ES module target](https://wasm-bindgen.github.io/wasm-bindgen/examples/without-a-bundler.html) |
| Playwright / Biome | 1.65.2 / 2.6.10 | [Playwright test CLI](https://playwright.dev/docs/test-cli) · [Biome linter](https://biomejs.dev/linter/) |

## Static hosting

**GitHub Pages.** Push this repository, select GitHub Actions as the Pages source and manually run *Studio checks and Pages* on the default branch. The workflow tests the production build before uploading and deploying dist/. Push and pull request runs execute checks only. [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

**Cloudflare Pages.** Build locally with `npm ci && npm run build`. Upload dist/ using Pages Direct Upload. This route needs no hosted Rust toolchain. Both hosts can serve the same artifact. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Vite static deployment](https://vite.dev/guide/static-deploy.html)

## Engineering notes and license

[Architecture](docs/ARCHITECTURE.md) · [Measured benchmarks](docs/BENCHMARKS.md) · [Phase verification log](docs/PROGRESS.md) · [Contributor instructions](AGENTS.md)

Mosaic code is MIT-licensed. The bundled prints are public domain and the fonts ship with their own licenses. [MIT license](LICENSE) · [Artwork credits](public/art/CREDITS.md) · [Font and runtime notices](public/licenses/)

## Release and contribution

Run `CHROME_BIN=/usr/bin/google-chrome npm run verify` before submitting changes. Include a fixed-seed fixture for changes to search or rendering. The current prerelease uses portable JSON persistence. IndexedDB, exact optimizer-state restoration and animated exports are deferred. [Release audit](docs/RELEASE.md) · [Deployment](docs/DEPLOYMENT.md) · [Portfolio](docs/PORTFOLIO.md)
