import type { RunConfig } from "../engine/types";
export function RunSettings({
  value,
  change,
  preset,
}: {
  preset: (res: 128 | 256 | 512) => void;
  value: RunConfig;
  change: (v: RunConfig) => void;
}) {
  const numeric = (
    key: "limit" | "budget" | "strength" | "delay" | "temperature" | "population",
    label: string,
    values: number[],
  ) => (
    <label>
      {label}
      <select
        value={value[key]}
        onChange={(e) => change({ ...value, [key]: Number(e.target.value) })}
      >
        {values.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  );
  return (
    <details className="panel run-settings">
      <summary>Evolution settings</summary>
      <div>
        <label>
          Performance preset
          <select
            defaultValue=""
            onChange={(e) => preset(Number(e.target.value) as 128 | 256 | 512)}
          >
            <option value="" disabled>
              Choose a preset
            </option>
            <option value="128">Eco · 128 px</option>
            <option value="256">Balanced · 256 px</option>
            <option value="512">Quality · 512 px, higher CPU cost</option>
          </select>
        </label>
        <label>
          Optimizer
          <select
            aria-label="Optimizer"
            value={value.algorithm}
            onChange={(e) =>
              change({ ...value, algorithm: e.target.value as RunConfig["algorithm"] })
            }
          >
            {["Hill climbing", "Annealing", "Genetic"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        {value.algorithm === "Annealing" &&
          numeric("temperature", "Initial temperature", [0.0001, 0.001, 0.01])}
        {value.algorithm === "Genetic" && numeric("population", "Population size", [4, 8, 16])}
        <small>Applied at the start of a new run.</small>
        <label>
          Primitive selection
          <select
            value={value.primitive}
            onChange={(e) =>
              change({ ...value, primitive: e.target.value as RunConfig["primitive"] })
            }
          >
            {["Mixed", "Triangle", "Rectangle", "Circle"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Initialization
          <select
            value={value.initial}
            onChange={(e) => change({ ...value, initial: e.target.value as RunConfig["initial"] })}
          >
            {["blank", "random", "sampled"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {numeric("limit", "Shape limit", [16, 32, 64, 128, 256])}
        {numeric("strength", "Mutation strength", [5, 10, 20, 50, 100])}
        {numeric("budget", "Attempt budget", [128, 1000, 10000, 100000])}
        {numeric("delay", "Rest between batches (ms)", [4, 8, 32])}
        <label>
          Canvas background
          <input
            type="color"
            value={value.background}
            onChange={(e) => change({ ...value, background: e.target.value })}
          />
        </label>
      </div>
    </details>
  );
}
