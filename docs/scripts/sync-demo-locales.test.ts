import { afterEach, expect, test, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  writeFileSync: vi.fn(),
  runTranslateMessages: vi.fn(),
  runExtractMessages: vi.fn(),
}));

vi.mock("node:fs", () => ({
  mkdirSync: vi.fn(),
  readFileSync: vi.fn(() => ""),
  readdirSync: vi.fn(() => []),
  rmSync: vi.fn(),
  writeFileSync: mocks.writeFileSync,
}));
vi.mock("@pantoken/i18n-engine", () => ({
  loadConfig: vi.fn(() => ({})),
  parsePo: vi.fn(() => [{ msgctxt: "docs.demos:example:title", msgstr: "Translated" }]),
  runTranslateMessages: mocks.runTranslateMessages,
  runExtractMessages: mocks.runExtractMessages,
}));
vi.mock("../.vitepress/i18n.ts", () => ({
  NON_ROOT_LOCALES: ["hu"],
  parseRequestedLocales: () => ["hu"],
}));
vi.mock("./demo-i18n.ts", () => ({
  listDemoNames: () => ["example"],
  loadDemoI18n: () => ({
    strings: { title: "Original" },
    template: "<div><span>{{title}}</span></div>",
    assets: { "example.js": "const text='{{title}}'" },
  }),
  renderDemoI18n: (source: string, strings: Record<string, string>) =>
    source.replaceAll("{{title}}", strings.title),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
  vi.clearAllMocks();
});

test("render-only demos already match the formatter and never invoke a provider", async () => {
  vi.stubEnv("DOCS_TRANSLATION_RENDER_ONLY", "1");
  await import("./sync-demo-locales.ts");
  expect(mocks.runTranslateMessages).not.toHaveBeenCalled();
  expect(mocks.runExtractMessages).not.toHaveBeenCalled();
  expect(mocks.writeFileSync).toHaveBeenCalledWith(
    expect.stringContaining("hu/demos/example.js"),
    'const text = "Translated";\n',
  );
  const { formatGeneratedFile } = await import("../../scripts/release/format-generated.ts");
  for (const [path, content] of mocks.writeFileSync.mock.calls)
    expect(await formatGeneratedFile(content as string, path as string)).toBe(content);
});
