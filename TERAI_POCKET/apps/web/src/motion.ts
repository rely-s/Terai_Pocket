import { useEffect, useSyncExternalStore } from "react";

const key = "terai.motion";
const signal = "terai:motionchange";
export const motionOptions = ["Ikuti perangkat", "Aktif", "Nonaktif"];
let fallback: string | undefined;
function preference() {
  if (new URLSearchParams(location.search).get("motion") === "on")
    return "Aktif";
  let value = fallback;
  try {
    value ??= localStorage.getItem(key) ?? undefined;
  } catch {
    /* optional storage */
  }
  return value && motionOptions.includes(value) ? value : motionOptions[0];
}
function change(value: string) {
  fallback = value;
  try {
    localStorage.setItem(key, value);
    fallback = undefined;
  } catch {
    /* tab only */
  }
  window.dispatchEvent(new Event(signal));
}
function subscribe(notify: () => void) {
  const url = new URL(location.href);
  if (url.searchParams.get("motion") === "on") {
    change("Aktif");
    url.searchParams.delete("motion");
    window.history.replaceState(window.history.state, "", url);
  }
  window.addEventListener(signal, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(signal, notify);
    window.removeEventListener("storage", notify);
  };
}
function reduced() {
  return matchMedia("(prefers-reduced-motion: reduce)");
}
function subscribeSystem(notify: () => void) {
  const query = reduced();
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
export function useMotionPreference() {
  const choice = useSyncExternalStore(
    subscribe,
    preference,
    () => motionOptions[0],
  );
  const reduce = useSyncExternalStore(
    subscribeSystem,
    () => reduced().matches,
    () => true,
  );
  return {
    choice,
    change,
    enabled: choice === "Aktif" || (choice === "Ikuti perangkat" && !reduce),
  };
}
// Delegate pointer tracking so dynamically added cards need no listeners.
export function useCardLight(page: number) {
  useEffect(() => {
    let card: HTMLElement | null = null,
      frame = 0;
    function clear() {
      cancelAnimationFrame(frame);
      if (card) {
        delete card.dataset.lit;
        for (const name of ["--rx", "--ry", "--view-x", "--view-y"])
          card.style.removeProperty(name);
        card = null;
      }
    }
    function track(e: PointerEvent) {
      if (e.type === "pointermove" && e.pointerType === "touch") return;
      const target = e.target;
      const next =
        target instanceof Element && !target.closest("dialog")
          ? target.closest<HTMLElement>(".hero,.card")
          : null;
      if (next !== card) clear();
      if (!next) return;
      card = next;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = next.getBoundingClientRect();
        const x = Math.min(
          1,
          Math.max(0, (e.clientX - rect.left) / rect.width),
        );
        const y = Math.min(
          1,
          Math.max(0, (e.clientY - rect.top) / rect.height),
        );
        const limit = next.classList.contains("hero")
          ? 2.6
          : Math.min(1.45, 560 / rect.height);
        next.style.setProperty("--light-x", x * 100 + "%");
        next.style.setProperty("--light-y", y * 100 + "%");
        next.style.setProperty("--rx", (1 - 2 * y) * limit + "deg");
        next.style.setProperty("--ry", (2 * x - 1) * limit + "deg");
        if (next.classList.contains("hero")) {
          next.style.setProperty("--view-x", (x - 0.5) * 2 + "");
          next.style.setProperty("--view-y", (y - 0.5) * 2 + "");
        }
        next.dataset.lit = "true";
      });
    }
    function release(e: PointerEvent) {
      if (e.pointerType !== "mouse") clear();
    }
    document.addEventListener("pointermove", track);
    document.addEventListener("pointerdown", track);
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", clear);
    document.documentElement.addEventListener("pointerleave", clear);
    window.addEventListener("blur", clear);
    window.addEventListener("scroll", clear);
    return () => {
      clear();
      document.removeEventListener("pointermove", track);
      document.removeEventListener("pointerdown", track);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", clear);
      document.documentElement.removeEventListener("pointerleave", clear);
      window.removeEventListener("blur", clear);
      window.removeEventListener("scroll", clear);
    };
  }, [page]);
}
export function useScrollMotion(page: number, mode: string, enabled: boolean) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".featureView");
    if (!root || !enabled) return;
    const hero = root.querySelector<HTMLElement>(".hero");
    const animations = new Map<Element, Animation>();
    let previousY = scrollY;
    let upward = false;
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    function paint() {
      frame = 0;
      const y = Math.max(0, scrollY);
      if (hero) {
        hero.style.setProperty("--sky", Math.min(y * 0.39, 96) + "px");
        hero.style.setProperty("--hills", Math.min(y * 0.088, 22) + "px");
        hero.style.setProperty("--drift", -Math.min(y * 0.22, 60) + "px");
      }
      root!.style.setProperty("--depth", Math.min(y * 0.09, 35) + "px");
    }
    function schedule() {
      upward = scrollY < previousY;
      previousY = scrollY;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function stop() {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      for (const key of ["--sky", "--hills", "--drift"])
        hero?.style.removeProperty(key);
      root?.style.removeProperty("--depth");
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    }
    function sync() {
      paint();
      window.addEventListener("scroll", schedule, { passive: true });
      if (!("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver(
        (entries) => {
          let order = 0;
          for (const entry of entries) {
            const el = entry.target;
            if (!entry.isIntersecting || animations.has(el)) continue;
            if (el.matches(":focus-within")) continue;
            const row = el.matches(".line");
            const distance = upward ? -22 : row ? 18 : 36;
            const motion = el.animate(
              [
                {
                  translate: "0 " + distance + "px",
                  opacity: row ? 0.3 : 0.42,
                  scale: row ? "1" : ".975",
                },
                { translate: "0 0", opacity: 1, scale: "1" },
              ],
              {
                duration: row ? 430 : 580,
                delay: Math.min(order++, 4) * 60,
                fill: "backwards",
                easing: "cubic-bezier(.18,.8,.28,1)",
              },
            );
            animations.set(el, motion);
            motion.onfinish = () => animations.delete(el);
          }
        },
        { rootMargin: "0px 0px -6% 0px" },
      );
      for (const node of root!.querySelectorAll(
        ".grid2 > .card, .tour .card, .tourIntro, .line, .legendRow, .card progress",
      )) {
        observer.observe(node);
      }
    }
    sync();
    return stop;
  }, [page, mode, enabled]);
}
