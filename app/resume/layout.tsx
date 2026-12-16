"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="flex min-h-dvh flex-col bg-faint">
      <header className="sticky top-0 z-10 border-b border-line bg-bg">
        <nav aria-label="Résumé" className="mx-auto grid max-w-[1500px] grid-cols-2 items-center gap-2 px-4 py-3 text-sm font-medium sm:grid-cols-[1fr_auto_1fr] sm:px-8">
          <Link href="/#about" className="flex min-h-11 items-center gap-2 justify-self-start hover:text-accent">
            <span aria-hidden>←</span> Portfolio
          </Link>
          <div className="col-span-2 row-start-2 flex justify-self-center rounded-full bg-faint p-1 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            {["/resume", "/resume/web"].map((href, index) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                aria-current={path === href ? "page" : undefined}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 transition-colors hover:bg-faint aria-[current=page]:bg-fg aria-[current=page]:text-bg sm:px-5"
              >
                <svg aria-hidden width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round">
                  <path d={index === 0 ? "M10 1 18 5.5v9L10 19l-8-4.5v-9L10 1ZM2 5.5l8 4.6 8-4.6M10 10v9" : "M3 2h14v16H3zM6 6h8M6 10h8M6 14h5"} />
                </svg>
                {index === 0 ? "3D preview" : "Web mode"}
              </Link>
            ))}
          </div>
          <a href="/resume.pdf" download="Ciejay-Fortu-Resume.pdf" className="inline-flex min-h-11 items-center gap-2 justify-self-end rounded-full border border-line px-4 transition-colors hover:border-fg">
            Download PDF <span aria-hidden>↓</span>
          </a>
        </nav>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
