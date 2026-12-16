import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import dotenvx from "@dotenvx/dotenvx";
import primitives from "@dotenvx/primitives";
import { runAsMain } from "./release/cli.ts";

type JsonObject = Record<string, unknown>;

interface CaptureOptions {
  fileKey: string;
  output: string;
  token: string;
  images?: string[];
  variables?: boolean;
}

/**
 * Load trusted dotenvx files with encrypted Figma tokens, without overriding inherited values.
 *
 * @param paths - Environment files in precedence order.
 * @param processEnv - Optional environment to populate instead of `process.env`.
 */
export function loadFigmaEnvironment(paths: string[], processEnv?: Record<string, string>): void {
  for (const path of paths) {
    let source: string;
    try {
      source = readFileSync(path, "utf8");
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") continue;
      throw error;
    }
    const values = primitives.scan(source).parsed.FIGMA_TOKEN ?? [];
    if (values.some((value) => !primitives.encrypted(value))) {
      throw new Error(`FIGMA_TOKEN in ${path} must be encrypted with dotenvx`);
    }
  }
  dotenvx.config({
    path: paths,
    processEnv,
    strict: true,
    ignore: ["MISSING_ENV_FILE"],
    quiet: true,
    noArmor: true,
    noNative: true,
    no1Password: true,
    noBitwarden: true,
  });
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sorted(value[key])]),
  );
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, `${JSON.stringify(sorted(value), null, 2)}\n`, {
    flag: "wx",
    mode: 0o600,
  });
}

async function api(path: string, token: string): Promise<JsonObject> {
  const response = await fetch(`https://api.figma.com/v1/${path}`, {
    headers: { "X-Figma-Token": token },
    redirect: "error",
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) {
    const retry = response.headers.get("retry-after");
    throw new Error(
      `Figma API ${path.split("?")[0]}: HTTP ${response.status}${retry ? ` (Retry-After: ${retry})` : ""}`,
    );
  }
  const data: unknown = await response.json();
  if (!isObject(data) || data.error || data.err) {
    throw new Error(`Figma API ${path.split("?")[0]} returned an invalid or error response`);
  }
  return data;
}

function validate(options: CaptureOptions): void {
  if (!/^[a-zA-Z0-9]{22,128}$/u.test(options.fileKey)) throw new Error("Invalid Figma file key");
  if (!options.output) throw new Error("An output directory is required");
  if (!options.token.trim()) throw new Error("Set FIGMA_TOKEN in .env.local or your environment");
  if (
    options.images?.some((id) => !/^I?\d+:\d+(?:;\d+:\d+)*$/u.test(id)) ||
    (options.images && new Set(options.images).size !== options.images.length)
  ) {
    throw new Error("Image node IDs must be unique Figma node IDs, such as 10843:12955");
  }
}

async function saveImages(options: CaptureOptions, ids: string[], version: string): Promise<void> {
  const query = new URLSearchParams({ ids: ids.join(","), format: "png", version });
  const result = await api(`images/${options.fileKey}?${query}`, options.token);
  if (!isObject(result.images)) throw new Error("Figma image response has no images map");

  for (const id of ids) {
    const image = result.images[id];
    if (typeof image !== "string") throw new Error(`Figma did not render node ${id}`);
    if (!URL.canParse(image)) throw new Error(`Figma returned an invalid image URL for node ${id}`);
    const url = new URL(image);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      !(url.hostname.endsWith(".figma.com") || url.hostname.endsWith(".amazonaws.com"))
    ) {
      throw new Error(`Figma returned an untrusted image URL for node ${id}`);
    }
    const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`Figma image for node ${id}: HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    if (!signature.every((byte, index) => bytes[index] === byte)) {
      throw new Error(`Figma image for node ${id} is not a PNG`);
    }
    await writeFile(join(options.output, `${encodeURIComponent(id)}.png`), bytes, {
      flag: "wx",
      mode: 0o600,
    });
  }
}

/**
 * Capture a Figma file without mutating it. Existing output directories are never overwritten.
 *
 * @param options - File key, destination, credentials, and optional additional evidence.
 */
export async function captureFigma(options: CaptureOptions): Promise<void> {
  validate(options);
  await mkdir(options.output, { mode: 0o700 });
  const file = await api(`files/${options.fileKey}`, options.token);
  if (!isObject(file.document)) throw new Error("Figma file response has no document");
  if (options.images?.length && typeof file.version !== "string") {
    throw new Error("Figma file response has no version for rendering images");
  }
  const {
    version,
    lastModified,
    thumbnailUrl: _thumbnail,
    role: _role,
    linkAccess: _access,
    ...design
  } = file;
  await writeJson(join(options.output, "design.json"), design);
  if (options.variables) {
    const variables = await api(`files/${options.fileKey}/variables/local`, options.token);
    if (!isObject(variables.meta)) throw new Error("Figma variables response has no metadata");
    await writeJson(join(options.output, "variables.json"), variables.meta);
  }
  if (options.images?.length && typeof version === "string") {
    await saveImages(options, options.images, version);
  }
  await writeJson(join(options.output, "capture.json"), {
    fileKey: options.fileKey,
    version,
    lastModified,
    capturedAt: new Date().toISOString(),
    images: options.images ?? [],
    variables: options.variables ?? false,
  });
}

runAsMain(import.meta.url, async () => {
  const { values } = parseArgs({
    options: {
      "file-key": { type: "string" },
      output: { type: "string" },
      images: { type: "string" },
      variables: { type: "boolean", default: false },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log(
      "Usage: vpx scripts/capture-figma.ts --file-key KEY --output NEW_DIRECTORY [--images ID,ID] [--variables]",
    );
    return;
  }
  loadFigmaEnvironment([
    fileURLToPath(new URL("../.env.local", import.meta.url)),
    fileURLToPath(new URL("../.env", import.meta.url)),
  ]);
  await captureFigma({
    fileKey: values["file-key"] ?? "",
    output: values.output ?? "",
    token: process.env.FIGMA_TOKEN ?? "",
    ...(values.images === undefined ? {} : { images: values.images.split(",") }),
    variables: values.variables,
  });
  console.log(`Captured Figma evidence in ${values.output}`);
});
