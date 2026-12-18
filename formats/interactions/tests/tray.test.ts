// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vite-plus/test";
import { initTray } from "../src/behaviors/tray.ts";

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

function setup(content = '<button id="inside">Inside</button>', initiallyOpen = false) {
  document.body.innerHTML = `
    <button id="trigger">Open</button>
    <div id="tray" popover="auto" role="dialog" aria-label="Tray">${content}</div>
    <button id="outside">Outside</button>`;
  const host = document.querySelector<HTMLElement>("#tray")!;
  const trigger = document.querySelector<HTMLElement>("#trigger")!;
  const inside = host.querySelector<HTMLElement>("#inside");
  const outside = document.querySelector<HTMLElement>("#outside")!;
  let open = initiallyOpen;
  const nativeMatches = host.matches.bind(host);
  vi.spyOn(host, "matches").mockImplementation((selector) =>
    selector === ":popover-open" ? open : nativeMatches(selector),
  );
  const hidePopover = vi.fn(() => {
    open = false;
    host.dispatchEvent(new Event("toggle"));
  });
  Object.defineProperty(host, "hidePopover", { configurable: true, value: hidePopover });
  const handle = initTray(host);
  const setOpen = (value: boolean): void => {
    open = value;
    host.dispatchEvent(new Event("toggle"));
  };
  return { host, trigger, inside, outside, hidePopover, handle, setOpen };
}

function setRect(element: HTMLElement, x: number, y: number, width: number, height: number) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue(new DOMRect(x, y, width, height));
}

test("moves focus into an open tray, skipping disabled and hidden controls", () => {
  const { host, inside, setOpen } = setup(
    '<div hidden><button>Hidden</button></div><button disabled>Disabled</button><button id="inside">Inside</button>',
  );
  expect(inside).toBeTruthy();
  setOpen(true);
  expect(document.activeElement).toBe(inside);
  host.dispatchEvent(new Event("toggle"));
  expect(document.activeElement).toBe(inside);
});

test("focuses an otherwise empty tray and removes only its temporary tab stop on close", () => {
  const { host, setOpen } = setup("<p>Nothing interactive</p>");
  setOpen(true);
  expect(host.getAttribute("tabindex")).toBe("-1");
  expect(document.activeElement).toBe(host);
  setOpen(false);
  expect(host.hasAttribute("tabindex")).toBe(false);
});

test("preserves an authored host tab stop when no descendants are focusable", () => {
  const { host, setOpen } = setup("<p>Nothing interactive</p>");
  host.setAttribute("tabindex", "0");
  setOpen(true);
  setOpen(false);
  expect(host.getAttribute("tabindex")).toBe("0");
});

test("closes when the next focus target is partially covered by the tray", () => {
  const { host, inside, outside, hidePopover, setOpen } = setup();
  setOpen(true);
  setRect(host, 0, 0, 100, 100);
  setRect(outside, 90, 20, 40, 20);
  const elementFromPoint = vi.spyOn(document, "elementFromPoint").mockReturnValue(host);

  inside!.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: outside }));

  expect(elementFromPoint).toHaveBeenCalledWith(95, 30);
  expect(hidePopover).toHaveBeenCalledOnce();
});

test("keeps the tray open when focus can move outside without being obscured", () => {
  const { host, inside, outside, hidePopover, setOpen } = setup();
  setOpen(true);
  setRect(host, 0, 0, 100, 100);
  setRect(outside, 150, 20, 40, 20);
  const elementFromPoint = vi.spyOn(document, "elementFromPoint");

  inside!.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: outside }));

  expect(elementFromPoint).not.toHaveBeenCalled();
  expect(hidePopover).not.toHaveBeenCalled();
});

test("keeps the tray open when another top-layer surface covers the overlap", () => {
  const { host, inside, outside, hidePopover, setOpen } = setup();
  const nested = document.createElement("div");
  document.body.append(nested);
  setOpen(true);
  setRect(host, 0, 0, 100, 100);
  setRect(outside, 40, 20, 40, 20);
  vi.spyOn(document, "elementFromPoint").mockReturnValue(nested);

  inside!.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: outside }));

  expect(hidePopover).not.toHaveBeenCalled();
});

test("does not dismiss while focus moves between tray descendants", () => {
  const { host, inside, hidePopover, setOpen } = setup(
    '<button id="inside">Inside</button><button id="other">Other</button>',
  );
  setOpen(true);
  const other = host.querySelector<HTMLElement>("#other")!;
  setRect(host, 0, 0, 100, 100);
  setRect(other, 40, 20, 40, 20);

  inside!.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: other }));

  expect(hidePopover).not.toHaveBeenCalled();
});

test("cleans up listeners and temporary focus state", () => {
  const { host, outside, setOpen, handle } = setup("<p>Nothing interactive</p>");
  setOpen(true);
  handle.cleanup();
  expect(host.hasAttribute("tabindex")).toBe(false);
  outside.focus();
  setOpen(false);
  setOpen(true);
  expect(document.activeElement).toBe(outside);
});
