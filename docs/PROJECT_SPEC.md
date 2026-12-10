# MOSAIC — COMPLETE AUTONOMOUS PROJECT BUILD

## 1. YOUR ROLE AND OPERATING INSTRUCTIONS

Act as an autonomous senior software engineer, Rust systems engineer, evolutionary computing researcher, WebAssembly specialist, frontend developer, UI/UX designer, QA engineer and DevOps engineer.

Your mission is to build a complete, polished, technically impressive, production-quality open-source application named Mosaic from scratch.

I am a recent B.Tech Computer Science and Engineering graduate building a professional AI/ML engineering portfolio. I want this project to demonstrate genuine algorithmic intelligence, efficient computing, Rust systems engineering, mathematical understanding, software architecture and excellent visual design.

This is not a tutorial request. You are responsible for actually implementing the application inside the current repository.

### Autonomous execution rules

- Inspect the current workspace and installed development tools before starting.
- Create a detailed implementation plan.
- Persist all project requirements in AGENTS.md.
- Maintain a progress document containing completed tasks, current tasks, outstanding tasks, decisions and blockers.
- Execute every development phase sequentially.
- Do not stop after completing the initial architecture or foundation.
- Do not stop after completing individual phases to request routine approval.
- Automatically proceed to the next phase after verifying the previous phase.
- Resolve ordinary engineering decisions independently.
- When encountering an error, investigate the root cause, implement a fix and rerun the relevant verification.
- Never replace difficult functionality with fake implementations, mocked statistics or decorative animations.
- Prefer correctness, reliability and maintainability over unnecessary complexity.
- If a feature proves impractical, implement a simpler technically valid alternative and document the trade-off.
- Continue until the application satisfies the release acceptance criteria.
- If the session or context limit prevents completion, leave the repository in a buildable state and record precise continuation instructions in docs/PROGRESS.md.
- Preserve existing unrelated files and never perform destructive filesystem operations.
- Do not access credentials, private files or unrelated directories.
- Do not purchase services, create paid resources or deploy to an external account without authorization.
- Follow normal workspace sandbox and approval policies.
- Never claim that a test passed or a feature works unless it was actually verified.

Do not merely describe what should be implemented. Implement it.

---

# 2. PROJECT IDENTITY

Product name: Mosaic

Tagline: Art Through Evolution

Project category: Evolutionary Computing, Creative AI, Efficient Image Processing and Browser-Native AI.

Core concept:

Mosaic is an interactive generative art studio that reconstructs uploaded images using geometric primitives through evolutionary optimization.

A user selects an image. The application starts from a simple blank canvas or randomly initialized geometric artwork. An intelligent optimization algorithm then repeatedly modifies the artwork to minimize the difference between the reconstructed image and the original image.

The user watches the artwork evolve in real time.

The resulting artwork can be exported as a raster image, vector graphic or reusable project file.

This application must perform actual evolutionary optimization.

It must not use a large language model, diffusion model, external AI API or simulated evolution animation.

---

# 3. DEVELOPMENT ENVIRONMENT AND CONSTRAINTS

My computer specifications:

- Operating system: Fedora Linux 44 Workstation.
- Architecture: x86_64.
- Processor: AMD Ryzen 5 3400G, 4 physical cores and 8 threads.
- RAM: 8 GB.
- Graphics: AMD Radeon Vega 11 integrated graphics.
- Storage capacity: 1.2 TB.
- Desktop environment: GNOME.
- Windowing system: Wayland.
- AI coding assistant: Codex through ChatGPT Plus.

Important constraints:

- No dedicated GPU.
- No CUDA dependency.
- No mandatory WebGPU dependency.
- No paid AI APIs.
- No mandatory cloud computing.
- No mandatory backend server.
- No large pretrained AI models.
- No mandatory database.
- No mandatory Docker environment.
- No unnecessary heavyweight dependencies.
- Target zero additional infrastructure expenditure.
- Must remain usable on ordinary laptops with integrated graphics.
- Must be publicly accessible through a static website.
- Uploaded images and generated artwork must remain local to the browser.
- Must support modern desktop browsers.
- Provide reasonable mobile and tablet functionality with conservative computation budgets.

Use current compatible stable dependencies. Verify important dependency compatibility and APIs against authoritative documentation where available.

Avoid experimental technologies unless their use is justified and documented.

---

# 4. MANDATORY TECHNOLOGY STACK

## Computational engine

- Rust stable toolchain.
- Cargo workspace.
- WebAssembly target wasm32-unknown-unknown.
- wasm-bindgen.
- wasm-pack or a suitable reproducible WASM build workflow.
- Seeded random number generator compatible with native Rust and WASM.
- Serde for serialization where appropriate.
- Minimal dependencies for image processing and mathematics.

## Frontend

- React.
- TypeScript in strict mode.
- Vite.
- Tailwind CSS.
- Accessible lightweight component primitives.
- Lucide icons or equivalent.
- Canvas API.
- Web Workers.
- Lightweight charting library or custom Canvas/SVG charts.
- IndexedDB for optional local project persistence.

Use npm and commit the package lockfile unless the existing environment strongly favors another package manager.

## Testing

- Rust unit tests.
- Rust integration tests.
- Native performance benchmarks.
- Vitest or equivalent frontend testing.
- Playwright or equivalent browser-level testing where feasible.

## Deployment

