import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import { t } from "@/i18n";

export function Footer() {
  return (
    <footer className="overflow-hidden bg-[#16130F] text-[#F2ECE1]">
      {/* Monumental Wordmark */}
      <div className="relative flex items-center justify-center overflow-hidden border-b border-[#F2ECE1]/12 px-4 py-[clamp(36px,5vw,76px)]">
        <div
          aria-hidden="true"
          className="relative z-1 select-none font-display text-[clamp(42px,12.8vw,200px)] font-extrabold uppercase leading-[0.82] tracking-[-0.045em] text-[#F2ECE1]"
        >
          PERMICONDUIT
        </div>
      </div>

      {/* 4-Column Numbered Mono Directory */}
      <div className="container-page grid gap-10 border-b border-[#F2ECE1]/12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm font-mono text-xs leading-relaxed text-[#ACA79E]">
            La plateforme qui relie les élèves aux meilleurs moniteurs de conduite en Tunisie.{" "}
            {SITE.slogan}
          </p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 border-b border-[#F2ECE1]/25 pb-2 font-mono text-xs text-[#F2ECE1] transition hover:border-[#A88A4E] hover:text-[#A88A4E]"
          >
            <span className="break-all">{SITE.email}</span>
            <ArrowRight className="size-3.5 shrink-0 text-[#A88A4E]" />
          </a>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between border-b border-[#F2ECE1]/12 pb-3 font-mono text-xs uppercase tracking-[0.09em] text-[#A88A4E]">
            <span>PLATEFORME</span>
            <span>04</span>
          </div>
          <ul className="space-y-1">
            {[
              { num: "01", label: t("nav.instructors"), to: "/moniteurs" as const },
              { num: "02", label: t("nav.how"), to: "/comment-ca-marche" as const },
              { num: "03", label: t("nav.about"), to: "/a-propos" as const },
              { num: "04", label: t("nav.contact"), to: "/contact" as const },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="flex min-h-[40px] items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-[#F2ECE1] transition-all hover:translate-x-1 hover:text-[#A88A4E]"
                >
                  <span className="text-[#A88A4E]">{item.num}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between border-b border-[#F2ECE1]/12 pb-3 font-mono text-xs uppercase tracking-[0.09em] text-[#A88A4E]">
            <span>ACCÈS</span>
            <span>03</span>
          </div>
          <ul className="space-y-1">
            <li>
              <Link
                to="/auth"
                className="flex min-h-[40px] items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-[#F2ECE1] transition-all hover:translate-x-1 hover:text-[#A88A4E]"
              >
                <span className="text-[#A88A4E]">01</span>
                <span>{t("nav.login")}</span>
              </Link>
            </li>
            <li>
              <Link
                to="/inscription"
                search={{ type: "moniteur" }}
                className="flex min-h-[40px] items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-[#F2ECE1] transition-all hover:translate-x-1 hover:text-[#A88A4E]"
              >
                <span className="text-[#A88A4E]">02</span>
                <span>{t("cta.partner")}</span>
              </Link>
            </li>
            <li className="flex min-h-[40px] items-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-[#ACA79E]">
              <MapPin className="size-3.5 shrink-0 text-[#A88A4E]" />
              <span>{SITE.country}</span>
            </li>
          </ul>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between border-b border-[#F2ECE1]/12 pb-3 font-mono text-xs uppercase tracking-[0.09em] text-[#A88A4E]">
            <span>RÉSEAUX</span>
            <span>03</span>
          </div>
          <ul className="space-y-1">
            {[
              { num: "01", href: SITE.socials.facebook, label: "Facebook" },
              { num: "02", href: SITE.socials.instagram, label: "Instagram" },
              { num: "03", href: SITE.socials.linkedin, label: "LinkedIn" },
            ].map(({ num, href, label }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex min-h-[40px] items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-[#F2ECE1] transition-all hover:translate-x-1 hover:text-[#A88A4E]"
                >
                  <span className="text-[#A88A4E]">{num}</span>
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="container-page flex flex-col items-center justify-between gap-2 py-6 font-mono text-xs uppercase tracking-[0.08em] text-[#ACA79E] sm:flex-row">
        <p>© {new Date().getFullYear()} PERMICONDUIT · {t("footer.rights")}</p>
        <p>{SITE.slogan}</p>
      </div>
    </footer>
  );
}
