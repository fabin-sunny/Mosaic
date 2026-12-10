# Working on Mosaic

Mosaic is a local-first evolutionary art studio for modest CPU-only hardware. Read docs/PROGRESS.md and docs/DEVELOPMENT_PLAN.md before choosing a phase. Implement the requested phase and verify its exit criteria before expanding scope.

- Explain substantial architecture changes and their trade-offs before implementing them. Preserve unrelated files.
- Keep pixel math and optimizer state in mosaic-core. Keep wasm-bindgen conversions in mosaic-wasm, scheduling in the dedicated worker and interaction in React.
- Use seeded integer randomness. Document pixel coordinates, blending, normalization, objective and stopping rules. Compare optimized output and fitness to the straightforward reference before shipping a speedup.
- Keep a single worker, bounded memory, bounded batches and transferable buffers. Keep uploaded pixels local. Ship assets locally with provenance.
- Report only measured values. Distinguish preview generation, hill climbing, annealing and population evolution in the UI and docs.
- Keep controls keyboard accessible, include mobile layouts and provide actionable error messages.
- Commit both lockfiles when changing dependencies. Exclude build output. Use the commands in README for formatting, lint, tests and a real production browser smoke test.
- After each phase, update the roadmap, progress log, changed files, verification results and commands. Record actual benchmark conditions and limitations. Never invent a passing check.

The complete project requirements in docs/PROJECT_SPEC.md are part of these instructions. Follow its numbered phases 0–21 in order. Give a short plain-language explanation after each verified phase.
