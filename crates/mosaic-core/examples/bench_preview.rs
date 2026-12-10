//! Reproducible preview-kernel baseline. See docs/BENCHMARKS.md.
use std::{hint::black_box, time::Instant};

fn main() {
    for size in [128, 256, 512] {
        let input: Vec<u8> = (0..size * size)
            .flat_map(|i| {
                let (x, y) = (i % size, i / size);
                [x as u8, (3 * y) as u8, (x ^ y) as u8, 255]
            })
            .collect();
        let run = || mosaic_core::render(black_box(&input), size, size, 18, 42).unwrap();
        for _ in 0..8 {
            black_box(run());
        }
        let mut timings = Vec::new();
        for _ in 0..31 {
            let start = Instant::now();
            let pixels = black_box(run());
            timings.push(start.elapsed().as_secs_f64() * 1000.0);
            black_box(pixels);
        }
        timings.sort_by(f64::total_cmp);
        let hash = run().pixels.into_iter().fold(2166136261u32, |h, b| {
            (h ^ u32::from(b)).wrapping_mul(16777619)
        });
        println!(
            "{size} px   median {:.3} ms   p95 {:.3} ms   fnv1a {hash:08x}",
            timings[15], timings[29]
        );
    }
}
