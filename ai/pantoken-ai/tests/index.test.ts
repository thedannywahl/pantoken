import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import {
  AGENTS_MD,
  AGENT_TOOLS,
  SCAFFOLD_PLATFORMS,
  installAgentAssets,
  scaffoldAndInit,
  scaffoldProject,
} from "../src/index.ts";

test("ships a non-empty AGENTS guide and a known tool set", () => {
  expect(AGENTS_MD).toContain("pantoken");
  expect(AGENT_TOOLS).toContain("cursor");
  expect(AGENT_TOOLS).toContain("claude");
});

test("installs a single tool's asset at its conventional path", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-"));
  const written = installAgentAssets("cursor", dir);
  expect(written).toHaveLength(1);
  const rule = join(dir, ".cursor/rules/pantoken.mdc");
  expect(existsSync(rule)).toBe(true);
  expect(readFileSync(rule, "utf8")).toContain("pantoken");
});

test("installs all Claude skills + AGENTS.md", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-claude-"));
  installAgentAssets("claude", dir);
  expect(existsSync(join(dir, ".claude/skills/init-pantoken/SKILL.md"))).toBe(true);
  expect(existsSync(join(dir, ".claude/skills/create-pantoken-app/SKILL.md"))).toBe(true);
  expect(existsSync(join(dir, ".claude/skills/create-pantoken-mockup/SKILL.md"))).toBe(true);
  expect(existsSync(join(dir, ".claude/skills/use-pantoken-registry/SKILL.md"))).toBe(true);
  expect(existsSync(join(dir, ".claude/skills/use-a2ui/SKILL.md"))).toBe(true);
  expect(readFileSync(join(dir, ".claude/skills/use-a2ui/SKILL.md"), "utf8")).toContain(
    "@pantoken/tokens",
  );
  expect(existsSync(join(dir, "AGENTS.md"))).toBe(true);
});