- GitHub Actions.
- GitHub Pages compatibility.
- Cloudflare Pages compatibility.
- Static production build.

The final application must not depend on a running Rust backend service.

Rust performs computation inside the browser through WebAssembly.

---

# 5. SYSTEM ARCHITECTURE

Use a modular architecture with strong separation between:

1. Rust computational core.
2. Rust WebAssembly bindings.
3. Browser Web Worker.
4. Worker communication protocol.
5. React application state.
6. User interface.
7. Rendering.
8. Persistence.
9. Export.
10. Testing and benchmarking.

Suggested project structure:

```text
mosaic/
├── AGENTS.md
├── README.md
├── LICENSE
├── Cargo.toml
├── Cargo.lock
├── rust-toolchain.toml
├── .gitignore
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── crates/
│   ├── mosaic-core/
│   │   ├── Cargo.toml
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── color.rs
│   │   │   ├── geometry.rs
│   │   │   ├── image.rs
│   │   │   ├── primitives.rs
│   │   │   ├── rasterizer.rs
│   │   │   ├── fitness.rs
│   │   │   ├── mutation.rs
│   │   │   ├── candidate.rs
│   │   │   ├── config.rs
│   │   │   ├── metrics.rs
│   │   │   ├── serialization.rs
│   │   │   └── optimizers/
│   │   │       ├── mod.rs
│   │   │       ├── hill_climb.rs
│   │   │       ├── annealing.rs
│   │   │       └── genetic.rs
│   │   ├── tests/
│   │   └── benches/
│   └── mosaic-wasm/
│       ├── Cargo.toml
│       └── src/
│           └── lib.rs
├── web/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   ├── public/
│   │   ├── examples/
│   │   ├── icons/
│   │   └── favicon.svg
│   └── src/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── hooks/
│       ├── workers/
│       ├── engine/
│       ├── rendering/
│       ├── persistence/
│       ├── export/
│       ├── state/
│       ├── types/
│       ├── styles/
│       └── main.tsx
├── scripts/
├── tests/
├── examples/
└── docs/
    ├── ARCHITECTURE.md
    ├── ALGORITHMS.md
    ├── DEVELOPMENT_PLAN.md
    ├── PROGRESS.md
    ├── BENCHMARKS.md
    ├── DEPLOYMENT.md
    ├── USER_GUIDE.md
    └── DESIGN_SYSTEM.md
```

Treat this as an architectural starting point, not a rigid requirement to create unnecessary files.

Keep the implementation appropriately simple. Do not introduce abstractions solely to make the repository look large.

---

# PHASE 0 — ENVIRONMENT INSPECTION AND PROJECT PLANNING

Inspect the repository.

Check availability of:

- Git.
- Rust.
- Cargo.
- rustup.
- WebAssembly compilation target.
- wasm-bindgen or wasm-pack.
- Node.js.
- npm.
- Browser testing tools.

Check available system memory and disk space where appropriate.

Do not unnecessarily modify Fedora system settings.

Create:

- AGENTS.md containing permanent project instructions.
- docs/DEVELOPMENT_PLAN.md.
- docs/PROGRESS.md.
- docs/ARCHITECTURE.md.
- Initial README.
- Git ignore configuration.
- Open-source license.

Select a clear versioning strategy and choose an appropriate permissive license.

Create a phase-by-phase checklist covering every required feature and acceptance criterion.

Document important architectural decisions.

Proceed automatically to Phase 1.

---

# PHASE 1 — PROJECT FOUNDATION

Initialize the Cargo workspace.

Create the Rust core crate.

Create the WASM bindings crate.

Initialize the React and TypeScript frontend.

Configure Vite and Tailwind.

Configure formatting, linting and strict TypeScript.

Establish development and production build scripts.

Create a minimal real Rust function that executes in the browser through WASM.

Demonstrate that:

- Rust compiles natively.
- Rust tests execute successfully.
- Rust compiles to WebAssembly.
- The frontend can load the WASM module.
- The browser can execute a Rust function.
- The production frontend build succeeds.

Configure memory-conscious compilation settings suitable for 8 GB RAM.

Use limited build parallelism when necessary.

Create a preliminary application shell using the visual identity defined later in this prompt.

Do not spend time polishing placeholder screens before the computational engine works.

Update progress documentation and proceed.

---

# PHASE 2 — IMAGE REPRESENTATION AND PROCESSING

Implement image handling inside the computational architecture.

Support:

- RGBA pixel buffers.
- Image width and height validation.
- Safe buffer indexing.
- Dimension limits.
- Aspect-ratio-preserving resizing.
- Target image normalization.
- Explicit background color handling.
- Transparent image compositing.
- Conversion between browser image data and Rust buffers.

The frontend may use native browser APIs to decode uploaded images, avoiding unnecessary decoder dependencies in WASM.

Accept PNG, JPEG and WebP when supported by the browser.

Validate image dimensions and decoded sizes.

Handle unsupported or corrupted files gracefully.

Protect the application from oversized inputs and excessive memory allocation.

Default working resolution:

- Maximum dimension of 256 pixels.
- Preserve the original aspect ratio.

Low-resource mode:

- Maximum dimension of 128 pixels.

High-quality mode:

- Maximum dimension of 512 pixels.
- Display an appropriate performance warning.

Separate original image resolution, optimization resolution and output rendering resolution.

Add tests for image validation, dimensions, buffer lengths, transparency and resizing behavior.

Proceed automatically.

