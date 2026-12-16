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
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv, promisify } from "node:util";
import dotenvx from "@dotenvx/dotenvx";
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

async function setEncryptedToken(path: string, value: string): Promise<void> {
  const result = await dotenvx.set("FIGMA_TOKEN", value, {
    path,
    envKeysFile: join(dirname(path), ".env.keys"),
    noArmor: true,
    noNative: true,
    no1Password: true,
    noBitwarden: true,
  });
  for (const entry of result.processedEnvs) {
    if (entry.error) throw entry.error;
  }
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
  await setEncryptedToken(local, "local-token");
  await setEncryptedToken(base, "base-token");

  const env = { FIGMA_TOKEN: "inherited-token" };
  loadFigmaEnvironment([local, base], env);
  expect(env.FIGMA_TOKEN).toBe("inherited-token");

  const fileEnv: Record<string, string> = {};
  loadFigmaEnvironment([local, base], fileEnv);
  expect(fileEnv.FIGMA_TOKEN).toBe("local-token");
});

test("allows absent files and rejects plaintext, duplicate, or undecryptable tokens", async () => {
  const parent = await mkdtemp(join(tmpdir(), "pantoken-figma-env-"));
  temporary.push(parent);
  const envFile = join(parent, ".env.local");
  expect(() => loadFigmaEnvironment([envFile], {})).not.toThrow();
  await writeFile(envFile, "FIGMA_TOKEN=plain-token\n");
  expect(() => loadFigmaEnvironment([envFile], {})).toThrow("must be encrypted");
  await writeFile(envFile, "FIGMA_TOKEN=encrypted:invalid\n");
  expect(() => loadFigmaEnvironment([envFile], {})).toThrow();
  await setEncryptedToken(envFile, "local-token");
  const encrypted = await readFile(envFile, "utf8");
  await writeFile(envFile, `${encrypted}\nFIGMA_TOKEN=plain-token\n`);
  expect(() => loadFigmaEnvironment([envFile], {})).toThrow("must be encrypted");
  await writeFile(envFile, encrypted);
  const key = parseEnv(await readFile(join(parent, ".env.keys"), "utf8")).DOTENV_PRIVATE_KEY_LOCAL;
  if (!key) throw new Error("Missing test decryption key");
  await rm(join(parent, ".env.keys"));
  expect(() => loadFigmaEnvironment([envFile], {})).toThrow();
  const env: Record<string, string> = { DOTENV_PRIVATE_KEY_LOCAL: key };
  loadFigmaEnvironment([envFile], env);
  expect(env.FIGMA_TOKEN).toBe("local-token");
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
  await setEncryptedToken(join(parent, ".env.local"), "local-token");
  await writeFile(
    join(parent, "mock-fetch.mjs"),
    `globalThis.fetch = async (url, options) => {
      if (options.headers["X-Figma-Token"] !== "local-token") throw new Error("Wrong token");
      if (new URL(url).searchParams.get("ids") !== "1:2,3:4") throw new Error("Wrong filter");
      return Response.json({ document: { children: [{ id: "1:2" }, { id: "3:4" }] } });
    };\n`,
  );
  const { FIGMA_TOKEN: _token, ...env } = process.env;
  const output = join(parent, "capture");
  const { stderr } = await promisify(execFile)(
    process.execPath,
    [
      "--import",
      join(parent, "mock-fetch.mjs"),
      join(scripts, "capture-figma.ts"),
      "--file-key",
      fileKey,
      "--output",
      output,
      "--nodes",
      "1:2,3:4",
    ],
    { env },
  );
  expect(JSON.parse(await readFile(join(output, "design.json"), "utf8"))).toEqual({
    document: { children: [{ id: "1:2" }, { id: "3:4" }] },
  });
  expect(stderr).toContain("[figma] Fetching Figma file filtered to 2 node(s)");
  expect(stderr).toContain("[figma] Saved capture.json");
  expect(stderr).not.toContain("local-token");

  await writeFile(
    join(parent, "mock-fetch.mjs"),
    `globalThis.fetch = async () => Response.json({ err: "File is too large" }, { status: 400 });\n`,
  );
  await expect(
    promisify(execFile)(
      process.execPath,
      [
        "--import",
        join(parent, "mock-fetch.mjs"),
        join(scripts, "capture-figma.ts"),
        "--file-key",
        fileKey,
        "--output",
        join(parent, "failed-capture"),
      ],
      { env },
    ),
  ).rejects.toMatchObject({
    code: 1,
    stderr: expect.stringContaining("HTTP 400: File is too large"),
  });
});

test("records a node-filtered capture and requests only the selected IDs", async () => {
  const output = await destination();
  const nodes = ["10843:12955", "32177:2504"];
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
    Response.json({
      version: "123",
      document: { id: "0:0", children: [{ id: nodes[0] }, { id: nodes[1] }] },
    }),
  );
  vi.stubGlobal("fetch", fetcher);

  await captureFigma({ fileKey, output, token, nodes });

  const request = fetcher.mock.calls[0]?.[0];
  if (typeof request !== "string") throw new Error("Expected a Figma API URL");
  const url = new URL(request);
  expect(url.pathname).toBe(`/v1/files/${fileKey}`);
  expect(url.searchParams.get("ids")).toBe(nodes.join(","));
  expect(JSON.parse(await readFile(join(output, "capture.json"), "utf8"))).toMatchObject({
    nodes,
    version: "123",
  });
  expect(fetcher).toHaveBeenCalledTimes(1);
});

