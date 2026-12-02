import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2, MessageSquarePlus, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useRoles } from "@/lib/auth";
import type { InstructorReview, SiteReview } from "@/lib/public.functions";

function StarPicker({ value, onChange, dark = false }: { value: number; onChange: (n: number) => void; dark?: boolean }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Note sur 5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
          aria-checked={value === n}
          role="radio"
          className="cursor-pointer p-1 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A88A4E]"
        >
          <Star
            className={`size-6 ${
              n <= value
                ? "fill-[#A88A4E] text-[#A88A4E]"
                : dark
                  ? "text-[#F2ECE1]/25"
                  : "text-[#848078]/40"
            }`}
          />
        </button>
      ))}
      <span className={`ml-2 font-mono text-xs font-bold uppercase ${dark ? "text-[#F2ECE1]" : "text-[#16130F]"}`}>
        [ {value}/5 ]
      </span>
    </div>
  );
}

export function SiteReviewForm({ reviews }: { reviews: SiteReview[] }) {
  const { user } = useAuth();
  const { data: roles } = useRoles();
  const qc = useQueryClient();

  const existing = user ? reviews.find((r) => r.user_id === user.id) : undefined;

  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [city, setCity] = useState(existing?.city ?? "");
  const [saving, setSaving] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ["my-profile-for-review", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, city")
        .eq("id", user!.id)
        .maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (existing) {
      setRating(existing.rating);
      setComment(existing.comment);
      setCity(existing.city ?? "");
    } else if (profile?.city && !city) {
      setCity(profile.city);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing?.id, profile?.city]);

  if (!user) {
    return (
      <div className="mt-12 flex flex-col items-start justify-between gap-5 border border-[#F2ECE1]/14 bg-[#23201B] p-6 sm:flex-row sm:items-center md:p-8">
        <div>
          <p className="kao-mono text-[#A88A4E]">[ PARTAGER VOTRE EXPÉRIENCE ]</p>
          <p className="mt-1.5 font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#F2ECE1]">
            Vous utilisez PermiConduit ?
          </p>
          <p className="mt-1 text-sm text-[#ACA79E]">
            Connectez-vous pour partager votre avis sur la plateforme.
          </p>
        </div>
        <Link
          to="/auth"
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 border border-[#A88A4E] bg-[#A88A4E] px-5 font-mono text-xs font-bold uppercase tracking-[0.09em] text-[#16130F] transition hover:bg-[#F2ECE1] hover:border-[#F2ECE1]"
        >
          <MessageSquarePlus className="size-4" />
          Se connecter pour laisser un avis
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      toast.error("Veuillez écrire un avis d'au moins 5 caractères.");
      return;
    }
    setSaving(true);
    try {
      const roleLabel = roles?.includes("instructor")
        ? "Moniteur"
        : roles?.includes("admin")
          ? "Équipe"
          : "Élève";
      const authorName =
        profile?.full_name?.trim() ||
        (user.user_metadata?.["full_name"] as string | undefined)?.trim() ||
        user.email?.split("@")[0] ||
        "Utilisateur";

      const { error } = await (supabase as unknown as { from: (t: string) => any })
        .from("site_reviews")
        .upsert(
          {
            user_id: user.id,
            author_name: authorName,
            author_role: roleLabel,
            city: city.trim() || null,
            rating,
            comment: trimmed,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" },
        );
      if (error) throw error;
      toast.success(existing ? "Votre avis a été mis à jour." : "Merci ! Votre avis a été publié.");
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["site-reviews"] }),
        qc.invalidateQueries({ queryKey: ["public-stats"] }),
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Impossible d'enregistrer votre avis.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto mt-12 max-w-3xl border border-[#F2ECE1]/14 bg-[#23201B] p-6 text-left md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2ECE1]/12 pb-5">
        <div>
          <p className="kao-mono text-[#A88A4E]">[ AVIS PLATEFORME ]</p>
          <h3 className="mt-1 font-display text-xl font-extrabold uppercase tracking-[-0.02em] text-[#F2ECE1]">
            {existing ? "Modifier votre avis sur PermiConduit" : "Donner votre avis sur PermiConduit"}
          </h3>
        </div>
        <StarPicker value={rating} onChange={setRating} dark />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="site-review-city" className="font-mono text-xs uppercase tracking-[0.07em] text-[#ACA79E]">
            Ville (optionnel)
          </Label>
          <Input
            id="site-review-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ex. Tunis, Ariana, Sfax…"
            className="mt-1.5 rounded-none border-[#F2ECE1]/20 bg-[#16130F] text-[#F2ECE1] placeholder:text-[#ACA79E]/60"
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="site-review-comment" className="font-mono text-xs uppercase tracking-[0.07em] text-[#ACA79E]">
            Votre commentaire
          </Label>
          <Textarea
            id="site-review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            required
            placeholder="Partagez votre expérience avec PermiConduit…"
            className="mt-1.5 rounded-none border-[#F2ECE1]/20 bg-[#16130F] text-[#F2ECE1] placeholder:text-[#ACA79E]/60"
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 border border-[#A88A4E] bg-[#A88A4E] px-6 font-mono text-xs font-bold uppercase tracking-[0.09em] text-[#16130F] transition hover:border-[#F2ECE1] hover:bg-[#F2ECE1] disabled:opacity-50"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <MessageSquarePlus className="size-4" />}
          {existing ? "Mettre à jour mon avis" : "Publier mon avis"}
        </button>
      </div>
    </form>
  );
}

export function InstructorReviewsSection({
  instructorId,
  instructorSlug,
  reviews,
}: {
  instructorId: string;
  instructorSlug: string;
  reviews: InstructorReview[];
}) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: canReview = false } = useQuery({
    queryKey: ["can-review-instructor", instructorId, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("students")
        .select("id")
        .eq("instructor_id", instructorId)
        .eq("user_id", user!.id)
        .limit(1);
      return (data?.length ?? 0) > 0;
    },
  });

  const { data: profile } = useQuery({
    queryKey: ["my-profile-for-review", user?.id],
    enabled: !!user && canReview,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user!.id)
        .maybeSingle();
      return data;
    },
  });

  const existing = user ? reviews.find((r) => r.student_user_id === user.id) : undefined;
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setRating(existing.rating);
      setComment(existing.comment);
    }
  }, [existing]);

  const avg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
      : null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !canReview) return;
    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      toast.error("Veuillez écrire un avis d'au moins 5 caractères.");
      return;
    }
    setSaving(true);
    try {
      const authorName =
        profile?.full_name?.trim() ||
        (user.user_metadata?.["full_name"] as string | undefined)?.trim() ||
        user.email?.split("@")[0] ||
        "Élève";

      const { error } = await (supabase as unknown as { from: (t: string) => any })
        .from("instructor_reviews")
        .upsert(
          {
            instructor_id: instructorId,
            student_user_id: user.id,
            author_name: authorName,
            rating,
            comment: trimmed,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "instructor_id,student_user_id" },
        );
      if (error) throw error;
      toast.success(existing ? "Votre avis a été mis à jour." : "Merci ! Votre avis a été publié.");
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["public-instructor", instructorSlug] }),
        qc.invalidateQueries({ queryKey: ["public-instructors"] }),
        qc.invalidateQueries({ queryKey: ["public-stats"] }),
        qc.invalidateQueries({ queryKey: ["instructor-reviews-inline", instructorId] }),
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Impossible d'enregistrer votre avis.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {avg !== null ? (
          <div className="flex items-center gap-2">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`size-4 ${idx < Math.round(avg) ? "fill-[#A88A4E] text-[#A88A4E]" : "text-[#848078]/35"}`}
                />
              ))}
            </div>
            <span className="font-mono text-sm font-bold text-[#16130F]">{avg.toFixed(1)}/5</span>
            <span className="font-mono text-xs uppercase text-[#54504A]">
              ({reviews.length} avis)
            </span>
          </div>
        ) : (
          <p className="text-sm text-[#54504A]">Aucun avis pour le moment.</p>
        )}
      </div>

      {canReview ? (
        <form onSubmit={onSubmit} className="space-y-4 border border-[#16130F]/14 bg-[#E4D8C6]/45 p-5">
          <p className="font-display text-base font-extrabold uppercase text-[#16130F]">
            {existing ? "Modifier votre avis sur ce moniteur" : "Laisser un avis sur votre moniteur"}
          </p>
          <div>
            <Label>Votre note</Label>
            <div className="mt-1">
              <StarPicker value={rating} onChange={setRating} />
            </div>
          </div>
          <div>
            <Label htmlFor={`inst-review-${instructorId}`}>Votre commentaire</Label>
            <Textarea
              id={`inst-review-${instructorId}`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              required
              placeholder="Comment se passe votre formation avec ce moniteur ?"
              className="mt-1 bg-[#FAF6EE]"
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" /> : <MessageSquarePlus />}
            {existing ? "Mettre à jour mon avis" : "Publier mon avis"}
          </Button>
        </form>
      ) : (
        <p className="border border-dashed border-[#16130F]/20 bg-[#E4D8C6]/40 px-4 py-3 font-mono text-xs text-[#54504A]">
          {user
            ? "Seuls les élèves inscrits auprès de ce moniteur peuvent publier un avis."
            : "Seuls les élèves de ce moniteur peuvent publier un avis. Connectez-vous si vous êtes son élève."}
        </p>
      )}

      {reviews.length > 0 && (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className="border border-[#16130F]/12 bg-[#FAF6EE] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-bold uppercase text-[#6E5A35]">{r.author_name}</p>
                  <p className="font-mono text-[11px] text-[#54504A]">
                    {new Date(r.created_at).toLocaleDateString("fr-TN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`size-3.5 ${idx < r.rating ? "fill-[#A88A4E] text-[#A88A4E]" : "text-[#848078]/35"}`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#23201B]">« {r.comment} »</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
