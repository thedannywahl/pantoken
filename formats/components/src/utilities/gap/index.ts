/**
 * The gap utility — `gap` classes on the pantoken spacing scale, short (`-gap-sm`) and long
 * (`-gap-small`) spellings of the same rule.
 *
 * @module
 */
import { defineUtility, type Definition } from "../../lib/define.ts";
import { css } from "../../lib/css.ts";
import { SPACING_STEPS } from "../../lib/helpers.ts";
import { globalModifierSelector } from "@pantoken/utils";

/** `[key, value]` pairs for every step's short and long key, deduped (e.g. `"0"` and `"none"` both present). */
const STEP_ENTRIES: ReadonlyArray<readonly [string, string]> = (() => {
  const map = new Map<string, string>();
  for (const step of SPACING_STEPS) {
    map.set(step.short, step.value);
    map.set(step.long, step.value);
  }
  return [...map];
})();

/** The gap utility — `gap` classes on the spacing scale. No sides: `gap` isn't a logical property. */
export const gap: Definition = defineUtility({
  name: "gap",
  css: (p) => {
    const rules: string[] = [];
    for (const [step, value] of STEP_ENTRIES) {
      // Bare modifier for composition (just the step, not repeated "gap")
      const name = `gap-${step}`;
      rules.push(`${globalModifierSelector(p, name)} { gap: ${value}; }`);
    }

    return css`
      /**
 * @utility gap - Flex/grid \`gap\` utilities on the spacing scale, short (\`--gap-sm\`) or long (\`--gap-small\`) spelling. Usable bare or chained onto any component (\`.instui-view.--gap-sm\`) — components that already set their own \`gap\` from a component-specific token may have it overridden.
 * @selector .--gap-md
 * @global
 * @modifier --gap-md — Applies the medium spacing token as the gap.
 * @modifier --gap-* — Gap utilities across short and long spacing-step spellings.
 * @example docs -
 * \`\`\`demo
 * self:gap
 * \`\`\`
 * @remarks a11y - A gap changes spacing only; reading and focus order still follow the DOM. Keep gaps between interactive controls large enough to meet WCAG 2.5.8 target spacing.
 * @example automatica11y -
 * \`\`\`html
 * <div class="--display-flex --gap-sm">
 *   <button class="instui-button">Save</button>
 *   <button class="instui-button">Cancel</button>
 * </div>
 * \`\`\`
 * @example canvas-rce -
 * <div class="--display-flex --gap-sm">
 *   <span>One</span>
 *   <span>Two</span>
 * </div>
 */
      ${rules.join("\n")}
    `;
  },
});

/** The gap utility as a standalone, header-wrapped stylesheet. */
export const gapCss: Definition["css"] = gap.css;
