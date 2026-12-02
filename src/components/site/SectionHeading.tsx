export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = true,
  index,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  index?: string;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && (
        <span className="kao-eyebrow">
          [ {index ? `${index} · ` : ""}
          {eyebrow} ]
        </span>
      )}
      <h2 className="font-display text-[clamp(30px,4.5vw,56px)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-[#16130F]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-[#54504A] sm:text-lg">{subtitle}</p>
      )}
    </div>
  );
}
