import { Window } from "happy-dom";
import { afterAll, beforeAll, expect, test, vi } from "vite-plus/test";

const window = new Window();

beforeAll(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 2, 12, 12));
  vi.stubGlobal("document", window.document);
  vi.stubGlobal("getComputedStyle", window.getComputedStyle.bind(window));
  window.document.documentElement.lang = "en-US";
  window.document.body.innerHTML = `
    <div class="instui-calendar" style="direction: rtl">
      <button data-calendar-previous class="-icon-chevron-left" disabled></button>
      <strong id="calendar-demo-month"></strong>
      <button data-calendar-next class="-icon-chevron-right" disabled></button>
      <div class="grid"></div>
    </div>
  `;
  // @ts-expect-error The demo is a browser script without a TypeScript module declaration.
  await import("../../../docs/demos/calendar/script.js");
});

afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  void window.happyDOM.abort();
});

test("calendar demo renders localized dates and supports selection and month navigation", () => {
  const { document } = window;
  const calendar = document.querySelector(".instui-calendar")!;
  const previous = calendar.querySelector("[data-calendar-previous]")!;
  const next = calendar.querySelector("[data-calendar-next]")!;
  const heading = calendar.querySelector("#calendar-demo-month")!;
  const grid = calendar.querySelector(".grid")!;

  expect(heading.textContent).toBe("March 2026");
  expect(previous.hasAttribute("disabled")).toBe(false);
  expect(next.hasAttribute("disabled")).toBe(false);
  expect(previous.classList.contains("-icon-chevron-right")).toBe(true);
  expect(next.classList.contains("-icon-chevron-left")).toBe(true);
  expect(grid.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
  expect(grid.querySelectorAll("button[data-date]")).toHaveLength(35);
  expect(grid.querySelector('[data-date="2026-03-12"]')?.getAttribute("aria-pressed")).toBe("true");
  expect(grid.querySelector('[data-date="2026-03-12"]')?.getAttribute("aria-current")).toBe("date");

  grid
    .querySelector('[role="columnheader"]')!
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  expect(grid.querySelector('[data-date="2026-03-12"]')?.getAttribute("aria-pressed")).toBe("true");
  grid
    .querySelector('[data-date="2026-03-13"]')!
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  expect(grid.querySelector('[data-date="2026-03-12"]')?.getAttribute("aria-pressed")).toBe(
    "false",
  );
  expect(grid.querySelector('[data-date="2026-03-13"]')?.getAttribute("aria-pressed")).toBe("true");

  next.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  expect(heading.textContent).toBe("April 2026");
  previous.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  expect(heading.textContent).toBe("March 2026");
  expect(grid.querySelector('[data-date="2026-03-13"]')?.getAttribute("aria-pressed")).toBe("true");
});
