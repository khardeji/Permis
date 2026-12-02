import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowRight, BadgeCheck, CalendarCheck, CheckCircle2, MapPin, MessageCircle, Quote, Search,
  ShieldCheck, Star, Wallet, Users,
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SiteLayout } from "@/components/site/SiteLayout";
import { HeroLightRays } from "@/components/site/HeroLightRays";
import { InstructorCard } from "@/components/site/InstructorCard";
import { HowSteps } from "@/components/site/HowSteps";
import { Faq } from "@/components/site/Faq";
import { SectionHeading } from "@/components/site/SectionHeading";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { SiteReviewForm } from "@/components/site/ReviewWidgets";
import {
  instructorsQuery,
  publicGalleryQuery,
  publicStatsQuery,
  siteReviewsQuery,
} from "@/lib/public-queries";
import { CITIES } from "@/lib/site";
import { t } from "@/i18n";
import heroImg from "@/assets/hero-driving.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PermiConduit — Trouvez votre moniteur de conduite en Tunisie" },
      { name: "description", content: "Trouvez votre moniteur, avancez vers votre permis. Profils vérifiés, demande d'inscription en ligne, suivi des séances et des paiements." },
      { property: "og:title", content: "PermiConduit — Votre permis commence ici." },
      { property: "og:description", content: "Trouvez votre moniteur de conduite, demandez votre inscription et suivez séances et paiements en ligne." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.permiconduit.tn/" },
      { property: "og:image", content: "https://www.permiconduit.tn/og-image.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "PermiConduit — Votre permis commence ici." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://www.permiconduit.tn/og-image.png" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(instructorsQuery()),
      context.queryClient.ensureQueryData(publicStatsQuery()),
      context.queryClient.ensureQueryData(publicGalleryQuery()),
      context.queryClient.ensureQueryData(siteReviewsQuery()),
    ]);
  },
  component: Home,
});

const BENEFITS = [
  { Icon: BadgeCheck, title: "Moniteurs vérifiés", text: "Chaque partenaire est validé par notre équipe avant d'être visible." },
  { Icon: CalendarCheck, title: "Planning en ligne", text: "Vos prochaines séances, horaires et durées toujours à portée de main." },
  { Icon: Wallet, title: "Paiements transparents", text: "Total payé, reste à payer et historique daté de chaque versement." },
  { Icon: MessageCircle, title: "Contact direct", text: "Appelez ou écrivez sur WhatsApp à votre moniteur en un clic." },
  { Icon: ShieldCheck, title: "Données protégées", text: "Chacun n'accède qu'à ses propres informations, en toute sécurité." },
  { Icon: Users, title: "Pour élèves et moniteurs", text: "Un espace dédié et simple pour chacun, sur mobile comme sur ordinateur." },
];

