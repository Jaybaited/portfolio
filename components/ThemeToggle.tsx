"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

// Each pixel has an arrival time. Warped ridges let narrow tendrils outrun the main wave.
function inkWave(origin: DOMRect, dark: boolean, apply: () => void, finish: () => void) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 960 / Math.max(innerWidth, innerHeight));
  const width = canvas.width = Math.ceil(innerWidth * scale);
  const height = canvas.height = Math.ceil(innerHeight * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    apply();
    return;
  }
  const cx = (origin.left + origin.width / 2) * scale;
  const cy = (origin.top + origin.height / 2) * scale;
  const radius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  const travel = new Float32Array(width * height);
  const pixels = ctx.createImageData(width, height);
  let last = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (x - cx) / radius;
      const dy = (y - cy) / radius;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const ripple = Math.sin(dx * 31 + Math.cos(dy * 26)) + Math.sin(dy * 46 + dx * 18);
      const angle = Math.atan2(dy, dx) + 0.055 * ripple + 0.105 * Math.sin(distance * 15);
      const branch = 1 - Math.abs(Math.sin(11 * angle + Math.cos(5 * angle)));
      const fork = 1 - Math.abs(Math.sin(22 * angle + 5 * distance + 0.3 * ripple));
      const lead = 0.24 * branch ** 4 + 0.095 * fork ** 3 + 0.025 * ripple;
      const time = distance - Math.min(distance * 0.7, lead);
      travel[y * width + x] = time;
      last = Math.max(last, time);
    }
  }

  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:99;pointer-events:none";
  document.body.append(canvas);
  const start = performance.now();
  let frame = 0;
  let switched = false;
  const paint = (now: number) => {
    const elapsed = now - start;
    // Change the palette while the wave is still moving through the center.
    if (!switched && elapsed >= 1120) {
      switched = true;
      apply();
    }
    const front = (last + 0.05) * (elapsed / 1950);
    const fade = Math.min(1, Math.max(0, (1950 - elapsed) / 420));
    const data = pixels.data;
    for (let i = 0; i < travel.length; i++) {
      const depth = front - travel[i];
      if (depth <= 0) continue;
      const j = i * 4;
      // The tint trails off behind the leading edge, leaving the page readable.
      const rim = Math.max(0, 1 - Math.abs(depth - 0.006) * 165);
      const trail = Math.max(0, 1 - depth / 0.56);
      const shade = dark !== switched ? 10 + rim * 90 : 246 - rim * 86;
      data[j] = shade;
      data[j + 1] = shade;
      data[j + 2] = dark ? shade + 2 : shade - 5;
      data[j + 3] = Math.min(depth * 58000, 68 * trail + 50 * rim) * fade;
    }
    ctx.putImageData(pixels, 0, 0);
    if (elapsed < 1950) frame = requestAnimationFrame(paint);
    else {
      canvas.remove();
      finish();
    }
  };
  frame = requestAnimationFrame(paint);
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const stopWave = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => {
    stopWave.current?.();
    stopWave.current = undefined;
  }, []);

  const theme = useSyncExternalStore(
    (cb) => {
      window.addEventListener("themechange", cb);
      return () => window.removeEventListener("themechange", cb);
    },
    () => (document.documentElement.dataset.theme as Theme) ?? "dark",
    () => null,
  );

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopWave.current) return;
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
      window.dispatchEvent(new Event("themechange"));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    stopWave.current = inkWave(e.currentTarget.getBoundingClientRect(), next === "dark", apply, () => {
      stopWave.current = undefined;
    });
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
