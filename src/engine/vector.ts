// Validate every value at the serialization boundary. Only fixed SVG elements are emitted.
type Point = [number, number];
type Geometry =
  | { Triangle: Point[] }
  | { Circle: { x: number; y: number; radius: number } }
  | { Rectangle: { x: number; y: number; width: number; height: number; degrees: number } };
type Layer = { geometry: Geometry; rgba: number[] };
function integer(v: unknown, min: number, max: number): number {
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max)
    throw Error("Invalid primitive value.");
  return v;
}
export function vector(layers: string, width: number, height: number, background: string) {
  integer(width, 1, 512);
  integer(height, 1, 512);
  if (!/^#[a-f0-9]{6}$/i.test(background)) throw Error("Invalid background.");
  const shapes: Layer[] = JSON.parse(layers);
  if (!Array.isArray(shapes) || shapes.length > 256) throw Error("Invalid layer count.");
  const pos = (n: number) => integer(n, -4096, 4096);
  const elements = shapes.map(({ geometry: g, rgba }) => {
    if (!Array.isArray(rgba) || rgba.length !== 4) throw Error("Invalid colour.");
    const [r, b, c, a] = rgba.map((n) => integer(n, 0, 255));
    const fill = `fill="rgb(${r},${b},${c})" fill-opacity="${a / 255}"`;
    if ("Triangle" in g) {
      if (!Array.isArray(g.Triangle) || g.Triangle.length !== 3) throw Error("Invalid triangle.");
      return `<polygon points="${g.Triangle.map(([x, y]) => [pos(x), pos(y)].join(",")).join(" ")}" ${fill}/>`;
    }
    if ("Circle" in g) {
      const s = g.Circle;
      return `<circle cx="${pos(s.x)}" cy="${pos(s.y)}" r="${integer(s.radius, 0, 512)}" ${fill}/>`;
    }
    const s = g.Rectangle,
      x = pos(s.x),
      y = pos(s.y),
      w = integer(s.width, 0, 512),
      h = integer(s.height, 0, 512);
    return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" transform="rotate(${pos(s.degrees)} ${x} ${y})" ${fill}/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${background}"/>${elements.join("")}</svg>`;
}
