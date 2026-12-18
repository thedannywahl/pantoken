import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { CONFIG_DEFAULTS } from "../src/config.ts";
import {
  aiProviderConfigured,
  fillUntranslatedEntries,
  fillUntranslatedMarkdownEntries,
  resolveProviderInvocation,
  targetLanguageLabel,
} from "../src/ai-translate.ts";
import { parsePo, serializePo } from "../src/po.ts";

let testDir: string;
const originalCommand = process.env.I18N_TRANSLATION_COMMAND;
const originalArgs = process.env.I18N_TRANSLATION_COMMAND_ARGS;

beforeEach(() => {
  testDir = mkdtempSync(join(tmpdir(), "pantoken-i18n-ai-translate-"));
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(testDir, { recursive: true, force: true });
  if (originalCommand === undefined) delete process.env.I18N_TRANSLATION_COMMAND;
  else process.env.I18N_TRANSLATION_COMMAND = originalCommand;
  if (originalArgs === undefined) delete process.env.I18N_TRANSLATION_COMMAND_ARGS;
  else process.env.I18N_TRANSLATION_COMMAND_ARGS = originalArgs;
});

/** A fake AI command: ignores stdin/args, always answers with one fixed JSON translation. */
function installFakeProvider(response: string): void {
  const scriptPath = join(testDir, "fake-provider.mjs");
  writeFileSync(
    scriptPath,
    [
      "process.stdin.resume();",
      'await new Promise((resolve) => process.stdin.once("end", resolve));',
      `process.stdout.write(${JSON.stringify(response)});`,
      "",
    ].join("\n"),
  );
  process.env.I18N_TRANSLATION_COMMAND = process.execPath;
  process.env.I18N_TRANSLATION_COMMAND_ARGS = scriptPath;
}

/** A fake provider that brackets each call with `+`/`-` markers so overlap is observable. */
function installConcurrencyProbe(): void {
  const scriptPath = join(testDir, "probe-provider.mjs");
  const log = join(testDir, "concurrency.log");
  writeFileSync(
    scriptPath,
    [
      'import { appendFileSync } from "node:fs";',
      `appendFileSync(${JSON.stringify(log)}, "+\\n");`,
      "process.stdin.resume();",
      'await new Promise((resolve) => process.stdin.once("end", resolve));',
      "await new Promise((resolve) => setTimeout(resolve, 250));",
      `appendFileSync(${JSON.stringify(log)}, "-\\n");`,
      'process.stdout.write("{}");',
      "",
    ].join("\n"),
  );
  process.env.I18N_TRANSLATION_COMMAND = process.execPath;
  process.env.I18N_TRANSLATION_COMMAND_ARGS = scriptPath;
}

/** The highest number of probe calls that were ever in flight at once. */
function peakConcurrency(): number {
  const markers = readFileSync(join(testDir, "concurrency.log"), "utf8").trim().split("\n");
  let inFlight = 0;
  let peak = 0;
  for (const marker of markers) {
    inFlight += marker === "+" ? 1 : -1;
    peak = Math.max(peak, inFlight);
  }
  return peak;
}

describe("aiProviderConfigured", () => {
  test("false when I18N_TRANSLATION_COMMAND is unset", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    expect(aiProviderConfigured()).toBe(false);
  });

  test("true when I18N_TRANSLATION_COMMAND is set", () => {
    process.env.I18N_TRANSLATION_COMMAND = "claude";
    expect(aiProviderConfigured()).toBe(true);
  });
});

describe("targetLanguageLabel", () => {
  test("resolves a known BCP-47 tag to its English name", () => {
    expect(targetLanguageLabel("hu")).toBe("Hungarian");
  });

  test("falls back to the raw tag for an unrecognized value", () => {
    expect(targetLanguageLabel("not-a-locale")).toBe("not-a-locale");
  });
});

