import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { toFlutter } from "../src/index.ts";
import type { Token } from "@pantoken/model";

const arrowSvg = '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';
const fixture: Token[] = [
  { name: "--instui-primitive-color-blue", syntax: "<color>", inherits: true, value: "#0374B5" },
  { name: "--instui-spacing-md", syntax: "<length>", inherits: true, value: "16px" },
];

test("emits a Flutter Dart class with tokens", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "pantoken-flutter-"));
  const file = await toFlutter(fixture, { outDir, className: "PanTokens" });
  const dart = readFileSync(file, "utf8");
  expect(dart).toContain("class PanTokens");
  expect(dart.toLowerCase()).toContain("color");
});

test("copies icon SVGs + writes a Dart manifest when icons are requested", async () => {
  const outDir = mkdtempSync(join(tmpdir(), "pantoken-flutter-icons-"));
  const iconTokens: Token[] = [
    ...fixture,
    {
      name: "--instui-icon-arrow-left",
      syntax: "<image>",
      inherits: true,
      value: `url('data:image/svg+xml;utf8,${encodeURIComponent(arrowSvg)}')`,
      meta: { kind: "icon", source: "lucide" },
    },
    {
      name: "--instui-icon-custom",
      syntax: "<image>",
      inherits: true,
      value: `url('data:image/svg+xml;utf8,${encodeURIComponent(arrowSvg)}')`,
      meta: { kind: "icon", source: "custom" },
    },
  ];
  await toFlutter(iconTokens, { outDir, icons: ["arrow-left", "custom"] });
  const iconPath = join(outDir, "assets/pantoken/icons/arrow-left.svg");
  expect(existsSync(iconPath)).toBe(true);
  const svg = readFileSync(iconPath, "utf8");
  expect(svg).toContain("Copyright (c) 2026 Lucide Icons and Contributors");
  expect(svg).toContain("Copyright (c) 2013-present Cole Bemis");
  expect(readFileSync(join(outDir, "assets/pantoken/icons/custom.svg"), "utf8")).toBe(arrowSvg);
  const manifest = readFileSync(join(outDir, "pantoken_icons.dart"), "utf8");
  expect(manifest).toContain("arrowLeft");
});
