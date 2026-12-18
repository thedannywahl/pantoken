// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vite-plus/test";
import { register } from "../src/index.ts";

register();

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

/** Mount some HTML and return the first matching element (already upgraded). */
function mount<T extends HTMLElement = HTMLElement>(html: string, selector: string): T {
  document.body.innerHTML = html;
  return document.querySelector(selector) as T;
}

test("button renders an inner <button> with the variant modifier and slotted label", () => {
  const el = mount(`<instui-button variant="danger">Delete</instui-button>`, "instui-button");
  const btn = el.shadowRoot?.querySelector("button");
  expect(btn?.className).toBe("instui-button -color-danger");
  expect(btn?.getAttribute("part")).toBe("button");
  expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
});

test("button without a variant drops the -color- modifier", () => {
  const el = mount(`<instui-button>Go</instui-button>`, "instui-button");
  expect(el.shadowRoot?.querySelector("button")?.className).toBe("instui-button");
});

test("button repaints on a variant attribute change (attributeChangedCallback)", () => {
  const el = mount(`<instui-button variant="primary">Go</instui-button>`, "instui-button");
  el.setAttribute("variant", "success");
  expect(el.shadowRoot?.querySelector("button")?.className).toContain("-color-success");
});

test("badge renders a span with the variant modifier", () => {
  const el = mount(`<instui-badge variant="danger">9</instui-badge>`, "instui-badge");
  const span = el.shadowRoot?.querySelector("span");
  expect(span?.className).toBe("instui-badge -color-danger");
  expect(span?.getAttribute("part")).toBe("badge");
});

test("pill renders a span with the variant modifier", () => {
  const el = mount(`<instui-pill variant="success">Active</instui-pill>`, "instui-pill");
  expect(el.shadowRoot?.querySelector("span")?.className).toBe("instui-pill -color-success");
});

test("tag renders a fixed-class span (no variant)", () => {
  const el = mount(`<instui-tag>Design</instui-tag>`, "instui-tag");
  const span = el.shadowRoot?.querySelector("span");
  expect(span?.className).toBe("instui-tag");
  expect(span?.getAttribute("part")).toBe("tag");
});

test("spinner renders a status span", () => {
  const el = mount(`<instui-spinner></instui-spinner>`, "instui-spinner");
  const span = el.shadowRoot?.querySelector("span");
  expect(span?.getAttribute("role")).toBe("status");
  expect(span?.className).toBe("instui-spinner");
});

test("spinner maps AI variants to color modifiers", () => {
  const ai = mount(`<instui-spinner variant="ai"></instui-spinner>`, "instui-spinner");
  const onColor = mount(
    `<instui-spinner variant="ai-on-color"></instui-spinner>`,
    "instui-spinner",
  );

  expect(ai.shadowRoot?.querySelector("span")?.className).toBe("instui-spinner -color-ai");
  expect(onColor.shadowRoot?.querySelector("span")?.className).toBe(
    "instui-spinner -color-ai-on-color",
  );
});

test("spinner retains its animation element across variant changes and reconnects", () => {
  const el = mount(`<instui-spinner></instui-spinner>`, "instui-spinner");
  const span = el.shadowRoot?.querySelector("span");
  el.setAttribute("variant", "ai");
  expect(el.shadowRoot?.querySelector("span")).toBe(span);
  expect(span?.className).toBe("instui-spinner -color-ai");
  el.remove();
  document.body.append(el);
  expect(el.shadowRoot?.querySelector("span")).toBe(span);
});

test("spinner synchronizes its shadow animation after reconnecting", () => {
  class FakeCSSAnimation {
    animationName = "pantoken-spinner-rotate";
    playState = "running";
    timeline = document.timeline;
    effect = { getTiming: () => ({ iterations: Infinity }) };
    startTime = 100;
  }
  vi.stubGlobal("CSSAnimation", FakeCSSAnimation);
  const el = mount(`<instui-spinner></instui-spinner>`, "instui-spinner");
  const span = el.shadowRoot!.querySelector("span")!;
  const animation = new FakeCSSAnimation();
  Object.defineProperty(span, "getAnimations", { value: () => [animation] });
  const start = () => {
    const event = new Event("animationstart");
    Object.defineProperty(event, "animationName", { value: "pantoken-spinner-rotate" });
    span.dispatchEvent(event);
  };
  start();
  expect(animation.startTime).toBe(0);
  el.remove();
  animation.startTime = 100;
  start();
  expect(animation.startTime).toBe(100);
  document.body.append(el);
  expect(animation.startTime).toBe(0);
});