describe("fillUntranslatedEntries", () => {
  const poPath = () => join(testDir, "hu.po");

  function writePo(): void {
    writeFileSync(
      poPath(),
      [
        "#, no-c-format",
        'msgid "Back"',
        'msgstr ""',
        "",
        "#, no-c-format",
        'msgid "Cancel"',
        'msgstr "Mégse"',
      ].join("\n"),
    );
  }

  test("no-ops when no AI provider is configured", async () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    writePo();
    await fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider);
    const entries = parsePo(readFileSync(poPath(), "utf8"));
    expect(entries.find((e) => e.msgid === "Back")?.msgstr).toBe("");
  });

  test("fills empty msgstr entries via the configured AI command", async () => {
    installFakeProvider('{"0":"Vissza"}');
    writePo();
    await fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider);
    const entries = parsePo(readFileSync(poPath(), "utf8"));
    expect(entries.find((e) => e.msgid === "Back")?.msgstr).toBe("Vissza");
    expect(entries.find((e) => e.msgid === "Cancel")?.msgstr).toBe("Mégse");
  });

  test("leaves entries untranslated when the AI response has no usable value", async () => {
    installFakeProvider("not json");
    writePo();
    await fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider);
    const entries = parsePo(readFileSync(poPath(), "utf8"));
    expect(entries.find((e) => e.msgid === "Back")?.msgstr).toBe("");
  });

  test("repair mode reports malformed provider JSON as an error", async () => {
    vi.stubEnv("I18N_TRANSLATION_FAIL_FAST", "1");
    installFakeProvider("not json");
    writePo();
    await expect(fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider)).rejects.toThrow(
      "Invalid translation JSON",
    );
    expect(
      parsePo(readFileSync(poPath(), "utf8")).find((entry) => entry.msgid === "Back")?.msgstr,
    ).toBe("");
  });

  test("does not touch an already-translated entry", async () => {
    installFakeProvider('{"0":"Vissza"}');
    writePo();
    await fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider);
    const entries = parsePo(readFileSync(poPath(), "utf8"));
    expect(entries.find((e) => e.msgid === "Cancel")?.msgstr).toBe("Mégse");
  });

  test("fills only the selected catalog unit", async () => {
    installFakeProvider('{"0":"Vissza"}');
    writeFileSync(
      poPath(),
      [
        'msgctxt "back"',
        'msgid "Back"',
        'msgstr ""',
        "",
        'msgctxt "forward"',
        'msgid "Back"',
        'msgstr ""',
      ].join("\n"),
    );
    await fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider, {
      unitKeys: ["back\u0000Back"],
    });
    const entries = parsePo(readFileSync(poPath(), "utf8"));
    expect(entries.find((e) => e.msgctxt === "back")?.msgstr).toBe("Vissza");
    expect(entries.find((e) => e.msgctxt === "forward")?.msgstr).toBe("");
  });

  test("force retranslates an entry that already has a msgstr", async () => {
    installFakeProvider('{"0":"Vissza","1":"Új"}');
    writePo();
    await fillUntranslatedEntries(poPath(), "hu", CONFIG_DEFAULTS.provider, { force: true });
    const entries = parsePo(readFileSync(poPath(), "utf8"));
    expect(entries.find((e) => e.msgid === "Cancel")?.msgstr).toBe("Új");
  });

  test("keeps at most `concurrency` provider calls in flight", async () => {
    installConcurrencyProbe();
    writeFileSync(
      poPath(),
      Array.from({ length: 4 }, (_, i) =>
        ["#, no-c-format", `msgid "Message ${String(i)}"`, 'msgstr ""'].join("\n"),
      ).join("\n\n"),
    );
    // A tiny budget forces one chunk per entry, so concurrency is what bounds the calls.
    await fillUntranslatedEntries(
      poPath(),
      "hu",
      { ...CONFIG_DEFAULTS.provider, batchBudget: 1 },
      { concurrency: 2 },
    );
    expect(peakConcurrency()).toBe(2);
  });
});

