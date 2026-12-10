import { useEffect, useRef, useState } from "react";
import type { Frame, Source } from "../engine/types";
import { Icon } from "./Icon";

export function Artwork({ frame }: { frame: Frame }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    ref.current
      ?.getContext("2d")
      ?.putImageData(
        new ImageData(new Uint8ClampedArray(frame.pixels), frame.width, frame.height),
        0,
        0,
      );
  }, [frame]);
  return (
    <canvas
      aria-label="Rendered triangular artwork"
      width={frame.width}
      height={frame.height}
      ref={ref}
    />
  );
}

export function Artboard({
  source,
  frame,
  busy,
}: {
  source: Source;
  frame: Frame | null;
  busy: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [overlay, setOverlay] = useState(false);
  const [wipe, setWipe] = useState(50);
  return (
    <section
      className={expanded ? "panel artboard expanded" : "panel artboard"}
      style={{ "--art-zoom": zoom } as React.CSSProperties}
      aria-labelledby="artboard-title"
    >
      <div className="panel-head">
        <h2 id="artboard-title">
          <Icon name="canvas" />
          Artboard
        </h2>
        <div className="switch">
          <button type="button" aria-pressed={!overlay} onClick={() => setOverlay(false)}>
            <Icon name="split" />
            Split
          </button>
          <button type="button" aria-pressed={overlay} onClick={() => setOverlay(true)}>
            <Icon name="overlay" />
            Overlay
          </button>
        </div>
      </div>
      {overlay && frame ? (
        <div className="overlay-area">
          <div
            className="wipe"
            style={{
              aspectRatio: frame.width / frame.height,
              width: `min(100%, ${(320 * frame.width) / frame.height}px)`,
            }}
          >
            <Artwork frame={frame} />
            <img
              src={source.url}
              alt="Target revealed over artwork"
              style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}
            />
            <span className="wipe-line" style={{ left: `${wipe}%` }}>
              <Icon name="xaxis" />
            </span>
            <input
              aria-label="Before and after comparison"
              type="range"
              min="0"
              max="100"
              value={wipe}
              onChange={(e) => setWipe(Number(e.target.value))}
            />
          </div>
        </div>
      ) : (
        <div className="boards">
          <figure>
            <figcaption>
              <i className="dot neutral" />
              Target image
            </figcaption>
            <div className="mount">
              <img src={source.url} alt={source.title} />
            </div>
            <div className="art-caption">
              <span>{source.title}</span>
              <small>Source</small>
            </div>
          </figure>
          <figure>
            <figcaption>
              <i className="dot copper" />
              Reconstruction
            </figcaption>
            <div className="mount">
              {frame ? (
                <Artwork frame={frame} />
              ) : (
                <span>{busy ? "Preparing preview…" : "Preview unavailable"}</span>
              )}
            </div>
            <div className="art-caption">
              <span>{frame?.search ? "Evolving study" : "Triangle study"}</span>
              <small>{frame ? `${frame.triangles} shapes` : "—"}</small>
            </div>
          </figure>
        </div>
      )}
      <div className="board-foot">
        <span className="flex items-center gap-2">
          <Icon name="layers" size={14} /> {frame ? `${frame.width} × ${frame.height} px` : "—"}
        </span>
        <button type="button" onClick={() => setZoom(zoom === 1 ? 2 : 1)}>
          {zoom === 1 ? "Zoom 2×" : "Fit image"}
        </button>
        <button type="button" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Close expanded view" : "Expand artboard"}
        </button>
      </div>
    </section>
  );
}
