import { defaults, type Frame, type Source, type RunConfig } from "./types";
import { vector } from "./vector";
import { validateUpload } from "./image";
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function exportGeometry(frame: Frame, format: "svg" | "png", scale: number) {
  if (!frame.search) return;
  const svg = vector(
    frame.search.layers,
    frame.width,
    frame.height,
    frame.search.config.background,
  );
  const blob = new Blob([svg], { type: "image/svg+xml" });
  if (format === "svg") {
    save(blob, "mosaic.svg");
    return;
  }
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    image.src = url;
    await image.decode();
    const c = document.createElement("canvas");
    c.width = frame.width * scale;
    c.height = frame.height * scale;
    const ctx = c.getContext("2d");
    if (!ctx) throw Error("Canvas is unavailable.");
    ctx.drawImage(image, 0, 0, c.width, c.height);
    const png = await new Promise<Blob | null>((done) => c.toBlob(done));
    if (!png) throw Error("PNG encoding failed.");
    save(png, "mosaic-print.png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function saveProject(source: Source, frame: Frame) {
  if (!frame.search) return;
  const blob = source.file ?? (await fetch(source.url).then((r) => r.blob()));
  if (!(blob instanceof Blob)) throw Error("Could not read the target image.");
  const encoded = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = () => reject(Error("Cannot read source."));
    r.readAsDataURL(blob);
  });
  const project = {
    version: 1,
    title: source.title,
    source: encoded,
    width: frame.width,
    height: frame.height,
    seed: frame.seed,
    config: frame.search.config,
    layers: JSON.parse(frame.search.layers),
    mse: frame.mse,
    attempts: frame.search.attempts,
  };
  save(new Blob([JSON.stringify(project)], { type: "application/json" }), "mosaic-project.json");
}
function validConfig(c: RunConfig) {
  const bounded = (n: number, a: number, b: number) => Number.isInteger(n) && n >= a && n <= b;
  return (
    c &&
    ["Hill climbing", "Genetic", "Annealing"].includes(c.algorithm) &&
    ["blank", "sampled", "random"].includes(c.initial) &&
    ["Mixed", "Triangle", "Circle", "Rectangle"].includes(c.primitive) &&
    typeof c.background === "string" &&
    /^#[0-9a-f]{6}$/i.test(c.background) &&
    bounded(c.limit, 1, 256) &&
    bounded(c.strength, 1, 100) &&
    bounded(c.budget, 1, 1000000) &&
    bounded(c.delay, 1, 100) &&
    bounded(c.population, 2, 16) &&
    Number.isFinite(c.temperature) &&
    c.temperature >= 0.000001 &&
    c.temperature <= 1
  );
}
export async function loadProject(file: File): Promise<Source> {
  if (file.size > 12 * 1024 * 1024) throw Error("Project exceeds 12 MiB.");
  const j = JSON.parse(await file.text());
  const bad = () => Error("Invalid Mosaic version 1 project.");
  if (
    j?.version !== 1 ||
    Object.keys(j).some(
      (key) =>
        ![
          "version",
          "title",
          "source",
          "width",
          "height",
          "seed",
          "config",
          "layers",
          "mse",
          "attempts",
        ].includes(key),
    ) ||
    typeof j.title !== "string" ||
    j.title.length > 255 ||
    typeof j.source !== "string" ||
    j.source.length > 11200000 ||
    !validConfig(j.config) ||
    !Number.isInteger(j.seed) ||
    j.seed < 0 ||
    j.seed > 4294967295 ||
    !Number.isInteger(j.attempts) ||
    j.attempts < 0 ||
    j.attempts > 1000000 ||
    !Number.isFinite(j.mse) ||
    j.mse < 0 ||
    j.mse > 65025 ||
    !Array.isArray(j.layers) ||
    j.layers.length > j.config.limit
  )
    throw bad();
  const resolution = Math.max(j.width, j.height);
  if (resolution !== 128 && resolution !== 256 && resolution !== 512) throw bad();
  const layers = JSON.stringify(j.layers);
  if (layers.length > 65536) throw bad();
  vector(layers, j.width, j.height, j.config.background);
  const bytes = Uint8Array.from(atob(j.source), (c) => c.charCodeAt(0));
  const image = new File([bytes], j.title, {
    type: bytes[0] === 137 ? "image/png" : bytes[0] === 255 ? "image/jpeg" : "image/webp",
  });
  await validateUpload(image);
  const bitmap = await createImageBitmap(image);
  try {
    const scale = resolution / Math.max(bitmap.width, bitmap.height);
    if (
      bitmap.width * bitmap.height > 12000000 ||
      Math.max(1, Math.round(bitmap.width * scale)) !== j.width ||
      Math.max(1, Math.round(bitmap.height * scale)) !== j.height
    )
      throw bad();
  } finally {
    bitmap.close();
  }
  return {
    title: j.title,
    url: URL.createObjectURL(image),
    file: image,
    credit: "Local project",
    checkpoint: { layers, config: j.config, settings: { ...defaults, seed: j.seed, resolution } },
  };
}
