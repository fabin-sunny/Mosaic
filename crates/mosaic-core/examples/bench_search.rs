//! Reference search benchmark. Keep fixture and settings aligned with bench-search.mjs.
use mosaic_core::search::{Initialization, Search};
use std::time::Instant;
fn main() {
    println!("edge,limit,attempts,ms,fnv1a");
    for n in [64, 128, 256] {
        for limit in [16, 64] {
            let input: Vec<u8> = (0..n * n)
                .flat_map(|i| [(i % n) as u8, (i / n) as u8, 96, 255])
                .collect();
            let mut engine =
                Search::new(&input, n, n, 42, limit, 20, Initialization::Sampled).unwrap();
            let start = Instant::now();
            engine.step(256).unwrap();
            let elapsed = start.elapsed().as_secs_f64() * 1000.;
            let hash = engine.pixels().iter().fold(2166136261u32, |h, &b| {
                (h ^ u32::from(b)).wrapping_mul(16777619)
            });
            println!("{n},{limit},{},{elapsed:.3},{hash:08x}", engine.attempts());
        }
    }
}
