import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { captureFigma } from "./capture-figma.ts";

const temporary: string[] = [];
const fileKey = "abcdefghijklmnopqrstuv";
const token = "test-token";
const png = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);

async function destination(): Promise<string> {
  const parent = await mkdtemp(join(tmpdir(), "pantoken-figma-test-"));
  temporary.push(parent);
  return join(parent, "capture");
}

afterEach(async () => {
  vi.unstubAllGlobals();
  for (const dir of temporary.splice(0)) await rm(dir, { recursive: true, force: true });
});

test("captures stable library data, optional variables, and selected images without exposing the token", async () => {
  const output = await destination();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json({
        document: { z: 2, a: 1 },
        name: "Library",
        version: "123",
        lastModified: "2026-01-01",
        thumbnailUrl: "https://example.invalid/temporary",
      }),
    )
    .mockResolvedValueOnce(Response.json({ meta: { variables: { b: 2, a: 1 } } }))
    .mockResolvedValueOnce(
      Response.json({ images: { "1:2": "https://s3-alpha-sig.figma.com/image" } }),
    )
    .mockResolvedValueOnce(new Response(png));
  vi.stubGlobal("fetch", fetcher);

  await captureFigma({ fileKey, output, token, variables: true, images: ["1:2"] });

  expect(await readFile(join(output, "design.json"), "utf8")).toBe(
    '{\n  "document": {\n    "a": 1,\n    "z": 2\n  },\n  "name": "Library"\n}\n',
  );
  expect(JSON.parse(await readFile(join(output, "capture.json"), "utf8"))).toMatchObject({
    fileKey,
    version: "123",
    lastModified: "2026-01-01",
    images: ["1:2"],
  });
  expect(await readFile(join(output, "variables.json"), "utf8")).toContain('"a": 1');
  expect(await readFile(join(output, "1%3A2.png"))).toEqual(Buffer.from(png));
  expect(fetcher).toHaveBeenCalledTimes(4);
  expect(fetcher.mock.calls[2]?.[0]).toEqual(expect.stringContaining("version=123"));
  expect(fetcher.mock.calls[0]?.[1]?.headers).toEqual({ "X-Figma-Token": token });
  expect(fetcher.mock.calls[3]?.[1]?.headers).toBeUndefined();
});

test("stops on rate limits without retrying", async () => {
  const output = await destination();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: 429, headers: { "retry-after": "120" } }));
  vi.stubGlobal("fetch", fetcher);
  await expect(captureFigma({ fileKey, output, token })).rejects.toThrow(
    "HTTP 429 (Retry-After: 120)",
  );
  expect(fetcher).toHaveBeenCalledTimes(1);
});

test("ignores changing file metadata and JSON object order when diffing snapshots", async () => {
  const first = await destination();
  const second = await destination();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json({ version: "1", lastModified: "yesterday", document: { b: 2, a: 1 } }),
    )
    .mockResolvedValueOnce(
      Response.json({ document: { a: 1, b: 2 }, lastModified: "today", version: "2" }),
    );
  vi.stubGlobal("fetch", fetcher);
  await captureFigma({ fileKey, output: first, token });
  await captureFigma({ fileKey, output: second, token });
  expect(await readFile(join(first, "design.json"), "utf8")).toBe(
    await readFile(join(second, "design.json"), "utf8"),
  );
});

test("reports unavailable variable access instead of treating it as a complete capture", async () => {
  const output = await destination();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json({ document: {} }))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));
  vi.stubGlobal("fetch", fetcher);
  await expect(captureFigma({ fileKey, output, token, variables: true })).rejects.toThrow(
    "variables/local: HTTP 403",
  );
  await expect(readFile(join(output, "capture.json"))).rejects.toThrow();
  expect(fetcher).toHaveBeenCalledTimes(2);
});

test("rejects unsafe image URLs and missing renders before downloading them", async () => {
  for (const image of ["https://example.com/image", null]) {
    const output = await destination();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ document: {}, version: "123" }))
      .mockResolvedValueOnce(Response.json({ images: { "1:2": image } }));
    vi.stubGlobal("fetch", fetcher);
    await expect(captureFigma({ fileKey, output, token, images: ["1:2"] })).rejects.toThrow();
    expect(fetcher).toHaveBeenCalledTimes(2);
  }
});

test("never overwrites an existing destination", async () => {
  const parent = await mkdtemp(join(tmpdir(), "pantoken-figma-test-"));
  temporary.push(parent);
  const original = join(parent, "design.json");
  await writeFile(original, "keep");
  const fetcher = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetcher);
  await expect(captureFigma({ fileKey, output: parent, token })).rejects.toThrow();
  expect(await readFile(original, "utf8")).toBe("keep");
  expect(fetcher).not.toHaveBeenCalled();
});

test("rejects invalid IDs before making requests", async () => {
  const output = await destination();
  const fetcher = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", fetcher);
  await expect(captureFigma({ fileKey, output, token, images: ["../1:2"] })).rejects.toThrow(
    "Image node IDs must be unique",
  );
  expect(fetcher).not.toHaveBeenCalled();
});
