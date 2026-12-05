import { expect, test } from "vite-plus/test";
import { buildCssDocModel } from "./generate-model.ts";

test("buildCssDocModel includes documented component and utility entries", () => {
  const model = buildCssDocModel();
  expect(model.some((entry) => entry.name === "button")).toBe(true);
  expect(model.some((entry) => entry.className === ".instui-button")).toBe(true);
  expect(model.length).toBeGreaterThan(30);
});

test("view's generated modifiers retain their authored descriptions", () => {
  const view = buildCssDocModel().find((entry) => entry.name === "view");
  expect(view?.modifiers).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: "-background-primary",
        description: "Primary surface background.",
      }),
      expect.objectContaining({ name: "-border-radius-pill", description: "Pill (full) radius." }),
      expect.objectContaining({ name: "-cursor-wait", description: "cursor: wait." }),
    ]),
  );
  expect(view?.modifiers).toHaveLength(56);
});

test("generated responsive table modifier retains its member guidance", () => {
  const table = buildCssDocModel().find((entry) => entry.name === "table");
  const responsive = table?.modifiers.find(({ name }) => name === "-layout-responsive");
  expect(responsive?.description).toContain("`table.row-header` only in a narrow container");
});
