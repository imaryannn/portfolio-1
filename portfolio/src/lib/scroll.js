import Lenis from "lenis";

let lenis = null;

export function initLenis({ reducedMotion = false } = {}) {
  destroyLenis();
  if (reducedMotion) return null;
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    autoRaf: true,
    touchMultiplier: 1.4,
  });

  return lenis;
}

export function getLenis() {
  return lenis;
}

export function scrollToId(id, { offset = 0 } = {}) {
  const el = typeof id === "string" ? document.querySelector(id) : id;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.4 });
  } else {
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
}

export function stopLenis() {
  lenis?.stop();
}

export function startLenis() {
  lenis?.start();
}

export function destroyLenis() {
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
}