---

# PHASE 3 — GEOMETRIC PRIMITIVES AND RASTERIZATION

Implement a geometric primitive representation.

Required primitive types:

1. Triangle.
2. Circle or ellipse.
3. Rectangle.
4. Rotated rectangle.

Each primitive must support appropriate properties:

- Position.
- Dimensions.
- Vertices where applicable.
- Rotation where applicable.
- RGBA color.
- Opacity.
- Layer order.

Implement efficient CPU rasterization in Rust.

Requirements:

- Correct primitive coverage.
- Bounding-box clipping.
- Correct alpha compositing.
- Safe numerical conversions.
- Consistent color handling.
- Deterministic rendering.
- Correct draw order.
- Defined behavior for degenerate shapes.

Start with a straightforward reference rasterizer.

Do not prematurely implement complex SIMD or parallel rendering.

Write thorough tests covering:

- Known pixel outputs.
- Triangle orientation.
- Shape boundaries.
- Off-screen geometry.
- Alpha blending.
- Overlapping primitives.
- Empty canvases.
- Degenerate shapes.
- Invalid values.

Create small synthetic images to validate renderer correctness.

Proceed automatically after tests pass.

---

# PHASE 4 — FITNESS FUNCTIONS AND MATHEMATICAL FOUNDATION

Implement image comparison and fitness evaluation.

The initial objective function is RGB mean squared error between the target image and reconstructed artwork.

MSE = sum of squared RGB channel differences divided by the total number of compared channel values.

Normalize using the maximum possible error for the chosen pixel representation.

Define the displayed similarity metric explicitly.

For example:

Similarity percentage = 100 × (1 − normalized RMSE).

Clamp the displayed metric to its valid range.

Document that this is pixel similarity, not semantic similarity or human perceptual accuracy.

Also implement additional comparison metrics where appropriate:

- Mean absolute error.
- Root mean squared error.
- PSNR.
- Optional perceptual color-distance metric.

Keep the initial optimizer objective simple and computationally affordable.

Handle perfect matches correctly.

Avoid overflow during accumulated error calculations.

Implement tests using analytically predictable images.

Examples:

- Identical images produce zero error.
- Completely different black and white images produce maximal normalized error.
- Small controlled pixel changes produce expected metric changes.
- Equivalent reference and optimized calculations agree.

Document the mathematical definitions in docs/ALGORITHMS.md.

Proceed automatically.

---

# PHASE 5 — MUTATION ENGINE AND HILL CLIMBING

Implement a deterministic mutation system.

Support mutations such as:

- Change primitive position.
- Change size.
- Modify triangle vertices.
- Change rotation.
- Modify color.
- Modify opacity.
- Add a primitive.
- Remove a primitive.
- Reorder primitives.
- Replace a primitive.

Use bounded mutation parameters.

Prevent invalid geometry and invalid colors.

Implement seeded random number generation.

The same input image, seed, configuration and fixed iteration budget should produce reproducible results within the documented execution environment.

Implement hill-climbing optimization.

Algorithm:

1. Initialize a candidate artwork.
2. Calculate its fitness.
3. Create a mutated candidate.
4. Render the mutated candidate.
5. Calculate its fitness.
6. Accept the candidate if the objective improves.
7. Preserve the best candidate.
8. Repeat until paused, cancelled or a configured stopping condition is reached.

Maintain:

- Attempted iterations.
- Accepted mutations.
- Best error.
- Current error.
- Best artwork.
- Primitive count.
- Acceptance rate.
- Fitness history.

Implement progressive primitive construction as an optional strategy.

Begin with few shapes and gradually add more.

Provide meaningful initialization strategies:

- Blank background.
- Random primitives.
- Target-derived color sampling.

Clearly document target-informed initialization so comparisons remain fair.

Test:

- Reproducibility.
- Fitness improvement.
- Best-score monotonicity.
- Shape count limits.
- Mutation bounds.
- Cancellation boundaries.
- Zero-budget handling.

The core must be functional and testable before integrating it into the UI.

Proceed automatically.

---

# PHASE 6 — WEBASSEMBLY ENGINE API

Expose a small, stable, typed computational interface to JavaScript.

The API should support equivalent operations to:

- Create an engine.
- Load a target image.
- Configure optimization.
- Initialize a candidate.
- Execute a bounded number of optimization steps.
- Retrieve best fitness.
- Retrieve rendered artwork.
- Retrieve primitive data.
- Retrieve engine statistics.
- Export engine state.
- Restore engine state where supported.
- Dispose of engine resources.

Avoid unnecessary copying between Rust and JavaScript.

Use typed arrays for pixel buffers.

Ensure invalid input is converted into understandable JavaScript errors instead of uncontrolled panics where practical.

Document ownership and lifetime of memory exposed through WASM.

Do not allow JavaScript to retain invalid views after WASM memory changes.

Create a typed TypeScript wrapper around the generated WASM interface.

Provide tests for the engine interface.

Verify actual WASM execution in a browser.

Proceed automatically.

---

# PHASE 7 — WEB WORKER AND RESPONSIVE COMPUTATION

Move evolutionary optimization into a dedicated Web Worker.

The UI must remain responsive while optimization runs.

Implement a strongly typed communication protocol.

Worker commands should include:

- Initialize.
- Load image.
- Configure.
- Start.
- Pause.
- Resume.
- Reset.
- Stop.
- Request snapshot.
- Export state.
- Restore state.

