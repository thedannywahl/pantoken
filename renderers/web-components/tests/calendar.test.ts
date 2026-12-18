// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vite-plus/test";
import { register } from "../src/index.ts";
import { isoDate } from "../src/lib/helpers.ts";

register();
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

function calendar(attrs = ""): HTMLElement {
  document.body.innerHTML = `<instui-calendar ${attrs}></instui-calendar>`;
  return document.querySelector("instui-calendar") as HTMLElement;
}

test("renders a labelled month grid with weekday headers and 35–42 day cells", () => {
  const el = calendar(`value="2026-07-08"`);
  const root = el.shadowRoot as ShadowRoot;
  expect(root.getElementById("cal")?.getAttribute("aria-label")).toBe("July 2026");
  expect(root.querySelectorAll(".weekday").length).toBe(7);
  const days = root.querySelectorAll("button.day");
  expect(days.length % 7).toBe(0);
  expect(days.length).toBeGreaterThanOrEqual(28);
});

test("distinguishes the selected date from today and names each day", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 6, 9, 12));
  const el = calendar(`value="2026-07-08"`);
  const selected = el.shadowRoot?.querySelector('button[data-value="2026-07-08"]');
  const today = el.shadowRoot?.querySelector('button[data-value="2026-07-09"]');
  const other = el.shadowRoot?.querySelector('button[data-value="2026-07-10"]');
  expect(selected?.className).toContain("-selected");
  expect(selected?.getAttribute("aria-pressed")).toBe("true");
  expect(selected?.hasAttribute("aria-current")).toBe(false);
  expect(today?.getAttribute("aria-current")).toBe("date");
  expect(today?.getAttribute("aria-pressed")).toBe("false");
  expect(other?.getAttribute("aria-pressed")).toBe("false");
  expect(selected?.getAttribute("aria-label")).toBe(
    new Date(2026, 6, 8).toLocaleDateString("en", { dateStyle: "full" }),
  );
});

test("uses the registered locale for full date labels", () => {
  register(undefined, { prefix: "hu-test", locale: "hu", only: ["calendar"] });
  document.body.innerHTML = '<hu-test-calendar value="2026-07-08"></hu-test-calendar>';
  const day = document
    .querySelector("hu-test-calendar")
    ?.shadowRoot?.querySelector('button[data-value="2026-07-08"]');
  expect(day?.getAttribute("aria-label")).toBe(
    new Date(2026, 6, 8).toLocaleDateString("hu", { dateStyle: "full" }),
  );
});

test.each([
  ["en-US", "2026-06-28", 28],
  ["hu-HU", "2026-06-29", 29],
  ["ar-EG", "2026-06-27", 27],
])(
  "aligns %s weekday headers and calendar dates to the locale's first day",
  (locale, first, day) => {
    const prefix = `week-${locale.toLowerCase()}`;
    register(undefined, { prefix, locale, only: ["calendar"] });
    document.body.innerHTML = `<${prefix}-calendar value="2026-07-08"></${prefix}-calendar>`;
    const root = document.querySelector(`${prefix}-calendar`)!.shadowRoot!;
    expect(root.querySelector("button.day")?.getAttribute("data-value")).toBe(first);
    expect(root.querySelector(".weekday")?.textContent).toBe(
      new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2026, 5, day)),
    );
  },
);

test("days outside the visible month get -outside-month", () => {
  const el = calendar(`value="2026-07-08"`);
  // July 1 2026 is a Wednesday, so there are leading June days flagged -outside-month.
  const outside = el.shadowRoot?.querySelectorAll("button.-outside-month") ?? [];
  expect(outside.length).toBeGreaterThan(0);
});

test("marks today with -today", () => {
  const today = isoDate(new Date());
  const el = calendar(`value="${today}"`);
  const cell = el.shadowRoot?.querySelector(`button[data-value="${today}"]`);
  expect(cell?.className).toContain("-today");
  expect(cell?.getAttribute("aria-current")).toBe("date");
  expect(cell?.getAttribute("aria-pressed")).toBe("true");
});

