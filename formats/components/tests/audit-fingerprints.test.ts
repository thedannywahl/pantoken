import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, test } from "vite-plus/test";
import { auditFingerprints, sharedAuditInput } from "../scripts/audit-fingerprints.ts";
import { isSelected } from "../scripts/audit-accessibility.ts";
import { auditRecords } from "../scripts/audit-plugin-components.ts";

test("fingerprints every audited record deterministically", () => {
  const first = auditFingerprints();
  expect(Object.keys(first).sort()).toEqual(
    auditRecords()
      .map((record) => record.name)
      .sort(),
  );
  expect(auditFingerprints()).toEqual(first);
  expect(new Set(Object.values(first)).size).toBeGreaterThan(1);
});

test("shared stylesheet changes invalidate the accessibility evidence", () => {
  const root = mkdtempSync(join(tmpdir(), "pantoken-a11y-fingerprint-"));
  const stylesheet = join(root, "formats/components/dist/components.css");
  try {
    mkdirSync(dirname(stylesheet), { recursive: true });
    writeFileSync(stylesheet, ".instui-button { color: black; }\n");
    const before = sharedAuditInput(root);
    writeFileSync(stylesheet, ".instui-button { color: white; }\n");
    expect(sharedAuditInput(root)).not.toBe(before);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("record selection accepts one name, several, or everything", () => {
  expect(isSelected(undefined, "button")).toBe(true);
  expect(isSelected("button", "button")).toBe(true);
  expect(isSelected("button", "alert")).toBe(false);
  expect(isSelected(["button", "alert"], "alert")).toBe(true);
  expect(isSelected(["button"], "alert")).toBe(false);
});
