"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { skills } from "@/lib/content";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { createKeySound } from "./keySound";
import type { createKeyboard } from "./keyboardModel";
import styles from "./SkillsKeyboard.module.css";

/** Each skill group gets a keycap colourway. */
type Colorway = { name: string; top: string; text: string };
const COLORWAYS: Record<string, Colorway> = {
  Language: { name: "Languages", top: "#ff8054", text: "#1a0a03" },
  Framework: { name: "Frameworks", top: "#b4a7ff", text: "#140f33" },
  Mobile: { name: "Mobile", top: "#8fd3a6", text: "#0a1c11" },
  Database: { name: "Databases", top: "#7cc6fe", text: "#06182a" },
  ML: { name: "Vision & hardware", top: "#ffd166", text: "#241a00" },
  Tools: { name: "Tools", top: "#424854", text: "#f3f1ec" },
  Design: { name: "Design", top: "#ff8fa3", text: "#2b0710" },
  IT: { name: "IT", top: "#efe9dc", text: "#151412" },
};

function groupOf(group: string) {
  return group === "Hardware" ? "ML" : group;
}

const shortcuts = "123456QWERTYASDFGHZXCVBN";
const keys = skills.map((skill, i) => {
  const { top, text } = COLORWAYS[groupOf(skill.group)];
  return { ...skill, shortcut: shortcuts[i], top, text };
});

