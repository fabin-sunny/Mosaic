//! Fixed-budget, deterministic local search over ordered layers.
use crate::{
    Random,
    fitness::compare,
    scene::{Geometry, Shape, paint},
};
#[derive(Clone, Copy)]
pub enum Initialization {
    Blank,
    Random,
    Sampled,
}
#[derive(Clone, Copy, serde::Deserialize)]
pub enum PrimitiveSet {
    Mixed,
    Triangle,
    Rectangle,
    Circle,
}
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Algorithm {
    Hill,
    Annealing,
    Genetic,
}
#[derive(Clone)]
struct Member {
    layers: Vec<Shape>,
    error: u64,
}
pub struct Search {
    algorithm: Algorithm,
    current: Member,
    population: Vec<Member>,
    population_size: usize,
    temperature: f64,
    primitive: PrimitiveSet,
    background: [u8; 3],
    width: u32,
    height: u32,
    target: Vec<u8>,
    rng: Random,
    limit: usize,
    strength: i32,
    layers: Vec<Shape>,
    pixels: Vec<u8>,
    error: u64,
    attempts: u32,
    accepted: u32,
    history: Vec<(u32, u64)>,
}
impl Search {
    pub fn new(
        target: &[u8],
        w: u32,
        h: u32,
        seed: u32,
        limit: usize,
        strength: u8,
        init: Initialization,
    ) -> Result<Self, &'static str> {
        if !(1..=512).contains(&w)
            || !(1..=512).contains(&h)
            || target.len() != (4 * w * h) as usize
            || !(1..=256).contains(&limit)
            || !(1..=100).contains(&strength)
            || target.chunks_exact(4).any(|p| p[3] != 255)
        {
            return Err("Invalid search configuration or target");
        }
        let mut s = Self {
            algorithm: Algorithm::Hill,
            current: Member {
                layers: vec![],
                error: 0,
            },
            population: vec![],
            population_size: 8,
            temperature: 0.001,
            primitive: PrimitiveSet::Mixed,
            background: [240, 233, 221],
            width: w,
            height: h,
            target: target.to_vec(),
            rng: Random(seed),
            limit,
            strength: i32::from(strength),
            layers: vec![],
            pixels: vec![],
            error: 0,
            attempts: 0,
            accepted: 0,
            history: vec![],
        };
        if !matches!(init, Initialization::Blank) {
            for _ in 0..limit.min(4) {
                let shape = s.shape(matches!(init, Initialization::Sampled));
                s.layers.push(shape);
            }
        }
        s.pixels = paint(w, h, [240, 233, 221], &s.layers)?;
        s.error = compare(target, &s.pixels)?.squared_sum;
        s.history.push((0, s.error));
        Ok(s)
    }
    pub fn initialize(
        &mut self,
        primitive: PrimitiveSet,
        background: [u8; 3],
        init: Initialization,
    ) -> Result<(), &'static str> {
        if self.attempts != 0 {
            return Err("Cannot reinitialize an active search");
        }
        self.primitive = primitive;
        self.background = background;
        self.layers.clear();
        if !matches!(init, Initialization::Blank) {
            for _ in 0..self.limit.min(4) {
                let shape = self.shape(matches!(init, Initialization::Sampled));
                self.layers.push(shape)
            }
        }
        self.pixels = paint(self.width, self.height, background, &self.layers)?;
        self.error = compare(&self.target, &self.pixels)?.squared_sum;
        self.history = vec![(0, self.error)];
        Ok(())
    }
    fn draw(&mut self, n: u32) -> u32 {
        ((u64::from(self.rng.next()) * u64::from(n)) >> 32) as u32
    }
    fn shape(&mut self, sampled: bool) -> Shape {
        let x = self.draw(self.width) as i32;
        let y = self.draw(self.height) as i32;
        let span = (self.width.max(self.height) / 2).max(1);
        let w = 1 + self.draw(span) as u16;
        let h = 1 + self.draw(span) as u16;
        let geometry = match self.primitive {
            PrimitiveSet::Mixed => self.draw(3),
            PrimitiveSet::Circle => 0,
            PrimitiveSet::Rectangle => 1,
            PrimitiveSet::Triangle => 2,
        };
        let geometry = match geometry {
            0 => Geometry::Circle {
                x,
                y,
                radius: w.div_ceil(2),
            },
            1 => Geometry::Rectangle {
                x,
                y,
                width: w,
                height: h,
                degrees: self.draw(360) as i16,
            },
            _ => Geometry::Triangle([
                [x - i32::from(w) / 2, y + i32::from(h) / 2],
                [x + i32::from(w) / 2 + 1, y + i32::from(h) / 2],
                [x, y - i32::from(h) / 2 - 1],
            ]),
        };
        let idx = 4 * (y as usize * self.width as usize + x as usize);
        let mut rgba = [0; 4];
        for (ch, v) in rgba[..3].iter_mut().enumerate() {
            *v = if sampled {
                self.target[idx + ch]
            } else {
                self.draw(256) as u8
            }
        }
        rgba[3] = (32 + self.draw(224)) as u8;
        Shape { geometry, rgba }
    }
    fn mutate(&mut self, layers: &mut Vec<Shape>) {
        let op = self.draw(9);
        if layers.is_empty() || (op == 0 && layers.len() < self.limit) {
            layers.push(self.shape(true));
            return;
        }
        let i = self.draw(layers.len() as u32) as usize;
        let delta = (self.draw((2 * self.strength + 1) as u32) as i32) - self.strength;
        let pos = |v: i32| (v + delta).clamp(-512, 1024);
        let size = |v: u16| (i32::from(v) + delta).clamp(1, 512) as u16;
        match op {
            1 => {
                layers.remove(i);
            }
            2 => {
                let j = self.draw(layers.len() as u32) as usize;
                layers.swap(i, j);
            }
            3 => layers[i] = self.shape(true),
            4 | 5 => {
                let ch = if op == 4 { self.draw(3) as usize } else { 3 };
                let v = &mut layers[i].rgba[ch];
                *v = (i32::from(*v) + delta).clamp(0, 255) as u8;
            }
            _ => {
                let axis = self.draw(2) as usize;
                match &mut layers[i].geometry {
                    Geometry::Triangle(v) => {
                        if op == 6 {
                            for p in v {
                                p[axis] = pos(p[axis])
                            }
                        } else {
                            let p = &mut v[self.draw(3) as usize];
                            p[axis] = pos(p[axis])
                        }
                    }
                    Geometry::Circle { x, y, radius } => {
                        if op == 6 {
                            if axis == 0 {
                                *x = pos(*x)
                            } else {
                                *y = pos(*y)
                            }
                        } else {
                            *radius = size(*radius)
                        }
                    }
                    Geometry::Rectangle {
                        x,
                        y,
                        width,
                        height,
                        degrees,
                    } => match op {
                        6 => {
                            if axis == 0 {
                                *x = pos(*x)
                            } else {
                                *y = pos(*y)
                            }
                        }
                        7 => {
                            if axis == 0 {
                                *width = size(*width)
                            } else {
                                *height = size(*height)
                            }
                        }
                        _ => *degrees = (*degrees + delta as i16) % 360,
                    },
                }
            }
        }
    }
    pub fn restore_layers(&mut self, layers: Vec<Shape>) -> Result<(), &'static str> {
        if self.attempts != 0 || layers.len() > self.limit {
            return Err("Invalid checkpoint");
        }
        let valid = |x: i32| (-4096..=4096).contains(&x);
        if !layers.iter().all(|s| match s.geometry {
            Geometry::Triangle(v) => v.iter().flatten().all(|&x| valid(x)),
            Geometry::Circle { x, y, radius } => valid(x) && valid(y) && radius <= 512,
            Geometry::Rectangle {
                x,
                y,
                width,
                height,
                degrees,
            } => {
                valid(x)
                    && valid(y)
                    && width <= 512
                    && height <= 512
                    && (-360..=360).contains(&degrees)
            }
        }) {
            return Err("Geometry exceeds bounds");
        }
        self.pixels = paint(self.width, self.height, self.background, &layers)?;
        self.error = compare(&self.target, &self.pixels)?.squared_sum;
        self.layers = layers;
        self.history = vec![(0, self.error)];
        Ok(())
    }
    pub fn strategy(
        &mut self,
        algorithm: Algorithm,
        temperature: f64,
        population: usize,
    ) -> Result<(), &'static str> {
        if self.attempts != 0
            || !(2..=16).contains(&population)
            || !(0.000001..=1.).contains(&temperature)
        {
            return Err("Invalid optimizer settings");
        }
        self.algorithm = algorithm;
        self.temperature = temperature;
        self.population_size = population;
        self.current = Member {
            layers: self.layers.clone(),
            error: self.error,
        };
        self.population = vec![self.current.clone()];
        Ok(())
    }
    fn parent(&mut self) -> usize {
        let n = self.population.len() as u32;
        let a = self.draw(n) as usize;
        let b = self.draw(n) as usize;
        if self.population[a].error <= self.population[b].error {
            a
        } else {
            b
        }
    }
    fn offspring(&mut self) -> Vec<Shape> {
        let a = self.parent();
        let b = self.parent();
        let left = self.draw(self.population[a].layers.len() as u32 + 1) as usize;
        let right = self.draw(self.population[b].layers.len() as u32 + 1) as usize;
        self.population[a].layers[..left]
            .iter()
            .chain(&self.population[b].layers[right..])
            .take(self.limit)
            .cloned()
            .collect()
    }
    pub fn step(&mut self, budget: u32) -> Result<(), &'static str> {
        for _ in 0..budget {
            if self.attempts >= 1_000_000 || self.error == 0 {
                break;
            }
            let mut trial = match self.algorithm {
                Algorithm::Hill => self.layers.clone(),
                Algorithm::Annealing => self.current.layers.clone(),
                Algorithm::Genetic if self.population.len() < self.population_size => {
                    self.layers.clone()
                }
                Algorithm::Genetic => self.offspring(),
            };
            self.mutate(&mut trial);
            let pixels = paint(self.width, self.height, self.background, &trial)?;
            let error = if self.algorithm == Algorithm::Hill {
                crate::fitness::improving_sse(&self.target, &pixels, self.error)
                    .unwrap_or(self.error)
            } else {
                compare(&self.target, &pixels)?.squared_sum
            };
            self.attempts += 1;
            let accepted = match self.algorithm {
                Algorithm::Hill => error < self.error,
                Algorithm::Annealing => {
                    let delta = (error as f64 - self.current.error as f64)
                        / (65025. * f64::from(3 * self.width * self.height));
                    let t = self.temperature / (1. + f64::from(self.attempts) / 1000.);
                    let keep = delta <= 0.
                        || f64::from(self.rng.next()) / 4294967296. < (-delta / t).exp();
                    if keep {
                        self.current = Member {
                            layers: trial.clone(),
                            error,
                        };
                    }
                    keep
                }
                Algorithm::Genetic => {
                    let child = Member {
                        layers: trial.clone(),
                        error,
                    };
                    if self.population.len() < self.population_size {
                        self.population.push(child);
                        true
                    } else {
                        let worst = self
                            .population
                            .iter()
                            .enumerate()
                            .max_by_key(|(_, m)| m.error)
                            .map(|(i, _)| i)
                            .unwrap();
                        if error <= self.population[worst].error {
                            self.population[worst] = child;
                            true
                        } else {
                            false
                        }
                    }
                }
            };
            if accepted {
                self.accepted += 1
            }
            if error < self.error {
                self.error = error;
                self.pixels = pixels;
                self.layers = trial;
            }
            if self.attempts.is_multiple_of(32) {
                if self.history.len() == 256 {
                    self.history.remove(0);
                }
                self.history.push((self.attempts, self.error));
            }
        }
        Ok(())
    }
    pub fn attempts(&self) -> u32 {
        self.attempts
    }
    pub fn accepted(&self) -> u32 {
        self.accepted
    }
    pub fn mse(&self) -> f64 {
        self.error as f64 / f64::from(3 * self.width * self.height)
    }
    pub fn current_mse(&self) -> f64 {
        if self.algorithm == Algorithm::Annealing {
            self.current.error as f64 / f64::from(3 * self.width * self.height)
        } else {
            self.mse()
        }
    }
    pub fn pixels(&self) -> &[u8] {
        &self.pixels
    }
    pub fn layers(&self) -> &[Shape] {
        &self.layers
    }
    pub fn history(&self) -> &[(u32, u64)] {
        &self.history
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn deterministic_chunking_progress_and_limits() {
        let run = || {
            Search::new(
                &[0, 0, 0, 255].repeat(256),
                16,
                16,
                42,
                8,
                20,
                Initialization::Blank,
            )
            .unwrap()
        };
        let mut a = run();
        let mut b = run();
        let initial = a.mse();
        a.step(0).unwrap();
        assert_eq!(a.attempts(), 0);
        a.step(160).unwrap();
        for _ in 0..10 {
            let prev = b.mse();
            b.step(16).unwrap();
            assert!(b.mse() <= prev);
            assert!(b.layers().len() <= 8)
        }
        assert!(a.mse() < initial);
        assert_eq!(a.pixels(), b.pixels());
        assert_eq!(a.history(), b.history());
        assert!(a.accepted() > 0);
    }
}

#[cfg(test)]
mod optimizer_tests {
    use super::*;
    fn run(algo: Algorithm) -> Search {
        let mut s = Search::new(
            &[20, 53, 199, 255].repeat(256),
            16,
            16,
            74,
            12,
            30,
            Initialization::Sampled,
        )
        .unwrap();
        s.strategy(algo, 0.05, 4).unwrap();
        let mut worse = false;
        for _ in 0..400 {
            let prev = s.mse();
            s.step(1).unwrap();
            assert!(s.mse() <= prev);
            worse |= s.current_mse() > s.mse();
        }
        if algo == Algorithm::Annealing {
            assert!(worse)
        }
        if algo == Algorithm::Genetic {
            assert_eq!(s.population.len(), 4);
            assert!(s.population.iter().all(|m| m.layers.len() <= 12));
        }
        s
    }
    #[test]
    fn seeded_advanced_search() {
        for algo in [Algorithm::Annealing, Algorithm::Genetic] {
            assert_eq!(run(algo).pixels(), run(algo).pixels())
        }
    }
}
