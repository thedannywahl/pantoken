/** Read the embedding document's language when same-origin access is available. */
export function parentLanguage(view: Window, fallback: string): string {
  try {
    if (view.parent !== view) return view.parent.document.documentElement.lang || fallback;
  } catch (error) {
    if (!(error instanceof DOMException) || error.name !== "SecurityError") throw error;
  }
  return fallback;
}

/** Follow same-origin host presentation changes without rebuilding the result for a language change. */
export function observeParentPresentation(
  view: Window,
  resultFrame: HTMLIFrameElement,
  fallback: string,
  onThemeChange: () => void,
): MutationObserver | undefined {
  let host: HTMLElement;
  try {
    if (view.parent === view) return undefined;
    host = view.parent.document.documentElement;
  } catch (error) {
    if (!(error instanceof DOMException) || error.name !== "SecurityError") throw error;
    return undefined;
  }

  const syncLanguage = (): void => {
    const language = host.lang || fallback;
    view.document.documentElement.lang = language;
    const result = resultFrame.contentDocument;
    if (result) result.documentElement.lang = language;
  };
  syncLanguage();
  const observer = new MutationObserver((mutations) => {
    if (mutations.some((mutation) => mutation.attributeName === "lang")) syncLanguage();
    if (mutations.some((mutation) => mutation.attributeName !== "lang")) onThemeChange();
  });
  observer.observe(host, { attributes: true, attributeFilter: ["class", "dir", "lang"] });
  return observer;
}
