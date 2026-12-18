import { buttonCss, calendarCss } from "@pantoken/components";
import type { ElementDefinition } from "../lib/context.ts";
import calendarReset from "./calendar.css?inline";
import { esc, isoDate, parseIsoDate } from "../lib/helpers.ts";

/**
 * `<instui-calendar>` — an interactive month grid. `value` (`yyyy-mm-dd`) is the selected day and
 * `view` (`yyyy-mm-dd`, optional) the visible month. The prev/next chevrons and every day are
 * `<button>`s driving the Invoker Commands API (`--calendar-prev`, `--calendar-next`,
 * `--calendar-select`) at the grid; selecting a day updates `value`/`view` and dispatches a composed,
 * bubbling `change` event (`detail.value` is the ISO date). Renders its own grid (no slot), so it
 * works standalone or nested inside a date picker.
 *
 * @example
 * ```html
 * <instui-calendar value="2026-07-08"></instui-calendar>
 * ```
 */
export const calendar: ElementDefinition = {
  name: "calendar",
  define: (ctx) => {
    if (ctx.registry.get("instui-calendar")) return;
    ctx.registry.define(
      "instui-calendar",
      class extends HTMLElement {
        static observedAttributes = ["value", "view"];
        constructor() {
          super();
          this.attachShadow({ mode: "open" });
        }
        connectedCallback(): void {
          this.paint();
        }
        attributeChangedCallback(
          _name: string,
          previous: string | null,
          next: string | null,
        ): void {
          if (previous !== next) this.paint();
        }
        #shiftMonth(delta: number, preserveFocus: boolean): void {
          const base =
            parseIsoDate(this.getAttribute("view") ?? "") ??
            parseIsoDate(this.getAttribute("value") ?? "") ??
            new Date();
          this.setAttribute(
            "view",
            isoDate(new Date(base.getFullYear(), base.getMonth() + delta, 1)),
          );
          if (preserveFocus) {
            const command = delta < 0 ? "--calendar-prev" : "--calendar-next";
            this.shadowRoot
              ?.querySelector<HTMLButtonElement>(`button[command="${command}"]`)
              ?.focus();
          }
        }
        #select(value: string, preserveFocus: boolean): void {
          this.setAttribute("value", value);
          this.setAttribute("view", value);
          if (preserveFocus)
            this.shadowRoot?.querySelector<HTMLButtonElement>("button.-selected")?.focus();
          this.dispatchEvent(
            new CustomEvent("change", { detail: { value }, bubbles: true, composed: true }),
          );
        }
        paint(): void {
          const root = this.shadowRoot;
          if (!root) return;
          const selected = this.getAttribute("value") ?? "";
          const view =
            parseIsoDate(this.getAttribute("view") ?? "") ?? parseIsoDate(selected) ?? new Date();
          const year = view.getFullYear();
          const month = view.getMonth();
          const label = view.toLocaleDateString(ctx.locale, { month: "long", year: "numeric" });
          const dateLabel = new Intl.DateTimeFormat(ctx.locale, { dateStyle: "full" });
          const today = isoDate(new Date());
          // Leading blank cells: offset from the locale's first-day-of-week.
          const lead = (new Date(year, month, 1).getDay() - ctx.firstDay + 7) % 7;
          const total = new Date(year, month + 1, 0).getDate();
          const cells: Date[] = [];
          for (let i = 0; i < lead; i++) cells.push(new Date(year, month, 1 - (lead - i)));
          for (let d = 1; d <= total; d++) cells.push(new Date(year, month, d));
          for (let d = 1; cells.length % 7 !== 0; d++) cells.push(new Date(year, month + 1, d));
          const dayHtml = cells
            .map((date) => {
              const iso = isoDate(date);
              const classes = ["day"];
              if (date.getMonth() !== month) classes.push("-outside-month");
              if (iso === today) classes.push("-today");
              if (iso === selected) classes.push("-selected");
              const current = iso === today ? ' aria-current="date"' : "";
              return `<button type="button" class="${classes.join(" ")}" data-value="${iso}" command="--calendar-select" commandfor="cal" aria-label="${esc(dateLabel.format(date))}" aria-pressed="${String(iso === selected)}"${current}>${String(date.getDate())}</button>`;
            })
            .join("");
          const weekdays = ctx.strings.weekdays
            .map((w) => `<span class="weekday">${esc(w)}</span>`)
            .join("");
          root.innerHTML =
            `<style>:host{display:inline-block}${calendarCss(ctx.I)}${buttonCss(ctx.I)}${calendarReset}</style>` +
            `<div class="instui-calendar" id="cal" role="group" aria-label="${esc(label)}" part="calendar">` +
            `<div class="nav">` +
            `<button type="button" class="instui-button -color-tertiary -shape-square -without-border" command="--calendar-prev" commandfor="cal" aria-label="${esc(ctx.strings.prevMonth)}">${ctx.iconSvg(ctx.dir === "rtl" ? "chevron-right" : "chevron-left")}</button>` +
            `<strong>${esc(label)}</strong>` +
            `<button type="button" class="instui-button -color-tertiary -shape-square -without-border" command="--calendar-next" commandfor="cal" aria-label="${esc(ctx.strings.nextMonth)}">${ctx.iconSvg(ctx.dir === "rtl" ? "chevron-left" : "chevron-right")}</button>` +
            `</div>` +
            `<div class="grid">${weekdays}${dayHtml}</div>` +
            `</div>`;
          const cal = root.getElementById("cal");
          if (cal) {
            ctx.onCommand(cal, (command, source) => {
              const preserveFocus = source !== null && root.activeElement === source;
              if (command === "--calendar-prev") this.#shiftMonth(-1, preserveFocus);
              else if (command === "--calendar-next") this.#shiftMonth(1, preserveFocus);
              else if (command === "--calendar-select") {
                const value = source?.getAttribute("data-value");
                if (value) this.#select(value, preserveFocus);
              }
            });
          }
        }
      },
    );
  },
};
