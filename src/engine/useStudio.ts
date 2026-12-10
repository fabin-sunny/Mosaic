import { useEffect, useRef, useState } from "react";
import {
  defaults,
  type Frame,
  type Reply,
  type Request,
  type RunConfig,
  type Settings,
  type Source,
} from "./types";

export function useStudio(source: Source | null) {
  const worker = useRef<Worker | null>(null);
  const id = useRef(0);
  const applied = useRef<Settings>(defaults);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    setBusy(true);
    setFrame(null);
    setError("");
    if (!source) {
      setBusy(false);
      return;
    }
    let active: Worker;
    try {
      active = new Worker(new URL("./studio.worker.ts", import.meta.url), { type: "module" });
    } catch {
      setError("This browser could not start a module worker.");
      setBusy(false);
      return;
    }
    let checkpoint = source.checkpoint;
    if (checkpoint) applied.current = checkpoint.settings;
    worker.current = active;
    active.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.id !== id.current || worker.current !== active) return;
      setBusy(false);
      if (data.type === "error") setError(data.message);
      else if (checkpoint) {
        const { layers, config } = checkpoint;
        checkpoint = undefined;
        setBusy(true);
        active.postMessage({ type: "start", id: ++id.current, layers, config } satisfies Request);
      } else setFrame(data);
    };
    active.onerror = () => {
      if (worker.current !== active) return;
      active.terminate();
      worker.current = null;
      setFrame(null);
      setError("The render worker failed. Reload the studio and try again.");
      setBusy(false);
    };
    active.postMessage({
      type: "source",
      source: source.file ?? new URL(source.url, document.baseURI).href,
    } satisfies Request);
    active.postMessage({
      type: "render",
      id: ++id.current,
      settings: applied.current,
    } satisfies Request);
    return () => {
      worker.current = null;
      active.terminate();
    };
  }, [source]);

  function render(settings: Settings) {
    if (!worker.current) return;
    applied.current = settings;
    setError("");
    setBusy(true);
    worker.current.postMessage({ type: "render", id: ++id.current, settings } satisfies Request);
  }
  function start(config: RunConfig) {
    if (!worker.current) return;
    setBusy(true);
    worker.current.postMessage({ type: "start", id: ++id.current, config } satisfies Request);
  }
  function control(type: "pause" | "resume" | "stop") {
    worker.current?.postMessage({ type, id: id.current } satisfies Request);
  }
  return {
    frame,
    busy,
    error,
    settings: applied.current,
    render,
    start,
    control,
    reset: () => render(applied.current),
  };
}
