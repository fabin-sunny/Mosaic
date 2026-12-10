//! Reference renderer. Coordinates are in working pixels, sampled at pixel centres.
#[derive(Clone, Debug, PartialEq, serde::Serialize, serde::Deserialize)]
pub enum Geometry {
    Triangle([[i32; 2]; 3]),
    Circle {
        x: i32,
        y: i32,
        radius: u16,
    },
    Rectangle {
        x: i32,
        y: i32,
        width: u16,
        height: u16,
        degrees: i16,
    },
}

#[derive(Clone, Debug, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Shape {
    pub geometry: Geometry,
    pub rgba: [u8; 4],
}

fn cross(a: [i32; 2], b: [i32; 2], x: f64, y: f64) -> f64 {
    (f64::from(b[0]) - f64::from(a[0])) * (y - f64::from(a[1]))
        - (f64::from(b[1]) - f64::from(a[1])) * (x - f64::from(a[0]))
}

pub fn paint(
    width: u32,
    height: u32,
    background: [u8; 3],
    layers: &[Shape],
) -> Result<Vec<u8>, &'static str> {
    if !(1..=512).contains(&width) || !(1..=512).contains(&height) || layers.len() > 512 {
        return Err("Invalid canvas or layer count");
    }
    let mut out =
        [background[0], background[1], background[2], 255].repeat((width * height) as usize);
    for shape in layers {
        type Coverage = Box<dyn Fn(f64, f64) -> bool>;
        let (bounds, inside): ([f64; 4], Coverage) = match shape.geometry {
            Geometry::Circle { x, y, radius } => {
                let (x, y, r) = (x as f64, y as f64, radius as f64);
                (
                    [x - r, y - r, x + r, y + r],
                    Box::new(move |a, b| (a - x).powi(2) + (b - y).powi(2) <= r * r),
                )
            }
            Geometry::Rectangle {
                x,
                y,
                width,
                height,
                degrees,
            } => {
                if width == 0 || height == 0 {
                    continue;
                }
                let (x, y, w, h) = (x as f64, y as f64, width as f64 / 2., height as f64 / 2.);
                let (sin, cos) = (degrees as f64).to_radians().sin_cos();
                let dx = w * cos.abs() + h * sin.abs();
                let dy = w * sin.abs() + h * cos.abs();
                (
                    [x - dx, y - dy, x + dx, y + dy],
                    Box::new(move |a, b| {
                        let (a, b) = (a - x, b - y);
                        (a * cos + b * sin).abs() <= w && (b * cos - a * sin).abs() <= h
                    }),
                )
            }
            Geometry::Triangle(mut vertices) => {
                let [a, b, c] = vertices;
                let area = cross(a, b, c[0] as f64, c[1] as f64);
                if area == 0. {
                    continue;
                }
                if area < 0. {
                    vertices.swap(1, 2)
                }
                let xs = vertices.map(|p| p[0]);
                let ys = vertices.map(|p| p[1]);
                (
                    [
                        *xs.iter().min().unwrap() as f64,
                        *ys.iter().min().unwrap() as f64,
                        *xs.iter().max().unwrap() as f64,
                        *ys.iter().max().unwrap() as f64,
                    ],
                    Box::new(move |x, y| {
                        (0..3).all(|i| {
                            let (a, b) = (vertices[i], vertices[(i + 1) % 3]);
                            let e = cross(a, b, x, y);
                            e > 0. || (e == 0. && (a[1] > b[1] || (a[1] == b[1] && a[0] < b[0])))
                        })
                    }),
                )
            }
        };
        for y in (bounds[1].floor() as u32).min(height)..(bounds[3].ceil() as u32).min(height) {
            for x in (bounds[0].floor() as u32).min(width)..(bounds[2].ceil() as u32).min(width) {
                if inside(x as f64 + 0.5, y as f64 + 0.5) {
                    let i = ((y * width + x) * 4) as usize;
                    let alpha = u32::from(shape.rgba[3]);
                    for ch in 0..3 {
                        out[i + ch] = ((alpha * u32::from(shape.rgba[ch])
                            + (255 - alpha) * u32::from(out[i + ch])
                            + 127)
                            / 255) as u8;
                    }
                }
            }
        }
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    fn red(geometry: Geometry) -> Shape {
        Shape {
            geometry,
            rgba: [255, 0, 0, 128],
        }
    }
    #[test]
    fn layered_alpha_and_clipping() {
        let shape = red(Geometry::Circle {
            x: 0,
            y: 0,
            radius: 1,
        });
        let image = paint(2, 1, [0; 3], &[shape.clone(), shape]).unwrap();
        assert_eq!(image, [192, 0, 0, 255, 0, 0, 0, 255]);
    }
    #[test]
    fn triangle_winding_and_shared_edges() {
        let a = red(Geometry::Triangle([[0, 0], [2, 0], [0, 2]]));
        let b = red(Geometry::Triangle([[0, 2], [2, 0], [2, 2]]));
        let both = paint(2, 2, [0; 3], &[a.clone(), b]).unwrap();
        assert_eq!(both, [128, 0, 0, 255].repeat(4));
        assert_eq!(
            paint(2, 2, [0; 3], &[a]),
            paint(
                2,
                2,
                [0; 3],
                &[red(Geometry::Triangle([[0, 2], [2, 0], [0, 0]]))]
            )
        );
    }
    #[test]
    fn rotated_and_empty() {
        let r = red(Geometry::Rectangle {
            x: 2,
            y: 2,
            width: 4,
            height: 2,
            degrees: 90,
        });
        let pixels = paint(4, 4, [0; 3], &[r]).unwrap();
        assert_eq!(pixels[0], 0);
        assert_eq!(pixels[4], 128);
        let flat = red(Geometry::Triangle([[0, 0]; 3]));
        assert_eq!(paint(2, 2, [1; 3], &[flat]), paint(2, 2, [1; 3], &[]));
        assert!(paint(0, 1, [0; 3], &[]).is_err());
    }
}
