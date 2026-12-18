const SPINNER_ANIMATION = "pantoken-spinner-rotate";

/** Synchronize a spinner's running, infinite CSS rotation to its document's timeline. */
export function syncSpinner(element: Element): void {
  const document = element.ownerDocument;
  const AnimationClass = document.defaultView?.CSSAnimation;
  if (!AnimationClass || typeof element.getAnimations !== "function") return;

  for (const animation of element.getAnimations()) {
    if (
      animation instanceof AnimationClass &&
      animation.animationName === SPINNER_ANIMATION &&
      animation.playState === "running" &&
      animation.timeline === document.timeline &&
      animation.effect?.getTiming().iterations === Infinity
    ) {
      animation.startTime = 0;
    }
  }
}

/** Keep a spinner synchronized when its CSS animation starts or restarts. */
export function initSpinner(element: Element): { cleanup(): void } {
  const onStart = (event: Event): void => {
    if (event.target === element && (event as AnimationEvent).animationName === SPINNER_ANIMATION) {
      syncSpinner(element);
    }
  };
  element.addEventListener("animationstart", onStart);
  syncSpinner(element);
  return { cleanup: () => element.removeEventListener("animationstart", onStart) };
}
