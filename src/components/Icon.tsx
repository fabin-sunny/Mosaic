const paths = {
  studio: "M4 4h7v7H4z M14 4h6v7h-6z M4 14h7v6H4z M14 14h6v6h-6z",
  gallery: "M4 5h16v14H4z M4 16l5-5 4 3 3-4 4 5 M8 9h.01",
  book: "M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14",
  upload: "M12 16V3 M7 8l5-5 5 5 M4 15v5h16v-5",
  download: "M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4",
  canvas: "M3 7V3h4 M17 3h4v4 M21 17v4h-4 M7 21H3v-4 M7 7h10v10H7z",
  split: "M3 5h18v14H3z M12 5v14",
  overlay: "M4 4h12v12H4z M16 8h4v12H8v-4",
  sliders: "M3 6h6m4 0h8 M3 12h12m4 0h2 M3 18h3m4 0h11 M9 3v6 M15 9v6 M6 15v6",
  reset: "M4 9a8 8 0 1 1 0 7 M4 3v6h6",
  triangle: "M12 3 22 20H2z",
  dice: "M4 4h16v16H4z M8 8h.01 M16 8h.01 M12 12h.01 M8 16h.01 M16 16h.01",
  play: "M7 4l13 8-13 8z",
  graph: "M3 3v17h18 M6 15l4-5 4 2 6-8",
  arrow: "M5 12h14 M14 7l5 5-5 5",
  check: "m5 12 4 4L19 6",
  close: "M5 5l14 14 M19 5 5 19",
  chip: "M6 6h12v12H6z M9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4 M10 10h4v4h-4z",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
  layers: "m12 3 10 5-10 5L2 8z M3 12l9 5 9-5 M3 16l9 5 9-5",
  palette: "M12 3a9 9 0 1 0 0 18c4 0 0-4 3-5 7 0 8-9 1-12z M7 9h.01m4-3h.01m5 2h.01",
  xaxis: "M3 12h18 M7 8l-4 4 4 4 M17 8l4 4-4 4",
} as const;
export function Icon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
