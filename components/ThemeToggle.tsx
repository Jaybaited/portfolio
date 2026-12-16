"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

// Trace a branching edge around the toggle. Matching points let the browser
// interpolate the whole wave without repainting a canvas on every frame.
function inkWave(origin: DOMRect) {
  const cx = origin.left + origin.width / 2;
  const cy = origin.top + origin.height / 2;
  const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));

  // Bend the fingers along fixed curves so their tips advance without sliding sideways.
  const count = 280;
  const rays = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const branch = Math.cos(10 * angle + Math.sin(5 * angle)) ** 10;
    const fork = Math.cos(17 * angle + Math.cos(7 * angle)) ** 10;
    return { angle, lead: 0.23 * branch + 0.11 * fork + 0.035 * Math.sin(angle * 19) };
  });

  return Array.from({ length: 25 }, (_, step) => {
    const progress = step / 24;
    const spread = Math.sin(Math.PI * progress);
    const points = rays.map(({ angle, lead }) => {
      const distance = progress * 1.09 + spread * lead;
      const twist = angle + 0.095 * Math.sin(distance * 12);
      const x = distance * Math.cos(twist);
      const y = distance * Math.sin(twist) + 0.035 * Math.sin(x * 25);
      return {
        x: cx + radius * (x + 0.035 * Math.sin(y * 22)),
        y: cy + radius * y,
      };
    });

    // Join adjacent midpoints with tangent curves, including the closing seam.
    const midpoints = points.map(({ x, y }, i) => {
      const next = points[(i + 1) % count];
      return `${((x + next.x) / 2).toFixed(1)} ${((y + next.y) / 2).toFixed(1)}`;
    });
    const curves = points.map(({ x, y }, i) => `Q${x.toFixed(1)} ${y.toFixed(1)} ${midpoints[i]}`);
    return { clipPath: `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z M${midpoints[count - 1]}${curves.join("")}Z")` };
  });
}

// A browser view transition freezes the old scroll position. Keep the old
// colors on an inert copy that scrolls with the live page instead.
function previousTheme() {
  const layer = document.createElement("div");
  layer.className = "theme-copy";
  layer.dataset.theme = document.documentElement.dataset.theme;
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const content = document.createElement("div");
  layer.append(content);

  const copies = new Map<Element, Element>();
  const observer = new MutationObserver((changes) => {
    for (const { target, attributeName } of changes) {
      const source = target as Element;
      const copy = copies.get(source);
      if (!copy || !attributeName) continue;
      const value = source.getAttribute(attributeName);
      if (value === null) copy.removeAttribute(attributeName);
      else copy.setAttribute(attributeName, value);
    }
  });

  for (const section of document.querySelectorAll("body > :is(header, main, footer)")) {
    const copy = section.cloneNode(true) as HTMLElement;
    const children = copy.querySelectorAll("*");
    copies.set(section, copy);
    section.querySelectorAll("*").forEach((source, i) => {
      const child = children[i];
      copies.set(source, child);
      if (child.id) child.removeAttribute("id");
      if (source instanceof HTMLCanvasElement && !source.closest("[data-ready]")) {
        (child as HTMLCanvasElement).getContext("2d")?.drawImage(source, 0, 0);
      }
    });
    copy.removeAttribute("id");
    (section.matches("header") ? layer : content).append(copy);
    observer.observe(section, {
      subtree: true,
      attributeFilter: ["class", "style", "d", "data-ready"],
    });
  }

  const running = document.getAnimations();
  document.body.append(layer);
  const scroll = () => { content.style.transform = `translateY(${-window.scrollY}px)`; };
  scroll();
  if (!content.getAnimations().length) {
    window.addEventListener("scroll", scroll, { passive: true });
  }

  // Match any in-progress section reveals, header resize and marquee motion.
  for (const animation of running) {
    const effect = animation.effect;
    if (!(effect instanceof KeyframeEffect) || !effect.target) continue;
    const copy = copies.get(effect.target);
    if (!copy) continue;
    const twin = animation instanceof CSSTransition
      ? copy.animate(effect.getKeyframes(), { ...effect.getTiming(), fill: "backwards" })
      : copy.getAnimations()[0];
    if (twin) twin.currentTime = animation.currentTime;
  }
  return {
    layer,
    remove() {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      layer.remove();
    },
  };
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const wave = useRef<Animation | null>(null);
  useEffect(() => () => wave.current?.cancel(), []);

  const theme = useSyncExternalStore(
    (cb) => {
      window.addEventListener("themechange", cb);
      return () => window.removeEventListener("themechange", cb);
    },
    () => (document.documentElement.dataset.theme as Theme) ?? "dark",
    () => null,
  );

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (wave.current) return;
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    if (
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      CSS.supports("clip-path", 'path(evenodd, "M0 0H1V1Z")')
    ) {
      const frames = inkWave(e.currentTarget.getBoundingClientRect());
      const copy = previousTheme();
      const animation = copy.layer.animate(frames, {
        duration: 1950,
        easing: "cubic-bezier(.34, .12, .65, .96)",
        fill: "forwards",
      });
      wave.current = animation;
      const finish = () => {
        copy.remove();
        wave.current = null;
      };
      animation.finished.then(finish, finish);
    }

    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    window.dispatchEvent(new Event("themechange"));
  };

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-cursor={theme === "dark" ? "Light" : "Dark"}
      className={`group relative flex items-center justify-center rounded-full border border-current/30 ${className}`}
    >
      {/* half-filled circle: rotates on switch */}
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 motion-safe:transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]"
        style={{ transform: `rotate(${theme === "light" ? 180 : 0}deg)` }}
        aria-hidden
      >
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  );
}
