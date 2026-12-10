# Interview guide

| Question | Answer |
|---|---|
| Why Rust? | Native tests and the browser share the same bounded pixel math, mutation and search implementation. |
| Why WebAssembly? | It runs that compiled engine inside a static browser application. The trade-off is a build step and copies at the JS boundary. |
| Why not Python alone? | A Python server would change the local-processing architecture. A browser Python runtime would add a runtime dependency. |
| Why evolutionary optimization? | Ordered translucent shapes mix discrete layer operations and continuous-looking geometry. Candidate rendering provides a direct objective for derivative-free proposals. |
| Is hill climbing a GA? | Hill climbing tracks one incumbent. Genetic search maintains multiple candidates and recombines parent layers. |
| How does annealing escape local minima? | It sometimes accepts positive normalized error changes according to temperature and retains the best image separately. |
| How does crossover work? | Select parents by tournament, concatenate a prefix and suffix, bound the length, then mutate the child. |
| How is fitness measured? | Sum squared RGB differences. Divide by channel count for MSE. Display similarity as 100 × (1 − RMSE/255). |
| Why use workers? | A long sequence of candidate evaluations otherwise competes with input, layout and painting on the main thread. |
| How does pause work? | A timer yields between bounded batches. Pause cancels the next timer and retains active state. One evaluation can complete before the pause takes effect. |
| How is memory managed? | Limit image size, layer count and population. Transfer output buffers, thin history and terminate workers on source changes. |
| How are overlaps and transparency handled? | Clip each primitive, test pixel centres and alpha-composite its colour over the existing pixel in draw order. |
| What do seeds guarantee? | Identical normalized input, engine version and configuration reproduce the proposal sequence in the tested environment. Browser resampling may differ. |
| How is SVG generated? | Serialize validated numeric geometry into fixed polygon, circle and rectangle elements with opacity and rotation. |
| How were benchmarks run? | Release binaries, fixed gradient targets, seeds and proposal budgets. Report elapsed time, error and native/WASM output hashes. |
| What is the cost? | O(pixels × layers) worst-case per proposal, plus pixel scoring. Clipped bounds often reduce coverage work. |
| What limits the results? | RGB error ignores semantic content. Small budgets lose fine detail. JSON restores best layers rather than the evolutionary trajectory. |
| What would you improve next? | Profile recomposition, then compare conservative dirty-region updates against full-render pixels and acceptance traces. |
| Where does the image go? | A local file is decoded in the browser. The exported project embeds the image; sharing that file shares the source. |