test("clicking a day selects it: updates value/view and dispatches a composed `change`", () => {
  const el = calendar(`value="2026-07-08"`);
  let detail: { value: string } | undefined;
  el.addEventListener("change", (e) => (detail = (e as CustomEvent).detail));
  const day = el.shadowRoot?.querySelector<HTMLButtonElement>('button[data-value="2026-07-15"]');
  day?.click();
  expect(el.getAttribute("value")).toBe("2026-07-15");
  expect(el.getAttribute("view")).toBe("2026-07-15");
  expect(detail?.value).toBe("2026-07-15");
});

test("keeps keyboard focus on the selected day after repainting", () => {
  const el = calendar(`value="2026-07-08"`);
  const root = el.shadowRoot as ShadowRoot;
  const day = root.querySelector<HTMLButtonElement>('button[data-value="2026-07-15"]')!;
  day.focus();
  day.click();
  expect(root.activeElement?.getAttribute("data-value")).toBe("2026-07-15");
});

test("keeps focus when selecting a day outside the visible month", () => {
  const el = calendar(`value="2026-07-08"`);
  const root = el.shadowRoot as ShadowRoot;
  const day = root.querySelector<HTMLButtonElement>('button[data-value="2026-06-30"]')!;
  day.focus();
  day.click();
  expect(el.getAttribute("view")).toBe("2026-06-30");
  expect(root.activeElement?.getAttribute("data-value")).toBe("2026-06-30");
});

test.each(["--calendar-prev", "--calendar-next"])(
  "keeps keyboard focus on %s after changing month",
  (command) => {
    const el = calendar(`value="2026-07-08"`);
    const root = el.shadowRoot as ShadowRoot;
    const button = root.querySelector<HTMLButtonElement>(`button[command="${command}"]`)!;
    button.focus();
    button.click();
    expect(root.activeElement?.getAttribute("command")).toBe(command);
  },
);

test("does not move focus into the calendar for a programmatic click", () => {
  const el = calendar(`value="2026-07-08"`);
  const outside = document.body.appendChild(document.createElement("button"));
  outside.focus();
  el.shadowRoot?.querySelector<HTMLButtonElement>('button[data-value="2026-07-15"]')?.click();
  expect(document.activeElement).toBe(outside);
});

test("keeps focus when the current value is set again", () => {
  const el = calendar(`value="2026-07-08"`);
  const root = el.shadowRoot as ShadowRoot;
  const day = root.querySelector<HTMLButtonElement>('button[data-value="2026-07-08"]')!;
  day.focus();
  el.setAttribute("value", "2026-07-08");
  expect(root.activeElement).toBe(day);
});

// A calendar mounted with NO observed attributes paints exactly once (only connectedCallback, no
// initial attributeChangedCallback), so the command click-fallback registers a single listener and
// one click shifts one month. Its base month is today.
test("the next chevron shifts the visible month forward by one", () => {
  const el = calendar();
  const now = new Date();
  const expected = isoDate(new Date(now.getFullYear(), now.getMonth() + 1, 1));
  el.shadowRoot?.querySelector<HTMLButtonElement>('button[command="--calendar-next"]')?.click();
  expect(el.getAttribute("view")).toBe(expected);
});

test("the prev chevron shifts the visible month back by one", () => {
  const el = calendar();
  const now = new Date();
  const expected = isoDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  el.shadowRoot?.querySelector<HTMLButtonElement>('button[command="--calendar-prev"]')?.click();
  expect(el.getAttribute("view")).toBe(expected);
});

test("with no value/view it falls back to the current month (no throw)", () => {
  const el = calendar();
  const thisMonth = new Date().toLocaleDateString("en", { month: "long", year: "numeric" });
  expect(el.shadowRoot?.getElementById("cal")?.getAttribute("aria-label")).toBe(thisMonth);
});

test("an invalid view falls back through value then today", () => {
  const el = calendar(`view="nonsense" value="2026-03-10"`);
  expect(el.shadowRoot?.getElementById("cal")?.getAttribute("aria-label")).toBe("March 2026");
});
