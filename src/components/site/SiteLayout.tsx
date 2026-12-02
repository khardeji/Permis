import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2ECE1] text-[#16130F]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHero({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-[#16130F]/12 bg-[#F2ECE1]">
      <div className="container-page relative py-16 md:py-22">
        {eyebrow && <span className="kao-eyebrow">[ {eyebrow} ]</span>}
        <h1 className="max-w-4xl font-display text-[clamp(34px,6vw,78px)] font-extrabold uppercase leading-[0.94] tracking-[-0.035em] text-[#16130F]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#54504A] sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
