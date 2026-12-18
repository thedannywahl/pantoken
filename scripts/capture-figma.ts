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
  nodes?: string[];
  images?: string[];
  variables?: boolean;
  onProgress?: (message: string) => void;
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

function safeDetail(message: string, token: string): string {
  return message
    .replaceAll(token, "[redacted]")
    .replace(/https?:\/\/\S+/giu, "[URL redacted]")
    .replace(/\p{C}+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 500);
}

function errorMessage(data: unknown): string | undefined {
  if (typeof data === "string") return data;
  if (!isObject(data)) return undefined;
  for (const key of ["err", "message", "error"]) {
    if (typeof data[key] === "string" && data[key]) return data[key];
  }
  if (isObject(data.error) && typeof data.error.message === "string") return data.error.message;
  return undefined;
}

async function readErrorBody(response: Response): Promise<{ text: string; truncated: boolean }> {
  if (!response.body) return { text: "", truncated: false };
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const limit = 16_384;
  let text = "";
  let bytes = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) return { text: text + decoder.decode(), truncated: false };
    const remaining = limit - bytes;
    text += decoder.decode(value.subarray(0, remaining), { stream: true });
    bytes += value.byteLength;
    if (bytes >= limit) {
      await reader.cancel();
      return { text: text + decoder.decode(), truncated: true };
    }
  }
}

async function api(path: string, token: string): Promise<JsonObject> {
  const endpoint = path.split("?")[0];
  let response: Response;
  try {
    response = await fetch(`https://api.figma.com/v1/${path}`, {
      headers: { "X-Figma-Token": token },
      redirect: "error",
      signal: AbortSignal.timeout(120_000),
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Figma API ${endpoint} request failed: ${safeDetail(detail, token)}`);
  }
  if (!response.ok) {
    const retry = response.headers.get("retry-after");
    const status = `Figma API ${endpoint}: HTTP ${response.status}${retry ? ` (Retry-After: ${safeDetail(retry, token)})` : ""}`;
    let body: { text: string; truncated: boolean };
    try {
      body = await readErrorBody(response);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`${status} (could not read error response: ${safeDetail(detail, token)})`);
    }
    let detail: string | undefined;
    if (body.truncated) {
      detail = "error response reached the 16 KiB limit";
    } else if (body.text) {
      try {
        const parsed: unknown = JSON.parse(body.text);
        detail = errorMessage(parsed) ?? "no error message in JSON response";
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
        detail =
          contentType.includes("text/plain") || contentType.includes("application/json")
            ? body.text
            : "error response is not JSON or plain text";
      }
    }
    throw new Error(`${status}${detail ? `: ${safeDetail(detail, token)}` : ""}`);
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new Error(`Figma API ${endpoint} returned invalid JSON`);
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Figma API ${endpoint} response failed: ${safeDetail(detail, token)}`);
  }
  if (!isObject(data) || data.error || data.err) {
    const detail = errorMessage(data);
    throw new Error(
      `Figma API ${endpoint} returned an invalid or error response${detail ? `: ${safeDetail(detail, token)}` : ""}`,
    );
  }
  return data;
}

function validate(options: CaptureOptions): void {
  if (!/^[a-zA-Z0-9]{22,128}$/u.test(options.fileKey)) throw new Error("Invalid Figma file key");
  if (!options.output) throw new Error("An output directory is required");
  if (!options.token.trim()) throw new Error("Set FIGMA_TOKEN in .env.local or your environment");
  for (const [label, ids] of [
    ["Capture", options.nodes],
    ["Image", options.images],
  ] as const) {
    if (
      ids &&
      (ids.length === 0 ||
        ids.some((id) => !/^I?\d+:\d+(?:;\d+:\d+)*$/u.test(id)) ||
        new Set(ids).size !== ids.length)
    ) {
      throw new Error(`${label} node IDs must be unique Figma node IDs, such as 10843:12955`);
    }
  }
}

function validateCapturedNodes(document: JsonObject, ids: string[]): void {
  const missing = new Set(ids);
  const pending = [document];
  while (pending.length && missing.size) {
    const node = pending.pop();
    if (!node) break;
    if (typeof node.id === "string") missing.delete(node.id);
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        if (!isObject(child)) throw new Error("Figma file response has an invalid child node");
        pending.push(child);
      }
    }
  }
  if (missing.size) {
    throw new Error(
      `Figma file response did not include requested nodes: ${[...missing].join(", ")}`,
    );
  }
}

