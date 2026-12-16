/* c8 ignore file */ // side-effect module, tested via behavior functions and IIFE bundles
import { syncSpinner } from "../behaviors/spinner.js";
import { applySpacing } from "../shared/index.js";
import { sel } from "../shared/prefix.js";

function initSpinnerElements(): void {
  for (const element of document.querySelectorAll<HTMLElement>(sel(".pfx-spinner"))) {
    applySpacing(element);
    syncSpinner(element);
  }
}

document.addEventListener("animationstart", (event) => {
  const target = event.target;
  if (
    target instanceof Element &&
    target.matches(sel(".pfx-spinner")) &&
    event.animationName === "pantoken-spinner-rotate"
  ) {
    syncSpinner(target);
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSpinnerElements);
} else {
  initSpinnerElements();
}
