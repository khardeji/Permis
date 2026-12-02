import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { GraduationCap, Loader2, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AuthShell } from "@/components/site/AuthShell";
import { supabase } from "@/integrations/supabase/client";
import { registerAccount } from "@/lib/auth.functions";
import { formatInstructorName } from "@/lib/format";
import { instructorsQuery } from "@/lib/public-queries";
import { CITIES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { isDemoInstructor } from "@/lib/demo-instructors";

type Search = { type?: "eleve" | "moniteur"; moniteur?: string };

export const Route = createFileRoute("/inscription")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(s["type"] === "moniteur" ? { type: "moniteur" as const } : s["type"] === "eleve" ? { type: "eleve" as const } : {}),
    ...(typeof s["moniteur"] === "string" ? { moniteur: s["moniteur"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Créer un compte — PermiConduit" },
      { name: "description", content: "Inscrivez-vous gratuitement comme élève pour trouver votre moniteur, ou comme moniteur pour rejoindre le réseau PermiConduit." },
      { property: "og:title", content: "Inscription — PermiConduit" },
      { property: "og:description", content: "Créez votre compte élève ou moniteur en une minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(instructorsQuery()),
  component: Signup,
});

const baseSchema = z.object({
  first_name: z.string().trim().min(2, "Indiquez votre prénom").max(60),
  last_name: z.string().trim().min(2, "Indiquez votre nom").max(60),
  phone: z.string().trim().min(8, "Téléphone invalide").max(30),
  email: z.string().trim().email("Email invalide").max(255),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum").max(72),
  city: z.string().trim().min(2, "Choisissez votre ville").max(80),
});

function Signup() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { data: instructors } = useSuspenseQuery(instructorsQuery());
  const [type, setType] = useState<"eleve" | "moniteur">(search["type"] ?? "eleve");
  const [studentCity, setStudentCity] = useState("");
  const [instructorCity, setInstructorCity] = useState("");
  const [desired, setDesired] = useState<string>(search["moniteur"] ?? "none");
  const [busy, setBusy] = useState(false);

  async function submitStudent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = baseSchema.safeParse({ ...raw, city: studentCity });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      return;
    }
    setBusy(true);
    try {
      const res = await registerAccount({
        data: {
          first_name: parsed.data.first_name,
          last_name: parsed.data.last_name,
          phone: parsed.data.phone,
          city: parsed.data.city,
          email: parsed.data.email,
          password: parsed.data.password,
          account_type: "student",
          desired_instructor_id: desired !== "none" ? desired : "",
        },
      });
      if (!res.ok) {
        setBusy(false);
        toast.error("Inscription impossible", { description: res.error });
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      setBusy(false);
      if (signInError) {
        toast.success("Compte créé !", { description: "Vous pouvez maintenant vous connecter." });
        navigate({ to: "/auth", search: { email: parsed.data.email }, replace: true });
        return;
      }

      toast.success("Compte élève créé !", { description: "Bienvenue sur PermiConduit." });
      navigate({ to: "/espace", replace: true });
    } catch (err) {
      setBusy(false);
      toast.error("Inscription impossible", {
        description: err instanceof Error ? err.message : "Une erreur est survenue.",
      });
    }
  }

  async function submitInstructor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = baseSchema.safeParse({ ...raw, city: instructorCity });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      return;
    }
    const drivingSchoolName = String(raw["driving_school_name"] ?? "").trim();
    const priceRaw = Number(raw["price_per_hour"] ?? "");
    const expRaw = Number(raw["experience_years"] ?? "");

    setBusy(true);
    try {
      const res = await registerAccount({
        data: {
          first_name: parsed.data.first_name,
          last_name: parsed.data.last_name,
          phone: parsed.data.phone,
          city: parsed.data.city,
          email: parsed.data.email,
          password: parsed.data.password,
          account_type: "instructor",
          desired_instructor_id: "",
          driving_school_name: drivingSchoolName,
          price_per_hour: Number.isFinite(priceRaw) && priceRaw > 0 ? priceRaw : null,
          experience_years: Number.isFinite(expRaw) && expRaw > 0 ? Math.round(expRaw) : null,
        },
      });
      if (!res.ok) {
        setBusy(false);
        toast.error("Inscription impossible", { description: res.error });
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      setBusy(false);
      if (signInError) {
        toast.success("Compte créé !", { description: "Vous pouvez maintenant vous connecter." });
        navigate({ to: "/auth", search: { email: parsed.data.email }, replace: true });
        return;
      }

      toast.success("Compte moniteur créé !", { description: "Bienvenue sur PermiConduit." });
      navigate({ to: "/espace", replace: true });
    } catch (err) {
      setBusy(false);
      toast.error("Inscription impossible", {
        description: err instanceof Error ? err.message : "Une erreur est survenue.",
      });
    }
  }

  return (
    <AuthShell
      title={type === "moniteur" ? "Créer un compte moniteur" : "Créer un compte élève"}
      subtitle={type === "moniteur" ? "Rejoignez le réseau des moniteurs partenaires." : "Trouvez votre moniteur et suivez votre progression."}
    >
      <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-secondary p-1.5">
        {([
          ["eleve", "Je suis élève", GraduationCap],
          ["moniteur", "Je suis moniteur", Car],
        ] as const).map(([v, label, Icon]) => (
          <button
            key={v}
            type="button"
            onClick={() => setType(v)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition",
              type === v ? "bg-card text-primary shadow-soft" : "text-muted-foreground hover:text-primary",
            )}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>

      {type === "eleve" ? (
        <form key="form-eleve" onSubmit={submitStudent} className="grid gap-4 sm:grid-cols-2">
          <F label="Prénom" name="first_name" id="student_first_name" autoComplete="given-name" />
          <F label="Nom" name="last_name" id="student_last_name" autoComplete="family-name" />
          <F label="Téléphone" name="phone" id="student_phone" type="tel" autoComplete="tel" placeholder="+216 …" />
          <div className="space-y-2">
            <Label>Ville</Label>
            <Select value={studentCity} onValueChange={setStudentCity}>
              <SelectTrigger className="h-11"><SelectValue placeholder="Choisir" /></SelectTrigger>
              <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <F label="Email" name="email" id="student_email" type="email" autoComplete="email" className="sm:col-span-2" />
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="student_password">Mot de passe</Label>
            <PasswordInput id="student_password" name="password" autoComplete="new-password" required className="h-11" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Moniteur souhaité</Label>
            <Select value={desired} onValueChange={setDesired}>
              <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Je choisirai plus tard</SelectItem>
                {instructors.filter((i) => !isDemoInstructor(i.id) && (i.accepting_students || i.id === desired)).map((i) => (
                  <SelectItem key={i.id} value={i.id}>{formatInstructorName(i.first_name, i.last_name)} — {i.city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Une demande d'inscription lui sera envoyée automatiquement.</p>
          </div>
          <Button type="submit" className="h-11 sm:col-span-2" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Créer mon compte élève
          </Button>
        </form>
      ) : (
        <form key="form-moniteur" onSubmit={submitInstructor} className="grid gap-4 sm:grid-cols-2">
          <F label="Prénom" name="first_name" id="instructor_first_name" autoComplete="given-name" />
          <F label="Nom" name="last_name" id="instructor_last_name" autoComplete="family-name" />
          <F label="Téléphone" name="phone" id="instructor_phone" type="tel" autoComplete="tel" placeholder="+216 …" />
          <div className="space-y-2">
            <Label>Ville d'exercice</Label>
            <Select value={instructorCity} onValueChange={setInstructorCity}>
              <SelectTrigger className="h-11"><SelectValue placeholder="Choisir" /></SelectTrigger>
              <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <F
            label="Nom de l'auto-école (optionnel)"
            name="driving_school_name"
            id="instructor_school"
            required={false}
            placeholder="Ex. Auto-école Al Amel"
            className="sm:col-span-2"
          />
          <F
            label="Tarif horaire en DT (optionnel)"
            name="price_per_hour"
            id="instructor_price"
            type="number"
            min="0"
            step="0.5"
            required={false}
            placeholder="Ex. 25"
          />
          <F
            label="Années d'expérience (optionnel)"
            name="experience_years"
            id="instructor_exp"
            type="number"
            min="0"
            required={false}
            placeholder="Ex. 5"
          />
          <F label="Email professionnel" name="email" id="instructor_email" type="email" autoComplete="email" className="sm:col-span-2" />
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="instructor_password">Mot de passe</Label>
            <PasswordInput id="instructor_password" name="password" autoComplete="new-password" required className="h-11" />
          </div>
          <p className="rounded-lg bg-brand-soft px-3 py-2.5 text-sm text-primary sm:col-span-2">
            Votre profil sera visible dans l'annuaire après validation par l'équipe PermiConduit. Vous pouvez déjà utiliser votre tableau de bord.
          </p>
          <Button type="submit" className="h-11 sm:col-span-2" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} Créer mon compte moniteur
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Déjà inscrit ? <Link to="/auth" className="font-semibold text-primary hover:text-brand">Se connecter</Link>
      </p>
    </AuthShell>
  );
}

function F({ label, name, id, className, required = true, ...rest }: { label: string; name: string; id?: string; className?: string; required?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const fieldId = id ?? name;
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={fieldId}>{label}</Label>
      <Input id={fieldId} name={name} required={required} className="h-11" {...rest} />
    </div>
  );
}
