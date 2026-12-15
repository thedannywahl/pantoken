import { expect, test } from "vite-plus/test";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { parsePo } from "@pantoken/i18n-engine";
import { NON_ROOT_LOCALES } from "../.vitepress/i18n.ts";
import { loadDemoI18n, renderDemoI18n, validateDemoI18n } from "./demo-i18n.ts";

test("renders HTML, CSS, and JavaScript templates from an adjacent i18n source", () => {
  const localized = {
    intro: "translated-intro",
    outro: "translated-outro",
    comment: "translated-comment",
  };
  const source = validateDemoI18n(
    "<p>{{intro}} <code>x</code>{{outro}}</p>",
    {
      intro: { message: "Hello", translate: "optional" },
      outro: { message: "!", translate: "optional" },
      comment: { message: "A localized comment", translate: "optional" },
    },
    { "style.css": "/* {{comment}} */", "script.js": "// {{comment}}" },
  );

  expect(renderDemoI18n(source.template, localized)).toBe(
    "<p>translated-intro <code>x</code>translated-outro</p>",
  );
  expect(renderDemoI18n(source.assets["style.css"]!, localized)).toBe("/* translated-comment */");
  expect(renderDemoI18n(source.assets["script.js"]!, localized)).toBe("// translated-comment");
  expect(source.verbatim.intro).toBe("allow");
});

test("rejects missing and unused demo i18n keys", () => {
  expect(() => validateDemoI18n("{{missing}}", {})).toThrow("Missing demo i18n key 'missing'.");
  expect(() =>
    validateDemoI18n("<p>Ready</p>", { unused: { message: "Unused", translate: "always" } }),
  ).toThrow("Unused demo i18n key 'unused'.");
});

test("the Pendo demo uses semantic popover, alert, and banner guide shells", () => {
  const demo = loadDemoI18n(join(import.meta.dirname, "..", "demos", "pendo"));
  expect(demo.template).toContain('class="instui-popover _pendo-step-container _pendo-guide-tt_"');
  expect(demo.template).toContain('class="instui-alert-info _pendo-step-container"');
  expect(demo.template).toContain('class="instui _pendo-step-container"');
  expect(demo.template).toContain('class="_pendo-step-container-size"');
  expect(demo.template).toContain('class="_pendo-step-container-styles"');
  expect(demo.template).toContain('class="pendo-block-wrapper"');
  expect(demo.template.match(/data-component="subtitle"/g)).toHaveLength(3);
  expect(demo.template.indexOf("{{alertPrimaryLabel}}")).toBeGreaterThan(
    demo.template.indexOf('id="guide-components-demo-alert"'),
  );
  expect(demo.template.indexOf("{{alertPrimaryLabel}}")).toBeLessThan(
    demo.template.indexOf('id="pendo-base-demo-banner"'),
  );
});

test("localized calendar demos reuse reviewed month-navigation labels and include their behavior", () => {
  const root = join(import.meta.dirname, "../..");
  const demo = loadDemoI18n(join(root, "docs/demos/calendar"));
  for (const locale of NON_ROOT_LOCALES) {
    const ui = parsePo(readFileSync(join(root, "l10n", locale, "ui.strings.po"), "utf8"));
    const catalog = parsePo(readFileSync(join(root, "l10n", locale, "docs.demos.po"), "utf8"));
    const html = readFileSync(join(root, "docs", locale, "demos/calendar.html"), "utf8");
    for (const key of ["prevMonth", "nextMonth"]) {
      const source = ui.find(
        (entry) => entry.msgctxt === `ui.strings:${key}` && !entry.obsolete && !entry.fuzzy,
      );
      const translation = catalog.find(
        (entry) =>
          entry.msgctxt === `docs.demos:calendar:${key}` && !entry.obsolete && !entry.fuzzy,
      );
      expect(source?.msgstr, `${locale}: ${key}`).toBeTruthy();
      expect(translation?.msgstr, `${locale}: ${key}`).toBe(source?.msgstr);
      expect(html, `${locale}: ${key}`).toContain(`aria-label="${source?.msgstr}"`);
    }
    for (const [file, content] of Object.entries(demo.assets)) {
      const extension = file.slice(file.lastIndexOf(".") + 1);
      expect(readFileSync(join(root, "docs", locale, `demos/calendar.${extension}`), "utf8")).toBe(
        content,
      );
    }
  }
});

test("localized tabs demos stage the shared interaction loader", () => {
  const root = join(import.meta.dirname, "../..");
  const demo = loadDemoI18n(join(root, "docs/demos/tabs"));
  for (const locale of NON_ROOT_LOCALES) {
    const path = join(root, "docs", locale, "demos/tabs.js");
    expect(readFileSync(path, "utf8"), locale).toBe(demo.assets["script.js"]);
  }
});
