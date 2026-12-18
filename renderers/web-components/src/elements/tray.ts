import { trayCss } from "@pantoken/components";
import { initTray } from "@pantoken/interactions";
import type { ElementDefinition } from "../lib/context.ts";
import popoverReset from "../lib/popover-reset.css?inline";

/**
 * `<instui-tray>` — a panel docked to a viewport edge, backed by a native `[popover]` (top layer +
 * light-dismiss). `placement` maps to `-placement-<value>` (e.g. `start`, `end`, `top`, `bottom`) and
 * `size` to `-size-<value>`; a light-DOM `popovertarget` button toggles it by id. Content goes in the
 * default slot.
 *
 * @example
 * ```html
 * <button popovertarget="nav">Menu</button>
 * <instui-tray id="nav" placement="start" size="small">…</instui-tray>
 * ```
 */
export const tray: ElementDefinition = {
  name: "tray",
  define: (ctx) => {
    if (ctx.registry.get("instui-tray")) return;
    ctx.registry.define(
      "instui-tray",
      class extends HTMLElement {
        static observedAttributes = ["placement", "size"];
        private cleanupTray?: () => void;
        constructor() {
          super();
          this.attachShadow({ mode: "open" });
        }
        connectedCallback(): void {
          if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
          this.paint();
          this.cleanupTray?.();
          const handle = initTray(this);
          this.cleanupTray = () => handle.cleanup();
        }
        disconnectedCallback(): void {
          this.cleanupTray?.();
          this.cleanupTray = undefined;
        }
        attributeChangedCallback(): void {
          this.paint();
        }
        paint(): void {
          const root = this.shadowRoot;
          if (!root) return;
          const parts = ["instui-tray"];
          const placement = (this.getAttribute("placement") ?? "").replace(/[^a-z-]/giu, "");
          const size = (this.getAttribute("size") ?? "").replace(/[^a-z]/giu, "");
          if (placement) parts.push(`-placement-${placement}`);
          if (size) parts.push(`-size-${size}`);
          root.innerHTML = `<style>${popoverReset}${trayCss(ctx.I)}</style><div class="${parts.join(" ")}" part="tray"><slot></slot></div>`;
        }
      },
    );
  },
};
