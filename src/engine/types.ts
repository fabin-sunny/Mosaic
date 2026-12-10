export type Settings = { resolution: 128 | 256 | 512; density: number; seed: number };
export const defaults: Settings = { resolution: 256, density: 18, seed: 42 };
export type Source = {
  title: string;
  credit: string;
  url: string;
  checkpoint?: { layers: string; config: RunConfig; settings: Settings };
  file?: File;
};
export type RunConfig = {
  algorithm: "Hill climbing" | "Annealing" | "Genetic";
  temperature: number;
  population: number;
  primitive: "Mixed" | "Triangle" | "Rectangle" | "Circle";
  background: string;
  delay: number;
  limit: number;
  strength: number;
  budget: number;
  initial: "blank" | "random" | "sampled";
};
export type RunState = "running" | "paused" | "stopped" | "complete";
export type SearchStats = {
  attempts: number;
  accepted: number;
  currentMse: number;
  elapsed: number;
  state: RunState;
  layers: string;
  history: [number, number][];
  config: RunConfig;
};
export type Request =
  | { type: "start"; id: number; config: RunConfig; layers?: string }
  | { type: "pause" | "resume" | "stop"; id: number }
  | { type: "source"; source: File | string }
  | { type: "render"; id: number; settings: Settings };
export type Frame = {
  id: number;
  type: "frame";
  pixels: ArrayBuffer;
  width: number;
  height: number;
  triangles: number;
  search?: SearchStats;
  mse: number;
  millis: number;
  seed: number;
  targetBins: number[];
  studyBins: number[];
};
export type Reply = Frame | { type: "error"; id: number; message: string };
export const examples: Source[] = [
  { title: "The Great Wave", credit: "After Katsushika Hokusai", url: "./art/great-wave.webp" },
  { title: "Red Fuji", credit: "Katsushika Hokusai", url: "./art/red-fuji.webp" },
];

export const runDefaults: RunConfig = {
  algorithm: "Hill climbing",
  temperature: 0.001,
  population: 8,
  primitive: "Mixed",
  background: "#f0e9dd",
  delay: 8,
  limit: 64,
  strength: 20,
  budget: 10000,
  initial: "sampled",
};
