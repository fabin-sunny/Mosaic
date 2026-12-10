import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("production worker renders, applies parameters, repeats a seed and exports PNG", async ({
  page,
}) => {
  const failures: string[] = [];
  const origins = new Set<string>();
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("request", (r) => {
    if (r.url().startsWith("http")) origins.add(new URL(r.url()).hostname);
  });
  const wasm = page.waitForResponse((r) => r.url().includes(".wasm") && r.ok());
  await page.goto("./");
  await wasm;
  await expect(
    page.getByRole("status", { name: "", exact: true }).filter({ hasText: "Preview ready" }),
  ).toBeVisible();
  const canvas = page.getByLabel("Rendered triangular artwork");
  const before = await canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await page.getByRole("button", { name: "128 px" }).click();
  await page.getByLabel("Random seed", { exact: true }).fill("99");
  await page.getByRole("button", { name: "Render preview" }).click();
  await expect(canvas).toHaveAttribute("width", "128");
  await page.getByRole("button", { name: "Restore defaults" }).click();
  await expect(canvas).toHaveAttribute("width", "256");
  await expect
    .poll(() => canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL()))
    .toBe(before);
  await page.getByRole("button", { name: "Overlay", exact: true }).click();
  const wipe = page.getByRole("slider", { name: "Before and after comparison" });
  await wipe.fill("65");
  await expect(wipe).toHaveValue("65");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PNG" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("mosaic-42.png");
  const png = await readFile((await file.path()) as string);
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.readUInt32BE(16)).toBe(256);
  expect([...origins]).toEqual(["127.0.0.1"]);
  expect(failures).toEqual([]);
});

test("gallery, keyboard guide, local upload, drop validation and mobile layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Red Fuji/ })
    .click();
  await expect(page.getByLabel("Rendered triangular artwork")).toHaveAttribute("height", "171");
  await page.getByRole("button", { name: "Guide", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByLabel("Upload target image").setInputFiles("public/art/great-wave.webp");
  await expect(page.getByLabel("Rendered triangular artwork")).toHaveAttribute("height", "177");
  await expect(page.getByAltText("great-wave.webp")).toBeVisible();
  await page.evaluate(() => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(["invalid image"], "bad.png", { type: "image/png" }));
    document
      .querySelector("main")
      ?.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer }));
  });
  await expect(page.getByRole("alert")).toContainText("valid PNG");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("transparent PNG normalizes to paper and uploads stay local", async ({ page }) => {
  const outbound: string[] = [];
  page.on("request", (request) => {
    if (
      request.method() !== "GET" ||
      (request.url().startsWith("http") && new URL(request.url()).hostname !== "127.0.0.1")
    ) {
      outbound.push(request.url());
    }
  });
  await page.goto("./");
  await expect(page.getByLabel("Rendered triangular artwork")).toHaveAttribute("height", "177");
  await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 5;
    canvas.height = 7;
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw Error("PNG fixture failed");
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([blob], "paper.png", { type: "image/png" }));
    window.dispatchEvent(new DragEvent("drop", { dataTransfer }));
  });
  const canvas = page.getByLabel("Rendered triangular artwork");
  await expect(canvas).toHaveAttribute("height", "256");
  const pixel = await canvas.evaluate((c) =>
    Array.from((c as HTMLCanvasElement).getContext("2d")?.getImageData(0, 0, 1, 1).data ?? []),
  );
  expect(pixel).toEqual([240, 233, 221, 255]);
  await expect(page.getByText("100.0%")).toBeVisible();
  const oversized = Buffer.alloc(33);
  oversized.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  oversized.write("IHDR", 12);
  oversized.writeUInt32BE(100000, 16);
  oversized.writeUInt32BE(100000, 20);
  await page
    .getByLabel("Upload target image")
    .setInputFiles({ name: "huge.png", mimeType: "image/png", buffer: oversized });
  await expect(page.getByRole("alert")).toContainText("12 megapixels");
  await expect(canvas).toHaveAttribute("height", "256");
  expect(outbound).toEqual([]);
});

test("live engine pauses, resumes, stops and resets", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Start evolution" }).click();
  const attempts = page.getByLabel("Attempts");
  await expect.poll(async () => Number(await attempts.textContent())).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  const paused = Number(await attempts.textContent());
  await page.getByRole("button", { name: "Resume" }).click();
  await expect.poll(async () => Number(await attempts.textContent())).toBeGreaterThan(paused);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(page.getByText(/stopped ·/)).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(attempts).toHaveCount(0);
});

test("bounded genetic run can be inspected on its timeline", async ({ page }) => {
  await page.goto("./");
  await page.getByText("Evolution settings", { exact: true }).click();
  await page.getByLabel("Optimizer", { exact: true }).selectOption("Genetic");
  await page.getByLabel("Attempt budget").selectOption("128");
  await page.getByRole("button", { name: "Start evolution" }).click();
  await expect(page.getByLabel("Attempts")).toHaveText("128");
  await page.getByText("Evolution timeline", { exact: true }).click();
  await page.getByRole("button", { name: "Inspect attempt 128" }).click();
  await expect(page.getByAltText("Recorded artwork")).toBeVisible();
  await page.getByRole("button", { name: "Return to live view" }).click();
});

test("saved project restores exact artwork and resumes", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Start evolution" }).click();
  await expect
    .poll(async () => Number(await page.getByLabel("Attempts").textContent()))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  const pixels = () =>
    page
      .getByLabel("Rendered triangular artwork")
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const original = await pixels();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save project" }).click();
  const saved = await download;
  const path = await saved.path();
  if (!path) throw Error("Missing project");
  await page.reload();
  await page.getByLabel("Open project file").setInputFiles(path);
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  await expect.poll(pixels).toBe(original);
  await page.getByRole("button", { name: "Resume" }).click();
  await expect
    .poll(async () => Number(await page.getByLabel("Attempts").textContent()))
    .toBeGreaterThan(0);
});

test("geometry exports contain bounded vector artwork and a scaled PNG", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Start evolution" }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const svg = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  const xml = await readFile((await (await svg).path()) as string, "utf8");
  expect(xml).toContain('viewBox="0 0 256 177"');
  expect(xml).toContain("fill-opacity=");
  expect(xml).not.toMatch(/<script|\shref=/i);
  await page.getByLabel("Print scale").selectOption("2");
  const png = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export print PNG" }).click();
  const bytes = await readFile((await (await png).path()) as string);
  expect(bytes.readUInt32BE(16)).toBe(512);
  expect(bytes.readUInt32BE(20)).toBe(354);
  await page
    .getByLabel("Open project file")
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"version":99}'),
    });
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
});
