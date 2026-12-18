import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, test, vi } from "vite-plus/test";
import {
  lucideIconNames,
  lucideLicense,
  lucideLicenseComment,
  withLucideLicense,
} from "../src/license.ts";

test("keeps the upstream notices in valid XML comments after a declaration", () => {
  const notice = readFileSync(new URL("../LUCIDE-LICENSE", import.meta.url), "utf8");
  const require = createRequire(new URL("../scripts/generate.ts", import.meta.url));
  const upstream = readFileSync(
    join(dirname(require.resolve("lucide/package.json")), "LICENSE"),
    "utf8",
  );
  const xml = withLucideLicense('<?xml version="1.0"?>\n<svg/>');
  expect(lucideLicense).toBe(notice);
  expect(notice).toBe(upstream);
  expect(lucideLicenseComment()).toBe(`/*!\n${notice}*/\n`);
  expect(xml).toBe(`<?xml version="1.0"?>\n<!--\n${notice.replace("\n---\n", "\n")}-->\n<svg/>`);
  expect(xml.slice(xml.indexOf("<!--") + 4, xml.indexOf("-->"))).not.toContain("--");
  expect(withLucideLicense("<svg/>")).toBe(`<!--\n${notice.replace("\n---\n", "\n")}-->\n<svg/>`);
});

test("identifies only icon tokens marked as Lucide", () => {
  expect(
    lucideIconNames([
      {
        name: "--instui-icon-example",
        value: "",
        syntax: "*",
        inherits: true,
        meta: { kind: "icon", source: "lucide" },
      },
      {
        name: "--instui-icon-custom",
        value: "",
        syntax: "*",
        inherits: true,
        meta: { kind: "icon", source: "custom" },
      },
      { name: "--instui-color-text", value: "", syntax: "*", inherits: true },
    ]),
  ).toEqual(new Set(["example"]));
});

test("rejects a notice that cannot be represented in XML comments", async () => {
  vi.resetModules();
  vi.doMock("../generated/lucide-license.json", () => ({ default: "invalid -- notice" }));
  try {
    const { withLucideLicense: render } = await import("../src/license.ts");
    expect(() => render("<svg/>")).toThrow("cannot be represented in XML comments");
  } finally {
    vi.doUnmock("../generated/lucide-license.json");
    vi.resetModules();
  }
});

test("rejects a notice that cannot be represented in CSS or JavaScript comments", async () => {
  vi.resetModules();
  vi.doMock("../generated/lucide-license.json", () => ({ default: "invalid */ notice" }));
  try {
    const { lucideLicenseComment: render } = await import("../src/license.ts");
    expect(() => render()).toThrow("cannot be represented in a comment");
  } finally {
    vi.doUnmock("../generated/lucide-license.json");
    vi.resetModules();
  }
});
