import { inPlaceEditCss } from "@pantoken/components";
import { initInPlaceEdit } from "@pantoken/interactions";
import type { InPlaceEditInputType } from "@pantoken/interactions";
import type { ElementDefinition } from "../lib/context.ts";
import { esc } from "../lib/helpers.ts";

const INPUT_TYPES = new Set<InPlaceEditInputType>([
  "text",
  "number",
  "email",
  "url",
  "tel",
  "search",
]);

/**
 * `<instui-in-place-edit>` — a click-to-edit field. `value` shows as text; on click/focus it becomes
 * editable, Enter or blur commits (and fires a bubbling `change` event with `detail.value`), and
 * Escape reverts to the pre-edit value. `readonly` disables editing. An external `value` change
 * reflects into the field while it isn't being edited. Name the field with `aria-label` on the host.
 * `input-type` accepts `text`, `number`,
 * `email`, `url`, `tel`, or `search` as a non-validating editing hint.
 *
 * @example
 * ```html
 * <instui-in-place-edit value="Course title" aria-label="Course title"></instui-in-place-edit>
 * ```
 */
export const inPlaceEdit: ElementDefinition = {
  name: "in-place-edit",
  define: (ctx) => {
    if (ctx.registry.get("instui-in-place-edit")) return;
    ctx.registry.define(
      "instui-in-place-edit",
      class extends HTMLElement {
        static observedAttributes = ["value", "readonly", "aria-label"];
        #field: HTMLElement | null = null;
        #cleanup: (() => void) | undefined;
        constructor() {
          super();
          this.attachShadow({ mode: "open" });
        }
        connectedCallback(): void {
          const root = this.shadowRoot;
          if (!root) return;
          const readonly = this.hasAttribute("readonly");
          const value = esc(this.getAttribute("value") ?? this.textContent ?? "");
          root.innerHTML =
            `<style>:host{display:inline-block}${inPlaceEditCss(ctx.I)}</style>` +
            `<span class="instui-in-place-edit" part="field" role="textbox">${value}</span>`;
          const field = root.querySelector<HTMLElement>(".instui-in-place-edit");
          this.#field = field;
          if (!field) return;
          this.#syncLabel();
          this.#syncReadonly(readonly);
        }
        disconnectedCallback(): void {
          this.#cleanup?.();
          this.#cleanup = undefined;
          this.#field = null;
        }
        #syncLabel(): void {
          if (!this.#field) return;
          const label = this.getAttribute("aria-label");
          if (label === null) this.#field.removeAttribute("aria-label");
          else this.#field.setAttribute("aria-label", label);
        }
        #syncReadonly(readonly: boolean): void {
          const field = this.#field;
          if (!field) return;
          const focused = this.shadowRoot?.activeElement === field;
          if (focused) field.blur();
          this.#cleanup?.();
          this.#cleanup = undefined;
          field.classList.toggle("-readonly", readonly);
          field.setAttribute("contenteditable", String(!readonly));
          if (readonly) {
            field.setAttribute("aria-readonly", "true");
            field.tabIndex = 0;
          } else {
            field.removeAttribute("aria-readonly");
            field.removeAttribute("tabindex");
            const inputType = this.getAttribute("input-type") as InPlaceEditInputType | null;
            this.#cleanup = initInPlaceEdit(field, this, {
              inputType: inputType && INPUT_TYPES.has(inputType) ? inputType : undefined,
            });
          }
          if (focused) field.focus();
        }
        attributeChangedCallback(name: string, previous: string | null, next: string | null): void {
          if (name === "aria-label") {
            this.#syncLabel();
            return;
          }
          if (name === "readonly") {
            if ((previous === null) !== (next === null)) this.#syncReadonly(next !== null);
            return;
          }
          // Reflect an external value change into the field when it isn't being edited.
          if (
            name === "value" &&
            this.#field &&
            (this.hasAttribute("readonly") || this.shadowRoot?.activeElement !== this.#field)
          ) {
            this.#field.textContent = this.getAttribute("value") ?? "";
          }
        }
      },
    );
  },
};
