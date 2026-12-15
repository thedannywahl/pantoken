/* c8 ignore file */ // side-effect module, tested via behavior functions and IIFE bundles
// Per-component interaction entry point for tray

import { applySpacing } from "../shared/index.js";
import { sel } from "../shared/prefix.js";
import { initTray } from "../behaviors/tray.js";

// Initialize on page load
function inittray() {
  for (const el of document.querySelectorAll(sel(".pfx-tray"))) {
    const host = el as HTMLElement;
    applySpacing(host);
    initTray(host);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inittray);
} else {
  inittray();
}
