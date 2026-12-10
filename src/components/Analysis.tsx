import type { Frame } from "../engine/types";
import { Icon } from "./Icon";

function Distribution({ frame }: { frame: Frame }) {
  const peak = Math.max(1, ...frame.targetBins, ...frame.studyBins);
  const line = (bins: number[]) =>
    bins.map((v, i) => `${(i * 300) / (bins.length - 1)},${49 - (v / peak) * 46}`).join(" ");
  return (
    <div className="distribution">
      <div className="chart-label">
        Luminance{" "}
        <div className="legend">
          <span>Target</span>
          <span>Study</span>
        </div>
      </div>
      <svg
        role="img"
        aria-label="Target and study luminance histograms from dark to light"
        viewBox="0 0 300 52"
        preserveAspectRatio="none"
      >
        <title>Luminance distribution</title>
        <path d="M0 16h300 M0 33h300 M0 50h300" stroke="#3a3c37" strokeDasharray="2 4" />
        <polygon points={`0,50 ${line(frame.studyBins)} 300,50`} fill="#d19167" opacity=".13" />
        <polyline
          points={line(frame.targetBins)}
          fill="none"
          stroke="#aaa99a"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
        <polyline points={line(frame.studyBins)} fill="none" stroke="#e1a47a" strokeWidth="1.8" />
      </svg>
    </div>
  );
}
export function Analysis({ frame }: { frame: Frame | null }) {
  const stats = frame?.search;
  return (
    <section className="panel analysis">
      <div className="panel-head">
        <h2>
          <Icon name="graph" />
          Render analysis
        </h2>
        <span className="tiny">RGB · MSE</span>
      </div>
      {frame && stats && (
        <div className="search-analysis">
          <p>
            Best MSE {frame.mse.toFixed(2)} · {stats.accepted} accepted (
            {((100 * stats.accepted) / Math.max(1, stats.attempts)).toFixed(1)}%) ·{" "}
            {Math.round((1000 * stats.attempts) / Math.max(0.001, stats.elapsed))} attempts /
            compute second
          </p>
          <svg
            role="img"
            aria-label="Best pixel error by attempted iteration"
            viewBox="0 0 400 50"
            preserveAspectRatio="none"
          >
            <title>Best pixel error by attempted iteration</title>
            <polyline
              fill="none"
              stroke="var(--copper)"
              points={stats.history
                .map(([x, y]) =>
                  [
                    ((x - stats.history[0][0]) * 400) /
                      Math.max(1, stats.attempts - stats.history[0][0]),
                    48 - (y / Math.max(1, stats.history[0][1])) * 46,
                  ].join(","),
                )
                .join(" ")}
            />
          </svg>
        </div>
      )}
      <div className="readings">
        <div className="stat">
          <small>Similarity</small>
          <strong>
            {frame ? (100 * (1 - Math.sqrt(frame.mse) / 255)).toFixed(1) : "—"}
            <em>%</em>
          </strong>
        </div>
        <div className="stat">
          <small>Primitives</small>
          <strong>{frame?.triangles ?? "—"}</strong>
        </div>
        <div className="stat">
          <small>{frame?.search ? "Active compute" : "Render time"}</small>
          <strong>
            {frame ? frame.millis.toFixed(1) : "—"}
            <em>ms</em>
          </strong>
        </div>
        {frame && <Distribution frame={frame} />}
      </div>
    </section>
  );
}
