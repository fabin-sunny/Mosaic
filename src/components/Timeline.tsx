import { useEffect, useState } from "react";
import type { Frame } from "../engine/types";
import { vector } from "../engine/vector";
type Sample = { iteration: number; mse: number; url: string };
export function Timeline({ frame }: { frame: Frame }) {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [selected, setSelected] = useState<Sample | null>(null);
  useEffect(() => {
    const stats = frame.search;
    if (!stats) return;
    const url =
      "data:image/svg+xml," +
      encodeURIComponent(vector(stats.layers, frame.width, frame.height, stats.config.background));
    setSamples((prev) => {
      if (prev.at(-1)?.iteration === stats.attempts) return prev;
      // Retain the initial, newest, and a progressively thinned series in between.
      const next = prev.length >= 16 ? prev.filter((_, i) => i % 2 === 0) : prev;
      return [...next, { iteration: stats.attempts, mse: frame.mse, url }];
    });
  }, [frame]);
  return (
    <details className="panel run-settings">
      <summary>Evolution timeline</summary>
      <div>
        <div className="snapshots">
          {samples.map((s) => (
            <button
              type="button"
              key={s.iteration}
              onClick={() => setSelected(s)}
              aria-label={`Inspect attempt ${s.iteration}`}
            >
              <img src={s.url} alt="" />
              {s.iteration}
            </button>
          ))}
        </div>
        <label>
          Recorded checkpoint
          <input
            type="range"
            min="0"
            max={Math.max(0, samples.length - 1)}
            value={selected ? Math.max(0, samples.indexOf(selected)) : samples.length - 1}
            onChange={(e) => setSelected(samples[Number(e.target.value)])}
          />
        </label>
        {selected && (
          <>
            <img className="recorded" src={selected.url} alt="Recorded artwork" />
            <p>
              Recorded attempt {selected.iteration} · MSE {selected.mse.toFixed(2)}
            </p>
            <button type="button" onClick={() => setSelected(null)}>
              Return to live view
            </button>
          </>
        )}
      </div>
    </details>
  );
}
