import { execFile } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { captureFigma, loadFigmaEnvironment } from "./capture-figma.ts";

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

test("loads local environment files without overriding inherited values", async () => {
  const parent = await mkdtemp(join(tmpdir(), "pantoken-figma-env-"));
  temporary.push(parent);
  const local = join(parent, ".env.local");
  const base = join(parent, ".env");
  await writeFile(local, "FIGMA_TOKEN=local-token\nLOCAL_ONLY=local\n");
  await writeFile(base, "FIGMA_TOKEN=base-token\nBASE_ONLY=base\n");

  const env = { FIGMA_TOKEN: "inherited-token" };
  loadFigmaEnvironment([local, base], env);
  expect(env).toEqual({ FIGMA_TOKEN: "inherited-token", LOCAL_ONLY: "local", BASE_ONLY: "base" });

  const fileEnv: Record<string, string> = {};
  loadFigmaEnvironment([local, base], fileEnv);
  expect(fileEnv.FIGMA_TOKEN).toBe("local-token");
});

test("allows absent environment files but surfaces decryption errors", async () => {
  const parent = await mkdtemp(join(tmpdir(), "pantoken-figma-env-"));
  temporary.push(parent);
  const envFile = join(parent, ".env.local");
  expect(() => loadFigmaEnvironment([envFile], {})).not.toThrow();
  await writeFile(envFile, "FIGMA_TOKEN=encrypted:invalid\n");
  expect(() => loadFigmaEnvironment([envFile], {})).toThrow();
});

test("the CLI loads the local token when capturing a file", async () => {
  const parent = await mkdtemp(join(tmpdir(), "pantoken-figma-cli-"));
  temporary.push(parent);
  const scripts = join(await realpath(parent), "scripts");
  await mkdir(join(scripts, "release"), { recursive: true });
  await copyFile(
    fileURLToPath(new URL("./capture-figma.ts", import.meta.url)),
    join(scripts, "capture-figma.ts"),
  );
  await copyFile(
    fileURLToPath(new URL("./release/cli.ts", import.meta.url)),
    join(scripts, "release/cli.ts"),
  );
  await symlink(
    fileURLToPath(new URL("../node_modules", import.meta.url)),
    join(parent, "node_modules"),
  );
  await writeFile(join(parent, "package.json"), '{"type":"module"}');
  await writeFile(join(parent, ".env.local"), "FIGMA_TOKEN=local-token\n");
  await writeFile(
    join(parent, "mock-fetch.mjs"),
    `globalThis.fetch = async (_url, options) => {
      if (options.headers["X-Figma-Token"] !== "local-token") throw new Error("Wrong token");
      return Response.json({ document: {} });
    };\n`,
  );
  const { FIGMA_TOKEN: _token, ...env } = process.env;
  const output = join(parent, "capture");
  await promisify(execFile)(
    process.execPath,
    [
      "--import",
      join(parent, "mock-fetch.mjs"),
      join(scripts, "capture-figma.ts"),
      "--file-key",
      fileKey,
      "--output",
      output,
    ],
    { env },
  );
  expect(JSON.parse(await readFile(join(output, "design.json"), "utf8"))).toEqual({ document: {} });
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