function Home() {
  const { data: instructors } = useSuspenseQuery(instructorsQuery());
  const { data: stats } = useSuspenseQuery(publicStatsQuery());
  const { data: gallery } = useSuspenseQuery(publicGalleryQuery());
  const { data: siteReviews } = useSuspenseQuery(siteReviewsQuery());
  const navigate = useNavigate();
  const [city, setCity] = useState<string>("all");

  // CADENZA / Arpeggio high-performance rAF scroll progress for the shrinking hero runway
  const [scrollY, setScrollY] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    setReducedMotion(Boolean(mq?.matches));

    let rafId: number | null = null;
    const updateScroll = () => {
      setScrollY(window.scrollY);
      rafId = null;
    };
    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const cities = [...new Set([...CITIES, ...instructors.map((i) => i.city).filter(Boolean)])].sort();

  // Scroll phase calculations (ported from CADENZA / Arpeggio hero runway)
  const heroProgress = reducedMotion ? 0 : Math.min(1, Math.max(0, scrollY / 420));
  const contentFade = Math.max(0, 1 - heroProgress * 2.1);
  const contentLift = -heroProgress * 46;
  const centerDotOpacity =
    !reducedMotion && scrollY > 140 && scrollY < 760
      ? Math.min(1, Math.max(0, (scrollY - 140) / 140), Math.max(0, (760 - scrollY) / 160))
      : 0;

  return (
    <SiteLayout>
      {/* 1. HERO — CADENZA / ARPEGGIO SCROLL-DRIVEN SHRINKING STAGE */}
      <section className="cadenza-hero-runway">
        <div className="cadenza-hero-stage">
          {/* Animated Volumetric WebGL Light Rays (ported from ArpeggioLightRays) */}
          <HeroLightRays opacity={0.68} speed={1.0} intensity={35} density={25} reach={40} origin={78} />

          {/* 4-Column Subtle '+' Crosshair Grid Overlay */}
          <div
            className="cadenza-crosshairs-overlay"
            aria-hidden="true"
            style={{ opacity: Math.max(0, 1 - heroProgress * 2) }}
          >
            {[0, 1, 2, 3].map((col) => (
              <div key={col} className="cadenza-crosshair-col">
                <span>+</span>
                <span>+</span>
                <span>+</span>
                <span>+</span>
              </div>
            ))}
          </div>

          {/* Full-Bleed Hero Card that smoothly shrinks & rounds on scroll */}
          <div
            className="cadenza-hero-card"
            style={{
              width: heroProgress === 0 ? "100%" : `calc(100% - ${heroProgress * 34}%)`,
              maxWidth: heroProgress === 0 ? "100%" : `calc(100% - ${heroProgress * 34}%)`,
              height: heroProgress === 0 ? "100%" : `calc(100% - ${heroProgress * 40}%)`,
              borderRadius: `${heroProgress * 26}px`,
              marginTop: `${heroProgress * 38}px`,
              border: heroProgress > 0.02 ? "1px solid rgba(242, 236, 225, 0.14)" : "none",
            }}
          >
            {/* Full-bleed driving background with subtle scroll parallax zoom */}
            <img
              src={heroImg}
              alt="Une élève au volant avec son moniteur de conduite à Tunis"
              width={1600}
              height={1104}
              className="pointer-events-none absolute inset-0 z-0 size-full object-cover object-center transition-transform duration-150 ease-out"
              style={{
                transform: `scale(${1.02 + heroProgress * 0.08})`,
              }}
            />
            <div className="cadenza-hero-vignette" />

            {/* Top Split Row: Left Headline + Search & Right Editorial Motif */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between gap-8 lg:flex-row lg:items-start">
              {/* Left Column: Headline, Scope Motif, City Search & CTAs */}
              <div
                className="max-w-[650px] transition-opacity duration-150"
                style={{
                  opacity: contentFade,
                  transform: `translateY(${contentLift}px)`,
                  pointerEvents: contentFade > 0.15 ? "auto" : "none",
                }}
              >
                <h1 className="font-display text-[clamp(2.1rem,4.3vw,3.9rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#F2ECE1]">
                  Trouvez votre moniteur,{" "}
                  <span className="text-[#DFC07A]">avancez vers votre permis.</span>
                </h1>

                <div className="mt-4 flex items-center gap-3">
                  <span className="cadenza-scope-ring" aria-hidden="true" />
                  <p className="text-sm font-normal leading-snug text-[#F2ECE1]/85 sm:text-base">
                    Moniteurs partenaires vérifiés près de chez vous — séances et paiements en ligne.
                  </p>
                </div>

                {/* Live City Search Form */}
                <form
                  className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
                  onSubmit={(e) => {
                    e.preventDefault();
                    navigate({ to: "/moniteurs", search: city === "all" ? {} : { ville: city } });
                  }}
                >
                  <div className="flex min-h-[50px] flex-1 items-center gap-2 border border-[#F2ECE1]/25 bg-[#16130F]/75 px-3.5 backdrop-blur-md">
                    <MapPin className="size-4 shrink-0 text-[#A88A4E]" />
                    <Select value={city} onValueChange={setCity}>
                      <SelectTrigger
                        className="h-11 border-0 bg-transparent font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F2ECE1] shadow-none focus:ring-0 [&_svg]:text-[#A88A4E]"
                        aria-label="Ville"
                      >
                        <SelectValue placeholder="Votre ville" />
                      </SelectTrigger>
                      <SelectContent className="border-[#16130F]/20 bg-[#FAF6EE] text-[#16130F]">
                        <SelectItem value="all">Toutes les villes</SelectItem>
                        {cities.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 border border-[#A88A4E] bg-[#A88A4E] px-6 font-mono text-xs font-bold uppercase tracking-[0.09em] text-[#16130F] transition hover:border-[#F2ECE1] hover:bg-[#F2ECE1]"
                  >
                    <Search className="size-4" />
                    {t("cta.find")}
                  </button>
                </form>

                {/* Secondary Partner CTA + Trust Checkmarks */}
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    to="/inscription"
                    search={{ type: "moniteur" }}
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#F2ECE1]/30 bg-[#16130F]/45 px-4 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F2ECE1] backdrop-blur-sm transition hover:border-[#A88A4E] hover:bg-[#A88A4E] hover:text-[#16130F]"
                  >
                    {t("cta.partner")}
                    <ArrowRight className="size-3.5" />
                  </Link>

                  <ul className="flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.07em] text-[#F2ECE1]/80">
                    {["Inscription gratuite", "Moniteurs vérifiés", "Suivi en temps réel"].map((x) => (
                      <li key={x} className="flex items-center gap-1.5">
                        <CheckCircle2 className="size-3.5 text-[#A88A4E]" /> {x}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Column: CADENZA Editorial Italic Signature + Live Rating */}
              <div
                className="flex shrink-0 flex-row items-center justify-between gap-4 transition-opacity duration-150 lg:flex-col lg:items-end lg:text-right"
                style={{
                  opacity: contentFade,
                  transform: `translateY(${contentLift}px)`,
                }}
              >
                <div className="flex flex-col items-start lg:items-end">
                  <span className="cadenza-agency-dot" aria-hidden="true">
                    •
                  </span>
                  <div className="cadenza-agency-serif text-[clamp(1.35rem,2.4vw,2.25rem)]">
                    <span className="block">Votre permis</span>
                    <span className="block">commence ici—</span>
                  </div>
                </div>

                {stats.reviews_count > 0 && stats.avg_rating !== null && (
                  <div className="border border-[#A88A4E]/45 bg-[#16130F]/75 px-4 py-3 text-left backdrop-blur-md">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`size-3.5 ${
                            i < Math.round(stats.avg_rating!)
                              ? "fill-[#A88A4E] text-[#A88A4E]"
                              : "text-[#F2ECE1]/25"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F2ECE1]">
                      {stats.avg_rating.toFixed(1)}/5 · {stats.reviews_count} avis
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Giant Bottom Monumental Wordmark (CADENZA / Arpeggio signature scroll scale) */}
            <div
              className="pointer-events-none relative z-10 mx-auto mt-auto flex w-full max-w-[1380px] items-end justify-center pt-4"
              aria-hidden="true"
              style={{
                opacity: heroProgress < 0.85 ? Math.max(0, 1 - heroProgress * 1.18) : 0,
                transform: `scale(${1 - heroProgress * 0.62}) translateY(${-heroProgress * 165}px)`,
                transformOrigin: "center bottom",
              }}
            >
              <div className="cadenza-giant-wordmark inline-flex items-start text-[clamp(2.8rem,11.2vw,10.5rem)]">
                <span>PERMICONDUIT</span>
                <span className="ml-1 mt-[0.08em] text-[0.22em] font-semibold leading-none text-[#DFC07A]">
                  ®
                </span>
              </div>
            </div>
          </div>

          {/* Central Glowing Brass Dot revealed in the obsidian stage as hero shrinks */}
          <div
            className="cadenza-glowing-dot"
            aria-hidden="true"
            style={{
              opacity: centerDotOpacity,
              transform: `translate(-50%, 0) scale(${0.8 + centerDotOpacity * 0.4})`,
            }}
          />
        </div>
      </section>

      {/* 2. STATS DYNAMIQUES (OVELLE Obsidian Metrics Band with Brass Figures) */}
      <section className="border-y border-[#F2ECE1]/12 bg-[#16130F] text-[#F2ECE1]">
        <div className="container-page grid grid-cols-2 divide-y divide-[#F2ECE1]/10 py-10 md:grid-cols-4 md:divide-x md:divide-y-0">
          {[
            [
              String(stats.instructors_count),
              stats.instructors_count > 1 ? "moniteurs partenaires" : "moniteur partenaire",
            ],
            [
              String(stats.students_count),
              stats.students_count > 1 ? "élèves accompagnés" : "élève accompagné",
            ],
            [
              String(stats.cities_count),
              stats.cities_count > 1 ? "villes couvertes" : "ville couverte",
            ],
            [
              stats.avg_rating !== null ? `${stats.avg_rating.toFixed(1)}/5` : "—",
              stats.reviews_count > 0
                ? `${stats.reviews_count} avis publié${stats.reviews_count > 1 ? "s" : ""}`
                : "avis vérifiés",
            ],
          ].map(([n, l]) => (
            <div key={l} className="px-4 py-4 text-center md:py-2">
              <p className="font-display text-4xl font-extrabold leading-none tabular-nums tracking-[-0.03em] text-[#A88A4E] sm:text-5xl">
                {n}
              </p>
              <p className="mt-2.5 font-mono text-xs uppercase tracking-[0.09em] text-[#ACA79E]">
                {l}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. BENEFITS */}
      <section className="border-b border-[#16130F]/12 bg-[#F2ECE1] py-20 md:py-24">
        <div className="container-page">
          <SectionHeading
            index="02"
            eyebrow="Pourquoi PermiConduit"
            title="Tout pour apprendre à conduire sereinement"
            subtitle="Une plateforme moderne pensée pour les élèves comme pour les moniteurs."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map(({ Icon, title, text }, idx) => (
              <div
                key={title}
                className="group flex flex-col justify-between border border-[#16130F]/14 bg-[#FAF6EE] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#6E5A35] hover:shadow-elevated"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#16130F]/12 pb-5">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#6E5A35]">
                      [ 0{idx + 1} ]
                    </span>
                    <div className="grid size-11 place-items-center border border-[#16130F] bg-[#16130F] text-[#F2ECE1] transition-colors duration-200 group-hover:border-[#6E5A35] group-hover:bg-[#6E5A35]">
                      <Icon className="size-5" />
                    </div>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#16130F] transition-colors group-hover:text-[#6E5A35]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#54504A]">{text}</p>
                </div>
                <div className="mt-6 h-[2px] w-8 bg-[#16130F]/15 transition-all duration-300 group-hover:w-full group-hover:bg-[#A88A4E]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW */}
      <section className="border-b border-[#16130F]/12 bg-[#E4D8C6]/45 py-20 md:py-24">
        <div className="container-page">
          <SectionHeading index="03" eyebrow="Comment ça marche" title="Votre permis en 3 étapes" />
          <div className="mt-14">
            <HowSteps />
          </div>
        </div>
      </section>

      {/* 5. INSTRUCTORS (RÉELS UNIQUEMENT) */}
      <section className="border-b border-[#16130F]/12 bg-[#F2ECE1] py-20 md:py-24">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              center={false}
              index="04"
              eyebrow="Nos moniteurs"
              title="Des moniteurs partenaires près de chez vous"
            />
            <Link to="/moniteurs" className="kao-outline-btn shrink-0">
              [ Voir tous les moniteurs ]
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {instructors.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {instructors.slice(0, 6).map((i) => (
                <InstructorCard key={i.id} i={i} />
              ))}
            </div>
          ) : (
            <div className="mt-12 border border-dashed border-[#16130F]/25 bg-[#FAF6EE] p-12 text-center">
              <p className="font-display text-lg font-extrabold uppercase text-[#16130F]">
                Aucun moniteur partenaire validé pour le moment.
              </p>
              <p className="mt-2 text-sm text-[#54504A]">
                Vous êtes moniteur de conduite ? Rejoignez la plateforme dès maintenant.
              </p>
              <Link
                to="/inscription"
                search={{ type: "moniteur" }}
                className="kao-solid-btn mt-6"
              >
                [ {t("cta.partner")} ]
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 6. GALERIE RÉELLE */}
      <section className="border-b border-[#16130F]/12 bg-[#E4D8C6]/45 py-20">
        <div className="container-page">
          <SectionHeading
            index="05"
            eyebrow="Galerie"
            title="Photos de nos moniteurs partenaires"
          />
          <div className="mt-12">
            {gallery.length > 0 ? (
              <PhotoGallery photos={gallery} />
            ) : (
              <div className="border border-dashed border-[#16130F]/25 bg-[#FAF6EE] p-10 text-center font-mono text-xs uppercase tracking-[0.07em] text-[#54504A]">
                Les photos publiées par nos moniteurs partenaires apparaîtront ici.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. AVIS SUR LE SITE (DYNAMIQUES + FORMULAIRE) */}
      <section id="avis" className="scroll-mt-20 bg-[#16130F] py-20 text-[#F2ECE1] md:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <span className="kao-mono text-[#A88A4E]">[ 06 · AVIS &amp; TÉMOIGNAGES ]</span>
            <h2 className="mt-3 font-display text-[clamp(30px,4.5vw,56px)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-[#F2ECE1]">
              Ils avancent avec PermiConduit
            </h2>
            <p className="mt-3 text-sm text-[#ACA79E] sm:text-base">
              Avis authentiques publiés par nos élèves et moniteurs partenaires.
            </p>
          </div>

          {siteReviews.length > 0 ? (
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {siteReviews.map((tm) => (
                <figure
                  key={tm.id}
                  className="flex flex-col justify-between border border-[#F2ECE1]/14 bg-[#23201B] p-7 transition-colors hover:border-[#A88A4E]/60"
                >
                  <div>
                    <Quote className="size-7 text-[#A88A4E]" />
                    <blockquote className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#F2ECE1]/90 sm:text-base">
                      « {tm.comment} »
                    </blockquote>
                  </div>
                  <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-[#F2ECE1]/12 pt-4">
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-[0.07em] text-[#F2ECE1]">
                        {tm.author_name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#A88A4E]">
                        {[tm.author_role, tm.city].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`size-3.5 ${
                            i < tm.rating ? "fill-[#A88A4E] text-[#A88A4E]" : "text-[#F2ECE1]/20"
                          }`}
                        />
                      ))}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="mt-12 border border-dashed border-[#F2ECE1]/20 bg-[#23201B]/60 p-8 text-center font-mono text-xs uppercase tracking-[0.07em] text-[#ACA79E]">
              Aucun avis sur la plateforme pour le moment. Soyez le premier à partager votre expérience !
            </p>
          )}

          <SiteReviewForm reviews={siteReviews} />
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="border-t border-[#16130F]/12 bg-[#F2ECE1] py-20 md:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading
              center={false}
              index="07"
              eyebrow="FAQ"
              title="Questions fréquentes"
              subtitle="Vous ne trouvez pas votre réponse ? Écrivez-nous."
            />
            <Link to="/contact" className="kao-outline-btn mt-8">
              [ Nous contacter ]
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <Faq />
        </div>
      </section>

      {/* 9. CTA */}
      <section className="bg-[#F2ECE1] pb-20 md:pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden border border-[#16130F]/20 bg-[#23201B] p-10 text-[#F2ECE1] shadow-elevated md:p-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full border border-[#A88A4E]/45 bg-gradient-to-tr from-[#16130F]/70 to-[#A88A4E]/15"
            />
            <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1.5fr_1fr]">
              <div>
                <span className="kao-mono text-[#A88A4E]">
                  [ 08 · ESPACE MONITEUR · GRATUIT AU LANCEMENT ]
                </span>
                <h2 className="mt-3 font-display text-[clamp(28px,4vw,52px)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-[#F2ECE1]">
                  Vous êtes moniteur de conduite ?
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#ACA79E] sm:text-base">
                  Rejoignez PermiConduit : mini-site personnalisé, planning interactif, suivi des élèves et des paiements. Gratuit pendant le lancement.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <Link
                  to="/inscription"
                  search={{ type: "moniteur" }}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 border border-[#A88A4E] bg-[#A88A4E] px-6 font-mono text-xs font-bold uppercase tracking-[0.09em] text-[#16130F] transition hover:border-[#F2ECE1] hover:bg-[#F2ECE1]"
                >
                  [ {t("cta.partner")} ]
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