export function SkillsKeyboard() {
  const reduced = useReducedMotion();
  const [stage, nearby] = useInView<HTMLDivElement>({ threshold: 0, rootMargin: "900px 0px" });
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const model = useRef<ReturnType<typeof createKeyboard>>(undefined);
  const [ready, setReady] = useState(false);
  const sound = useRef<ReturnType<typeof createKeySound>>(undefined);
  const [soundOn, setSoundOn] = useState(true);
  const [pressed, setPressed] = useState<number[]>([]);
  const [selected, setSelected] = useState(keys[0]);
  const [group, setGroup] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const lit = highlight ?? group;
  const color = COLORWAYS[groupOf(selected.group)];

  useEffect(() => {
    if (!nearby) return;
    let disposed = false;
    import("./keyboardModel").then(({ createKeyboard }) => {
      if (disposed || !canvas.current || !controls.current) return;
      model.current = createKeyboard(canvas.current, controls.current, keys);
      setReady(!!model.current);
    }).catch(() => setReady(false));
    return () => {
      disposed = true;
      model.current?.dispose();
    };
  }, [nearby]);

  useEffect(() => {
    if (ready) model.current?.update(keys.indexOf(selected));
  }, [ready, selected, lit, pressed]);

  useEffect(() => {
    const el = stage.current;
    if (!el || !nearby) return;
    const panel = el.parentElement!;
    const board = el.firstElementChild as HTMLElement;
    let progress = 0;
    let frame = 0;
    const place = () => {
      frame = 0;
      const bounds = panel.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight * 1.7) return;
      const box = el.getBoundingClientRect();
      const wide = window.innerWidth >= 1024;
      const travel = innerHeight * (wide ? 0.62 : 0.32);
      const end = Math.max(70, (innerHeight + 62 - bounds.height) / 2);
      const amount = reduced ? 0 : Math.min(1, Math.max(0, (bounds.top - end) / travel));
      progress = amount * amount * (3 - 2 * amount);
      const dx = (innerWidth / 2 - box.left - box.width / 2) * progress;
      const zoom = wide ? Math.min(1.28, innerHeight * 0.89 / box.height) : 1.07;
      board.style.setProperty("transform", `translate(${dx}px, ${-travel * amount}px) scale(${1 + progress * (zoom - 1)})`);
      panel.style.setProperty("--copy", String(Math.max(0, 1 - progress * 2.15)));
      model.current?.pose(progress, 0, 0, reduced);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    const tilt = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced) return;
      const rect = board.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      model.current?.pose(progress, x, y, false);
    };
    const reset = () => model.current?.pose(progress, 0, 0, reduced);
    place();
    board.addEventListener("pointermove", tilt);
    board.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      board.removeEventListener("pointermove", tilt);
      board.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [nearby, ready, reduced, stage]);

  useEffect(() => () => {
    void sound.current?.close();
    sound.current = undefined;
  }, []);

  const press = useCallback((index: number) => {
    if (soundOn && typeof AudioContext !== "undefined") {
      try {
        sound.current ??= createKeySound();
        sound.current.play();
      } catch {
        // Audio can be blocked by browser policy. Keep the keys usable.
        setSoundOn(false);
      }
    }
    setSelected(keys[index]);
    setGroup((value) => value === groupOf(keys[index].group) ? value : null);
    setHighlight(null);
    setPressed((held) => held.includes(index) ? held : [...held, index]);
  }, [soundOn]);

  function release(index: number) {
    setPressed((held) => held.includes(index) ? held.filter((i) => i !== index) : held);
  }

  useEffect(() => {
    if (!nearby) return;
    const keyIndex = (event: KeyboardEvent) => {
      const code = event.code.replace(/^(Key|Digit|Numpad)/, "");
      return code.length === 1 ? shortcuts.indexOf(code) : -1;
    };
    const down = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable], dialog, [role=dialog]")) return;
      const index = keyIndex(event);
      const rect = canvas.current?.getBoundingClientRect();
      if (index < 0 || !rect || rect.bottom < 100 || rect.top > innerHeight - 60) return;
      if (document.querySelector("dialog[open], [aria-modal=true], [aria-controls=mobile-menu][aria-expanded=true]")) return;
      press(index);
    };
    const up = (event: KeyboardEvent) => {
      const index = keyIndex(event);
      if (index >= 0) release(index);
    };
    const clear = () => setPressed([]);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [nearby, press]);

  return (
    <section className={styles.section} aria-labelledby="stack-title">
      <div id="skills" className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-5 px-5 md:px-10 lg:grid-cols-[1fr_1.45fr] lg:gap-x-12">
        <div className={styles.copy}>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
              <span className="text-accent">02</span> / Skills
            </p>
            <button
              type="button"
              aria-label="Keyboard sound"
              aria-pressed={soundOn}
              onClick={() => setSoundOn(!soundOn)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm transition-colors hover:bg-faint"
            >
              <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2 8h3l5-4v12l-5-4H2z" />
                <path d={soundOn ? "M13 7q3 3 0 6M15.5 4.5q5 5.5 0 11" : "M13 8l5 5m0-5-5 5"} />
              </svg>
              Sound {soundOn ? "on" : "off"}
            </button>
          </div>
          <h2 id="stack-title" className="mt-5 text-[clamp(48px,6vw,88px)] font-semibold leading-none tracking-[-0.045em]">
            My <span className="font-serif font-normal italic tracking-normal text-accent">stack</span>
          </h2>
          <p className="mt-4 max-w-sm text-muted">Tap a key or press the small letter or number on your keyboard.</p>
        </div>
        <div ref={stage} className={styles.stage}>
          <div className={styles.board} data-ready={ready}>
            <canvas ref={canvas} aria-hidden />
            <div ref={controls} className={styles.keys}>
              {keys.map((key, i) => {
                const select = () => {
                  setSelected(key);
                  if (group !== groupOf(key.group)) setGroup(null);
                };
                return (
                  <button
                    key={key.name}
                    type="button"
                    style={{ backgroundColor: key.top, color: key.text }}
                    aria-keyshortcuts={key.shortcut}
                    aria-label={`${key.name}. Press ${key.shortcut}. ${key.note}`}
                    aria-pressed={selected === key}
                    data-down={pressed.includes(i)}
                    data-dimmed={!!lit && lit !== groupOf(key.group)}
                    onPointerMove={(event) => {
                      if (event.pointerType === "mouse" && selected !== key && !group && !pressed.length) select();
                    }}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      press(i);
                    }}
                    onLostPointerCapture={() => release(i)}
                    onFocus={select}
                    onClick={(event) => {
                      // A pointer click shouldn't leave a focus ring when typing resumes.
                      if (event.detail > 0) event.currentTarget.blur();
                      select();
                    }}
                    onKeyDown={(event) => {
                      if (!event.repeat && (event.key === "Enter" || event.key === " ")) press(i);
                    }}
                    onKeyUp={(event) => {
                      if (event.key === "Enter" || event.key === " ") release(i);
                    }}
                    onBlur={() => release(i)}
                  >
                    <small>{key.shortcut}</small>
                    {key.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={styles.copy}>
          <div className="min-h-40 border-t border-line pt-5" aria-live="polite" aria-atomic="true">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted">
              <span className="size-3 rounded-sm" style={{ background: color.top }} />
              {color.name}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{selected.name}</p>
            <p className="mt-2 max-w-md text-muted">{selected.note}</p>
          </div>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Highlight a skill group">
            {Object.entries(COLORWAYS).map(([id, category]) => (
              <li key={id}>
                <button
                  type="button"
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") setHighlight(id); }}
                  onPointerLeave={() => setHighlight(null)}
                  onClick={() => {
                    setHighlight(null);
                    setGroup(group === id ? null : id);
                    if (group !== id) {
                      const first = keys.find((skill) => groupOf(skill.group) === id);
                      if (first) setSelected(first);
                    }
                  }}
                  aria-pressed={group === id}
                  className="flex min-h-11 items-center gap-2 rounded-full border border-line px-3 text-sm transition-colors hover:border-fg/50 aria-pressed:border-fg aria-pressed:bg-faint"
                >
                  <span className="size-3 rounded-sm ring-1 ring-fg/20" style={{ background: category.top }} />
                  {category.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
