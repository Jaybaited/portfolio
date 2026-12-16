"use client";

import { useRef, useState } from "react";
import { archive, featured, projects, type Project } from "@/lib/content";
import { Reveal } from "./Reveal";
import { Shot } from "./Shot";
import { AppPreview, PhoneCover } from "./AppPreview";

function Status({ status }: { status: Project["status"] }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em]">
      <span className={`h-1.5 w-1.5 rounded-full ${status === "Live" ? "animate-pulse bg-good" : "bg-current opacity-40"}`} />
      {status}
    </span>
  );
}

function ExtLink({ href, label, solid = false }: { href: string; label: string; solid?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-cursor="Open"
      className={`group/l inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
        solid ? "bg-fg text-bg hover:bg-accent hover:text-ink" : "border border-line hover:border-fg"
      }`}
    >
      {label}
      <span className="transition-transform duration-300 group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5">↗</span>
    </a>
  );
}

function Featured() {
  const p = featured;
  const phone = useRef<HTMLButtonElement>(null);
  const [showApp, setShowApp] = useState(false);
  return (
    <article className="group/featured grid grid-cols-1 items-start gap-8 border-y border-line py-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
      <div>
        <div className="relative">
          <a
            href={p.links[0].href}
            target="_blank"
            rel="noreferrer"
            data-cursor="Visit"
            className="block overflow-hidden rounded-[18px] border border-line bg-ink"
          >
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff6a3d]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#b4a7ff]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#8fd3a6]" />
              <span className="ml-3 min-w-0 truncate font-mono text-[10px] text-white/40">{new URL(p.links[0].href).hostname}</span>
            </div>
            {p.image && (
              <Shot image={p.image} sizes="(min-width: 1024px) 60vw, 100vw" />
            )}
          </a>
          <button
            type="button"
            ref={phone}
            aria-label="Preview SignSpeak-SafeCheck on Android"
            aria-haspopup="dialog"
            onClick={() => setShowApp(true)}
            data-cursor="Preview"
            className="absolute right-[5%] bottom-[-3%] w-[21%] rounded-[15%/7%] group-has-[dialog[open]]/featured:opacity-0"
          >
            <PhoneCover />
          </button>
        </div>
        <Reveal delay={300} className="mt-8 flex flex-wrap gap-3 max-sm:gap-2 max-sm:[&>*]:px-3 max-sm:[&>*]:text-[10px] max-sm:[&>*]:tracking-widest">
          <ExtLink {...p.links[0]} solid />
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setShowApp(true)}
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors hover:border-fg"
          >
            <svg aria-hidden width="14" height="18" viewBox="0 0 14 18" fill="none" stroke="currentColor" strokeWidth="1.4">
              <rect x="1.5" y="1" width="11" height="16" rx="2.5" /><path d="M5.5 14.5h3" />
            </svg>
            Preview app
          </button>
        </Reveal>
        {showApp && <AppPreview origin={phone} onClose={() => setShowApp(false)} />}
        {p.research && (
          <Reveal delay={340}>
            <p className="mt-8 border-l border-line pl-4 text-[13px] italic leading-relaxed text-muted">
              <span className="mb-1 block font-mono text-[10px] not-italic uppercase tracking-[0.16em]">Research title</span>
              {p.research}
            </p>
          </Reveal>
        )}
      </div>

      <div className="flex min-w-0 flex-col">
        <Reveal delay={60}>
          <div className="flex flex-wrap items-center gap-3">
            <Status status={p.status} />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              {p.kind} · {p.years}
            </span>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <h3 className="mt-5 text-[clamp(32px,4.4vw,64px)] font-semibold leading-[0.92] tracking-[-0.045em]">
            {p.title}
          </h3>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-muted">{p.role}</p>
        </Reveal>
        <Reveal delay={180}>
          <p className="mt-6 text-lg leading-relaxed">{p.summary}</p>
        </Reveal>
        <Reveal delay={220}>
          <ul className="mt-6 space-y-3 border-t border-line pt-6">
            {p.points.map((pt, i) => (
              <li key={pt} className="flex gap-4 text-[15px] leading-snug">
                <span className="font-mono text-[11px] text-muted">0{i + 1}</span>
                {pt}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={260}>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <li key={s} className="rounded-full bg-faint px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em]">
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </article>
  );
}

/** Placeholder art for projects without a screenshot. */
function TypeArt({ p }: { p: Project }) {
  return (
    <div className="flex aspect-[16/10] flex-col justify-between gap-4 bg-ink p-5 text-paper">
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
        <span>{p.stack.join(" · ")}</span>
        <span>Desktop</span>
      </div>
      <div>
        <p className="font-mono text-[11px] text-white/40">Usage tracking · timekeeping</p>
        <p className="mt-2 text-4xl font-semibold leading-none tracking-tight">{p.title}</p>
      </div>
      <div className="grid grid-cols-8 gap-1" aria-hidden>
        {Array.from({ length: 16 }).map((_, i) => (
          <span key={i} className={`h-5 rounded-sm ${[1, 2, 5, 9, 10, 13].includes(i) ? "bg-white/70" : "bg-white/10"}`} />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({ project, onPreview }: { project: Project; onPreview: () => void }) {
  const { preview, image, title } = project;
  const artwork = image ? (
    <Shot image={image} sizes="(min-width: 768px) 46vw, 100vw" className="w-full" />
  ) : <TypeArt p={project} />;

  return (
    <li className="min-w-0">
      {preview ? (
        <button
          type="button"
          onClick={onPreview}
          aria-label={`${preview.type === "game" ? "Play demo" : "Preview site"} – ${title}`}
          aria-haspopup="dialog"
          className="group relative flex aspect-[16/10] w-full items-center overflow-hidden rounded-2xl border border-line bg-ink"
        >
          {artwork}
          <span className="absolute inset-x-0 bottom-0 flex justify-end bg-linear-to-t from-black/60 to-transparent p-4 pt-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink transition-colors group-hover:bg-[#ff8056]">
              {preview.type === "game" ? "▶  Play demo" : "Preview site ↗"}
            </span>
          </span>
        </button>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line">{artwork}</div>
      )}
      <div className="mb-3 mt-6 flex flex-wrap items-center gap-3">
        <Status status={project.status} />
        <span className="text-sm text-muted">{project.kind} {project.years}</span>
      </div>
      <h3 className="text-3xl font-semibold leading-tight tracking-tight lg:text-4xl">{title}</h3>
      <p className="mt-3 max-w-[60ch] leading-relaxed text-fg/80">{project.summary}</p>
      <details className="mt-4 border-t border-line">
        <summary className="w-fit py-3 text-sm font-medium">My role &amp; tools</summary>
        <p className="font-medium">{project.role}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
          {project.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
        {project.research && <p className="mt-4 text-sm italic text-muted">{project.research}</p>}
        <p className="mt-4 font-mono text-xs leading-relaxed">{project.stack.join(" · ")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {preview && <ExtLink href={preview.url} label="Open in new tab" />}
          {project.links.map((link) => <ExtLink key={link.href} {...link} />)}
        </div>
      </details>
    </li>
  );
}

export function Projects() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Project | null>(null);
  const [connecting, setConnecting] = useState(false);

  return (
    <section id="work" className="flip relative py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal>
          <h2 className="mb-10 text-[clamp(44px,7vw,112px)] font-semibold leading-none tracking-[-0.05em]">
            Selected <span className="font-serif font-normal italic tracking-normal text-accent">work</span>
          </h2>
        </Reveal>

        <Featured />
        <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              onPreview={() => {
                setConnecting(project.preview?.type === "site");
                setActive(project);
                dialog.current?.showModal();
              }}
            />
          ))}
        </ul>

        <div className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-[1fr_2fr]">
          <Reveal>
            <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-muted">Archive · school systems</h3>
            <p className="mt-3 max-w-xs text-sm text-muted">Earlier C# and JavaScript projects from my third year at STI. Source code on GitHub.</p>
          </Reveal>
          <ul>
            {archive.map((a, i) => (
              <Reveal as="li" key={a.href} delay={i * 50}>
                <a
                  href={a.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Code"
                  className="group flex items-baseline justify-between gap-4 border-b border-line py-4"
                >
                  <span className="min-w-0 break-words text-lg font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2">
                    {a.title}
                  </span>
                  <span className="flex shrink-0 items-baseline gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <span className="hidden sm:inline">{a.note}</span>
                    <span>{a.stack}</span>
                    <span aria-hidden>↗</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-label={active?.title}
        onClose={() => setActive(null)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="m-auto h-dvh max-h-none w-screen max-w-none overflow-hidden bg-bg text-fg md:h-[90dvh] md:w-[94vw] md:max-w-[1500px] md:rounded-2xl"
      >
        {active?.preview && (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-line px-3 py-2 text-sm sm:px-5">
              <h3 className="mr-auto truncate font-semibold">{active.title}</h3>
              <a href={active.preview.url} target="_blank" rel="noreferrer" className="shrink-0 py-3 hover:underline">
                New tab ↗
              </a>
              <button type="button" onClick={() => dialog.current?.close()} className="shrink-0 rounded-full bg-fg px-4 py-3 text-bg">Close</button>
            </div>
            <div className="relative min-h-0 flex-1">
              <iframe
                src={active.preview.url}
                title={active.title}
                allowFullScreen
                referrerPolicy="no-referrer"
                onLoad={() => setConnecting(false)}
                className="h-full w-full bg-white"
              />
              {connecting && (
                <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-bg px-6">
                  {active.image && <Shot image={active.image} sizes="(max-width: 600px) 90vw, 512px" className="w-full max-w-lg rounded-xl border border-line shadow-xl" />}
                  <p className="flex items-center gap-3 text-sm">
                    <span aria-hidden className="size-2 rounded-full bg-accent motion-safe:animate-pulse" />
                    Connecting to {active.title}…
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
