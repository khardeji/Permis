import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const registerSchema = z.object({
  first_name: z.string().trim().min(2, "Indiquez votre prénom").max(60),
  last_name: z.string().trim().min(2, "Indiquez votre nom").max(60),
  phone: z.string().trim().min(8, "Téléphone invalide").max(30),
  city: z.string().trim().min(2, "Choisissez votre ville").max(80),
  email: z.string().trim().email("Email invalide").max(255),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum").max(72),
  account_type: z.enum(["student", "instructor"]),
  desired_instructor_id: z.string().trim().max(64).optional().default(""),
  driving_school_name: z.string().trim().max(120).optional().default(""),
  price_per_hour: z.number().min(0).max(500).nullable().optional(),
  experience_years: z.number().int().min(0).max(60).nullable().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const registerAccount = createServerFn({ method: "POST" })
  .inputValidator((input: RegisterInput) => registerSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const firstName = data.first_name.trim();
    const lastName = data.last_name.trim();
    const fullName = `${firstName} ${lastName}`.trim();

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email.trim().toLowerCase(),
      password: data.password,
      email_confirm: true,
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        phone: data.phone.trim(),
        city: data.city.trim(),
        account_type: data.account_type,
        desired_instructor_id: data.account_type === "student" ? data.desired_instructor_id : "",
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("registered") || msg.includes("already") || msg.includes("exists")) {
        return { ok: false as const, error: "Un compte existe déjà avec cet email." };
      }
      return { ok: false as const, error: error.message };
    }

    if (data.account_type === "instructor" && created.user?.id) {
      const patch: Record<string, unknown> = {
        first_name: firstName,
        last_name: lastName,
        availability: [],
        updated_at: new Date().toISOString(),
      };
      if (data.driving_school_name) patch["driving_school_name"] = data.driving_school_name;
      if (typeof data.price_per_hour === "number" && data.price_per_hour > 0) {
        patch["price_per_hour"] = data.price_per_hour;
      }
      if (typeof data.experience_years === "number" && data.experience_years > 0) {
        patch["experience_years"] = data.experience_years;
      }

      const { error: instErr } = await supabaseAdmin
        .from("instructors")
        .update(patch)
        .eq("user_id", created.user.id);

      if (instErr && instErr.message.includes("driving_school")) {
        delete patch["driving_school_name"];
        await supabaseAdmin
          .from("instructors")
          .update(patch)
          .eq("user_id", created.user.id);
      }
    }

    return { ok: true as const, userId: created.user?.id ?? null };
  });
