import { Link } from "@tanstack/react-router";
import { MapPin, Star, Award, ArrowRight, Building2 } from "lucide-react";
import type { PublicInstructor } from "@/lib/public.functions";
import { initials } from "@/lib/format";
import { t } from "@/i18n";
import { drivingCover } from "@/lib/driving-images";
import { isDemoInstructor } from "@/lib/demo-instructors";

export function InstructorAvatar({ src, name, className = "size-16" }: { src?: string | null; name: string; className?: string }) {
  return src ? (
    <img src={src} alt={name} loading="lazy" className={`${className} border border-[#16130F]/14 object-cover object-top`} />
  ) : (
    <span className={`${className} grid place-items-center border border-[#16130F]/14 bg-[#16130F] font-display text-lg font-bold text-[#A88A4E]`}>
      {initials(name)}
    </span>
  );
}

export function InstructorCard({ i }: { i: PublicInstructor }) {
  const name = `${i.first_name} ${i.last_name}`.trim();
  const isDemoOrFallback = isDemoInstructor(i.id) || (!i.avatar_url && !i.cover_url);

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-[#16130F]/14 bg-[#FAF6EE] transition-all duration-300 hover:-translate-y-1 hover:border-[#6E5A35] hover:shadow-elevated">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E4D8C6]">
        <img
          src={i.avatar_url || i.cover_url || drivingCover(i.slug)}
          alt={i.avatar_url ? name : "Illustration de l’apprentissage de la conduite"}
          loading="lazy"
          width={816}
          height={816}
          className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
        {isDemoOrFallback && (
          <span className="absolute bottom-3 left-3 bg-[#16130F]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#F2ECE1]">
            {isDemoInstructor(i.id) ? "Profil de démonstration · Illustration" : "Illustration"}
          </span>
        )}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.07em] ${
            i.accepting_students
              ? "bg-[#16130F] text-[#F2ECE1]"
              : "bg-[#23201B]/85 text-[#ACA79E]"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              i.accepting_students ? "bg-[#A88A4E]" : "bg-[#848078]"
            }`}
          />
          {i.accepting_students ? "Disponible" : "Complet"}
        </span>
        {i.rating > 0 && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 bg-[#16130F]/85 px-2.5 py-1 font-mono text-xs text-[#F2ECE1]">
            <Star className="size-3.5 fill-[#A88A4E] text-[#A88A4E]" />
            {Number(i.rating).toFixed(1)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-[#16130F] transition-colors group-hover:text-[#6E5A35]">
          {name}
        </h3>
        {i.driving_school_name && (
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#54504A]">
            <Building2 className="size-3.5 shrink-0 text-[#6E5A35]" />
            <span className="truncate">{i.driving_school_name}</span>
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs uppercase tracking-[0.06em] text-[#54504A]">
          <span className="inline-flex items-center gap-1 text-[#16130F]">
            <MapPin className="size-3.5 text-[#6E5A35]" /> {i.city}
          </span>
          {i.experience_years ? (
            <span className="inline-flex items-center gap-1">
              <Award className="size-3.5 text-[#6E5A35]" /> {i.experience_years} ans d&apos;expérience
            </span>
          ) : null}
        </div>
        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-[#54504A]">{i.short_bio}</p>

        <div className="mt-5 border-t border-[#16130F]/12 pt-4">
          <Link
            to="/moniteur/$slug"
            params={{ slug: i.slug }}
            className="kao-solid-btn w-full"
          >
            {t("cta.profile")}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
