//! Seeded triangular colour studies on bounded, opaque RGBA images.

#[derive(Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

struct Random(u32);

impl Random {
    fn next(&mut self) -> u32 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        self.0
    }
}

pub struct Study {
    pub pixels: Vec<u8>,
    pub triangles: u32,
    pub mse: f64,
}

// Vertices and sample centres use doubled coordinates for exact half-pixel tests.
fn edge(a: Point, b: Point, p: Point) -> i32 {
    (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
}

fn covers(a: Point, b: Point, p: Point) -> bool {
    let value = edge(a, b, p);
    value > 0 || (value == 0 && (a.y > b.y || (a.y == b.y && a.x < b.x)))
}

fn rasterize(source: &[u8], out: &mut [u8], width: usize, vertices: [Point; 3]) {
    let [a, b, c] = vertices;
    let visit = |sample: &mut dyn FnMut(usize)| {
        for y in a.y.min(b.y).min(c.y) / 2..(a.y.max(b.y).max(c.y) + 1) / 2 {
            for x in a.x.min(b.x).min(c.x) / 2..(a.x.max(b.x).max(c.x) + 1) / 2 {
                let p = Point {
                    x: 2 * x + 1,
                    y: 2 * y + 1,
                };
                if covers(a, b, p) && covers(b, c, p) && covers(c, a, p) {
                    sample(4 * (y as usize * width + x as usize));
                }
            }
        }
    };
    let mut sums = [0u32; 3];
    let mut count = 0;
    visit(&mut |i| {
        for ch in 0..3 {
            sums[ch] += u32::from(source[i + ch]);
        }
        count += 1;
    });
    if count > 0 {
        let rgb = sums.map(|sum| ((sum + count / 2) / count) as u8);
        visit(&mut |i| {
            out[i..i + 3].copy_from_slice(&rgb);
            out[i + 3] = 255;
        });
    }
}

fn axis(index: u32, cells: u32, length: u32, rng: &mut Random) -> i32 {
    let start = 2 * index * length / cells;
    if index == 0 || index == cells {
        return start as i32;
    }
    let radius = length / (3 * cells);
    start as i32 + (rng.next() % (2 * radius + 1)) as i32 - radius as i32
}

/// Render a translucent-image-safe preview (the caller composites on paper first).
/// Density specifies cells along the longer axis. Dimensions are capped before allocation.
pub fn render(
    rgba: &[u8],
    width: u32,
    height: u32,
    density: u32,
    seed: u32,
) -> Result<Study, &'static str> {
    if !(1..=512).contains(&width) || !(1..=512).contains(&height) {
        return Err("Image dimensions must be between 1 and 512 pixels.");
    }
    if rgba.len() != (4 * width * height) as usize || !(4..=32).contains(&density) {
        return Err("Invalid RGBA buffer or mesh density.");
    }
    if rgba.chunks_exact(4).any(|p| p[3] != 255) {
        return Err("Composite the target onto an opaque background first.");
    }
    let longest = width.max(height);
    let cells = |length: u32| ((density * length + longest / 2) / longest).clamp(1, length);
    let (cols, rows) = (cells(width), cells(height));
    let mut rng = Random(seed);
    let mut points = Vec::with_capacity(((rows + 1) * (cols + 1)) as usize);
    for row in 0..=rows {
        for col in 0..=cols {
            points.push(Point {
                x: axis(col, cols, width, &mut rng),
                y: axis(row, rows, height, &mut rng),
            });
        }
    }
    let mut pixels = vec![0; rgba.len()];
    for row in 0..rows {
        for col in 0..cols {
            let i = (row * (cols + 1) + col) as usize;
            let j = i + cols as usize + 1;
            let (a, b, c, d) = (points[i], points[i + 1], points[j + 1], points[j]);
            let faces = if rng.next() >> 31 == 0 {
                [[a, b, c], [a, c, d]]
            } else {
                [[a, b, d], [b, c, d]]
            };
            for face in faces {
                rasterize(rgba, &mut pixels, width as usize, face);
            }
        }
    }
    let metrics = fitness::compare(rgba, &pixels)?;
    Ok(Study {
        pixels,
        triangles: 2 * rows * cols,
        mse: metrics.mse,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn solid_images_cover_every_pixel_even_on_shared_edges() {
        for (w, h, d) in [
            (1, 1, 4),
            (1, 512, 32),
            (17, 23, 5),
            (256, 177, 16),
            (128, 128, 32),
        ] {
            let input = [19, 43, 67, 255].repeat(w * h);
            let study = render(&input, w as u32, h as u32, d, 0).unwrap();
            assert_eq!(study.pixels, input);
            assert_eq!(study.mse, 0.0);
        }
    }

    #[test]
    fn seeds_repeat_and_error_matches_independent_sum() {
        let input: Vec<_> = (0..4096)
            .flat_map(|i| [(i * 17) as u8, (i / 4) as u8, 99, 255])
            .collect();
        let run = |seed| render(&input, 64, 64, 8, seed).unwrap();
        let study = run(42);
        assert_eq!(study.triangles, 128);
        assert_eq!(study.pixels, run(42).pixels);
        assert_ne!(study.pixels, run(43).pixels);
        let error: f64 = input
            .iter()
            .zip(&study.pixels)
            .map(|(&a, &b)| (f64::from(a) - f64::from(b)).powi(2))
            .sum();
        assert_eq!(study.mse, error / (4096.0 * 3.0));
    }

    #[test]
    fn rejects_invalid_inputs() {
        for (w, h, d) in [(0, 1, 4), (513, 1, 4), (1, 1, 33), (2, 2, 4)] {
            assert!(render(&[255; 4], w, h, d, 1).is_err());
        }
        assert!(render(&[0; 4], 1, 1, 4, 1).is_err());
    }
}
pub mod fitness;
pub mod scene;
pub mod search;