test("avatar composes color/size/shape modifiers from attributes", () => {
  const el = mount(
    `<instui-avatar variant="green" size="lg" shape="rectangle">AB</instui-avatar>`,
    "instui-avatar",
  );
  const cls = el.shadowRoot?.querySelector("span")?.className ?? "";
  expect(cls).toContain("instui-avatar");
  expect(cls).toContain("-color-green");
  expect(cls).toContain("-size-lg");
  expect(cls).toContain("-shape-rectangle");
});

test("avatar with a non-rectangle shape omits the shape modifier", () => {
  const el = mount(`<instui-avatar shape="circle">JS</instui-avatar>`, "instui-avatar");
  expect(el.shadowRoot?.querySelector("span")?.className).toBe("instui-avatar");
});

test("progress clamps current/max values and exposes them through CSS and ARIA", () => {
  const over = mount(`<instui-progress value="150"></instui-progress>`, "instui-progress");
  const overMeter = over.shadowRoot?.querySelector<HTMLElement>(".instui-progress");
  expect(overMeter?.style.getPropertyValue("--value")).toBe("100");
  expect(over.shadowRoot?.querySelector("progress")?.getAttribute("value")).toBe("100");
  const under = mount(`<instui-progress value="-20"></instui-progress>`, "instui-progress");
  expect(
    under.shadowRoot
      ?.querySelector<HTMLElement>(".instui-progress")
      ?.style.getPropertyValue("--value"),
  ).toBe("0");
  const mid = mount(
    `<instui-progress value-now="40" value-max="60" variant="success" label="Uploaded"></instui-progress>`,
    "instui-progress",
  );
  const meter = mid.shadowRoot?.querySelector<HTMLElement>(".instui-progress");
  const native = mid.shadowRoot?.querySelector("progress");
  expect(meter?.style.getPropertyValue("--value")).toBe("40");
  expect(meter?.style.getPropertyValue("--min")).toBe("0");
  expect(meter?.style.getPropertyValue("--max")).toBe("60");
  expect(meter?.className).toContain("-color-success");
  expect(native?.getAttribute("value")).toBe("40");
  expect(native?.getAttribute("max")).toBe("60");
  expect(native?.getAttribute("aria-label")).toBe("Uploaded");
});

test("progress uses meter for a non-zero minimum", () => {
  const el = mount(
    `<instui-progress min="20" value="40" max="60" label="Range"></instui-progress>`,
    "instui-progress",
  );
  const native = el.shadowRoot?.querySelector("meter");
  expect(el.shadowRoot?.querySelector("progress")).toBeNull();
  expect(native?.getAttribute("min")).toBe("20");
  expect(native?.getAttribute("value")).toBe("40");
  expect(native?.getAttribute("max")).toBe("60");
  expect(el.shadowRoot?.querySelector<HTMLElement>(".bar")?.style.width).toBe("50%");
});

test("progress retains its meter so should-animate transitions value updates", () => {
  const el = mount(
    `<instui-progress value="20" should-animate></instui-progress>`,
    "instui-progress",
  );
  const bar = el.shadowRoot?.querySelector(".bar");
  const meter = el.shadowRoot?.querySelector<HTMLElement>(".instui-progress");
  expect(meter?.classList.contains("-should-animate")).toBe(true);
  el.setAttribute("value", "80");
  expect(el.shadowRoot?.querySelector(".bar")).toBe(bar);
  expect(meter?.style.getPropertyValue("--value")).toBe("80");
});

test("metric escapes value/label and renders them (attributes, not slots)", () => {
  const el = mount(
    `<instui-metric value="1,024" label="Enrolled"></instui-metric>`,
    "instui-metric",
  );
  expect(el.shadowRoot?.querySelector(".value")?.textContent).toBe("1,024");
  expect(el.shadowRoot?.querySelector(".label")?.textContent).toBe("Enrolled");
});

test("metric escapes HTML in its value", () => {
  const el = mount(`<instui-metric value="a<b>&quot;"></instui-metric>`, "instui-metric");
  // The escaped markup should not create a child element.
  expect(el.shadowRoot?.querySelector(".value b")).toBeNull();
  expect(el.shadowRoot?.querySelector(".value")?.textContent).toBe('a<b>"');
});