describe("fillUntranslatedMarkdownEntries generated values", () => {
  function writeGeneratedPo(): string {
    const path = join(testDir, "hu.po");
    writeFileSync(
      path,
      serializePo([
        {
          msgid: "Use {{ptk_code_0}}.\n",
          msgstr: "Legacy wording with `pkg`.\n",
          references: ["compatibility.md"],
          flags: ["fuzzy", "no-c-format"],
          fuzzy: true,
          obsolete: false,
        },
      ]),
    );
    return path;
  }

  test("retries nonempty fuzzy generated templates and restores masked slots before caching", async () => {
    installFakeProvider("Translated __PTK_VAR_0__.\n");
    const path = writeGeneratedPo();

    await fillUntranslatedMarkdownEntries(path, "hu", CONFIG_DEFAULTS.provider);

    const [entry] = parsePo(readFileSync(path, "utf8"));
    expect(entry.msgstr).toBe("Translated {{ptk_code_0}}.\n");
    expect(entry.fuzzy).toBe(false);
    expect(entry.flags).toEqual(["no-c-format"]);
  });

  test("preserves fuzzy legacy wording when the provider loses a generated slot", async () => {
    installFakeProvider("Translated without its slot.\n");
    const path = writeGeneratedPo();

    await fillUntranslatedMarkdownEntries(path, "hu", CONFIG_DEFAULTS.provider);

    const [entry] = parsePo(readFileSync(path, "utf8"));
    expect(entry.msgstr).toBe("Legacy wording with `pkg`.\n");
    expect(entry.fuzzy).toBe(true);
    expect(entry.flags).toContain("fuzzy");
  });

  test("retries fuzzy compatibility rows and preserves their protected scope and columns", async () => {
    installFakeProvider("__PTK_SCOPE_0__\n| __PTK_VAR_0__ | Ellenőrizve |\n");
    const path = join(testDir, "row.po");
    writeFileSync(
      path,
      serializePo([
        {
          msgid:
            "<!-- pantoken-value-scope:compatibility%2F0%2Fpkg -->\n| {{ptk_code_0}} | Verified |",
          msgstr: "old",
          references: ["compatibility.md"],
          flags: ["fuzzy"],
          fuzzy: true,
          obsolete: false,
        },
      ]),
    );
    await fillUntranslatedMarkdownEntries(path, "hu", CONFIG_DEFAULTS.provider);
    const [entry] = parsePo(readFileSync(path, "utf8"));
    expect(entry.fuzzy).toBe(false);
    expect(entry.msgstr).toBe(
      "<!-- pantoken-value-scope:compatibility%2F0%2Fpkg -->\n| {{ptk_code_0}} | Ellenőrizve |",
    );
  });
});

describe("resolveProviderInvocation", () => {
  test("returns undefined when neither an env command nor a profile is available", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    expect(resolveProviderInvocation(CONFIG_DEFAULTS.provider)).toBeUndefined();
  });

  test("resolves a profile's command, model, effort, and concurrency", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    const invocation = resolveProviderInvocation(CONFIG_DEFAULTS.provider, {
      profile: "claude",
    });
    expect(invocation).toEqual({
      command: "claude",
      args: ["--model", "claude-haiku-4-5-20251001", "--effort", "low"],
      concurrency: 8,
    });
  });

  test("resolves a profile's relative command path against the config directory", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    const invocation = resolveProviderInvocation(CONFIG_DEFAULTS.provider, {
      profile: "copilot",
      configDir: "/repo",
    });
    expect(invocation?.command).toBe("/repo/tools/translation-adapters/copilot-wrapper.sh");
    expect(invocation?.args).toEqual(["--model", "auto"]);
  });

  test("omits effort for Copilot auto routing even when a profile supplies it", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    const provider = {
      ...CONFIG_DEFAULTS.provider,
      profiles: {
        copilot: { ...CONFIG_DEFAULTS.provider.profiles.copilot!, effort: "low" },
      },
    };
    expect(resolveProviderInvocation(provider, { profile: "copilot" })?.args).toEqual([
      "--model",
      "auto",
    ]);
  });

  test("uses the Copilot reasoning-effort flag for a pinned model", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    const provider = {
      ...CONFIG_DEFAULTS.provider,
      profiles: {
        copilot: {
          ...CONFIG_DEFAULTS.provider.profiles.copilot!,
          model: "test-model",
          effort: "low",
        },
      },
    };
    expect(resolveProviderInvocation(provider, { profile: "copilot" })?.args).toEqual([
      "--model",
      "test-model",
      "--reasoning-effort",
      "low",
    ]);
  });

  test("the env command still wins over a requested profile", () => {
    process.env.I18N_TRANSLATION_COMMAND = "my-command";
    delete process.env.I18N_TRANSLATION_COMMAND_ARGS;
    expect(resolveProviderInvocation(CONFIG_DEFAULTS.provider, { profile: "claude" })).toEqual({
      command: "my-command",
      args: [],
      concurrency: 8,
    });
  });

  test("an explicit concurrency overrides the profile's", () => {
    delete process.env.I18N_TRANSLATION_COMMAND;
    expect(
      resolveProviderInvocation(CONFIG_DEFAULTS.provider, { profile: "claude", concurrency: 2 })
        ?.concurrency,
    ).toBe(2);
  });

  test("throws on an unknown profile name", () => {
    expect(() => resolveProviderInvocation(CONFIG_DEFAULTS.provider, { profile: "nope" })).toThrow(
      /Unknown provider profile "nope"/u,
    );
  });
});
