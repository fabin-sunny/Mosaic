import { exportGeometry, loadProject, saveProject } from "./engine/project";
import { Timeline } from "./components/Timeline";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Analysis } from "./components/Analysis";
import { Artboard } from "./components/Artboard";
import { Dialog } from "./components/Dialog";
import { Icon } from "./components/Icon";
import { Settings } from "./components/Settings";
import { validateUpload } from "./engine/image";
import { RunSettings } from "./components/RunSettings";
import { defaults, runDefaults, examples, type Source } from "./engine/types";
import { useStudio } from "./engine/useStudio";

export default function App() {
  const [config, setConfig] = useState(runDefaults);
  const [paper, setPaper] = useState(false);
  const [source, setSource] = useState<Source | null>(examples[0]);
  const [dialog, setDialog] = useState<"gallery" | "guide" | null>(null);
  const [message, setMessage] = useState("");
  const [drag, setDrag] = useState(false);
  const uploadId = useRef(0);
  const projectInput = useRef<HTMLInputElement>(null);
  const [scale, setScale] = useState(1);
  const input = useRef<HTMLInputElement>(null);
  const { frame, busy, error, settings, render, start, control, reset } = useStudio(source);
  useEffect(
    () => () => {
      if (source?.file) URL.revokeObjectURL(source.url);
    },
    [source],
  );
  async function upload(file?: File) {
    if (!file) return;
    const id = ++uploadId.current;
    try {
      await validateUpload(file);
      if (id !== uploadId.current) return;
      setSource({ title: file.name, credit: "Local image", url: URL.createObjectURL(file), file });
      setMessage("");
    } catch (e) {
      if (id === uploadId.current)
        setMessage(e instanceof Error ? e.message : "Unable to open this image.");
    }
  }
  function select(s: Source) {
    uploadId.current++;
    setMessage("");
    setSource(s);
  }
  function download() {
    if (!frame) return;
    const canvas = document.createElement("canvas");
    canvas.width = frame.width;
    canvas.height = frame.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setMessage("PNG export requires a 2D canvas.");
      return;
    }
    ctx.putImageData(
      new ImageData(new Uint8ClampedArray(frame.pixels), frame.width, frame.height),
      0,
      0,
    );
    canvas.toBlob((blob) => {
      if (!blob) {
        setMessage("Could not encode the PNG.");
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `mosaic-${frame.seed}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, "image/png");
  }
  const dropFile = useEffectEvent((file?: File) => {
    void upload(file);
  });
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "?" &&
        !document.querySelector("dialog[open]") &&
        !(
          e.target instanceof HTMLElement &&
          e.target.closest("input,select,textarea,[contenteditable]")
        )
      )
        setDialog("guide");
    }
    window.addEventListener("keydown", shortcut);
    function dragOver(event: DragEvent) {
      if (event.dataTransfer?.types.includes("Files")) {
        event.preventDefault();
        setDrag(true);
      }
    }
    function dragLeave(event: DragEvent) {
      if (!event.relatedTarget) setDrag(false);
    }
    function drop(event: DragEvent) {
      event.preventDefault();
      setDrag(false);
      dropFile(event.dataTransfer?.files[0]);
    }
    window.addEventListener("dragover", dragOver);
    window.addEventListener("dragleave", dragLeave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("dragover", dragOver);
      window.removeEventListener("dragleave", dragLeave);
      window.removeEventListener("drop", drop);
    };
  }, []);
  return (
    <div className={paper ? "app paper" : "app"}>
      <header className="topbar">
        <div className="top-inner">
          <div className="identity">
            <img src="./mark.svg" width="34" height="34" alt="" />
            <span>Mosaic</span>
            <i />
            <small>Art Through Evolution</small>
          </div>
          <nav aria-label="Main navigation">
            <button
              type="button"
              className="nav-active"
              aria-current="page"
              onClick={() => {
                setDialog(null);
                window.scrollTo({ top: 0 });
              }}
            >
              <Icon name="studio" />
              Studio
            </button>
            <button type="button" onClick={() => setDialog("gallery")}>
              <Icon name="gallery" />
              Gallery
            </button>
            <button type="button" onClick={() => setDialog("guide")}>
              <Icon name="book" />
              Guide
            </button>
          </nav>
          <button
            type="button"
            className="theme-button"
            aria-pressed={paper}
            onClick={() => setPaper(!paper)}
          >
            Paper surround
          </button>
          <div className="local">
            <i className="dot green" />
            Local session
          </div>
        </div>
      </header>
      <main>
        <div className="hero">
          <div>
            <div className="eyebrow">
              <i />
              Creative workspace
            </div>
            <h1>
              Evolution <em>Studio</em>
            </h1>
            <p>Turn reference images into geometric art.</p>
          </div>
          <div className="actions">
            <button
              type="button"
              className="secondary"
              onClick={() => projectInput.current?.click()}
            >
              Open project
            </button>
            <input
              ref={projectInput}
              className="hidden"
              aria-label="Open project file"
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                const serial = ++uploadId.current;
                try {
                  const s = await loadProject(f);
                  if (serial !== uploadId.current) {
                    URL.revokeObjectURL(s.url);
                    return;
                  }
                  if (s.checkpoint) setConfig(s.checkpoint.config);
                  select(s);
                } catch (err) {
                  setMessage(String(err));
                }
              }}
            />
            <button type="button" className="secondary" onClick={() => input.current?.click()}>
              <Icon name="upload" />
              Upload image
            </button>
            <button type="button" className="export" disabled={!frame || busy} onClick={download}>
              <Icon name="download" />
              Export PNG
            </button>
          </div>
        </div>
        <input
          ref={input}
          aria-label="Upload target image"
          className="hidden"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {(message || error) && (
          <div role="alert" className="error">
            {message || error}
          </div>
        )}
        {source ? (
          <div className="workspace">
            <div className="work-column">
              <Artboard source={source} frame={frame} busy={busy} />
              <section className="panel">
                <div className="panel-head">
                  <h2>Evolution</h2>
                  <span className="tiny">
                    {frame?.search?.config.algorithm ?? config.algorithm}
                  </span>
                </div>
                <div className="actions run-controls">
                  {frame?.search?.state === "running" ? (
                    <button type="button" className="secondary" onClick={() => control("pause")}>
                      Pause
                    </button>
                  ) : frame?.search?.state === "paused" ? (
                    <button type="button" className="secondary" onClick={() => control("resume")}>
                      Resume
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="primary"
                      disabled={busy || !frame}
                      onClick={() => start(config)}
                    >
                      Start evolution
                    </button>
                  )}
                  {frame?.search && (
                    <>
                      <button type="button" className="secondary" onClick={() => control("stop")}>
                        Stop
                      </button>
                      <button type="button" className="secondary" onClick={reset}>
                        Reset
                      </button>
                      <span>
                        {frame.search.state} ·{" "}
                        <output aria-label="Attempts">{frame.search.attempts}</output> attempts
                      </span>
                    </>
                  )}
                </div>
              </section>
              <Analysis frame={frame} />
              {frame?.search && (
                <>
                  <Timeline key={frame.id} frame={frame} />
                  <div className="actions run-controls">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => saveProject(source, frame).catch((e) => setMessage(String(e)))}
                    >
                      Save project
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() =>
                        exportGeometry(frame, "svg", 1).catch((e) => setMessage(String(e)))
                      }
                    >
                      Export SVG
                    </button>
                    <select
                      aria-label="Print scale"
                      value={scale}
                      onChange={(e) => setScale(Number(e.target.value))}
                    >
                      {[1, 2, 4].map((k) => (
                        <option key={k} value={k}>
                          {k}×
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() =>
                        exportGeometry(frame, "png", scale).catch((e) => setMessage(String(e)))
                      }
                    >
                      Export print PNG
                    </button>
                  </div>
                </>
              )}
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  uploadId.current++;
                  setSource(null);
                  setMessage("");
                }}
              >
                Clear project
              </button>
            </div>
            <aside>
              <RunSettings
                value={config}
                change={setConfig}
                preset={(res) => {
                  setConfig({
                    ...config,
                    limit: res / 4,
                    delay: res === 128 ? 32 : res === 256 ? 8 : 4,
                  });
                  render({ ...defaults, resolution: res, seed: frame?.seed ?? 42 });
                }}
              />
              <details className="inspector-drawer" open>
                <summary>Preview settings</summary>
                <Settings
                  key={JSON.stringify(settings)}
                  initial={settings}
                  onRender={render}
                  busy={busy}
                />
              </details>
              <section className="panel library">
                <div className="library-head">
                  <h2>
                    <Icon name="gallery" />
                    Example prints
                  </h2>
                  <button
                    type="button"
                    title="Open gallery"
                    aria-label="Open gallery"
                    className="icon-btn"
                    onClick={() => setDialog("gallery")}
                  >
                    <Icon name="arrow" />
                  </button>
                </div>
                <div className="prints">
                  {examples.map((s) => (
                    <button
                      type="button"
                      key={s.url}
                      aria-pressed={source.url === s.url}
                      onClick={() => select(s)}
                    >
                      <span>
                        <img src={s.url} alt="" />
                        {source.url === s.url && (
                          <i>
                            <Icon name="check" size={11} />
                          </i>
                        )}
                      </span>
                      {s.title}
                    </button>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        ) : (
          <section className="panel empty">
            <h2>Begin a study</h2>
            <p>
              Drop an image here to process it on your device, or start with a public-domain print.
            </p>
            <button type="button" className="secondary" onClick={() => select(examples[0])}>
              Try The Great Wave
            </button>
          </section>
        )}
        <footer>
          <span>
            <Icon name="chip" size={14} /> Rust <b> / </b> WebAssembly
          </span>
          <span role="status">
            <i className={`dot ${error ? "neutral" : busy ? "copper" : "green"}`} />
            {error
              ? "Worker error"
              : busy
                ? "Rendering"
                : (frame?.search?.state ?? "Preview ready")}
          </span>
        </footer>
      </main>
      {drag && (
        <div className="drop-overlay">
          <Icon name="upload" size={36} />
          Drop your reference image
        </div>
      )}
      {dialog && <Dialog kind={dialog} close={() => setDialog(null)} select={select} />}
    </div>
  );
}
