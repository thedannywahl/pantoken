// @vitest-environment happy-dom
import { afterEach, expect, test } from "vite-plus/test";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { initTabs } from "../src/behaviors/tabs.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

function setup() {
  document.body.innerHTML = `
    <div class="instui-tabs">
      <div role="tablist">
        <button role="tab" aria-selected="true" aria-controls="one">One</button>
        <button role="tab" aria-selected="false" aria-controls="two">Two</button>
      </div>
      <div id="one" role="tabpanel">First</div>
      <div id="two" role="tabpanel">Second</div>
    </div>`;
  const host = document.querySelector<HTMLElement>(".instui-tabs")!;
  const handle = initTabs(host);
  return { host, handle };
}

test("the localized tabs demo connects each tab to its own preserved panel", () => {
  document.body.innerHTML = readFileSync(
    resolve(import.meta.dirname, "../../../docs/hu/demos/tabs.html"),
    "utf8",
  );
  const hosts = [...document.querySelectorAll<HTMLElement>(".instui-tabs")];
  for (const host of hosts) {
    const list = host.querySelector<HTMLElement>('[role="tablist"]')!;
    const labels = list.getAttribute("aria-labelledby")!.split(" ");
    expect(labels.every((id) => list.querySelector(`#${id}`)?.textContent?.trim())).toBe(true);
  }
  const handles = hosts.map((host) => initTabs(host));
  const first = hosts[0].querySelector<HTMLButtonElement>("#demo-overview")!;
  const details = hosts[0].querySelector<HTMLButtonElement>("#demo-details")!;
  const history = hosts[0].querySelector<HTMLButtonElement>("#demo-history")!;
  const detailsPanel = document.getElementById(details.getAttribute("aria-controls")!)!;
  detailsPanel.textContent = "Localized details";
  const third = hosts[1].querySelector<HTMLButtonElement>("#demo-third")!;

  first.focus();
  first.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  expect(document.activeElement).toBe(details);
  expect(details.getAttribute("aria-selected")).toBe("true");
  expect(detailsPanel.hidden).toBe(false);
  expect(detailsPanel.textContent?.trim()).toBe("Localized details");
  expect(detailsPanel.getAttribute("aria-labelledby")).toBe(details.id);
  expect(third.getAttribute("aria-selected")).toBe("true");
  details.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  expect(document.activeElement).toBe(history);
  expect(detailsPanel.hidden).toBe(true);
  expect(detailsPanel.textContent?.trim()).toBe("Localized details");
  handles.forEach((handle) => handle.cleanup());
});

test("selects a tab and hides the other controlled panel", () => {
  const { host } = setup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const panels = host.querySelectorAll<HTMLElement>('[role="tabpanel"]');

  tabs[1].click();

  expect(tabs[0].getAttribute("aria-selected")).toBe("false");
  expect(tabs[1].classList.contains("-selected")).toBe(true);
  expect(panels[0].hidden).toBe(true);
  expect(panels[1].hidden).toBe(false);
});

test("resolves controlled panels inside the host shadow root", () => {
  const wrapper = document.createElement("div");
  document.body.append(wrapper);
  const root = wrapper.attachShadow({ mode: "open" });
  root.innerHTML = `
    <div class="instui-tabs">
      <div role="tablist">
        <button role="tab" aria-selected="true" aria-controls="one">One</button>
        <button role="tab" aria-selected="false" aria-controls="two">Two</button>
      </div>
      <div id="one" role="tabpanel">First</div>
      <div id="two" role="tabpanel">Second</div>
    </div>`;
  const host = root.querySelector<HTMLElement>(".instui-tabs")!;
  initTabs(host);
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const panels = host.querySelectorAll<HTMLElement>('[role="tabpanel"]');

  tabs[1].click();

  expect(panels[0].hidden).toBe(true);
  expect(panels[1].hidden).toBe(false);
});

