const FOCUSABLE_SELECTOR =
  'a[href], area[href], button, input, select, textarea, iframe, object, embed, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

function isHidden(element: HTMLElement): boolean {
  for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor.hidden || ancestor.inert || ancestor.getAttribute("aria-hidden") === "true")
      return true;
    const style = ancestor.ownerDocument.defaultView?.getComputedStyle(ancestor);
    if (style?.display === "none" || style?.visibility === "hidden") return true;
  }
  return false;
}

function firstFocusable(host: HTMLElement): HTMLElement | undefined {
  const candidates = Array.from(host.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0 && !element.matches(":disabled") && !isHidden(element),
  );
  const positive = candidates.filter((element) => element.tabIndex > 0);
  if (positive.length) return positive.sort((a, b) => a.tabIndex - b.tabIndex)[0];
  return candidates.find((element) => element.tabIndex === 0);
}

function isPopoverOpen(host: HTMLElement): boolean {
  return typeof host.hidePopover === "function" && host.matches(":popover-open");
}

function focusIsInside(host: HTMLElement): boolean {
  const active = host.ownerDocument.activeElement;
  return active === host || (active !== null && host.contains(active));
}

function obscures(surface: HTMLElement, host: HTMLElement, target: HTMLElement): boolean {
  const targetRect = target.getBoundingClientRect();
  const surfaceRect = surface.getBoundingClientRect();
  const left = Math.max(targetRect.left, surfaceRect.left);
  const right = Math.min(targetRect.right, surfaceRect.right);
  const top = Math.max(targetRect.top, surfaceRect.top);
  const bottom = Math.min(targetRect.bottom, surfaceRect.bottom);
  if (left >= right || top >= bottom) return false;

  const hit = host.ownerDocument.elementFromPoint((left + right) / 2, (top + bottom) / 2);
  return (
    hit !== null && (hit === host || host.contains(hit) || host.shadowRoot?.contains(hit) === true)
  );
}

/** Move focus into an open tray and dismiss it if traversal would hide the next focus target. */
export function initTray(host: HTMLElement): { cleanup(): void } {
  let addedTabindex = false;

  const restoreTabindex = (): void => {
    if (addedTabindex && host.getAttribute("tabindex") === "-1") host.removeAttribute("tabindex");
    addedTabindex = false;
  };

  const focusInside = (): void => {
    const target = firstFocusable(host);
    if (target) {
      target.focus({ preventScroll: true });
      return;
    }
    if (!host.hasAttribute("tabindex")) {
      host.setAttribute("tabindex", "-1");
      addedTabindex = true;
    }
    host.focus({ preventScroll: true });
  };

  const onToggle = (): void => {
    if (!isPopoverOpen(host)) {
      restoreTabindex();
      return;
    }
    if (!focusIsInside(host)) focusInside();
  };

  const onFocusOut = (event: FocusEvent): void => {
    const target = event.relatedTarget;
    if (!isPopoverOpen(host) || !(target instanceof HTMLElement) || host.contains(target)) return;

    const surface = host.shadowRoot?.querySelector<HTMLElement>('[part="tray"]') ?? host;
    if (obscures(surface, host, target)) host.hidePopover();
  };

  host.addEventListener("toggle", onToggle);
  host.addEventListener("focusout", onFocusOut);
  if (isPopoverOpen(host)) onToggle();

  return {
    cleanup: () => {
      host.removeEventListener("toggle", onToggle);
      host.removeEventListener("focusout", onFocusOut);
      restoreTabindex();
    },
  };
}
