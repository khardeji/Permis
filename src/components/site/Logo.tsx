import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center border transition-colors duration-200",
        light
          ? "border-[#A88A4E]/60 bg-[#23201B] text-[#A88A4E]"
          : "border-[#16130F] bg-[#16130F] text-[#F2ECE1]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-4" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 4.5V12L17 15" stroke="#A88A4E" strokeWidth="1.7" />
      </svg>
    </span>
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      className={cn("group inline-flex min-h-[44px] items-center gap-2.5", className)}
      aria-label="PermiConduit — accueil"
    >
      <LogoMark light={light} className="size-8" />
      <span
        className={cn(
          "font-display text-[20px] font-black uppercase leading-none tracking-[-0.03em] transition-colors sm:text-[24px] lg:text-[26px]",
          light
            ? "text-[#F2ECE1] group-hover:text-[#A88A4E]"
            : "text-[#16130F] group-hover:text-[#6E5A35]",
        )}
      >
        PERMICONDUIT
      </span>
    </Link>
  );
}
