import { profile, projects, skills } from "@/lib/content";
import { awsCertificates, certificates } from "@/lib/internship";
import { DotGrid } from "./DotGrid";
import { ProfileCard } from "./ProfileCard";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <DotGrid className="text-fg opacity-65" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-8 px-5 pb-12 pt-28 md:min-h-svh md:grid-cols-[1.3fr_1fr] md:px-10 md:pb-16">
        <div className="relative z-10">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] sm:gap-3 sm:text-xs sm:tracking-[0.18em]">
            <span className="size-2 rounded-full bg-good ring-4 ring-good/15" />
            Open to work
            <span className="h-px w-8 bg-fg/30" aria-hidden />
            <span className="text-muted">Muntinlupa, PH</span>
          </p>
          <h1 className="mt-7 text-[clamp(72px,24vw,148px)] font-semibold uppercase leading-[0.85] tracking-[-0.065em] md:text-[clamp(88px,12.8vw,172px)]">
            <span className="block">{profile.firstName}</span>
            {profile.lastName}<span className="text-accent" aria-hidden>.</span>
          </h1>
          <p className="mt-6 font-serif text-[clamp(34px,3.6vw,56px)] italic leading-none tracking-tight">{profile.role}</p>
          <p className="mt-4 max-w-[49ch] text-[17px] leading-relaxed text-fg/75 lg:text-lg">{profile.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-2 sm:gap-3">
            <a href="#work" className="inline-flex items-center gap-2 rounded-full sm:gap-4 bg-fg px-3.5 py-3.5 text-sm font-medium text-bg transition-colors hover:bg-accent hover:text-ink sm:px-7">
              View projects <span aria-hidden>↓</span>
            </a>
            <a href="#contact" className="inline-flex items-center gap-2 rounded-full sm:gap-4 border border-fg/30 px-3.5 py-3.5 text-sm font-medium transition-colors hover:border-fg sm:px-7">
              Get in touch <span aria-hidden>→</span>
            </a>
          </div>
          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3 border-t border-line pt-4">
            {[
              { href: "#work", label: "Projects", count: projects.length + 1 },
              { href: "#skills", label: "Skills", count: skills.length },
              { href: "#achievements", label: "Credentials", count: certificates.length + awsCertificates.length },
            ].map(({ href, label, count }) => (
              <a key={href} href={href} className="group w-fit">
                <span className="block text-2xl font-semibold tracking-tight transition-colors group-hover:text-accent">{count}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider sm:text-[11px] sm:tracking-widest text-muted">{label}</span>
              </a>
            ))}
          </div>
        </div>
        <ProfileCard />
      </div>
    </section>
  );
}
