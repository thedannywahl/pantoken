// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vite-plus/test";
import { initSpinner, syncSpinner } from "../src/behaviors/spinner.ts";

class FakeCSSAnimation {
  animationName = "pantoken-spinner-rotate";
  playState = "running";
  timeline: DocumentTimeline | null = document.timeline;
  effect = { getTiming: () => ({ iterations: Infinity }) };
  startTime = 123;
}

function animationStart(element: Element, name = "pantoken-spinner-rotate"): void {
  const event = new Event("animationstart", { bubbles: true });
  Object.defineProperty(event, "animationName", { value: name });
  element.dispatchEvent(event);
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

test("synchronizes only the running infinite spinner CSS animation on the document timeline", () => {
  vi.stubGlobal("CSSAnimation", FakeCSSAnimation);
  const element = document.createElement("span");
  const running = new FakeCSSAnimation();
  const paused = new FakeCSSAnimation();
  paused.playState = "paused";
  const finite = new FakeCSSAnimation();
  finite.effect = { getTiming: () => ({ iterations: 1 }) };
  const otherName = new FakeCSSAnimation();
  otherName.animationName = "other";
  const otherTimeline = new FakeCSSAnimation();
  otherTimeline.timeline = null;
  const otherAnimation = { startTime: 123 };
  Object.defineProperty(element, "getAnimations", {
    value: () => [running, paused, finite, otherName, otherTimeline, otherAnimation],
  });

  syncSpinner(element);
  expect(running.startTime).toBe(0);
  expect(
    [paused, finite, otherName, otherTimeline, otherAnimation].map((a) => a.startTime),
  ).toEqual([123, 123, 123, 123, 123]);
});

test("resynchronizes restarts and removes the event listener on cleanup", () => {
  vi.stubGlobal("CSSAnimation", FakeCSSAnimation);
  const element = document.createElement("span");
  const animation = new FakeCSSAnimation();
  Object.defineProperty(element, "getAnimations", { value: () => [animation] });
  const handle = initSpinner(element);
  expect(animation.startTime).toBe(0);
  animation.startTime = 123;
  animationStart(element, "other");
  expect(animation.startTime).toBe(123);
  animationStart(element);
  expect(animation.startTime).toBe(0);
  handle.cleanup();
  animation.startTime = 123;
  animationStart(element);
  expect(animation.startTime).toBe(123);
});

test("works when the browser doesn't expose CSS animations", () => {
  vi.stubGlobal("CSSAnimation", undefined);
  expect(() => syncSpinner(document.createElement("span"))).not.toThrow();
});

test("the IIFE entry synchronizes dynamically inserted CSS spinners", async () => {
  vi.stubGlobal("CSSAnimation", FakeCSSAnimation);
  await import("../src/components/spinner.ts");
  const element = document.createElement("span");
  element.className = "instui-spinner";
  const animation = new FakeCSSAnimation();
  Object.defineProperty(element, "getAnimations", { value: () => [animation] });
  document.body.append(element);
  animationStart(element);
  expect(animation.startTime).toBe(0);
});
