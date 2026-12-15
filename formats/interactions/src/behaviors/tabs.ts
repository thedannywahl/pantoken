/** Controls the listeners installed by {@link initTabs}. */
export interface TabsHandle {
  cleanup(): void;
}

/** Controls whether moving focus selects a tab. */
export interface TabsOptions {
  activationMode?: "auto" | "manual";
}

/** Wire a tablist and its controlled panels inside a host element. */
export function initTabs(host: HTMLElement, options: TabsOptions = {}): TabsHandle {
  const originalTabIndices = new Map<HTMLButtonElement, string | null>();
  const owns = (tab: HTMLButtonElement): boolean => {
    const panel = tab.closest('[role="tabpanel"]');
    return host.contains(tab) && (!panel || panel === host || !host.contains(panel));
  };
  const tabs = (): HTMLButtonElement[] =>
    [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')].filter(owns);
  const isDisabled = (tab: HTMLButtonElement): boolean =>
    tab.matches(":disabled") || tab.getAttribute("aria-disabled") === "true";

  const setTabStop = (tab?: HTMLButtonElement): void => {
    for (const candidate of tabs()) {
      if (!originalTabIndices.has(candidate))
        originalTabIndices.set(candidate, candidate.getAttribute("tabindex"));
      candidate.tabIndex = candidate === tab && !isDisabled(candidate) ? 0 : -1;
    }
  };

  const panelById = (id: string): HTMLElement | undefined => {
    const root = host.getRootNode();
    if ("getElementById" in root && typeof root.getElementById === "function") {
      const panel = root.getElementById(id);
      return panel instanceof HTMLElement ? panel : undefined;
    }
    return undefined;
  };

  const select = (tab: HTMLButtonElement, notify = true): void => {
    const changed = tab.getAttribute("aria-selected") !== "true";
    setTabStop(tab);
    for (const other of tabs()) {
      const selected = other === tab;
      other.classList.toggle("-selected", selected);
      other.setAttribute("aria-selected", String(selected));
      const panelId = other.getAttribute("aria-controls");
      const panel = panelId ? panelById(panelId) : undefined;
      if (panel) panel.hidden = !selected;
    }
    if (notify && changed) {
      host.dispatchEvent(
        new CustomEvent("change", { bubbles: true, detail: { index: tabs().indexOf(tab) } }),
      );
    }
  };

  const onClick = (event: Event): void => {
    const tab = (event.target as Element | null)?.closest<HTMLButtonElement>('[role="tab"]');
    if (!tab || !owns(tab)) return;
    if (isDisabled(tab)) {
      event.preventDefault();
      return;
    }
    select(tab);
  };

  const navigate = (tab: HTMLButtonElement, event: KeyboardEvent): void => {
    const available = tabs().filter((candidate) => !isDisabled(candidate));
    const index = available.indexOf(tab);
    const direction = getComputedStyle(tab).direction === "rtl" ? -1 : 1;
    const offsets = new Map([
      ["ArrowDown", 1],
      ["ArrowUp", -1],
      ["ArrowRight", direction],
      ["ArrowLeft", -direction],
    ]);
    const offset = offsets.get(event.key);
    let nextIndex: number;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = available.length - 1;
    else if (offset !== undefined)
      nextIndex = (index + offset + available.length) % available.length;
    else return;

    event.preventDefault();
    const next = available[nextIndex];
    if (!next) return;
    setTabStop(next);
    next.focus();
    const mode =
      options.activationMode ?? (host.hasAttribute("manual-activation") ? "manual" : "auto");
    if (mode === "auto") select(next);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    const tab = (event.target as Element | null)?.closest<HTMLButtonElement>('[role="tab"]');
    if (!tab || !owns(tab)) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!isDisabled(tab)) select(tab);
      return;
    }
    if (!isDisabled(tab)) navigate(tab, event);
  };

  const onFocusIn = (event: FocusEvent): void => {
    const tab = (event.target as Element | null)?.closest<HTMLButtonElement>('[role="tab"]');
    if (tab && owns(tab) && !isDisabled(tab)) setTabStop(tab);
  };
  const onFocusOut = (event: FocusEvent): void => {
    const tab = (event.target as Element | null)?.closest<HTMLButtonElement>('[role="tab"]');
    if (!tab || !owns(tab)) return;
    const tablist = tab.closest('[role="tablist"]');
    if (event.relatedTarget instanceof Node && tablist?.contains(event.relatedTarget)) return;
    setTabStop(
      tabs().find((tab) => !isDisabled(tab) && tab.getAttribute("aria-selected") === "true"),
    );
  };

  host.addEventListener("click", onClick);
  host.addEventListener("keydown", onKeyDown);
  host.addEventListener("focusin", onFocusIn);
  host.addEventListener("focusout", onFocusOut);

  const initial =
    tabs().find(
      (tab) =>
        !isDisabled(tab) &&
        (tab.classList.contains("-selected") || tab.getAttribute("aria-selected") === "true"),
    ) ?? tabs().find((tab) => !isDisabled(tab));
  if (initial) select(initial, false);
  else setTabStop();

  return {
    cleanup(): void {
      host.removeEventListener("click", onClick);
      host.removeEventListener("keydown", onKeyDown);
      host.removeEventListener("focusin", onFocusIn);
      host.removeEventListener("focusout", onFocusOut);
      for (const [tab, original] of originalTabIndices) {
        if (original === null) tab.removeAttribute("tabindex");
        else tab.setAttribute("tabindex", original);
      }
    },
  };
}