Worker events should include:

- Ready.
- Started.
- Progress.
- Frame.
- Paused.
- Completed.
- Cancelled.
- Error.
- Export result.

Use bounded optimization batches rather than an endless blocking loop.

Yield between batches so the worker can process pause and cancellation messages.

Do not send a complete image buffer after every mutation.

Throttle visual updates and metrics updates.

Use transferable buffers where appropriate.

Prevent outdated messages from previous sessions affecting the current session.

Track session identifiers or generation identifiers.

Ensure:

- Pause works.
- Resume continues correctly.
- Reset does not leave old computation active.
- Replacing an image cancels the previous job safely.
- Worker failures produce recoverable UI errors.
- Workers are terminated when no longer needed.

Start with one worker.

Do not introduce multithreaded WASM unless there is a measured benefit and compatibility is adequately addressed.

Proceed automatically.

---

# PHASE 8 — COMPLETE VISUAL DESIGN SYSTEM

Build a visually exceptional creative software product.

Product identity:

Mosaic.

Art Through Evolution.

Design philosophy:

A premium creative studio meets a scientific visualization instrument.

The application should feel intentional, calm, tactile, professional and sophisticated.

Avoid generic SaaS dashboard templates.

Avoid excessive cards, glassmorphism, neon colors, excessive gradients and large decorative headings that reduce workspace area.

## Color palette

Use a coherent warm-dark visual system.

Suggested dark palette:

- Main background: #121211.
- Workspace background: #181817.
- Elevated surfaces: #22211F.
- Borders: #34322F.
- Primary text: #F1ECE3.
- Secondary text: #A9A49B.
- Primary accent: #D4B18A.
- Copper accent: #B97853.
- Muted green: #819888.
- Error: restrained warm red.

Adjust for contrast accessibility.

Provide a refined light theme if it can be implemented without compromising the primary design.

## Typography

- Clean modern sans-serif for interface.
- Editorial typography for product identity.
- Monospaced or tabular numerical typography for technical metrics.
- Prefer locally available or self-hosted appropriately licensed fonts.

## Logo

Create an original geometric SVG logo representing several triangular fragments forming a larger square.

Include:

- Main logo.
- Compact mark.
- Favicon.
- Application icon.

## Desktop layout

Use an artwork-first workspace.

Top application bar:

- Mosaic logo.
- Current project name.
- Studio navigation.
- Help or keyboard shortcut access.
- Theme control.
- Export action.
- Project status.

Central workspace:

- Original image canvas.
- Evolving artwork canvas.
- Side-by-side viewing mode.
- Comparison mode.
- Optional artwork-only viewing mode.
- Zoom and fit controls.

Control panel:

- Image import.
- Algorithm selection.
- Primitive configuration.
- Mutation settings.
- Working resolution.
- Computation budget.
- Seed.
- Start, pause, resume and reset.
- Advanced settings.

Bottom or secondary analytics area:

- Fitness history.
- Iteration rate.
- Acceptance rate.
- Elapsed active computation time.
- Shape count.
- Best error.
- Similarity.
- Algorithm state.

Use collapsible panels so users can prioritize the artwork.

## Responsive behavior

Desktop:

- Full workspace.
- Side-by-side canvases and persistent controls.

Tablet:

- Collapsible controls.
- Adaptive chart layout.

Mobile:

- Stacked image views.
- Compact control drawer.
- Conservative computation defaults.

## Interaction design

- Keyboard-accessible controls.
- Meaningful tooltips.
- Clear active and disabled states.
- Subtle transitions.
- Respect reduced-motion preferences.
- Visible keyboard focus.
- Responsive dialogs.
- Accessible form labels.
- Appropriate contrast.
- Screen-reader-friendly status announcements without excessive updates.

## Empty state

Create a visually refined onboarding screen with:

- Clear explanation of the application.
- Drag-and-drop image area.
- Select image action.
- Try an example action.
- Short explanation of local processing.
- No sign-in requirement.

## Loading and errors

Show meaningful loading states.

Handle:

- WASM initialization failure.
- Unsupported browser.
- Unsupported image.
- Oversized image.
- Worker failure.
- Invalid project file.
- Export failure.

Do not show fake progress indicators.

Implement the complete design system, then continue.

---

# PHASE 9 — COMPLETE INTERACTIVE STUDIO

Connect the frontend to the actual optimization engine.

Implement the following mandatory features:

## Import

- File picker.
- Drag-and-drop.
- Example image gallery.
- Image preview.
- Input validation.
- Replace image.
- Clear current project.
- Display image dimensions.

## Studio controls

- Start.
- Pause.
- Resume.
- Stop.
- Reset.
- Algorithm selection.
- Primitive type selection.
- Maximum primitive count.
- Mutation strength.
- Working resolution.
- Computation budget.
- Random seed.
- Background color.
- Initialization strategy.

Clearly distinguish settings that can change during a run from settings requiring reinitialization.

## Artwork visualization

- Display target image.
- Display actual best reconstructed artwork.
- Fit to viewport.
- Zoom.
- Side-by-side mode.
- Before-and-after slider.
- Artwork-only mode.
- Toggle primitive outlines when practical.
- Fullscreen or expanded preview.

## Real-time analytics

Display measured values:

- Best similarity.
- Current objective value.
- Attempted iterations.
- Accepted mutations.
- Acceptance rate.
- Iterations per second.
- Active computation time.
- Current primitive count.
- Optimization state.
- Fitness history.

