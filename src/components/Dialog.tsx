import { useEffect, useRef } from "react";
import { examples, type Source } from "../engine/types";
import { Icon } from "./Icon";
export function Dialog({
  kind,
  close,
  select,
}: {
  kind: "gallery" | "guide";
  close: () => void;
  select: (source: Source) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={close} aria-labelledby="dialog-title">
      <div className="dialog-heading">
        <h2 id="dialog-title">{kind === "gallery" ? "Example gallery" : "Studio guide"}</h2>
        <button
          type="button"
          aria-label="Close dialog"
          className="icon-btn"
          onClick={() => ref.current?.close()}
        >
          <Icon name="close" />
        </button>
      </div>
      {kind === "gallery" ? (
        <div className="gallery">
          {examples.map((s) => (
            <button
              type="button"
              key={s.url}
              onClick={() => {
                select(s);
                ref.current?.close();
              }}
            >
              <img src={s.url} alt="" />
              <strong>{s.title}</strong>
              <small>{s.credit} · Public domain</small>
            </button>
          ))}
        </div>
      ) : (
        <div className="guide">
          <h3>Make a triangle study</h3>
          <p>
            Choose a gallery print or drop a PNG, JPEG, or WebP into the studio. Images stay on your
            device.
          </p>
          <h3>Shape the mesh</h3>
          <p>
            Density sets the number of cells along the longest side. The seed controls vertex
            positions and diagonals. Choose 128 px for a smaller working image, then select Render
            preview.
          </p>
          <h3>Read the result</h3>
          <p>
            Similarity is 100 × (1 − √MSE / 255), calculated across every RGB channel. The histogram
            compares the brightness of the target and the study. Render time covers the WASM call
            and pixel extraction.
          </p>
          <h3>Choose a search method</h3>
          <p>
            Hill climbing keeps smaller errors. Annealing sometimes keeps a worse move to explore
            nearby shapes. Genetic search combines two parents and tests a mutated child. A higher
            shape limit increases drawing work. Press ? outside a control to open this guide.
          </p>
          <h3>Privacy</h3>
          <p>
            Start evolution tries small changes to the shapes and keeps improvements. Pause holds
            the current search so you can inspect the artwork. All computation runs in a local Rust
            WebAssembly worker.
          </p>
        </div>
      )}
    </dialog>
  );
}