test("rejects a filtered response that omits a requested node", async () => {
  const output = await destination();
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ document: { children: [{ id: "1:2" }] } })),
  );
  await expect(captureFigma({ fileKey, output, token, nodes: ["1:2", "3:4"] })).rejects.toThrow(
    "Figma file response did not include requested nodes: 3:4",
  );
  await expect(readFile(join(output, "capture.json"))).rejects.toThrow();
});

test("captures stable library data, optional variables, and selected images without exposing the token", async () => {
  const output = await destination();
  const onProgress = vi.fn<(message: string) => void>();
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

  await captureFigma({ fileKey, output, token, variables: true, images: ["1:2"], onProgress });

  expect(await readFile(join(output, "design.json"), "utf8")).toBe(
    '{\n  "document": {\n    "a": 1,\n    "z": 2\n  },\n  "name": "Library"\n}\n',
  );
  expect(JSON.parse(await readFile(join(output, "capture.json"), "utf8"))).toMatchObject({
    fileKey,
    version: "123",
    lastModified: "2026-01-01",
    images: ["1:2"],
  });
  expect(JSON.parse(await readFile(join(output, "capture.json"), "utf8"))).not.toHaveProperty(
    "nodes",
  );
  expect(await readFile(join(output, "variables.json"), "utf8")).toContain('"a": 1');
  expect(await readFile(join(output, "1%3A2.png"))).toEqual(Buffer.from(png));
  expect(fetcher).toHaveBeenCalledTimes(4);
  expect(fetcher.mock.calls[0]?.[0]).toBe(`https://api.figma.com/v1/files/${fileKey}`);
  expect(fetcher.mock.calls[2]?.[0]).toEqual(expect.stringContaining("version=123"));
  expect(fetcher.mock.calls[0]?.[1]?.headers).toEqual({ "X-Figma-Token": token });
  expect(fetcher.mock.calls[3]?.[1]?.headers).toBeUndefined();
  expect(onProgress.mock.calls.map(([message]) => message)).toEqual([
    `Creating output directory ${output}`,
    `Created output directory ${output}`,
    "Fetching Figma file",
    "Writing design.json",
    "Saved design.json",
    "Fetching variables",
    "Saved variables.json",
    "Requesting renders for 1 node(s)",
    "Downloading image for node 1:2",
    "Saved image for node 1:2",
    "Saved capture.json",
  ]);
});

test("reports Figma error details without exposing credentials or URLs", async () => {
  const output = await destination();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValue(
      Response.json(
        { err: `Invalid request: ${token}, see https://example.com/?signature=secret` },
        { status: 400 },
      ),
    );
  const onProgress = vi.fn<(message: string) => void>();
  vi.stubGlobal("fetch", fetcher);
  await expect(captureFigma({ fileKey, output, token, onProgress })).rejects.toThrow(
    "HTTP 400: Invalid request: [redacted], see [URL redacted]",
  );
  expect(onProgress).toHaveBeenLastCalledWith("Fetching Figma file");
  expect(fetcher).toHaveBeenCalledTimes(1);
});

test("reports plain text errors, malformed JSON, and bounded oversized errors", async () => {
  const cases: Array<[Response, string]> = [
    [new Response("File is too large", { status: 400 }), "HTTP 400: File is too large"],
    [
      new Response("File is too large", {
        status: 400,
        headers: { "content-type": "application/json" },
      }),
      "HTTP 400: File is too large",
    ],
    [new Response("{bad", { status: 200 }), "returned invalid JSON"],
    [
      new Response("x".repeat(20_000), { status: 400 }),
      "HTTP 400: error response reached the 16 KiB limit",
    ],
    [Response.json({ err: "No access" }), "returned an invalid or error response: No access"],
  ];
  for (const [response, expected] of cases) {
    const output = await destination();
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(response));
    await expect(captureFigma({ fileKey, output, token })).rejects.toThrow(expected);
  }
});

test("reports network failures without exposing the request URL", async () => {
  const output = await destination();
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error(`failed https://example.com/?token=${token}`)),
  );
  await expect(captureFigma({ fileKey, output, token })).rejects.toThrow(
    "request failed: failed [URL redacted]",
  );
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
  await expect(captureFigma({ fileKey, output: parent, token })).rejects.toThrow(
    "Output directory already exists",
  );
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
  for (const nodes of [[], ["../1:2"], ["1:2", "1:2"]]) {
    await expect(captureFigma({ fileKey, output, token, nodes })).rejects.toThrow(
      "Capture node IDs must be unique",
    );
  }
  expect(fetcher).not.toHaveBeenCalled();
});