Avoid invented or hardcoded statistics.

Ensure fitness charts display real engine output.

Limit chart history size through downsampling or bounded retention.

## Performance presets

Eco:

- Small image resolution.
- Conservative computation batches.
- Reduced update frequency.
- Lower default shape budget.

Balanced:

- Default desktop settings.
- Moderate resolution.
- Responsive update frequency.

Quality:

- Higher resolution.
- Higher shape budget.
- Clear warning about additional computation.

Presets should adjust real configuration values.

## Demo experience

Provide a one-click example.

A recruiter should be able to open the hosted website and start an actual optimization session within a few interactions.

The demo should not require downloading an image manually.

Continue automatically.

---

# PHASE 10 — ADVANCED OPTIMIZATION ALGORITHMS

Implement simulated annealing.

Requirements:

- Configurable initial temperature.
- Cooling schedule.
- Acceptance probability.
- Ability to accept worse candidates according to the annealing rule.
- Preserve the best candidate separately.
- Document temperature behavior and stopping conditions.

Implement a genuine population-based genetic algorithm.

Requirements:

- Small configurable population.
- Seeded initialization.
- Candidate evaluation.
- Selection strategy, such as tournament selection.
- Crossover.
- Mutation.
- Elitism.
- Best-candidate preservation.
- Generation tracking.
- Population memory limits.

Use conservative defaults suitable for 8 GB RAM.

Do not implement a massive population.

A small population, low-resolution images and bounded work per generation are preferred.

Clearly explain the difference between hill climbing, simulated annealing and genetic algorithms.

Implement an algorithm comparison feature.

Allow comparison using:

- The same target image.
- The same seed policy.
- Equivalent initialization rules where feasible.
- Equivalent numbers of fitness evaluations or equal active computation time.
- Consistent working resolution.
- Consistent primitive limits.

Do not compare one genetic generation to one hill-climbing mutation as though they represent equivalent computational work.

Show fitness curves and measured timing.

Add tests ensuring each algorithm behaves according to its documented rules.

Proceed automatically.

---

# PHASE 11 — EVOLUTION HISTORY AND REPLAY

Implement an evolution history feature.

Periodically capture best-candidate checkpoints.

Do not store every full-resolution frame.

Use bounded snapshot retention.

Prefer primitive-state snapshots or compressed/downsampled previews where appropriate.

Provide:

- Evolution timeline.
- Snapshot thumbnails.
- Scrubbing through recorded checkpoints.
- View initial, intermediate and final artwork.
- Fitness associated with each checkpoint.
- Return to live optimization view.

Optional:

- Animated playback through captured checkpoints.
- Export a short animation only if implemented reliably using browser-supported formats and without large dependencies.

Keep memory consumption bounded.

Clearly distinguish recorded evolution history from live engine state.

Proceed automatically.

---

# PHASE 12 — EXPORT AND LOCAL PROJECT PERSISTENCE

Implement PNG export.

Requirements:

- Export actual reconstructed artwork.
- Allow output resolution selection within safe bounds.
- Preserve aspect ratio.
- Export from the final primitive representation when appropriate.
- Avoid merely enlarging a low-resolution preview when geometry can be rerendered.

Implement SVG export.

Requirements:

- Represent actual geometric primitives as vector elements.
- Preserve color, opacity, order and transforms.
- Include the correct viewBox.
- Produce valid standalone SVG.
- Escape or validate serialized values.
- Avoid scripts or external resources.

Test that exported SVG visually corresponds to the rendered artwork, accounting for documented rasterization differences.

Implement versioned JSON project export.

Include:

- Schema version.
- Algorithm configuration.
- Seed.
- Primitive data.
- Relevant metrics.
- Target metadata.
- Target image data if needed for complete project restoration.
- Saved checkpoint or engine state as supported.

If exact optimizer continuation is supported, include and restore the required random generator and optimizer state.

If exact continuation is not supported, document that restoration resumes from the saved artwork rather than recreating an identical uninterrupted run.

Implement JSON project import.

Validate:

- Schema version.
- Numerical values.
- Buffer sizes.
- Primitive counts.
- Dimensions.
- Configurations.
- Unsupported fields.
- Corrupted files.

Do not execute imported content.

Implement optional IndexedDB persistence.

Provide:

- Save project locally.
- Open saved project.
- Rename project.
- Delete project with confirmation.
- Graceful handling of storage quota limitations.
- Clear indication that browser storage is not a permanent backup.

Do not transmit project data to external servers.

Proceed automatically.

---

# PHASE 13 — PERFORMANCE ENGINEERING

Profile the actual application before optimizing.

Measure:

- Native Rust execution performance.
- Release WASM execution performance.
- Fitness evaluations per second.
- Rasterization time.
- Fitness calculation time.
- Worker messaging overhead.
- Browser update frequency.
- WASM binary size.
- Memory consumption where measurable.

Create a reference benchmark suite using:

- 64-pixel maximum dimension.
- 128-pixel maximum dimension.
- 256-pixel maximum dimension.
- Several primitive counts.
- Fixed seeds.
- Fixed iteration budgets.
- Repeatable synthetic or appropriately licensed target images.

Record actual hardware and software environment.

Investigate measured bottlenecks.

Potential optimizations:

