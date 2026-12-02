import { Search, Send, TrendingUp } from "lucide-react";

export const STEPS = [
  {
    Icon: Search,
    code: "01",
    tag: "ANNUAIRE VÉRIFIÉ",
    title: "Choisissez votre moniteur",
    text: "Parcourez les profils vérifiés, comparez les villes, services, horaires et avis.",
  },
  {
    Icon: Send,
    code: "02",
    tag: "INSCRIPTION EN LIGNE",
    title: "Envoyez votre demande",
    text: "Créez votre compte en 1 minute et demandez votre inscription. Le moniteur vous répond directement.",
  },
  {
    Icon: TrendingUp,
    code: "03",
    tag: "SUIVI TEMPS RÉEL",
    title: "Suivez votre progression",
    text: "Séances, heures effectuées, paiements et reste à payer : tout est dans votre espace élève.",
  },
];

export function HowSteps() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {STEPS.map(({ Icon, code, tag, title, text }) => (
        <article
          key={title}
          className="group relative flex flex-col justify-between border border-[#16130F]/14 bg-[#FAF6EE] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#6E5A35] hover:shadow-elevated"
        >
          <div>
            <div className="flex items-center justify-between border-b border-[#16130F]/12 pb-5">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#6E5A35]">
                [ {code} · {tag} ]
              </span>
              <span className="grid size-12 place-items-center border border-[#16130F] bg-[#16130F] text-[#F2ECE1] transition-colors duration-200 group-hover:border-[#6E5A35] group-hover:bg-[#6E5A35]">
                <Icon className="size-5" />
              </span>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold leading-none tracking-[-0.04em] text-[#E4D8C6] transition-colors group-hover:text-[#A88A4E]">
                {code}
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-[#16130F] transition-colors group-hover:text-[#6E5A35]">
                {title}
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#54504A]">{text}</p>
          </div>

          <div className="mt-6 h-[2px] w-10 bg-[#16130F]/20 transition-all duration-300 group-hover:w-full group-hover:bg-[#A88A4E]" />
        </article>
      ))}
    </div>
  );
}