async function saveImages(options: CaptureOptions, ids: string[], version: string): Promise<void> {
  const query = new URLSearchParams({ ids: ids.join(","), format: "png", version });
  options.onProgress?.(`Requesting renders for ${ids.length} node(s)`);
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
    options.onProgress?.(`Downloading image for node ${id}`);
    let response: Response;
    try {
      response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000) });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(
        `Figma image for node ${id} request failed: ${safeDetail(detail, options.token)}`,
      );
    }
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
    options.onProgress?.(`Saved image for node ${id}`);
  }
}

/**
 * Capture a Figma file without mutating it. Existing output directories are never overwritten.
 *
 * @param options - File key, destination, credentials, and optional additional evidence.
 */
export async function captureFigma(options: CaptureOptions): Promise<void> {
  validate(options);
  options.onProgress?.(`Creating output directory ${options.output}`);
  try {
    await mkdir(options.output, { mode: 0o700 });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "EEXIST") {
      throw new Error(
        `Output directory already exists: ${options.output}. Choose a fresh destination.`,
      );
    }
    throw error;
  }
  options.onProgress?.(`Created output directory ${options.output}`);
  const query = options.nodes ? `?${new URLSearchParams({ ids: options.nodes.join(",") })}` : "";
  options.onProgress?.(
    options.nodes
      ? `Fetching Figma file filtered to ${options.nodes.length} node(s)`
      : "Fetching Figma file",
  );
  const file = await api(`files/${options.fileKey}${query}`, options.token);
  if (!isObject(file.document)) throw new Error("Figma file response has no document");
  if (options.nodes) validateCapturedNodes(file.document, options.nodes);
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
  options.onProgress?.("Writing design.json");
  await writeJson(join(options.output, "design.json"), design);
  options.onProgress?.("Saved design.json");
  if (options.variables) {
    options.onProgress?.("Fetching variables");
    const variables = await api(`files/${options.fileKey}/variables/local`, options.token);
    if (!isObject(variables.meta)) throw new Error("Figma variables response has no metadata");
    await writeJson(join(options.output, "variables.json"), variables.meta);
    options.onProgress?.("Saved variables.json");
  }
  if (options.images?.length && typeof version === "string") {
    await saveImages(options, options.images, version);
  }
  await writeJson(join(options.output, "capture.json"), {
    fileKey: options.fileKey,
    version,
    lastModified,
    capturedAt: new Date().toISOString(),
    ...(options.nodes ? { nodes: options.nodes } : {}),
    images: options.images ?? [],
    variables: options.variables ?? false,
  });
  options.onProgress?.("Saved capture.json");
}

runAsMain(import.meta.url, async () => {
  const { values } = parseArgs({
    options: {
      "file-key": { type: "string" },
      output: { type: "string" },
      nodes: { type: "string" },
      images: { type: "string" },
      variables: { type: "boolean", default: false },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log(
      "Usage: vpx scripts/capture-figma.ts --file-key KEY --output NEW_DIRECTORY [--nodes ID,ID] [--images ID,ID] [--variables]",
    );
    return;
  }
  console.error("[figma] Loading environment");
  loadFigmaEnvironment([
    fileURLToPath(new URL("../.env.local", import.meta.url)),
    fileURLToPath(new URL("../.env", import.meta.url)),
  ]);
  await captureFigma({
    fileKey: values["file-key"] ?? "",
    output: values.output ?? "",
    token: process.env.FIGMA_TOKEN ?? "",
    ...(values.nodes === undefined ? {} : { nodes: values.nodes.split(",") }),
    ...(values.images === undefined ? {} : { images: values.images.split(",") }),
    variables: values.variables,
    onProgress: (message) => console.error(`[figma] ${message}`),
  });
  console.log(`Captured Figma evidence in ${values.output}`);
});