test("rating renders `max` stars, fills `value` of them, and derives an aria-label", () => {
  const el = mount(`<instui-rating value="3" max="5"></instui-rating>`, "instui-rating");
  const stars = el.shadowRoot?.querySelectorAll(".instui-icon") ?? [];
  expect(stars.length).toBe(5);
  const solid = el.shadowRoot?.querySelectorAll(".-icon-star-solid") ?? [];
  expect(solid.length).toBe(3);
  expect(el.shadowRoot?.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("3/5");
  expect(el.shadowRoot?.querySelector(".label")?.textContent).toBe("3/5");
});

test("rating honors an explicit label and clamps value/max", () => {
  const el = mount(
    `<instui-rating value="-1" max="0" label="No rating"></instui-rating>`,
    "instui-rating",
  );
  // max clamps to at least 1, value to at least 0.
  expect((el.shadowRoot?.querySelectorAll(".instui-icon") ?? []).length).toBe(1);
  expect((el.shadowRoot?.querySelectorAll(".-icon-star-solid") ?? []).length).toBe(0);
  expect(el.shadowRoot?.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe(
    "No rating",
  );
});

test("progress-circle clamps value, sets current/max variables, and derives an aria-label", () => {
  const el = mount(
    `<instui-progress-circle value="75"></instui-progress-circle>`,
    "instui-progress-circle",
  );
  const span = el.shadowRoot?.querySelector("span");
  expect(span?.getAttribute("style")).toBe("--value:75;--min:0;--max:100;--animation-delay:0");
  expect(el.shadowRoot?.querySelector("progress")?.getAttribute("aria-label")).toBe("75%");
  const clamped = mount(
    `<instui-progress-circle value="500" label="Almost"></instui-progress-circle>`,
    "instui-progress-circle",
  );
  expect(clamped.shadowRoot?.querySelector("span")?.getAttribute("style")).toBe(
    "--value:100;--min:0;--max:100;--animation-delay:0",
  );
  expect(clamped.shadowRoot?.querySelector("progress")?.getAttribute("aria-label")).toBe("Almost");
});

test("progress-circle supports value-now/value-max and releases its mount modifier", () => {
  vi.useFakeTimers();
  const el = mount(
    `<instui-progress-circle value-now="40" value-max="60" should-animate animation-delay="25"></instui-progress-circle>`,
    "instui-progress-circle",
  );
  const ring = el.shadowRoot?.querySelector("span");
  expect(ring?.getAttribute("style")).toBe("--value:40;--min:0;--max:60;--animation-delay:25");
  expect(ring?.classList.contains("-should-animate")).toBe(true);
  vi.advanceTimersByTime(25);
  expect(ring?.classList.contains("-should-animate")).toBe(false);
});

test("progress-circle uses meter for a non-zero minimum", () => {
  const el = mount(
    `<instui-progress-circle min="20" value="40" max="60"></instui-progress-circle>`,
    "instui-progress-circle",
  );
  const native = el.shadowRoot?.querySelector("meter");
  expect(el.shadowRoot?.querySelector("progress")).toBeNull();
  expect(native?.getAttribute("min")).toBe("20");
  expect(native?.getAttribute("value")).toBe("40");
  expect(native?.getAttribute("max")).toBe("60");
  expect(el.shadowRoot?.querySelector("span")?.getAttribute("style")).toContain("--min:20");
});

test("icon-button applies aria-label from `label` and the square modifier", () => {
  const el = mount(
    `<instui-icon-button label="Close"><span>x</span></instui-icon-button>`,
    "instui-icon-button",
  );
  const btn = el.shadowRoot?.querySelector("button");
  expect(btn?.className).toBe("instui-button -shape-square");
  expect(btn?.getAttribute("aria-label")).toBe("Close");
});

test("icon-button without a label omits aria-label", () => {
  const el = mount(`<instui-icon-button></instui-icon-button>`, "instui-icon-button");
  expect(el.shadowRoot?.querySelector("button")?.hasAttribute("aria-label")).toBe(false);
});

test("toggle-button reflects pressed=true to aria-pressed and defaults to false", () => {
  const on = mount(
    `<instui-toggle-button pressed="true">Bookmarked</instui-toggle-button>`,
    "instui-toggle-button",
  );
  expect(on.shadowRoot?.querySelector("button")?.getAttribute("aria-pressed")).toBe("true");
  const off = mount(`<instui-toggle-button>Off</instui-toggle-button>`, "instui-toggle-button");
  expect(off.shadowRoot?.querySelector("button")?.getAttribute("aria-pressed")).toBe("false");
});

test("truncate sets --lines when given, omits the style otherwise", () => {
  const el = mount(`<instui-truncate lines="2">Long text</instui-truncate>`, "instui-truncate");
  expect(el.shadowRoot?.querySelector("span")?.className).toBe("instui-truncate");
  expect(el.shadowRoot?.querySelector("span")?.getAttribute("style")).toBe("--lines:2");
  const single = mount(`<instui-truncate>Long text</instui-truncate>`, "instui-truncate");
  expect(single.shadowRoot?.querySelector("span")?.className).toBe("instui-truncate");
  expect(single.shadowRoot?.querySelector("span")?.hasAttribute("style")).toBe(false);
});

test("truncate lines=auto computes --lines from available height", () => {
  class TestResizeObserver {
    readonly #cb: ResizeObserverCallback;
    constructor(cb: ResizeObserverCallback) {
      this.#cb = cb;
    }
    observe(_target: Element): void {
      this.#cb([], this as unknown as ResizeObserver);
    }
    disconnect(): void {}
    unobserve(_target: Element): void {}
  }
  vi.stubGlobal("ResizeObserver", TestResizeObserver);
  const rect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 300,
    bottom: 60,
    width: 300,
    height: 60,
    toJSON: () => ({}),
  } as DOMRect;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ): DOMRect {
    if (this.tagName === "INSTUI-TRUNCATE") {
      return Object.assign(Object.create(Object.getPrototypeOf(rect)), rect, {
        height: 0,
        bottom: 0,
      }) as DOMRect;
    }
    return rect;
  });
  vi.spyOn(window, "getComputedStyle").mockImplementation(
    () => ({ lineHeight: "20px", fontSize: "16px" }) as unknown as CSSStyleDeclaration,
  );
  const el = mount(
    `<div><instui-truncate lines="auto">Long text</instui-truncate></div>`,
    "instui-truncate",
  );
  const span = el.shadowRoot?.querySelector<HTMLElement>("span");
  expect(span?.style.getPropertyValue("--lines")).toBe("3");
});

