# Image mathematics and search

## Phase 1 · Seeded mesh study

A grid follows the aspect ratio of the normalized image. Density sets the number of cells on its longer side. Dimensions are rounded and each cell count is clamped to its corresponding pixel dimension. Seeded jitter moves interior vertex coordinates while keeping the outer boundary on the image rectangle. Each cell splits along one seeded diagonal.

The 32-bit linear congruential generator advances by `s = (1664525s + 1013904223) mod 2^32`. This simple generator makes the integration fixture repeatable, including seed zero. The split decision uses the high bit. Lock the generator and its consumption order when defining future project-file reproducibility.

Triangle coverage uses integer cross products at pixel centres. Doubled coordinates represent half pixels exactly. A directed top-left tie break assigns shared edges to one face. Each face receives the rounded arithmetic mean of the source RGB samples it covers. For a fixed footprint, that integer colour minimizes squared channel error. A second pass paints the covered pixels. This preview involves no mutation, population or fitness history.

## Measurements

For N normalized opaque pixels and three 8-bit sRGB channels, accumulate

```text
SSE = sum over pixels and RGB channels of (target − rendered)²
MSE = SSE / (3N)
Similarity (%) = 100 × (1 − sqrt(MSE) / 255)
```

A perfect reproduction scores 100%. Black versus white scores 0%. Similarity measures channel error and makes no claim about perceptual similarity. Alpha is resolved during normalization. The accumulator uses 64 bits to accommodate high-contrast images.

The histogram groups brightness values into 48 uniform bins. Integer channel weights (54R + 183G + 19B) / 256 approximate luma in sRGB. Curves share one vertical scale. The displayed face count is the number of mesh triangles generated. The render timer spans the WASM call through output extraction and excludes source decoding, charting and painting.

## Implemented optimizers

| Method | Search state | Update rule |
| --- | --- | --- |
| Hill climbing | One current candidate | Propose a seeded mutation and retain a strictly lower-error candidate. |
| Simulated annealing | One current candidate plus best ever | Accept improvements, and accept a worsening change of normalized error Δ with probability exp(−Δ/T) as temperature T decreases. |
| Genetic algorithm | A bounded population of ordered primitive lists | Select parents by tournament, cross their layer sequences, mutate offspring and preserve elites during replacement. |

Hill climbing is a single-candidate local search. A population genetic algorithm combines multiple parents and maintains several competing candidates. Use evaluation counts for comparisons because the amount of work per generation depends on population size. Preserve best-ever state independently for display and export.

The reference renderer evaluates the entire ordered layer list. Dirty-region recomposition and incremental SSE require pixel-for-pixel parity and identical acceptance decisions over identical seeded proposals before becoming a default. The acceptance criteria are recorded in [the development plan](DEVELOPMENT_PLAN.md).

MAE averages absolute RGB differences. RMSE is the square root of MSE. PSNR is 10 log10(255²/MSE) dB and tends to positive infinity at a perfect match.


## Layered search

A circle stores centre and radius. A rectangle stores centre, dimensions and angle. A triangle stores three vertices. Rasterization clips each bounding box, tests pixel centres, and composites RGB with integer rounding in layer order. A proposal changes coordinates, size, orientation, colour, opacity or the layer list. Target-derived colours make proposals image-informed.

Annealing uses normalized squared-error difference and temperature T₀/(1 + attempts/1000). The current candidate can worsen while the display retains the best. Steady-state genetic search grows a population of 2–16 members, uses two-way tournaments, joins a prefix and suffix from selected parents, mutates the child and replaces the worst member when competitive. One attempt evaluates one proposal. No full-population generation clock is needed.

For P pixels and L layers, worst-case work per candidate is O(PL), followed by O(P) scoring. Hill climbing can stop scoring when a partial sum reaches the incumbent error. Every layer still participates in rasterization. Genetic population storage is O(population × L) in addition to working images. Benchmark comparisons use identical input pixels, seeds and proposal counts.