test("materializes the A2UI skill for evals from its installable asset", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-a2ui-skill-"));
  try {
    installAgentAssets("claude", dir);
    const installed = readFileSync(join(dir, ".claude/skills/use-a2ui/SKILL.md"), "utf8");
    const materialized = readFileSync(
      new URL("../skills/use-a2ui/SKILL.md", import.meta.url),
      "utf8",
    );
    expect(materialized).toBe(installed);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("ships intent routing for apps, browser mockups, and sendable email", () => {
  expect(AGENTS_MD).toContain("Standalone artifact");
  expect(AGENTS_MD).toContain("search @pantoken");
  expect(AGENTS_MD).toContain("@pantoken");
  expect(AGENTS_MD).toContain("@pantoken/email");
  expect(AGENTS_MD).toContain("inlineEmailHtml");
  expect(AGENTS_MD).toContain("pantoken generate email");
});

test("installed usage assets describe checkbox switch semantics", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-switch-"));
  try {
    installAgentAssets("all", dir);
    for (const file of [
      "AGENTS.md",
      "llms.txt",
      ".github/copilot-instructions.md",
      ".claude/skills/create-pantoken-mockup/SKILL.md",
    ]) {
      const content = readFileSync(join(dir, file), "utf8");
      expect(content).toContain('role="switch"');
      expect(content).toContain("mixed state");
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("installed guidance warns that aria-disabled doesn't suppress button activation", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-disabled-button-"));
  try {
    installAgentAssets("all", dir);
    for (const file of ["AGENTS.md", "llms.txt", ".github/copilot-instructions.md"]) {
      const content = readFileSync(join(dir, file), "utf8");
      expect(content).toContain('aria-disabled="true"');
      expect(content).toContain("doesn't prevent");
      expect(content).toContain("suppress activation");
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("installed guidance names the in-place-edit shadow textbox", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-in-place-edit-"));
  try {
    installAgentAssets("all", dir);
    for (const file of [
      "AGENTS.md",
      "llms.txt",
      ".cursor/rules/pantoken.mdc",
      ".github/copilot-instructions.md",
      ".windsurf/rules/pantoken.md",
      ".claude/skills/create-pantoken-app/SKILL.md",
    ]) {
      const content = readFileSync(join(dir, file), "utf8");
      expect(content).toContain("<instui-in-place-edit>");
      expect(content).toContain("aria-label");
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("routes A2UI work through version-aware token guidance", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-a2ui-"));
  try {
    installAgentAssets("all", dir);
    for (const file of [
      "AGENTS.md",
      "llms.txt",
      ".cursor/rules/pantoken.mdc",
      ".github/copilot-instructions.md",
      ".windsurf/rules/pantoken.md",
    ]) {
      const content = readFileSync(join(dir, file), "utf8");
      expect(content).toContain("A2UI");
      expect(content).toContain("--instui-*");
      expect(content).toContain("version");
    }
    expect(readFileSync(join(dir, "AGENTS.md"), "utf8")).toContain("use-a2ui");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("installed agent assets link to the published compatibility registry", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-compatibility-"));
  installAgentAssets("all", dir);
  for (const file of [
    "AGENTS.md",
    "llms.txt",
    ".cursor/rules/pantoken.mdc",
    ".github/copilot-instructions.md",
    ".windsurf/rules/pantoken.md",
  ]) {
    expect(readFileSync(join(dir, file), "utf8")).toContain(
      "https://pantoken.app/target-compatibility.json",
    );
  }
  expect(readFileSync(join(dir, "AGENTS.md"), "utf8")).toContain("`$schema`");
});

test("installed usage assets describe tree behavior, shadow names, and opt-in validation", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-tree-"));
  try {
    installAgentAssets("all", dir);
    for (const file of [
      "AGENTS.md",
      "llms.txt",
      ".cursor/rules/pantoken.mdc",
      ".github/copilot-instructions.md",
    ]) {
      const content = readFileSync(join(dir, file), "utf8");
      expect(content).toContain("initTreeBrowser");
      expect(content).toContain("aria-owns");
      expect(content).toContain("disclosures");
      expect(content).toContain("tray-label");
      expect(content).toContain("content-label");
      expect(content).toContain("initFormField");
      expect(content).toContain("data-native-validation");
      expect(content).toContain("initMenu");
      expect(content).toContain("data-menu-navigation");
      expect(content).toContain("-layout-responsive");
      expect(content).toContain("instui-container");
      expect(content).toContain("data-label");
      expect(content).toContain("--overflow-x-auto");
      expect(content).toContain("prefers-reduced-motion");
      expect(content).toContain("prefers-contrast");
      expect(content).toContain("prefers-reduced-transparency");
      expect(content).toContain("data-pantoken-scheme");
      expect(content).toContain("scope.css");
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("'all' writes every asset, deduped", () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-all-"));
  const written = installAgentAssets("all", dir);
  expect(existsSync(join(dir, "llms.txt"))).toBe(true);
  expect(existsSync(join(dir, ".github/copilot-instructions.md"))).toBe(true);
  // AGENTS.md is referenced by both `agents` and `claude` but written once.
  expect(written.filter((p) => p.endsWith("AGENTS.md"))).toHaveLength(1);
});

test("rejects unknown tools with a clear error", () => {
  expect(() => installAgentAssets("invalid" as never)).toThrow(/Unknown tool/);
});

test("re-exports a known scaffold platform set from @pantoken/scaffold", () => {
  expect(SCAFFOLD_PLATFORMS).toContain("components");
  expect(SCAFFOLD_PLATFORMS).toContain("react");
  expect(SCAFFOLD_PLATFORMS).toContain("vue");
  expect(SCAFFOLD_PLATFORMS).toContain("angular");
  expect(SCAFFOLD_PLATFORMS).toContain("web-components");
});

test("scaffolds a platform with projectName substituted", async () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-scaffold-"));
  const target = join(dir, "my-app");
  const written = await scaffoldProject("react", target);
  expect(written.length).toBeGreaterThan(0);
  const pkg = readFileSync(join(target, "package.json"), "utf8");
  expect(pkg).toContain('"name": "my-app"');
  expect(pkg).not.toContain("{{projectName}}");
});

test("rejects unknown platforms with a clear error", async () => {
  await expect(scaffoldProject("invalid" as never)).rejects.toThrow(/Unknown platform/);
});

test("scaffoldAndInit writes both the scaffold and the agent assets", async () => {
  const dir = mkdtempSync(join(tmpdir(), "pantoken-ai-scaffold-init-"));
  const target = join(dir, "my-app");
  const written = await scaffoldAndInit("components", target, "cursor");
  expect(existsSync(join(target, "package.json"))).toBe(true);
  expect(existsSync(join(target, ".cursor/rules/pantoken.mdc"))).toBe(true);
  expect(written.length).toBeGreaterThan(1);
});
