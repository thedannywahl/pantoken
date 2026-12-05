import { expect, test } from "vite-plus/test";
import { buttonCss } from "../../src/components/button/index.ts";
import { viewCss } from "../../src/components/view/index.ts";
import { gapCss } from "../../src/utilities/gap/index.ts";
import { spacingUtilitiesCss } from "../../src/utilities/spacing/index.ts";
import { deprecatedAliasPairs, withAliases } from "../../src/lib/aliases.ts";

test("generates equivalent selectors for migrated alias and deprecated replacement metadata", () => {
  const pairs = deprecatedAliasPairs(`/**
 * @modifier -old — @deprecated {@link -current}
 * @modifier -renamed {@alias -current}
 * @modifier -retired {@deprecated} {@replacement -current}
 * @modifier -guidance {@replacement -current}
 */`);
  expect(pairs).toEqual([
    { alias: "-old", canonical: "-current" },
    { alias: "-renamed", canonical: "-current" },
    { alias: "-retired", canonical: "-current" },
  ]);
  const css = withAliases(".example.-current { color: red; }", pairs);
  for (const name of ["old", "renamed", "retired"])
    expect(css).toContain(`.example.-${name} { color: red; }`);
  expect(css).not.toContain(".example.-guidance");
});

test("spacing and gap utility records are marked global", () => {
  expect(spacingUtilitiesCss({ prefix: "instui" })).toContain("@global");
  expect(gapCss({ prefix: "instui" })).toContain("@global");
});

test("components and the view utility no longer carry spacing/gap wildcard families", () => {
  expect(buttonCss({ prefix: "instui" })).not.toContain("@modifier -m* —");
  expect(viewCss({ prefix: "instui" })).not.toContain("@modifier -gap* —");
});