- Primitive bounding boxes.
- Scratch-buffer reuse.
- Reduced allocations.
- Incremental fitness calculation.
- Dirty-region rendering.
- Cached intermediate rendering where justified.
- Efficient pixel formats.
- Batched worker updates.
- Transferable buffers.
- Bounded statistics history.
- Adaptive mutation scheduling.
- Optional native parallel execution for benchmarks.

Important correctness rule:

If modifying or reordering overlapping translucent primitives, account for all affected layers and pixels.

Do not assume dirty-region fitness remains correct without testing compositing effects.

Compare every optimized implementation against the reference implementation.

Use deterministic test cases.

Do not sacrifice correctness for fabricated performance improvements.

Prioritize a responsive UI and predictable memory usage.

Configure release build optimization.

Consider WASM binary size optimization if supported by the toolchain.

Do not introduce aggressive compiler optimizations without measuring their trade-offs.

Performance goals:

- No unbounded memory growth.
- Responsive pause and cancellation.
- Smooth interaction while optimization runs.
- Reasonable default runtime on the specified Ryzen 5 3400G.
- Usable 128-pixel low-resource mode.
- Graceful degradation on slower devices.

Treat these as goals, not achieved measurements.

Document actual results and unresolved limitations.

Proceed automatically.

---

# PHASE 14 — BENCHMARKING AND REFERENCE COMPARISON

Create a small standalone Python reference implementation using lightweight dependencies, only if feasible without complicating the primary project.

The reference should implement comparable basic image fitness evaluation and hill-climbing optimization.

Its purpose is educational and comparative.

Keep the algorithm, image resolution, iteration count and evaluation rules equivalent.

Benchmark:

- Native Rust.
- Rust compiled to WebAssembly.
- Python reference where implemented.

Do not claim Rust is faster without measured evidence.

Avoid comparing fundamentally different implementations without disclosing the differences.

Record:

- Hardware.
- Operating system.
- Browser version.
- Toolchain versions.
- Build configuration.
- Dataset or target image.
- Seed.
- Number of trials.
- Median runtime.
- Runtime variation.
- Relevant memory measurements when available.
- Known limitations.

Create docs/BENCHMARKS.md.

Add commands for reproducing benchmarks.

Provide charts or tables based only on actual data.

If the current environment cannot run a particular benchmark, provide the benchmark script and clearly mark the result as unmeasured.

Proceed automatically.

---

# PHASE 15 — PORTFOLIO-QUALITY POLISH

Review the rendered application, not just source code.

Run the development server.

Use browser inspection or browser automation if available.

Inspect the application at representative viewport widths:

- 1440 pixels.
- 1280 pixels.
- 768 pixels.
- 390 pixels.

Review:

- Typography.
- Spacing.
- Visual hierarchy.
- Image canvas prominence.
- Chart legibility.
- Control density.
- Mobile responsiveness.
- Button states.
- Empty states.
- Error states.
- Loading states.
- Keyboard navigation.
- Contrast.
- Reduced-motion behavior.

Remove visual clutter.

Avoid repetitive generic card layouts.

Make the workspace feel like professional creative software.

Add a concise educational explanation of evolutionary optimization.

Include an in-app algorithm information panel explaining:

- Hill climbing.
- Simulated annealing.
- Genetic algorithms.
- Mutation.
- Fitness.
- Pixel similarity.
- Computational trade-offs.

Add a brief privacy statement explaining that image processing takes place locally in the browser.

Verify that this statement accurately reflects the application.

Add accessible shortcuts for common operations.

Provide helpful tooltips for technical controls.

Add original geometric branding assets.

Provide an appropriately licensed example image gallery.

Prefer original procedural or synthetic images as built-in examples to avoid licensing problems.

If public-domain or openly licensed artwork is included, document its source, attribution and license.

Ensure the application has meaningful HTML metadata.

Include:

- Page title.
- Description.
- Favicon.
- Social preview asset.
- Open Graph metadata where practical.

Create screenshots using the actual application if browser tooling is available.

Do not create fake application screenshots.

Proceed automatically.

---

# PHASE 16 — COMPREHENSIVE TESTING

Perform a full testing and correctness audit.

## Rust tests

Cover:

- Pixel buffer validation.
- Primitive geometry.
- Rasterization.
- Alpha compositing.
- Fitness calculation.
- Mutation bounds.
- Deterministic random seeds.
- Hill climbing.
- Simulated annealing.
- Genetic algorithm selection and crossover.
- Best-candidate preservation.
- Serialization.
- Invalid input.
- Image dimensions.
- Resource limits.
- Reference versus optimized implementation agreement.

## Frontend tests

Cover:

- Worker message handling.
- State transitions.
- Input validation.
- Control configuration.
- Pause and resume states.
- Reset handling.
- Error handling.
- Metric formatting.
- Project import and export.
- Chart data processing.

## Browser integration tests

Where browser tooling is available, test:

1. Open the application.
2. Load an example image.
3. Start actual optimization.
4. Verify the iteration counter increases.
5. Verify actual artwork is generated.
6. Verify best fitness improves on a suitable deterministic fixture.
7. Pause.
8. Verify computation stops within a bounded interval.
9. Resume.
10. Change appropriate controls.
11. Reset.
12. Export PNG.
13. Export SVG.
14. Save a JSON project.
15. Restore a JSON project.
16. Handle an invalid upload.
17. Verify responsive layout.
18. Verify the production build loads WASM correctly.
19. Verify static hosting base paths.
20. Verify no mandatory inference network requests occur.

