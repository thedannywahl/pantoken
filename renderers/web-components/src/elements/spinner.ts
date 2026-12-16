import { spinnerCss } from "@pantoken/components";
import { initSpinner } from "@pantoken/interactions";
import type { ElementDefinition } from "../lib/context.ts";

/**
 * `<instui-spinner>` — a loading spinner with `role="status"`. `variant="ai"` and
 * `variant="ai-on-color"` select the rotating AI star; size and colour follow the CSS tokens.
 * Reduced motion keeps the ring or glyph visible without rotation.
 *
 * @example
 * ```html
 * <instui-spinner></instui-spinner>
 * ```
 */
export const spinner: ElementDefinition = {
  name: "spinner",
  define: (ctx) => {
    if (ctx.registry.get("instui-spinner")) return;
    ctx.registry.define(
      "instui-spinner",
      class extends HTMLElement {
        static observedAttributes = ["variant"];
        #handle: { cleanup(): void } | undefined;

        constructor() {
          super();
          this.attachShadow({ mode: "open" });
        }

        connectedCallback(): void {
          const root = this.shadowRoot;
          if (!root) return;
          if (!root.querySelector("span")) {
            root.innerHTML = `<style>:host{display:inline-block}${spinnerCss(ctx.I)}</style><span role="status" part="spinner"></span>`;
          }
          this.paint();
          const span = root.querySelector("span");
          if (span) this.#handle = initSpinner(span);
        }

        disconnectedCallback(): void {
          this.#handle?.cleanup();
          this.#handle = undefined;
        }

        attributeChangedCallback(): void {
          this.paint();
        }

        paint(): void {
          const span = this.shadowRoot?.querySelector("span");
          if (span) span.className = ctx.variantClass("spinner", this);
        }
      },
    );
  },
};
