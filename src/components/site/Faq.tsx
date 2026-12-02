import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const FAQ = [
  {
    q: "L'inscription sur PermiConduit est-elle payante pour les élèves ?",
    a: "Non. Créer un compte élève, consulter les moniteurs et envoyer une demande d'inscription est entièrement gratuit. Vous réglez uniquement vos séances directement à votre moniteur.",
  },
  {
    q: "Comment sont sélectionnés les moniteurs ?",
    a: "Chaque moniteur partenaire est validé par l'équipe PermiConduit avant d'apparaître dans l'annuaire. Vous pouvez signaler un profil à tout moment.",
  },
  {
    q: "Puis-je suivre mes paiements en ligne ?",
    a: "Oui. Chaque versement enregistré par votre moniteur apparaît dans votre espace avec sa date et son montant, ainsi que le total payé et le reste à payer.",
  },
  {
    q: "Je suis moniteur : combien coûte l'adhésion ?",
    a: "La création de votre profil est gratuite pendant la phase de lancement. Vous profitez d'un mini-site, d'un planning, d'un suivi des élèves et des paiements.",
  },
  {
    q: "Que se passe-t-il après ma demande d'inscription ?",
    a: "Le moniteur reçoit votre demande dans son tableau de bord. Dès qu'il l'accepte, vous êtes associé à lui et accédez à votre planning et à vos paiements.",
  },
];

export function Faq() {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="f0"
      className="divide-y divide-[#16130F]/12 border-y border-[#16130F]/12"
    >
      {FAQ.map((f, i) => (
        <AccordionItem key={i} value={`f${i}`} className="border-0">
          <AccordionTrigger className="group py-5 text-left hover:no-underline [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-[#6E5A35]">
            <span className="flex items-baseline gap-4 pr-4">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#6E5A35]">
                0{i + 1}
              </span>
              <span className="font-display text-base font-bold uppercase tracking-[-0.015em] text-[#16130F] transition-colors group-hover:text-[#6E5A35] sm:text-lg">
                {f.q}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="pb-6 pl-9 pr-4 text-sm leading-relaxed text-[#54504A] sm:text-[15px]">
            {f.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