test("nested tab sets keep selection and keyboard navigation independent", () => {
  document.body.innerHTML = `
    <div id="outer">
      <div role="tablist">
        <button id="outer-one" role="tab" aria-selected="true" aria-controls="outer-panel-one">Outer one</button>
        <button id="outer-two" role="tab" aria-selected="false" aria-controls="outer-panel-two">Outer two</button>
      </div>
      <div id="outer-panel-one" role="tabpanel">
        <div id="inner">
          <div role="tablist">
            <button id="inner-one" role="tab" aria-selected="false" aria-controls="inner-panel-one">Inner one</button>
            <button id="inner-two" role="tab" aria-selected="true" aria-controls="inner-panel-two">Inner two</button>
          </div>
          <div id="inner-panel-one" role="tabpanel" hidden>First</div>
          <div id="inner-panel-two" role="tabpanel">Second</div>
        </div>
      </div>
      <div id="outer-panel-two" role="tabpanel" hidden>Outer second</div>
    </div>`;
  const outer = document.querySelector<HTMLElement>("#outer")!;
  const inner = document.querySelector<HTMLElement>("#inner")!;
  const outerOne = document.querySelector<HTMLButtonElement>("#outer-one")!;
  const outerTwo = document.querySelector<HTMLButtonElement>("#outer-two")!;
  const innerOne = document.querySelector<HTMLButtonElement>("#inner-one")!;
  const innerTwo = document.querySelector<HTMLButtonElement>("#inner-two")!;
  const outerHandle = initTabs(outer);
  expect(innerTwo.getAttribute("aria-selected")).toBe("true");
  const innerHandle = initTabs(inner);

  expect(innerTwo.getAttribute("aria-selected")).toBe("true");
  innerOne.click();
  expect(innerOne.getAttribute("aria-selected")).toBe("true");
  expect(outerOne.getAttribute("aria-selected")).toBe("true");
  expect(document.querySelector<HTMLElement>("#outer-panel-one")!.hidden).toBe(false);

  innerOne.focus();
  innerOne.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
  expect(document.activeElement).toBe(innerTwo);
  expect(outerOne.getAttribute("aria-selected")).toBe("true");
  outerOne.focus();
  outerOne.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
  expect(document.activeElement).toBe(outerTwo);
  expect(innerTwo.getAttribute("aria-selected")).toBe("true");

  innerHandle.cleanup();
  outerHandle.cleanup();
});

test("a host that is itself a tab panel still owns its tabs", () => {
  document.body.innerHTML = `
    <div role="tabpanel">
      <div role="tablist">
        <button role="tab" aria-selected="true">One</button>
        <button role="tab" aria-selected="false">Two</button>
      </div>
    </div>`;
  const host = document.querySelector<HTMLElement>('[role="tabpanel"]')!;
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  initTabs(host);
  tabs[1].click();
  expect(tabs[0].getAttribute("aria-selected")).toBe("false");
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
});

test("keyboard navigation selects and focuses the next enabled tab", () => {
  const { host } = setup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');

  tabs[0].focus();
  tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));

  expect(document.activeElement).toBe(tabs[1]);
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
  expect([...tabs].map((tab) => tab.tabIndex)).toEqual([-1, 0]);
});

test("manual activation moves the tab stop without selecting until Enter or Space", () => {
  const { host, handle } = setup();
  handle.cleanup();
  host.setAttribute("manual-activation", "");
  const manual = initTabs(host);
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const panels = host.querySelectorAll<HTMLElement>('[role="tabpanel"]');
  const changes: number[] = [];
  host.addEventListener("change", (event) =>
    changes.push((event as CustomEvent<{ index: number }>).detail.index),
  );

  tabs[0].focus();
  tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  expect(document.activeElement).toBe(tabs[1]);
  expect([...tabs].map((tab) => tab.tabIndex)).toEqual([-1, 0]);
  expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  expect(panels[0].hidden).toBe(false);
  expect(changes).toEqual([]);
  tabs[1].dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
  );
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
  expect(panels[1].hidden).toBe(false);
  expect(changes).toEqual([1]);
  manual.cleanup();
});

