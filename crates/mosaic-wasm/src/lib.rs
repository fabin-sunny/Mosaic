use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct Preview(mosaic_core::Study);

#[wasm_bindgen]
impl Preview {
    #[wasm_bindgen(getter)]
    pub fn triangles(&self) -> u32 {
        self.0.triangles
    }
    #[wasm_bindgen(getter)]
    pub fn mse(&self) -> f64 {
        self.0.mse
    }
    pub fn take_pixels(&mut self) -> Vec<u8> {
        std::mem::take(&mut self.0.pixels)
    }
}

#[wasm_bindgen]
pub fn render_preview(
    rgba: &[u8],
    width: u32,
    height: u32,
    density: u32,
    seed: u32,
) -> Result<Preview, JsValue> {
    mosaic_core::render(rgba, width, height, density, seed)
        .map(Preview)
        .map_err(JsValue::from_str)
}

use mosaic_core::search::{Initialization, Search};
#[wasm_bindgen]
pub struct Engine(Search);
#[wasm_bindgen]
impl Engine {
    #[wasm_bindgen(constructor)]
    pub fn new(
        target: &[u8],
        width: u32,
        height: u32,
        seed: u32,
        limit: u32,
        strength: u32,
        initial: &str,
    ) -> Result<Engine, JsValue> {
        let init = match initial {
            "blank" => Initialization::Blank,
            "random" => Initialization::Random,
            "sampled" => Initialization::Sampled,
            _ => return Err(JsValue::from_str("Unknown initialization")),
        };
        let strength =
            u8::try_from(strength).map_err(|_| JsValue::from_str("Invalid mutation strength"))?;
        Search::new(target, width, height, seed, limit as usize, strength, init)
            .map(Engine)
            .map_err(JsValue::from_str)
    }
    pub fn configure(
        &mut self,
        primitive: &str,
        background: u32,
        initial: &str,
    ) -> Result<(), JsValue> {
        use mosaic_core::search::PrimitiveSet::*;
        let primitive = match primitive {
            "Mixed" => Mixed,
            "Triangle" => Triangle,
            "Circle" => Circle,
            "Rectangle" => Rectangle,
            _ => return Err(JsValue::from_str("Invalid shape type")),
        };
        let init = match initial {
            "blank" => Initialization::Blank,
            "random" => Initialization::Random,
            "sampled" => Initialization::Sampled,
            _ => return Err(JsValue::from_str("Invalid initialization")),
        };
        self.0
            .initialize(
                primitive,
                [
                    (background >> 16) as u8,
                    (background >> 8) as u8,
                    background as u8,
                ],
                init,
            )
            .map_err(JsValue::from_str)
    }
    pub fn restore(&mut self, json: &str) -> Result<(), JsValue> {
        if json.len() > 65536 {
            return Err(JsValue::from_str("Checkpoint too large"));
        }
        let layers = serde_json::from_str(json)
            .map_err(|_| JsValue::from_str("Invalid checkpoint geometry"))?;
        self.0.restore_layers(layers).map_err(JsValue::from_str)
    }
    pub fn strategy(&mut self, name: &str, temp: f64, population: u32) -> Result<(), JsValue> {
        use mosaic_core::search::Algorithm::*;
        let algorithm = match name {
            "Hill climbing" => Hill,
            "Annealing" => Annealing,
            "Genetic" => Genetic,
            _ => return Err(JsValue::from_str("Unknown algorithm")),
        };
        self.0
            .strategy(algorithm, temp, population as usize)
            .map_err(JsValue::from_str)
    }
    pub fn current_mse(&self) -> f64 {
        self.0.current_mse()
    }
    pub fn step(&mut self, count: u32) -> Result<(), JsValue> {
        if count > 256 {
            return Err(JsValue::from_str("Batch exceeds 256 attempts"));
        }
        self.0.step(count).map_err(JsValue::from_str)
    }
    pub fn pixels(&self) -> Vec<u8> {
        self.0.pixels().to_vec()
    }
    pub fn layers(&self) -> String {
        serde_json::to_string(self.0.layers()).expect("integer shapes are serializable")
    }
    pub fn mse(&self) -> f64 {
        self.0.mse()
    }
    pub fn attempts(&self) -> u32 {
        self.0.attempts()
    }
    pub fn accepted(&self) -> u32 {
        self.0.accepted()
    }
}
