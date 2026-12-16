/**
 * The mask utility — a global, dual copy of `mask`'s own modifiers (bare, or chained onto any
 * component), so the overlay effect doesn't require wrapping in a `.instui-mask` element.
 *
 * @module
 */
import { css } from "../../lib/css.ts";
import { defineUtility, type Definition } from "../../lib/define.ts";
import { globalModifierSelector } from "@pantoken/utils";

/** The mask utility — a global, dual copy of the `mask` component's own modifiers. */
export const maskUtility: Definition = defineUtility({
  name: "maskglobal",
  css: (p) => {
    const selectors = (name: string) => globalModifierSelector(p, `mask-${name}`);

    const base = selectors("overlay");
    const fullscreen = selectors("fullscreen");
    const blur = selectors("blur");

    return css`
      /**
 * @utility maskglobal - A global, dual copy of the \`mask\` component's overlay modifiers — \`--mask-overlay\`, \`--mask-fullscreen\`, \`--mask-blur\` — usable bare or chained onto any component, without wrapping in a \`.instui-mask\` element.
 * @selector .--mask-overlay
 * @global
 * @modifier --mask-overlay — The full mask overlay (position, centring, background).
 * @modifier --mask-fullscreen — Fixed to the viewport, covering it at a high z-index.
 * @modifier --mask-blur — Blur what's behind the mask with a backdrop-filter.
 * @remarks a11y - A mask covers content visually but doesn't block assistive tech or the keyboard: make the covered region \`inert\` (or mark it \`aria-busy\`), keep the mask's own message as real text, and don't hide the focus indicator behind it. The translucent scrim lowers contrast for covered text; use an opaque surface if users must keep reading that content.
 * @example automatica11y -
 * \`\`\`html
 * <div class="--position-relative" style="min-block-size: 4rem">
 *   <div role="region" aria-label="Gradebook" aria-busy="true" style="min-block-size: 4rem">
 *     <div class="--background-secondary" aria-hidden="true" style="block-size: 1rem"></div>
 *   </div>
 *   <div class="--mask-overlay" role="status">Loading grades…</div>
 * </div>
 * \`\`\`
 * @example canvas-rce -
 * <button class="instui-button --mask-overlay">…</button>
 */
      ${base} {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--instui-component-mask-background-color);
      }
      ${fullscreen} {
        position: fixed;
        z-index: 999;
      }
      ${blur} {
        backdrop-filter: blur(0.5rem);
      }
      @media (prefers-reduced-transparency: reduce) {
        ${blur} {
          backdrop-filter: none;
        }
      }
    `;
  },
});

/** The mask utility as a standalone, header-wrapped stylesheet. */
export const maskUtilityCss: Definition["css"] = maskUtility.css;