test("truncate ignores invalid lines values", () => {
  const el = mount(`<instui-truncate lines="abc">Long text</instui-truncate>`, "instui-truncate");
  expect(el.shadowRoot?.querySelector("span")?.hasAttribute("style")).toBe(false);
});

test("img builds an <img> from src/alt with constrain and display-block modifiers", () => {
  const el = mount(
    `<instui-img src="/hero.jpg" alt="Campus" constrain="cover" display="block"></instui-img>`,
    "instui-img",
  );
  const img = el.shadowRoot?.querySelector("img");
  expect(img?.getAttribute("src")).toBe("/hero.jpg");
  expect(img?.getAttribute("alt")).toBe("Campus");
  const cls = img?.className ?? "";
  expect(cls).toContain("-constrain-cover");
  expect(cls).toContain("-display-block");
});

test("img without modifiers renders the base class only", () => {
  const el = mount(`<instui-img src="/a.png" alt="A"></instui-img>`, "instui-img");
  expect(el.shadowRoot?.querySelector("img")?.className).toBe("instui-img");
});

test("side-nav-bar adds the -minimized modifier only when minimized=true", () => {
  const min = mount(
    `<instui-side-nav-bar minimized="true"><a href="/">Home</a></instui-side-nav-bar>`,
    "instui-side-nav-bar",
  );
  expect(min.shadowRoot?.querySelector("nav")?.className).toBe("instui-side-nav-bar -minimized");
  const norm = mount(`<instui-side-nav-bar></instui-side-nav-bar>`, "instui-side-nav-bar");
  expect(norm.shadowRoot?.querySelector("nav")?.className).toBe("instui-side-nav-bar");
});

test("tree-browser exposes the tree role on the named host and retains its slotted shell", () => {
  const el = mount(`<instui-tree-browser></instui-tree-browser>`, "instui-tree-browser");
  const div = el.shadowRoot?.querySelector("div");
  expect(el.getAttribute("role")).toBe("tree");
  expect(div?.hasAttribute("role")).toBe(false);
  expect(div?.className).toBe("instui-tree-browser");
  expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
});

test("tree-browser delegates keyboard behavior and cleans up across disconnect/reconnect", () => {
  const el = mount(
    `<instui-tree-browser aria-label="Files">
    <span class="item" role="treeitem" tabindex="0">First</span>
    <span class="item" role="treeitem" tabindex="-1">Second</span>
  </instui-tree-browser>`,
    "instui-tree-browser",
  );
  const items = el.querySelectorAll<HTMLElement>('[role="treeitem"]');
  items[0].focus();
  items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  expect(document.activeElement).toBe(items[1]);
  el.remove();
  items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
  expect(items[1].tabIndex).toBe(0);
  document.body.append(el);
  items[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
  expect(document.activeElement).toBe(items[0]);
});