Use small fixtures and deterministic iteration budgets.

Avoid flaky timing-dependent assertions where possible.

Verify exported files have valid contents.

Run:

- cargo fmt checks.
- cargo clippy.
- cargo test.
- Native release build.
- WASM release build.
- Frontend type checking.
- Frontend linting.
- Frontend tests.
- Production frontend build.
- Browser smoke tests if available.

Fix discovered issues.

Do not suppress failing tests merely to achieve a green build.

Clearly record tests that cannot be run due to environmental limitations.

Proceed automatically.

---

# PHASE 17 — SECURITY, PRIVACY AND RELIABILITY

Review application security.

Requirements:

- No execution of uploaded files.
- No execution of imported JSON content.
- Validate file types and decoded image dimensions.
- Limit resource usage.
- Bound primitive counts.
- Bound genetic population sizes.
- Bound snapshot history.
- Reject invalid numerical values.
- Avoid untrusted HTML injection.
- Export SVG without scripts or external references.
- Revoke unused object URLs.
- Clean up workers and browser resources.
- Handle unexpected worker termination.
- Ensure predictable recovery after errors.

Review privacy:

- No image uploads to external services.
- No external inference APIs.
- No unnecessary analytics.
- No account requirement.
- No mandatory remote storage.
- No secrets in source code.

Avoid unnecessarily loading third-party runtime scripts.

Pin dependencies through appropriate lockfiles.

Check for relevant dependency vulnerabilities if auditing tools and network access are available.

Do not make unsupported security guarantees.

Document limitations.

Proceed automatically.

---

# PHASE 18 — BUILD AND DEPLOYMENT AUTOMATION

Create simple reproducible commands for local development.

Provide equivalent workflows for:

- Initial setup.
- Development mode.
- Native Rust tests.
- WASM build.
- Frontend tests.
- Production build.
- Local production preview.
- Benchmarks.

Prefer root-level convenience scripts or a simple Makefile if beneficial.

Avoid unnecessary system dependencies.

Create GitHub Actions continuous integration.

CI should:

- Install the required Rust toolchain.
- Install the WASM target.
- Install the required WASM build tools.
- Install a compatible Node.js version.
- Install frontend dependencies from the lockfile.
- Run Rust formatting checks.
- Run Clippy.
- Run Rust tests.
- Build WASM.
- Run frontend type checking.
- Run frontend tests.
- Build production assets.
- Run browser smoke tests where practical.

Create a GitHub Pages deployment workflow.

Handle repository subpath deployment correctly.

Ensure asset URLs, WASM URLs and worker URLs are compatible with static hosting.

Avoid relying on server-side routing.

If client-side routing is used, configure an appropriate static-hosting strategy.

Document Cloudflare Pages deployment.

The application must work when served from static files through a normal HTTP server.

Do not assume opening index.html directly with file:// is sufficient.

Do not publish to an external account without authorization.

Prepare everything required for deployment and provide exact instructions.

Proceed automatically.

---

# PHASE 19 — COMPLETE TECHNICAL DOCUMENTATION

Create a professional README.md.

Include:

- Product name and logo.
- Concise project description.
- Actual screenshot when available.
- Live demo placeholder until deployment is verified.
- Main features.
- Technology stack.
- Architecture diagram.
- Algorithm descriptions.
- Local development instructions.
- Testing instructions.
- Build instructions.
- Deployment instructions.
- Benchmark summary.
- Privacy explanation.
- Known limitations.
- License.
- Image attribution.
- Contribution instructions.

Do not insert fake badges, fake deployment URLs or unmeasured benchmark claims.

Create docs/ARCHITECTURE.md.

Explain:

- Rust core.
- WASM boundary.
- Worker protocol.
- Frontend state management.
- Rendering pipeline.
- Image lifecycle.
- Export workflow.
- Persistence architecture.

Include Mermaid diagrams where appropriate.

Create docs/ALGORITHMS.md.

Explain:

- Primitive representation.
- Rasterization.
- Alpha compositing.
- Fitness equations.
- Mutation operators.
- Hill climbing.
- Simulated annealing.
- Genetic algorithms.
- Complexity considerations.
- Deterministic execution.
- Fair algorithm comparison.
- Trade-offs and limitations.

Create docs/BENCHMARKS.md.

Include actual measured results and reproduction instructions.

Create docs/USER_GUIDE.md.

Explain how to use every major application feature.

Create docs/DEPLOYMENT.md.

Provide step-by-step GitHub Pages and Cloudflare Pages instructions.

Create docs/DESIGN_SYSTEM.md.

Document the visual identity, color tokens, typography and reusable UI patterns.

Create docs/PROGRESS.md.

Ensure it accurately reflects completion status.

Proceed automatically.

---

# PHASE 20 — RESUME AND PORTFOLIO MATERIAL

Create docs/PORTFOLIO.md.

Include:

1. A concise project introduction.
2. A professional portfolio description.
3. A technical project description.
4. Four strong resume bullet points based on implemented functionality.
5. A 60-second demonstration video script.
6. A longer project presentation script.
7. Suggested screenshot compositions.
8. Suggested GitHub repository description.
9. Relevant GitHub topics.
10. A LinkedIn project announcement draft.
11. Key engineering challenges and solutions.
12. Actual measured performance results where available.

Create docs/INTERVIEW_GUIDE.md.

