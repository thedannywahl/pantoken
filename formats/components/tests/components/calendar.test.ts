import { readFileSync } from "node:fs";
import { parseCssDocs } from "@cssdoc/core";
import { resolveExampleTargets } from "@pantoken/utils/example-targets";
import { Window } from "happy-dom";
import { expect, test } from "vite-plus/test";
import { calendarCss, calendarDayCss } from "../../src/index.ts";
import { calendar } from "../../src/components/calendar/index.ts";
import { validate } from "../_validate.ts";

test("calendar: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(calendar);
});

test("calendar is a seven-column grid with day states", () => {
  const css = calendarCss({ prefix: "instui" });
  expect(css).toContain("@scope (.instui-calendar)");
  // Fixed square columns, centred (1fr would stretch cells unevenly in the inline-block calendar).
  expect(css).toContain(
    "grid-template-columns: repeat(7, var(--instui-component-calendar-day-min-width));",
  );
  expect(css).toContain("justify-content: center;");
  expect(css).toMatch(/:scope\s*\{[\s\S]*?>\s*\.grid/u);
  const day = calendarDayCss({ prefix: "instui" });
  expect(day).toContain(".day.-today {");
  expect(day).toContain(".day.-selected {");
  expect(day).toContain(".day.-outside-month {");
});

test("the public calendar example exposes correctly aligned, named table cells", () => {
  const source = readFileSync(
    new URL("../../src/components/calendar/calendar.css", import.meta.url),
    "utf8",
  );
  const [record] = parseCssDocs(source);
  const index = resolveExampleTargets(record!).docs[0]!;
  const example = record!.examples[index]!;
  const markdown = typeof example === "string" ? example : example.text;
  const html = markdown.match(/```html\s*([\s\S]*?)```/u)?.[1];
  expect(html).toBeTruthy();

  const window = new Window();
  window.document.body.innerHTML = html!;
  const table = window.document.querySelector('[role="table"]')!;
  expect(table.getAttribute("aria-label")).toBe("March 2026");
  const rows = [...table.querySelectorAll('[role="row"]')];
  expect(rows).toHaveLength(6);
  expect(rows[0]!.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
  const cells = rows.slice(1).flatMap((row) => {
    const cells = [...row.querySelectorAll('[role="cell"]')];
    expect(cells).toHaveLength(7);
    return cells;
  });
  for (const [index, cell] of cells.entries()) {
    const date = new Date(Date.UTC(2026, 2, index + 1));
    const month = index < 31 ? "March" : "April";
    expect(cell.textContent).toBe(String(date.getUTCDate()));
    expect(cell.getAttribute("aria-label")).toContain(`${month} ${date.getUTCDate()}, 2026`);
  }
  expect(table.querySelector(".-today")?.getAttribute("aria-current")).toBe("date");
  expect(table.querySelector(".-selected")?.getAttribute("aria-label")).toContain("selected");
  void window.happyDOM.abort();
});
