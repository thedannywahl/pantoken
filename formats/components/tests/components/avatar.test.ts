import { expect, test } from "vite-plus/test";
import { parseCssDocs } from "@cssdoc/core";
import { Window } from "happy-dom";
import { resolveExampleTargets } from "@pantoken/utils/example-targets";
import { avatarCss } from "../../src/index.ts";
import { avatar } from "../../src/components/avatar/index.ts";
import { exampleHtml } from "../../scripts/audit-accessibility.ts";
import { validate } from "../_validate.ts";

test("avatar: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(avatar);
});

test("avatar retains its intentional name abbreviation and authored-initials alternatives", () => {
  const css = avatarCss({ prefix: "instui" });
  expect(css).toContain("max-width: 1ch");
  expect(css).toContain("overflow: hidden");
  expect(css).toContain("content: attr(data-initials)");
  for (const name of ["name", "first-name", "last-name"]) expect(css).toContain(`.${name}`);
});

const avatarRecord = parseCssDocs(avatarCss({ prefix: "instui" }))[0]!;
const avatarTargets = resolveExampleTargets(avatarRecord);

function renderAvatarExample(index: number): Window {
  const window = new Window();
  window.document.body.innerHTML = exampleHtml(avatarRecord.examples[index]!.text);
  return window;
}

test("documentation example retains visible avatar name parts", () => {
  const window = renderAvatarExample(avatarTargets.docs[0]!);
  try {
    const { document } = window;
    const avatars = document.querySelectorAll(".instui-avatar");
    expect(avatars).toHaveLength(5);

    for (const [part, text] of [
      ["name", "Miguel Sanchez"],
      ["first-name", "Miguel"],
      ["last-name", "Sanchez"],
    ]) {
      const element = document.querySelector(`.${part}`)!;
      expect(element.textContent.trim()).toBe(text);
      expect(element.closest('[aria-hidden="true"], [hidden], [inert]')).toBeNull();
      expect(element.closest("[aria-label]")).toBeNull();
    }

    const authored = document.querySelector('[data-initials="NV"]')!;
    expect(authored.textContent.trim()).toBe("Dr. Nguyen Van Thoc");
    expect(authored.closest('[aria-hidden="true"], [hidden], [inert]')).toBeNull();
  } finally {
    void window.happyDOM.abort();
  }
});

test("automatica11y example uses untruncated avatars with accessible names", () => {
  const window = renderAvatarExample(avatarTargets.automatica11y[0]!);
  try {
    const { document } = window;
    const avatars = document.querySelectorAll(".instui-avatar");
    expect(avatars.length).toBeGreaterThan(5);
    expect(document.querySelectorAll(".name, .first-name, .last-name")).toHaveLength(0);

    const authored = document.querySelector('[data-initials="NV"]')!;
    expect(authored.textContent.trim()).toBe("Nguyen Van Thoc");
    expect(authored.closest('[aria-hidden="true"], [hidden], [inert]')).toBeNull();
    expect(document.querySelector(".instui-avatar > img")).not.toBeNull();

    for (const avatar of avatars) {
      expect(avatar.closest('[aria-hidden="true"], [hidden], [inert]')).toBeNull();
      expect(avatar.closest("[aria-label]")).toBeNull();
      const image = avatar.querySelector("img");
      const name = image?.getAttribute("alt") ?? avatar.textContent.trim();
      expect(name).toMatch(
        avatar.querySelector(".first-name, .last-name") ? /\S{2,}/u : /\S{2,}\s+\S{2,}/u,
      );
      for (const part of avatar.querySelectorAll(".name, .first-name, .last-name")) {
        expect(part.textContent.trim().length).toBeGreaterThan(1);
        expect(part.closest('[aria-hidden="true"], [hidden], [inert]')).toBeNull();
        expect(part.closest("[aria-label]")).toBeNull();
      }
    }
  } finally {
    void window.happyDOM.abort();
  }
});