test("manual focus leaving the tab list restores the selected tab stop", () => {
  const { host, handle } = setup();
  handle.cleanup();
  initTabs(host, { activationMode: "manual" });
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const outside = document.createElement("button");
  host.querySelector('[role="tabpanel"]')!.append(outside);
  tabs[1].focus();
  expect([...tabs].map((tab) => tab.tabIndex)).toEqual([-1, 0]);
  outside.focus();
  expect([...tabs].map((tab) => tab.tabIndex)).toEqual([0, -1]);
});

test("arrow navigation follows RTL and supports vertical keys", () => {
  const { host } = setup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  host.style.direction = "rtl";
  tabs[0].focus();
  tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  expect(document.activeElement).toBe(tabs[1]);
  tabs[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
  expect(document.activeElement).toBe(tabs[0]);
});

test("skips disabled initial selections and restores authored tab indices on cleanup", () => {
  const { host, handle } = setup();
  handle.cleanup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs[0].disabled = true;
  tabs[0].setAttribute("tabindex", "3");
  const nextHandle = initTabs(host);
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
  expect([...tabs].map((tab) => tab.tabIndex)).toEqual([-1, 0]);
  nextHandle.cleanup();
  expect(tabs[0].getAttribute("tabindex")).toBe("3");
  expect(tabs[1].hasAttribute("tabindex")).toBe(false);
});

test("reports pointer and keyboard selection changes once, but not initialization or reselection", () => {
  const { host, handle } = setup();
  const changes: number[] = [];
  host.addEventListener("change", (event) => {
    changes.push((event as CustomEvent<{ index: number }>).detail.index);
  });
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  handle.cleanup();
  const nextHandle = initTabs(host);
  expect(changes).toEqual([]);
  tabs[1].click();
  tabs[1].click();
  tabs[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
  expect(changes).toEqual([1, 0]);
  nextHandle.cleanup();
  tabs[1].click();
  expect(changes).toEqual([1, 0]);
});

test("keyboard controls skip disabled tabs and activate the focused tab", () => {
  const { host } = setup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs[1].disabled = true;
  const third = document.createElement("button");
  third.setAttribute("role", "tab");
  third.setAttribute("aria-controls", "missing");
  host.querySelector('[role="tablist"]')?.append(third);

  tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  expect(document.activeElement).toBe(third);

  third.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
  expect(document.activeElement).toBe(tabs[0]);
  tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
  expect(document.activeElement).toBe(third);

  const activate = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
  third.dispatchEvent(activate);
  expect(activate.defaultPrevented).toBe(true);
  expect(third.getAttribute("aria-selected")).toBe("true");
  expect(tabs[0].getAttribute("aria-selected")).toBe("false");
});

test("ignores disabled tabs and events outside its tablist", () => {
  const { host } = setup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs[1].disabled = true;

  tabs[1].click();
  host.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

  expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  expect(tabs[1].getAttribute("aria-selected")).toBe("false");
});

test("ARIA-disabled tabs cannot be selected and are skipped by keyboard navigation", () => {
  const { host, handle } = setup();
  handle.cleanup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs[0].setAttribute("aria-disabled", "true");
  const third = document.createElement("button");
  third.setAttribute("role", "tab");
  third.setAttribute("aria-selected", "false");
  tabs[1].after(third);
  initTabs(host);
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
  expect([tabs[0].tabIndex, tabs[1].tabIndex, third.tabIndex]).toEqual([-1, 0, -1]);

  const click = new MouseEvent("click", { bubbles: true, cancelable: true });
  tabs[0].dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
  tabs[1].focus();
  tabs[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  expect(document.activeElement).toBe(third);
  third.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
  expect(document.activeElement).toBe(tabs[1]);
  for (const key of ["Enter", " "]) {
    const keydown = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    tabs[0].dispatchEvent(keydown);
    expect(keydown.defaultPrevented).toBe(true);
  }
  expect(tabs[1].getAttribute("aria-selected")).toBe("true");
});

test("cleanup removes tab listeners", () => {
  const { host, handle } = setup();
  const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');

  handle.cleanup();
  tabs[1].click();

  expect(tabs[0].getAttribute("aria-selected")).toBe("true");
});
