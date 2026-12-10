import init, { Engine, render_preview } from "./pkg/mosaic";
import wasmUrl from "./pkg/mosaic_bg.wasm?url";
import { histogram } from "./image";
import type { Frame, Reply, Request, RunConfig, RunState } from "./types";

let ready: ReturnType<typeof init> | undefined;
let bitmap: Promise<ImageBitmap> | undefined;
let latest = 0;

let normalized:
  | { bytes: Uint8Array; width: number; height: number; seed: number; bins: number[] }
  | undefined;
let engine: Engine | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let state: RunState = "stopped";
let elapsed = 0,
  lastPost = 0,
  budget = 0;

let config: RunConfig;
let history: [number, number][] = [];
function dispose() {
  clearTimeout(timer);
  engine?.free();
  engine = undefined;
  state = "stopped";
}
function snapshot() {
  if (!engine || !normalized) return;
  if (history.at(-1)?.[0] !== engine.attempts()) {
    history.push([engine.attempts(), engine.mse()]);
    if (history.length > 256) history.shift();
  }
  const pixels = engine.pixels(),
    layers = engine.layers();
  const frame: Frame = {
    type: "frame",
    id: latest,
    pixels: pixels.buffer as ArrayBuffer,
    width: normalized.width,
    height: normalized.height,
    seed: normalized.seed,
    targetBins: normalized.bins,
    studyBins: histogram(pixels),
    triangles: JSON.parse(layers).length,
    mse: engine.mse(),
    millis: elapsed,
    search: {
      attempts: engine.attempts(),
      accepted: engine.accepted(),
      currentMse: engine.current_mse(),
      elapsed,
      state,
      layers,
      history,
      config,
    },
  };
  self.postMessage(frame, { transfer: [frame.pixels] });
  lastPost = performance.now();
}
function tick() {
  if (!engine || state !== "running") return;
  try {
    const start = performance.now();
    do {
      engine.step(1);
    } while (performance.now() - start < 10 && engine.attempts() < budget && engine.mse() > 0);
    elapsed += performance.now() - start;
    if (engine.attempts() >= budget || engine.mse() === 0) state = "complete";
    if (state === "complete" || performance.now() - lastPost >= 180) snapshot();
    if (state === "running") timer = setTimeout(tick, config.delay);
  } catch (e) {
    dispose();
    self.postMessage({ type: "error", id: latest, message: String(e) } satisfies Reply);
  }
}
async function decode(source: File | string) {
  const blob =
    typeof source === "string"
      ? await fetch(source).then((r) => {
          if (!r.ok) throw Error("Could not load the example image.");
          return r.blob();
        })
      : source;
  const image = await createImageBitmap(blob);
  if (image.width * image.height > 12_000_000 || Math.max(image.width, image.height) > 16384) {
    image.close();
    throw Error("Decoded image exceeds the studio size limit.");
  }
  return image;
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  if (data.type === "source") {
    bitmap = decode(data.source);
    // The render handler surfaces decode failures together with its request id.
    bitmap.catch(() => {});
    return;
  }
  if (data.type !== "render") {
    try {
      if (data.type === "start") {
        if (!normalized) throw Error("Prepare a preview first.");
        dispose();
        latest = data.id;
        elapsed = 0;
        config = data.config;
        history = [];
        const { limit, strength, initial } = data.config;
        budget = data.config.budget;
        if (!Number.isInteger(budget) || budget < 1 || budget > 1000000)
          throw Error("Invalid iteration budget");
        engine = new Engine(
          normalized.bytes,
          normalized.width,
          normalized.height,
          normalized.seed,
          limit,
          strength,
          "blank",
        );
        engine.configure(
          config.primitive,
          Number.parseInt(config.background.slice(1), 16),
          initial,
        );
        if (data.layers) engine.restore(data.layers);
        engine.strategy(config.algorithm, config.temperature, config.population);
        state = data.layers ? "paused" : "running";
        snapshot();
        tick();
      } else if (data.id === latest && engine) {
        clearTimeout(timer);
        state = data.type === "resume" ? "running" : data.type === "pause" ? "paused" : "stopped";
        snapshot();
        if (state === "running") tick();
      }
    } catch (e) {
      dispose();
      self.postMessage({ type: "error", id: data.id, message: String(e) } satisfies Reply);
    }
    return;
  }
  dispose();
  normalized = undefined;
  const { id, settings } = data;
  latest = id;
  try {
    ready ??= init({ module_or_path: wasmUrl });
    const [, image] = await Promise.all([ready, bitmap]);
    if (id !== latest) return;
    if (!image) throw Error("Select a target image first.");
    const scale = settings.resolution / Math.max(image.width, image.height);
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const ctx = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
    if (!ctx) throw Error("A 2D canvas is required. Try a current browser.");
    ctx.fillStyle = "#f0e9dd";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);
    const input = ctx.getImageData(0, 0, width, height).data;
    normalized = {
      bytes: new Uint8Array(input.buffer),
      width,
      height,
      seed: settings.seed,
      bins: histogram(input),
    };
    const start = performance.now();
    const preview = render_preview(
      new Uint8Array(input.buffer),
      width,
      height,
      settings.density,
      settings.seed,
    );
    try {
      const pixels = preview.take_pixels();
      const millis = performance.now() - start;
      const frame: Frame = {
        type: "frame",
        id,
        pixels: pixels.buffer as ArrayBuffer,
        width,
        height,
        triangles: preview.triangles,
        mse: preview.mse,
        millis,
        seed: settings.seed,
        targetBins: histogram(input),
        studyBins: histogram(pixels),
      };
      self.postMessage(frame, { transfer: [frame.pixels] });
    } finally {
      preview.free();
    }
  } catch (e) {
    self.postMessage({
      type: "error",
      id,
      message: e instanceof Error ? e.message : String(e),
    } satisfies Reply);
  }
};
