"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { awsCertificates, certificates } from "@/lib/internship";
import { Reveal } from "./Reveal";

const collections = [
  { label: "AWS training", items: awsCertificates },
  { label: "Other credentials", items: certificates },
];

export function Certificates() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [collection, setCollection] = useState(collections[0]);
  const [index, setIndex] = useState(0);
  const { items } = collection;
  const selected = items[index];

  function move(step: number) {
    setIndex((current) => (current + step + items.length) % items.length);
  }

  function navigate(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  const arrows = (
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" aria-label="Previous credential" onClick={() => move(-1)}
        className="size-11 rounded-full border border-current/25 text-xl transition-colors hover:border-current">←</button>
      <span className="min-w-14 text-center font-mono text-xs tabular-nums">
        {index + 1} / {items.length}
      </span>
      <button type="button" aria-label="Next credential" onClick={() => move(1)}
        className="size-11 rounded-full border border-current/25 text-xl transition-colors hover:border-current">→</button>
    </div>
  );

  return (
    <section id="achievements" className="py-20 md:py-28" onKeyDown={navigate}>
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
            <span className="text-accent">04</span> / Achievements
          </p>
          <h2 className="mt-5 text-[clamp(40px,6vw,96px)] font-semibold leading-[0.95] tracking-[-0.045em]">
            Certificates <span className="font-serif font-normal italic tracking-normal text-accent">&amp;</span> awards
          </h2>
        </Reveal>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1 rounded-full bg-faint p-1" role="group" aria-label="Credential collection">
            {collections.map((group) => (
              <button
                type="button"
                key={group.label}
                aria-pressed={collection === group}
                onClick={() => {
                  if (collection === group) return;
                  setCollection(group);
                  setIndex(0);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-xs font-medium transition-colors hover:bg-faint aria-pressed:bg-fg aria-pressed:text-bg sm:px-5 sm:text-sm"
              >
                {group.label}
                <span className="font-mono text-xs opacity-75">{group.items.length}</span>
              </button>
            ))}
          </div>
          <div className="hidden md:block">{arrows}</div>
        </div>

        <article className="mt-6 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr] lg:gap-10">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => viewer.current?.showModal()}
              aria-label={`Enlarge ${selected.title}`}
              aria-haspopup="dialog"
              className="group relative flex aspect-[1.46] w-full items-center justify-center overflow-hidden rounded-3xl border border-line bg-faint p-[5%]"
            >
              <span aria-hidden className="absolute inset-0 opacity-35 [background-image:radial-gradient(var(--muted)_0.8px,transparent_0.8px)] [background-size:14px_14px]" />
              <Image
                key={selected.image}
                src={selected.image}
                width={selected.w}
                height={selected.h}
                sizes="(min-width: 1024px) 48vw, 92vw"
                alt={selected.title}
                className="relative h-full w-auto rounded-sm object-contain shadow-[0_16px_35px_-12px_#0006,0_2px_5px_#0002] motion-safe:animate-[popin_320ms_ease-out] motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]"
              />
              <span aria-hidden className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full border border-line bg-bg text-xl shadow-sm transition-colors group-hover:bg-fg group-hover:text-bg sm:right-5 sm:bottom-5 sm:size-12">⤢</span>
            </button>
            <div className="mt-4 flex justify-center md:hidden">{arrows}</div>
            <div aria-live="polite" aria-atomic="true" className="mt-5">
              <p className="font-mono text-xs uppercase tracking-wider text-muted">{selected.issuer}</p>
              <h3 className="mt-2 text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{selected.title}</h3>
              <p className="mt-2 text-sm text-muted">
                {selected.date}{selected.note && ` · ${selected.note}`}
              </p>
              {selected === awsCertificates[0] && (
                <a href="https://www.credly.com/go/hhmC2CuV" target="_blank" rel="noreferrer" className="u-link mt-3 inline-block text-sm font-medium">
                  Verify badge on Credly ↗
                </a>
              )}
            </div>
          </div>
          <ul className="grid gap-1" aria-label={collection.label}>
            {items.map((item, i) => (
              <li key={item.image}>
                <button
                  type="button"
                  aria-pressed={index === i}
                  onClick={() => {
                    setIndex(i);
                    if (window.matchMedia("(max-width: 1023px)").matches) viewer.current?.showModal();
                  }}
                  className="group flex min-h-12 w-full items-center gap-4 rounded-xl border border-transparent px-4 py-2 text-left transition-colors hover:bg-faint aria-pressed:border-line aria-pressed:bg-fg aria-pressed:text-bg"
                >
                  {collection.items === certificates ? (
                    <Image src={item.image} alt="" width={item.w} height={item.h} sizes="64px" className="h-16 w-16 shrink-0 object-contain" />
                  ) : (
                    <span aria-hidden className="font-mono text-xs opacity-70">{String(i + 1).padStart(2, "0")}</span>
                  )}
                  <span className="grow text-[15px] font-medium leading-snug md:text-base">
                    {item.title.replace(/^Introduction to /, "").replace("AWS Academy Graduate – ", "")}
                  </span>
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent opacity-0 group-aria-pressed:opacity-100" />
                </button>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <dialog
        ref={viewer}
        aria-label={selected.title}
        onClick={(event) => { if (event.target === event.currentTarget) viewer.current?.close(); }}
        className="m-auto w-[96vw] max-w-5xl bg-transparent p-2 text-white [--fg:white]"
      >
        <figure>
          <figcaption className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-medium" aria-live="polite">{selected.title}</p>
            <button type="button" onClick={() => viewer.current?.close()} className="rounded-full border border-white/50 px-4 py-3 text-sm">Close</button>
          </figcaption>
          <Image
            key={selected.image}
            src={selected.image}
            alt={selected.title}
            width={selected.w}
            height={selected.h}
            unoptimized
            className="mx-auto max-h-[70dvh] w-auto rounded-lg object-contain"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-white/80">{selected.issuer} · {selected.date}</p>
            {arrows}
          </div>
        </figure>
      </dialog>
    </section>
  );
}
