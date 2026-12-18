// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vite-plus/test";
import { observeParentPresentation, parentLanguage } from "../runner/host.ts";

afterEach(() => {
  document.documentElement.removeAttribute("lang");
  document.body.innerHTML = "";
});

test("inherits the host language and uses the runner language for an unlabelled host", () => {
  const child = new Proxy(window, {
    get(target, key, receiver) {
      return key === "parent" ? window : Reflect.get(target, key, receiver);
    },
  });
  document.documentElement.lang = "hu";
  expect(parentLanguage(child, "en")).toBe("hu");
  document.documentElement.lang = "";
  expect(parentLanguage(child, "en")).toBe("en");
  expect(parentLanguage(window, "en")).toBe("en");
});

test("uses the runner language for a cross-origin host but surfaces other errors", () => {
  const blocked = new Proxy(window, {
    get(target, key, receiver) {
      if (key === "parent") {
        return {
          get document() {
            throw new DOMException("Cross-origin", "SecurityError");
          },
        };
      }
      return Reflect.get(target, key, receiver);
    },
  });
  expect(parentLanguage(blocked, "en")).toBe("en");
  expect(observeParentPresentation(blocked, document.createElement("iframe"), "en", () => {})).toBe(
    undefined,
  );
  const broken = new Proxy(window, {
    get(target, key, receiver) {
      if (key === "parent") throw new Error("unexpected failure");
      return Reflect.get(target, key, receiver);
    },
  });
  expect(() => parentLanguage(broken, "en")).toThrow("unexpected failure");
  expect(() =>
    observeParentPresentation(broken, document.createElement("iframe"), "en", () => {}),
  ).toThrow("unexpected failure");
});

test("updates runner and result language without rebuilding the result", async () => {
  const hostDoc = document.implementation.createHTMLDocument();
  const host = hostDoc.documentElement;
  const runner = document.implementation.createHTMLDocument();
  const result = document.implementation.createHTMLDocument();
  result.body.dataset.retained = "yes";
  const frame = document.createElement("iframe");
  Object.defineProperty(frame, "contentDocument", { value: result });
  const onThemeChange = vi.fn();
  const child = new Proxy(window, {
    get(target, key, receiver) {
      if (key === "parent") return { document: hostDoc };
      if (key === "document") return runner;
      return Reflect.get(target, key, receiver);
    },
  });
  host.lang = "hu";
  const observer = observeParentPresentation(child, frame, "en", onThemeChange)!;
  try {
    expect(runner.documentElement.lang).toBe("hu");
    expect(result.documentElement.lang).toBe("hu");
    host.lang = "fr-CA";
    await vi.waitFor(() => expect(result.documentElement.lang).toBe("fr-CA"));
    expect(runner.documentElement.lang).toBe("fr-CA");
    expect(result.body.dataset.retained).toBe("yes");
    expect(onThemeChange).not.toHaveBeenCalled();
    host.removeAttribute("lang");
    await vi.waitFor(() => expect(result.documentElement.lang).toBe("en"));
    host.dir = "rtl";
    await vi.waitFor(() => expect(onThemeChange).toHaveBeenCalledOnce());
  } finally {
    observer.disconnect();
  }
});

test("updates the runner while the result frame has no document", () => {
  const hostDoc = document.implementation.createHTMLDocument();
  const host = hostDoc.documentElement;
  const runner = document.implementation.createHTMLDocument();
  const frame = document.createElement("iframe");
  const child = new Proxy(window, {
    get(target, key, receiver) {
      if (key === "parent") return { document: hostDoc };
      if (key === "document") return runner;
      return Reflect.get(target, key, receiver);
    },
  });
  host.lang = "hu";
  const observer = observeParentPresentation(child, frame, "en", () => {})!;
  try {
    expect(runner.documentElement.lang).toBe("hu");
  } finally {
    observer.disconnect();
  }
  expect(observeParentPresentation(window, frame, "en", () => {})).toBe(undefined);
});