Include interview questions and accurate answers covering:

- Why Rust?
- Why WebAssembly?
- Why not Python alone?
- Why evolutionary optimization?
- Is hill climbing a genetic algorithm?
- How does simulated annealing escape local minima?
- How does crossover work?
- How is fitness measured?
- Why use Web Workers?
- How is browser responsiveness maintained?
- How is image memory managed?
- How are primitive overlaps handled?
- How does alpha compositing work?
- How do deterministic seeds work?
- How is SVG generated?
- How were performance benchmarks conducted?
- What are the limitations?
- How could the application be improved?
- What is the computational complexity?
- How does the application preserve user privacy?

The answers must correspond to the actual implementation rather than hypothetical functionality.

Do not inflate my resume claims.

Proceed automatically.

---

# PHASE 21 — FINAL RELEASE AUDIT

Perform a complete repository review.

Review:

- Architecture.
- Correctness.
- Algorithm implementations.
- Dependency choices.
- Code readability.
- Memory usage.
- Worker lifecycle.
- UI functionality.
- Visual quality.
- Accessibility.
- Browser compatibility.
- Export correctness.
- Documentation.
- Build reproducibility.
- Testing.
- Static deployment configuration.
- Security and privacy.

Remove:

- Unused dependencies.
- Dead code.
- Temporary debugging output.
- Unnecessary placeholder components.
- Fake data.
- Abandoned implementation paths.
- Unnecessary generated artifacts.
- Unused assets.

Do not remove legitimate development documentation or tests.

Run the entire verification suite again.

Create a final release checklist.

Verify the production build from a clean or reproducible setup where practical.

Prepare version 1.0.0 when the acceptance criteria are satisfied.

Do not label an incomplete or broken build as version 1.0.0.

If necessary, label it as a prerelease and document remaining work.

---

# 6. FINAL RELEASE ACCEPTANCE CRITERIA

The project is complete only when:

- The application builds reproducibly.
- The browser loads a real Rust-generated WASM module.
- A user can upload a supported image.
- Example images are available.
- A genuine evolutionary optimizer reconstructs images using geometric primitives.
- Hill climbing is implemented correctly.
- Simulated annealing is implemented correctly.
- A genuine population-based genetic algorithm is implemented.
- Fitness values are real and mathematically documented.
- Optimization runs in a Web Worker.
- The application remains responsive.
- Start, pause, resume, stop and reset function correctly.
- The displayed artwork corresponds to actual engine output.
- Performance metrics come from real measurements.
- Multiple primitive types work.
- Users can control optimization parameters.
- Evolution history works within bounded memory limits.
- PNG export works.
- SVG export works.
- JSON project save and restore work as documented.
- Invalid input is handled gracefully.
- The visual interface is polished and responsive.
- Required tests pass or environmental verification limitations are clearly documented.
- Static production assets build successfully.
- GitHub deployment configuration exists.
- Cloudflare deployment instructions exist.
- No paid external service is required.
- No dedicated GPU is required.
- Uploaded images remain local to the browser.
- README and technical documentation are complete.
- Benchmark scripts exist.
- Resume and interview materials reflect actual implemented functionality.
- There are no fabricated statistics or false performance claims.

Advanced optional features must not destabilize the mandatory application.

If optional features are deferred, list them separately.

---

# 7. FINAL OUTPUT REQUIRED FROM YOU

After implementing and verifying the entire project, provide a structured final report containing:

## Project status

- Completed features.
- Deferred features.
- Known limitations.
- Release readiness.

## Technical architecture

- Important components.
- Algorithms implemented.
- Significant engineering decisions.

## Verification results

- Tests executed.
- Tests passed.
- Tests failed.
- Tests not run.
- Actual benchmark results.
- Browser verification status.

## Local execution

Provide exact commands for my Fedora computer to:

- Install missing project dependencies.
- Start development mode.
- Open the application.
- Run tests.
- Run benchmarks.
- Build production assets.
- Preview the production build.

## Deployment

Provide exact instructions for:

- Creating or configuring a GitHub repository.
- Pushing the completed project.
- Enabling GitHub Pages.
- Deploying using the supplied workflow.
- Deploying to Cloudflare Pages as an alternative.

Do not invent live URLs before deployment.

## Portfolio materials

Provide:

- Final project description.
- Resume bullet points.
- Demo video outline.
- Recommended screenshots.
- Key technical interview topics.

## Repository continuation

Ensure AGENTS.md, docs/DEVELOPMENT_PLAN.md and docs/PROGRESS.md contain enough information for another Codex session to continue without access to this conversation.

---

# 8. EXECUTION DIRECTIVE

Begin now.

Inspect the current project directory.

Create the necessary project files and persistent instructions.

Work through Phase 0 to Phase 21 sequentially.

Implement real functionality.

Run tests after each major phase.

Fix issues before proceeding.

Update persistent progress records.

Do not stop merely because a phase has been completed.

Continue autonomously until the full project is complete or an actual environmental, authorization or session limitation prevents further work.

When blocked, document the exact blocker and leave the project in a recoverable state.

Your responsibility is to deliver a functioning, visually exceptional, mathematically grounded, efficient and publicly deployable browser-native evolutionary computing application.

Build Mosaic as a project that a computer science graduate can confidently demonstrate and defend in a technical interview.

Prioritize genuine engineering over superficial appearances.

Start implementation immediately.