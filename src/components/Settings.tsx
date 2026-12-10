import { useState } from "react";
import { defaults, type Settings as Options } from "../engine/types";
import { Icon } from "./Icon";

export function Settings({
  initial,
  onRender,
  busy,
}: {
  initial: Options;
  onRender: (settings: Options) => void;
  busy: boolean;
}) {
  const [draft, setDraft] = useState(initial);
  const [seed, setSeed] = useState(String(initial.seed));
  const restore = () => {
    setDraft(defaults);
    setSeed(String(defaults.seed));
    onRender(defaults);
  };
  return (
    <section className="panel parameters">
      <div className="panel-head">
        <h2>
          <Icon name="sliders" />
          Parameters
        </h2>
        <button
          className="icon-btn"
          title="Restore defaults"
          aria-label="Restore defaults"
          type="button"
          onClick={restore}
        >
          <Icon name="reset" />
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onRender({ ...draft, seed: Number(seed) });
        }}
      >
        <div className="field">
          <span className="field-label">Primitive</span>
          <div className="primitive">
            <span className="triangle-tile">
              <Icon name="triangle" size={19} />
            </span>
            Triangle mesh
            <span className="chosen">
              <Icon name="check" size={14} />
            </span>
          </div>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="density">
            Mesh density <output>{draft.density}</output>
          </label>
          <input
            className="density"
            style={{
              background: `linear-gradient(to right,var(--copper) ${((draft.density - 4) * 100) / 28}%,#41413b 0%)`,
            }}
            id="density"
            type="range"
            min="4"
            max="32"
            value={draft.density}
            onChange={(e) => setDraft({ ...draft, density: Number(e.target.value) })}
          />
          <div className="ends">
            <span>Coarse</span>
            <span>Fine</span>
          </div>
        </div>
        <fieldset className="field">
          <legend className="field-label">Working resolution</legend>
          <div className="resolutions">
            {([128, 256, 512] as const).map((res) => (
              <button
                key={res}
                type="button"
                aria-pressed={draft.resolution === res}
                onClick={() => setDraft({ ...draft, resolution: res })}
              >
                {res} px
              </button>
            ))}
          </div>
          {draft.resolution === 512 && (
            <small>512 px processes up to four times as many pixels as 256 px.</small>
          )}
        </fieldset>
        <div className="field">
          <label className="field-label" htmlFor="seed">
            Random seed
          </label>
          <div className="seed-box">
            <span>#</span>
            <input
              id="seed"
              type="number"
              required
              min="0"
              max="4294967295"
              step="1"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
            />
            <button
              type="button"
              className="icon-btn"
              aria-label="Randomize seed"
              title="Randomize seed"
              onClick={() => setSeed(String(crypto.getRandomValues(new Uint32Array(1))[0]))}
            >
              <Icon name="dice" />
            </button>
          </div>
        </div>
        <button className="primary render" type="submit" disabled={busy}>
          <Icon name="play" size={15} />
          {busy ? "Rendering…" : "Render preview"}
        </button>
      </form>
    </section>
  );
}
