import { afterEach, expect, test, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  loadConfig: vi.fn(() => ({
    source: "en",
    spaces: { "docs.guides": { kind: "content" } },
  })),
  contentLocales: vi.fn(() => ["en", "hu"]),
  runRenderContent: vi.fn(async () => ({ filesWritten: ["guide/a.md"] })),
}));
vi.mock("@pantoken/i18n-engine", () => mocks);

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetModules();
  vi.clearAllMocks();
});

test("renders participating target locales without translating or rendering English", async () => {
  const savedArgv = process.argv;
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  process.argv = ["node", "render-content-locales.ts", "docs.guides"];
  try {
    await import("./render-content-locales.ts");
    expect(mocks.runRenderContent).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      expect.any(String),
      "docs.guides",
      "hu",
    );
    expect(log).toHaveBeenCalledWith("docs.guides (hu): rendered 1 file(s)");
  } finally {
    process.argv = savedArgv;
  }
});
